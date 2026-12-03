import base64
import datetime
import email.utils
import hashlib
import hmac
import html
import json
import logging
import os
import re
import threading
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

logging.basicConfig(level=logging.INFO, format="%(asctime)s [acs-mailer] %(levelname)s %(message)s")
log = logging.getLogger("acs-mailer")

ACS_ENDPOINT = os.environ.get("ACS_ENDPOINT", "").rstrip("/")
ACS_ACCESS_KEY = os.environ.get("ACS_ACCESS_KEY", "").strip()
ACS_SENDER_ADDRESS = os.environ.get("ACS_SENDER_ADDRESS", "").strip()
ALERT_EMAIL_TO = os.environ.get("ALERT_EMAIL_TO", "").strip()
HISTORY_FILE = os.environ.get("HISTORY_FILE", "/data/sent_emails.json").strip()
HISTORY_LOCK = threading.Lock()
DASHBOARD_URL = os.environ.get(
    "DASHBOARD_URL", "http://localhost:3001"
).strip()
PORTAL_URL = os.environ.get(
    "PORTAL_URL", "http://localhost:8080"
).strip().rstrip("/")
LOGO_URL = os.environ.get("LOGO_URL", f"{PORTAL_URL}/cineplanet-icon.png").strip()
API_VERSION = "2023-03-31"
LIMA_TZ = datetime.timezone(datetime.timedelta(hours=-5))

SEVERITY_RANK = {"P1": 1, "P2": 2, "P3": 3}

CATEGORY_LABELS = {
    "aplicacion": "Aplicación",
    "rendimiento": "Rendimiento",
    "disponibilidad": "Disponibilidad",
    "negocio": "Negocio",
    "servidor": "Servidor Azure",
}

SEVERITY_META = {
    "P1": {
        "badge": "P1 · CRÍTICA",
        "short": "P1 Crítica",
        "hero_pill": "INCIDENTE CRÍTICO · P1",
        "accent": "#E11D48",
        "accent_soft": "#FB7185",
        "pill_bg": "#E11D48",
        "rail": "#E11D48",
    },
    "P2": {
        "badge": "P2 · MEDIA",
        "short": "P2 Media",
        "hero_pill": "ALERTA DE RENDIMIENTO · P2",
        "accent": "#D97706",
        "accent_soft": "#FBBF24",
        "pill_bg": "#D97706",
        "rail": "#F59E0B",
    },
    "P3": {
        "badge": "P3 · PREVENTIVA",
        "short": "P3 Preventiva",
        "hero_pill": "AVISO PREVENTIVO · P3",
        "accent": "#0078D4",
        "accent_soft": "#38BDF8",
        "pill_bg": "#0078D4",
        "rail": "#0078D4",
    },
}

CLI_CMD_PREFIXES = (
    "docker ",
    "df ",
    "ip ",
    "kubectl ",
    "systemctl ",
    "curl ",
    "journalctl ",
    "free ",
    "top",
)

INLINE_TOKEN_RE = re.compile(
    r"(cineplanet-[a-z0-9_-]+|cineplanet_net|HTTP\s+5xx|HTTP\s+200\s+OK|OOM\s+Killer)"
)
INLINE_CMD_RE = re.compile(r"\b(docker\s+[a-z0-9_.\-|/ ]+?(?=\s+(?:en|para|y|si)\b|[.,;:]|$))")
METRIC_VALUE_RE = re.compile(r"(\b\d+(?:\.\d+)?\s*(?:%|s\b|ms\b))")


def get_sev_meta(sev: str) -> dict:
    return SEVERITY_META.get((sev or "P2").upper(), SEVERITY_META["P2"])


def format_lima_time(iso_str: str, compact: bool = False) -> str:
    fmt = "%d/%m/%Y · %I:%M %p" if compact else "%d/%m/%Y %I:%M:%S %p (Lima)"
    if not iso_str:
        return datetime.datetime.now(LIMA_TZ).strftime(fmt)
    try:
        cleaned = iso_str.replace("Z", "+00:00")
        cleaned = re.sub(r"(\.\d{6})\d+", r"\1", cleaned)
        dt = datetime.datetime.fromisoformat(cleaned).astimezone(LIMA_TZ)
        return dt.strftime(fmt)
    except Exception:
        return iso_str


def style_inline_prose(text: str, highlight_metrics: bool = False, metric_color: str = "#E11D48") -> str:
    """Escape prose and apply tasteful inline formatting for services, HTTP codes, and metrics."""
    safe = html.escape(text.strip())

    if highlight_metrics:
        safe = METRIC_VALUE_RE.sub(
            rf'<strong style="color:{metric_color}; font-weight:800;">\1</strong>',
            safe,
        )

    safe = INLINE_TOKEN_RE.sub(
        r'<span style="font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; '
        r'font-size:12.5px; font-weight:700; letter-spacing:-0.1px;">\1</span>',
        safe,
    )
    return safe


def extract_step_commands(raw_step: str) -> tuple[str, list[str]]:
    """Extract parenthesized CLI commands into dedicated terminal code blocks."""
    commands: list[str] = []

    def _replace_paren_cmd(match: re.Match) -> str:
        inner = match.group(1).strip()
        if any(inner.startswith(prefix) for prefix in CLI_CMD_PREFIXES):
            commands.append(inner)
            return ""
        return match.group(0)

    cleaned = re.sub(r"\s*\(([^()]+)\)", _replace_paren_cmd, raw_step)
    cleaned = re.sub(r"\s+([.,;:])", r"\1", cleaned)
    cleaned = re.sub(r"\s{2,}", " ", cleaned).strip()

    # Also detect standalone inline docker commands if none were in parentheses
    if not commands:
        m_inline = INLINE_CMD_RE.search(cleaned)
        if m_inline:
            cmd = m_inline.group(1).strip()
            commands.append(cmd)

    return cleaned, commands


def render_terminal_block(cmd: str) -> str:
    escaped_cmd = html.escape(cmd)
    return (
        '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" '
        'style="margin-top:8px; margin-bottom:2px; border-collapse:separate;">'
        '<tr>'
        '<td style="background-color:#0F172A; background-image:linear-gradient(#0F172A, #0F172A); '
        'border:1px solid #1E293B; border-radius:8px; padding:9px 13px; '
        'font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; '
        'font-size:12px; line-height:1.45; color:#E2E8F0; word-break:break-word;">'
        f'<span style="color:#38BDF8; font-weight:700; user-select:none;">$</span>&nbsp; '
        f'<span style="color:#F1F5F9;">{escaped_cmd}</span>'
        '</td>'
        '</tr>'
        '</table>'
    )


def format_solution_html(text: str) -> str:
    raw = text.strip()
    parts = re.split(r"\s*(?=\d+\)\s)", raw)
    steps = [p.strip() for p in parts if p.strip()]
    if len(steps) <= 1:
        cleaned, cmds = extract_step_commands(raw)
        cmd_html = "".join(render_terminal_block(c) for c in cmds)
        return (
            f'<p style="margin:0; font-size:14px; line-height:1.6; color:#334155;">'
            f'{style_inline_prose(cleaned)}</p>{cmd_html}'
        )

    rows = []
    for idx, step in enumerate(steps):
        m = re.match(r"^(\d+)\)\s*(.*)$", step, flags=re.DOTALL)
        is_last = idx == len(steps) - 1
        pad_bottom = "0" if is_last else "14px"

        if m:
            num, body_raw = m.group(1), m.group(2).strip()
            cleaned_body, cmds = extract_step_commands(body_raw)
            body_html = style_inline_prose(cleaned_body)
            # Highlight inline command cleanly if it remained inside prose
            for c in cmds:
                c_esc = html.escape(c)
                if c_esc in body_html:
                    body_html = body_html.replace(
                        c_esc,
                        f'<code style="font-family:ui-monospace, SFMono-Regular, Menlo, monospace; '
                        f'font-size:12.5px; font-weight:700; color:#0078D4;">{c_esc}</code>',
                    )
            cmds_html = "".join(render_terminal_block(c) for c in cmds)

            rows.append(
                f'<tr>'
                f'<td valign="top" style="width:32px; padding:1px 0 {pad_bottom} 0;">'
                f'<table role="presentation" cellspacing="0" cellpadding="0">'
                f'<tr><td align="center" valign="middle" '
                f'style="width:22px; height:22px; border-radius:6px; '
                f'background-color:#0066CC; background-image:linear-gradient(135deg, #0078D4, #004A8C); '
                f'color:#FFFFFF; font-size:11px; font-weight:800; line-height:22px; text-align:center;">'
                f'{html.escape(num)}'
                f'</td></tr></table>'
                f'</td>'
                f'<td valign="top" style="padding:1px 0 {pad_bottom} 6px; font-size:14px; line-height:1.58; color:#334155;">'
                f'{body_html}{cmds_html}'
                f'</td>'
                f'</tr>'
            )
        else:
            rows.append(
                f'<tr><td colspan="2" style="padding:0 0 {pad_bottom} 0; font-size:14px; line-height:1.58; color:#334155;">'
                f'{style_inline_prose(step)}</td></tr>'
            )

    return '<table role="presentation" width="100%" cellspacing="0" cellpadding="0">' + "".join(rows) + "</table>"


def render_alert_section(alert: dict, index: int, total: int) -> str:
    lbl = alert.get("labels") or {}
    ann = alert.get("annotations") or {}
    sev = (lbl.get("severidad") or "P2").upper()
    meta = get_sev_meta(sev)

    titulo = ann.get("titulo") or lbl.get("alertname") or "Alerta de monitoreo"
    resumen = ann.get("resumen") or ann.get("descripcion") or "Se detectó una condición fuera del umbral normal."
    por_que = ann.get("por_que") or ""
    impacto = ann.get("impacto") or ""
    solucion = ann.get("solucion") or ""
    regla = lbl.get("alertname") or "Regla"
    raw_cat = (lbl.get("categoria") or "monitoreo").lower()
    categoria = CATEGORY_LABELS.get(raw_cat, raw_cat.capitalize())
    hora_lima = format_lima_time(alert.get("startsAt") or "")

    divider_top = (
        'border-top:1px solid #E2E8F0; padding-top:26px; margin-top:26px;'
        if index > 0
        else ""
    )

    # For multi-alert emails, show an explicit header row per alert; for single alert, the hero already displays title + resumen
    alert_header_html = ""
    if total > 1:
        alert_header_html = f"""
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:18px;">
            <tr>
              <td valign="middle">
                <span style="display:inline-block; background-color:{meta['pill_bg']}; background-image:linear-gradient({meta['pill_bg']}, {meta['pill_bg']}); color:#FFFFFF; border-radius:6px; padding:3px 9px; font-size:10.5px; font-weight:800; letter-spacing:0.5px; text-transform:uppercase; margin-right:8px; vertical-align:middle;">
                  {html.escape(meta['badge'])}
                </span>
                <span style="font-size:16px; font-weight:800; color:#0F172A; letter-spacing:-0.2px; vertical-align:middle;">
                  {html.escape(titulo)}
                </span>
              </td>
            </tr>
          </table>
        """

    # Section 1: avoid repeating resumen when single alert already showed it in the hero banner
    if total == 1 and impacto:
        sec1_html = f"""
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:22px;">
            <tr>
              <td style="border-left:3px solid {meta['rail']}; padding:2px 0 2px 16px;">
                <div style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.9px; color:{meta['accent']}; margin-bottom:6px;">
                  01 &middot; Impacto en clientes
                </div>
                <p style="margin:0; font-size:14.5px; line-height:1.6; color:#0F172A; font-weight:500;">
                  {style_inline_prose(impacto)}
                </p>
              </td>
            </tr>
          </table>
        """
    else:
        impact_block = ""
        if impacto:
            impact_block = f"""
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:10px;">
                <tr>
                  <td style="padding-top:10px; border-top:1px dashed #CBD5E1; font-size:13.5px; line-height:1.55; color:#475569;">
                    <strong style="color:{meta['accent']}; font-weight:700;">Impacto en clientes:</strong>&nbsp;
                    {style_inline_prose(impacto)}
                  </td>
                </tr>
              </table>
            """
        sec1_html = f"""
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:22px;">
            <tr>
              <td style="border-left:3px solid {meta['rail']}; padding:2px 0 2px 16px;">
                <div style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.9px; color:{meta['accent']}; margin-bottom:6px;">
                  01 &middot; Qué está ocurriendo
                </div>
                <p style="margin:0; font-size:14.5px; line-height:1.6; color:#0F172A; font-weight:500;">
                  {style_inline_prose(resumen, highlight_metrics=True, metric_color=meta['accent'])}
                </p>
                {impact_block}
              </td>
            </tr>
          </table>
        """

    # Section 2: Por qué está pasando (clean warm amber left accent rail, ZERO yellow background fill)
    sec2_html = ""
    if por_que:
        sec2_html = f"""
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:22px;">
            <tr>
              <td style="border-left:3px solid #F59E0B; padding:2px 0 2px 16px;">
                <div style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.9px; color:#D97706; margin-bottom:6px;">
                  02 &middot; Causa probable
                </div>
                <p style="margin:0; font-size:14px; line-height:1.62; color:#334155;">
                  {style_inline_prose(por_que)}
                </p>
              </td>
            </tr>
          </table>
        """

    meta_footer_html = f"""
      <div style="margin-top:6px; padding-left:19px; font-size:11.5px; line-height:1.5; color:#64748B;">
        <span style="font-weight:600; color:#475569;">Regla:</span>
        <span style="font-family:ui-monospace, SFMono-Regular, Menlo, monospace; font-size:11px;">{html.escape(regla)}</span>
        &nbsp;&middot;&nbsp;
        <span style="font-weight:600; color:#475569;">Área:</span> {html.escape(categoria)}
        &nbsp;&middot;&nbsp;
        <span style="font-weight:600; color:#475569;">Detectado:</span> {html.escape(hora_lima)}
      </div>
    """

    return f"""
      <div style="{divider_top}">
        {alert_header_html}
        {sec1_html}
        {sec2_html}
        {meta_footer_html}
      </div>
    """


def build_email_content(payload: dict) -> tuple[str, str, str]:
    all_alerts = payload.get("alerts") or []
    firing = [a for a in all_alerts if a.get("status") == "firing"]
    if not firing:
        return "", "", ""

    # Sort firing alerts by severity (P1 -> P2 -> P3)
    firing.sort(key=lambda a: SEVERITY_RANK.get(((a.get("labels") or {}).get("severidad") or "P2").upper(), 9))

    top_alert = firing[0]
    top_lbl = top_alert.get("labels") or {}
    top_ann = top_alert.get("annotations") or {}
    top_sev = (top_lbl.get("severidad") or "P2").upper()
    top_meta = get_sev_meta(top_sev)
    first_time_compact = format_lima_time(top_alert.get("startsAt") or "", compact=True)

    if len(firing) == 1:
        hero_title = top_ann.get("titulo") or top_lbl.get("alertname") or "Alerta de monitoreo"
        hero_subtitle = (
            top_ann.get("resumen")
            or top_ann.get("descripcion")
            or "Se detectó una anomalía en la plataforma de compras de Cineplanet Lima."
        )
        subject = f"[Azure · Cineplanet Lima] {hero_title}"
        preheader = f"{top_meta['short']} — {hero_subtitle} Ábrelo y resuélvelo con el Asistente IA en tu Centro de Monitoreo."
        kpi_count_value = f"1 alerta · {top_meta['short']}"
    else:
        hero_title = f"{len(firing)} alertas activas requieren atención"
        hero_subtitle = (
            "Agrupamos todas las alertas activas en este único reporte oficial desde Azure "
            "para evitar correos repetitivos y facilitar el seguimiento inmediato."
        )
        subject = f"[Azure · Cineplanet Lima] Reporte consolidado: {len(firing)} alertas activas"
        preheader = f"{len(firing)} alertas agrupadas ({top_meta['short']} máxima) · Revísalo con tu Asistente IA."
        kpi_count_value = f"{len(firing)} alertas · {top_meta['short']}"

    # Build plain-text fallback
    plain_lines = [
        "MICROSOFT AZURE MONITOR · CINEPLANET LIMA",
        f"REPORTE CONSOLIDADO DE INCIDENTE — {hero_title}",
        f"Alertas activas: {len(firing)} | Severidad máxima: {top_meta['short']} | Hora Lima: {first_time_compact}",
        "-" * 68,
        "",
    ]
    for alert in firing:
        lbl = alert.get("labels") or {}
        ann = alert.get("annotations") or {}
        sev = (lbl.get("severidad") or "P2").upper()
        meta = get_sev_meta(sev)
        titulo = ann.get("titulo") or lbl.get("alertname") or "Alerta de monitoreo"
        resumen = ann.get("resumen") or ann.get("descripcion") or "Se detectó una condición fuera del umbral normal."
        por_que = ann.get("por_que") or ""
        impacto = ann.get("impacto") or ""
        regla = lbl.get("alertname") or "Regla"
        hora_lima = format_lima_time(alert.get("startsAt") or "")
        plain_lines.extend(
            [
                f"[{meta['badge']}] {titulo}",
                f"01. Impacto en clientes: {impacto}" if impacto else f"01. Qué está ocurriendo: {resumen}",
                f"02. Causa probable: {por_que}" if por_que else "",
                f"    Regla: {regla} | Detectado: {hora_lima}",
                "",
            ]
        )

    sections_html = "".join(render_alert_section(alert, idx, len(firing)) for idx, alert in enumerate(firing))

    html_body = f"""<!doctype html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>{html.escape(subject)}</title>
  <style>
    :root {{
      color-scheme: light dark;
      supported-color-schemes: light dark;
    }}
    @media only screen and (max-width: 600px) {{
      .outer-pad {{ padding: 14px 8px !important; }}
      .hero-pad {{ padding: 24px 20px 22px 20px !important; }}
      .body-pad {{ padding: 24px 20px 22px 20px !important; }}
      .stack-col {{ display: block !important; width: 100% !important; padding: 6px 0 !important; border-right: none !important; }}
    }}
  </style>
</head>
<body style="margin:0; padding:0; background-color:#EEF2F6; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#0F172A; -webkit-font-smoothing:antialiased;">
  <!-- Preheader invisible para vista previa limpia en bandeja de Gmail -->
  <div style="display:none; font-size:1px; line-height:1px; max-height:0; max-width:0; opacity:0; overflow:hidden; mso-hide:all;">
    {html.escape(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="outer-pad" style="background-color:#EEF2F6; padding:28px 14px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="max-width:620px; width:100%; background-color:#FFFFFF; border:1px solid #DCE3EC; border-radius:18px; overflow:hidden; box-shadow:0 14px 36px rgba(15, 23, 42, 0.08);">

          <!-- Top Signature Brand Accent Line (Azure Blue -> Cyan -> Cineplanet Magenta) -->
          <tr>
            <td style="height:4px; background-color:#0078D4; background-image:linear-gradient(90deg, #0078D4 0%, #0EA5E9 48%, #E50246 100%); font-size:0; line-height:0;">&nbsp;</td>
          </tr>

          <!-- Executive Sapphire Hero Header (Preserves crisp rich look in both Gmail Light & Dark Mode) -->
          <tr>
            <td class="hero-pad" style="background-color:#0B1E38; background-image:linear-gradient(135deg, #081529 0%, #002F63 62%, #004B8D 100%); padding:28px 32px 24px 32px;">

              <!-- Top Brand Lockup + Severity Pill -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:20px;">
                <tr>
                  <td valign="middle" style="width:44px;">
                    <table role="presentation" cellspacing="0" cellpadding="0">
                      <tr>
                        <td align="center" valign="middle" width="42" height="42" style="width:42px; height:42px; background-color:#FFFFFF; background-image:linear-gradient(#FFFFFF, #FFFFFF); border-radius:11px;">
                          <img src="{html.escape(LOGO_URL)}" width="32" height="32" alt="Cineplanet" style="display:block; margin:0 auto; width:32px; height:32px; border:0; outline:none; text-decoration:none;" />
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td valign="middle" style="padding-left:10px;">
                    <div style="font-size:10px; font-weight:800; letter-spacing:1.1px; text-transform:uppercase; color:#7DD3FC; line-height:1.25;">
                      Microsoft Azure Monitor
                    </div>
                    <div style="font-size:14px; font-weight:700; color:#FFFFFF; line-height:1.3; margin-top:2px;">
                      Cineplanet Lima
                    </div>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block; background-color:{top_meta['pill_bg']}; background-image:linear-gradient({top_meta['pill_bg']}, {top_meta['pill_bg']}); color:#FFFFFF; border-radius:999px; padding:5px 12px; font-size:10.5px; font-weight:800; letter-spacing:0.6px; text-transform:uppercase; white-space:nowrap;">
                      &#9679;&nbsp; {html.escape(top_meta['hero_pill'])}
                    </span>
                  </td>
                </tr>
              </table>

              <!-- Hero Headline & Direct Lead -->
              <h1 style="margin:0 0 10px 0; font-size:22px; line-height:1.28; font-weight:800; letter-spacing:-0.35px; color:#FFFFFF;">
                {html.escape(hero_title)}
              </h1>
              <p style="margin:0 0 22px 0; font-size:14px; line-height:1.58; color:#CBD5E1;">
                {style_inline_prose(hero_subtitle, highlight_metrics=True, metric_color=top_meta['accent_soft'])}
              </p>

              <!-- Compact Key-Facts Strip inside Hero (Zero nested borders) -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td colspan="3" style="border-top:1px solid #1E4976; font-size:0; line-height:0; height:14px;">&nbsp;</td>
                </tr>
                <tr>
                  <td class="stack-col" width="34%" valign="top" style="padding-right:10px;">
                    <div style="font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.7px; color:#94A3B8;">
                      Estado actual
                    </div>
                    <div style="margin-top:4px; font-size:13px; font-weight:700; color:{top_meta['accent_soft']};">
                      {html.escape(kpi_count_value)}
                    </div>
                  </td>
                  <td class="stack-col" width="36%" valign="top" style="padding-right:10px;">
                    <div style="font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.7px; color:#94A3B8;">
                      Detectado (Perú)
                    </div>
                    <div style="margin-top:4px; font-size:13px; font-weight:700; color:#F8FAFC;">
                      {html.escape(first_time_compact)}
                    </div>
                  </td>
                  <td class="stack-col" width="30%" valign="top">
                    <div style="font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.7px; color:#94A3B8;">
                      Entorno
                    </div>
                    <div style="margin-top:4px; font-size:13px; font-weight:700; color:#F8FAFC;">
                      Azure Cloud &middot; Lima
                    </div>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Flat Editorial Content Body (Zero nested boxes, zero muddy pastel fills) -->
          <tr>
            <td class="body-pad" style="padding:28px 32px 24px 32px;">
              {sections_html}
            </td>
          </tr>

          <!-- Clean Action Area -->
          <tr>
            <td class="body-pad" style="padding:0 32px 30px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="border-top:1px solid #E2E8F0; padding-top:22px;" align="left" valign="middle">
                    <p style="margin:0 0 14px 0; font-size:13px; line-height:1.5; color:#475569;">
                      Puedes revisar el incidente y solucionarlo en 1 clic con el <strong style="color:#004A8C;">Asistente IA</strong> dentro del Centro de Monitoreo.
                    </p>
                    <table role="presentation" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding-right:12px;">
                          <a href="{html.escape(DASHBOARD_URL)}" style="display:inline-block; background-color:#0066CC; background-image:linear-gradient(135deg, #0078D4 0%, #004A8C 100%); color:#FFFFFF; text-decoration:none; font-size:13.5px; font-weight:700; padding:12px 22px; border-radius:10px; letter-spacing:0.1px;">
                            Abrir Centro de Monitoreo &rarr;
                          </a>
                        </td>
                        <td>
                          <a href="{html.escape(PORTAL_URL)}" style="display:inline-block; border:1px solid #CBD5E1; color:#334155; text-decoration:none; font-size:13px; font-weight:600; padding:11px 18px; border-radius:10px;">
                            Portal Cineplanet
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Minimalist Signature Footer -->
          <tr>
            <td style="padding:18px 32px 22px 32px; border-top:1px solid #E2E8F0; font-size:11.5px; line-height:1.55; color:#64748B;">
              <strong style="color:#475569;">Azure Communication Services</strong> &middot; Cineplanet Lima Observability<br />
              Reporte consolidado único enviado directamente desde Azure para evitar alertas duplicadas.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""

    plain_lines.append(f"Centro de Monitoreo en vivo: {DASHBOARD_URL}")
    plain_lines.append(f"Portal Cineplanet: {PORTAL_URL}")
    plain_body = "\n".join(line for line in plain_lines if line is not None)
    return subject, plain_body, html_body


def send_via_acs_email(subject: str, plain_body: str, html_body: str) -> dict:
    if not (ACS_ENDPOINT and ACS_ACCESS_KEY and ACS_SENDER_ADDRESS and ALERT_EMAIL_TO):
        raise RuntimeError("Faltan variables ACS_ENDPOINT / ACS_ACCESS_KEY / ACS_SENDER_ADDRESS / ALERT_EMAIL_TO")

    path_and_query = f"/emails:send?api-version={API_VERSION}"
    full_url = f"{ACS_ENDPOINT}{path_and_query}"
    parsed = urllib.parse.urlparse(full_url)
    host = parsed.netloc

    body_obj = {
        "senderAddress": ACS_SENDER_ADDRESS,
        "content": {
            "subject": subject,
            "plainText": plain_body,
            "html": html_body,
        },
        "recipients": {
            "to": [{"address": addr.strip()} for addr in ALERT_EMAIL_TO.split(",") if addr.strip()],
        },
    }
    body_bytes = json.dumps(body_obj).encode("utf-8")

    # Official Azure Communication Services HMAC-SHA256 signing
    date_header = email.utils.formatdate(usegmt=True)
    content_hash = base64.b64encode(hashlib.sha256(body_bytes).digest()).decode("utf-8")
    string_to_sign = f"POST\n{path_and_query}\n{date_header};{host};{content_hash}"
    decoded_key = base64.b64decode(ACS_ACCESS_KEY)
    signature = base64.b64encode(
        hmac.new(decoded_key, string_to_sign.encode("utf-8"), hashlib.sha256).digest()
    ).decode("utf-8")

    headers = {
        "Content-Type": "application/json",
        "x-ms-date": date_header,
        "x-ms-content-sha256": content_hash,
        "Authorization": f"HMAC-SHA256 SignedHeaders=x-ms-date;host;x-ms-content-sha256&Signature={signature}",
    }

    req = urllib.request.Request(full_url, data=body_bytes, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=20) as resp:
        resp_body = resp.read().decode("utf-8")
        return {"status": resp.status, "body": json.loads(resp_body) if resp_body else {}}


def load_sent_history() -> list[dict]:
    with HISTORY_LOCK:
        try:
            if os.path.exists(HISTORY_FILE):
                with open(HISTORY_FILE, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if isinstance(data, list):
                        return data
        except Exception:
            pass
        return []


def record_sent_email(payload: dict, subject: str, acs_result: dict) -> dict:
    firing = [a for a in (payload.get("alerts") or []) if a.get("status") == "firing"]
    firing.sort(key=lambda a: SEVERITY_RANK.get(((a.get("labels") or {}).get("severidad") or "P2").upper(), 9))
    top = firing[0] if firing else {}
    top_lbl = top.get("labels") or {}
    top_ann = top.get("annotations") or {}

    now_utc = datetime.datetime.now(datetime.timezone.utc)
    now_lima = now_utc.astimezone(LIMA_TZ)
    recipients = [addr.strip() for addr in ALERT_EMAIL_TO.split(",") if addr.strip()]
    acs_id = (acs_result.get("body") or {}).get("id") or f"mail-{int(now_utc.timestamp())}"

    entry = {
        "id": acs_id,
        "sent_at_lima": now_lima.strftime("%d/%m/%Y · %I:%M:%S %p"),
        "sent_at_iso": now_utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "subject": subject,
        "title": top_ann.get("titulo") or subject.replace("[Azure · Cineplanet Lima] ", ""),
        "summary": top_ann.get("resumen") or top_ann.get("descripcion") or "",
        "severity": (top_lbl.get("severidad") or "P2").upper(),
        "alerts_count": len(firing) or 1,
        "alert_names": [(a.get("labels") or {}).get("alertname", "") for a in firing if (a.get("labels") or {}).get("alertname")],
        "recipients": recipients,
        "sender_name": "Azure Monitor",
        "sender_address": ACS_SENDER_ADDRESS,
        "acs_status": acs_result.get("status", 202),
    }

    with HISTORY_LOCK:
        items = []
        try:
            if os.path.exists(HISTORY_FILE):
                with open(HISTORY_FILE, "r", encoding="utf-8") as f:
                    loaded = json.load(f)
                    if isinstance(loaded, list):
                        items = loaded
        except Exception:
            items = []
        items.insert(0, entry)
        items = items[:50]
        try:
            os.makedirs(os.path.dirname(HISTORY_FILE), exist_ok=True)
            with open(HISTORY_FILE, "w", encoding="utf-8") as f:
                json.dump(items, f, ensure_ascii=False, indent=2)
        except Exception as exc:
            log.warning("Could not persist sent email history: %s", exc)
    return entry


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:
        log.info(format, *args)

    def _send_json(self, code: int, data: dict) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self) -> None:
        path = urllib.parse.urlparse(self.path).path
        if path == "/health":
            self._send_json(
                200,
                {
                    "status": "ok",
                    "service": "cineplanet-acs-mailer",
                    "sender": ACS_SENDER_ADDRESS,
                    "configured": bool(ACS_ENDPOINT and ACS_ACCESS_KEY and ACS_SENDER_ADDRESS and ALERT_EMAIL_TO),
                },
            )
            return
        if path == "/history":
            items = load_sent_history()
            self._send_json(
                200,
                {
                    "sender_name": "Azure Monitor",
                    "sender_address": ACS_SENDER_ADDRESS,
                    "recipients": [addr.strip() for addr in ALERT_EMAIL_TO.split(",") if addr.strip()],
                    "total": len(items),
                    "emails": items,
                },
            )
            return
        self._send_json(404, {"error": "not found"})

    def do_POST(self) -> None:
        path = urllib.parse.urlparse(self.path).path
        if path != "/webhook":
            self._send_json(404, {"error": "not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length)
            payload = json.loads(raw.decode("utf-8"))
            subject, plain_body, html_body = build_email_content(payload)
            if not subject:
                log.info("Ignored webhook with 0 firing alerts")
                self._send_json(200, {"status": "ignored", "reason": "no_firing_alerts"})
                return

            result = send_via_acs_email(subject, plain_body, html_body)
            record_sent_email(payload, subject, result)
            log.info("Email sent via Azure ACS: subject=%r status=%s id=%s", subject, result["status"], result["body"].get("id"))
            self._send_json(200, {"status": "sent", "acs": result})
        except urllib.error.HTTPError as e:
            err_text = e.read().decode("utf-8", errors="replace")
            log.error("Azure ACS HTTP %s: %s", e.code, err_text)
            self._send_json(502, {"error": f"ACS HTTP {e.code}", "detail": err_text})
        except Exception as e:
            log.exception("Failed to send ACS email")
            self._send_json(500, {"error": str(e)})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", 8090), Handler)
    log.info("cineplanet-acs-mailer listening on :8090 (sender=%s)", ACS_SENDER_ADDRESS)
    server.serve_forever()
