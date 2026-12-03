import { useCallback, useEffect, useRef, useState, type ChangeEvent, type ClipboardEvent } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  ChatRequestRejected,
  executeSafeAction,
  sendAiChat,
  type ChatSuggestedAction,
  type ChatTurnPayload,
} from '../../services/aiSreApi';

interface UiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
  time: string;
  quickReplies?: string[];
  suggestedAction?: ChatSuggestedAction | null;
  actionExecuted?: boolean;
}

interface FloatingAiAgentProps {
  dark: boolean;
  systemHealthy: boolean;
  activeAlertsCount: number;
  externalPrompt?: { text: string; alertName?: string; seq: number } | null;
  onActionCompleted?: () => void;
}

function nowTimeShort(): string {
  return new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
}

function buildWelcomeMessage(systemHealthy: boolean, activeAlertsCount: number): UiChatMessage {
  if (!systemHealthy && activeAlertsCount > 0) {
    return {
      id: 'welcome',
      role: 'assistant',
      content: `¡Hola! Noté ${activeAlertsCount} alerta(s) activa(s) en Cineplanet Lima. Si quieres, te explico qué está pasando o mándame una captura para revisarla juntos.`,
      time: nowTimeShort(),
      quickReplies: ['¿Qué está fallando?', '¿Cómo lo soluciono?', 'Revisar estado general'],
    };
  }
  return {
    id: 'welcome',
    role: 'assistant',
    content:
      '¡Hola! Soy tu asistente de Cineplanet Lima. Ahora mismo todo está funcionando bien y sin alertas. Puedes preguntarme lo que necesites o enviarme una imagen para explicártela.',
    time: nowTimeShort(),
    quickReplies: ['¿Cómo van las compras?', '¿Está sano el servidor?', '¿Qué puedes hacer por mí?'],
  };
}

/** Resize large screenshots cleanly on-device so uploads stay crisp, fast, and lightweight. */
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('El archivo debe ser una imagen (PNG, JPG o WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const maxSide = 1400;
        let { width, height } = img;
        if (width <= maxSide && height <= maxSide && file.size <= 900_000) {
          resolve(rawUrl);
          return;
        }
        const scale = Math.min(1, maxSide / Math.max(width, height));
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outType = file.type === 'image/png' && file.size < 1_500_000 ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outType, 0.86));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function FloatingAiAgent({
  dark,
  systemHealthy,
  activeAlertsCount,
  externalPrompt,
  onActionCompleted,
}: FloatingAiAgentProps) {
  const [open, setOpen] = useState(false);
  const [showBubbleHint, setShowBubbleHint] = useState(true);
  const [messages, setMessages] = useState<UiChatMessage[]>(() => [
    buildWelcomeMessage(systemHealthy, activeAlertsCount),
  ]);
  const [draft, setDraft] = useState('');
  const [pendingImage, setPendingImage] = useState<{ dataUrl: string; name: string } | null>(null);
  const [imageErr, setImageErr] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const operatorTokenInput = useRef<HTMLInputElement | null>(null);
  const [confirmMsgId, setConfirmMsgId] = useState<string | null>(null);
  const [runningActionMsgId, setRunningActionMsgId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatRequest = useRef<AbortController | null>(null);

  useEffect(() => () => {
    chatRequest.current?.abort();
    chatRequest.current = null;
  }, []);

  useEffect(() => {
    if (!open) return;
    const el = scrollRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, sending, open, pendingImage]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 140);
    }
  }, [open]);

  const attachSingleImage = useCallback(async (file: File) => {
    setImageErr(null);
    try {
      const dataUrl = await compressImageFile(file);
      setPendingImage({ dataUrl, name: file.name || 'captura.png' });
      window.setTimeout(() => inputRef.current?.focus(), 80);
    } catch (err) {
      setImageErr(err instanceof Error ? err.message : 'No se pudo cargar la imagen.');
    }
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      void attachSingleImage(file);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          void attachSingleImage(file);
          return;
        }
      }
    }
  };

  const sendMessage = useCallback(
    async (text: string, alertName?: string, attachedImage?: string) => {
      const imgUrl = attachedImage ?? pendingImage?.dataUrl;
      const clean = text.trim() || (imgUrl ? '¿Me explicas qué se ve en esta imagen?' : '');
      if (!clean || chatRequest.current) return;

      const request = new AbortController();
      chatRequest.current = request;
      const timeout = window.setTimeout(() => request.abort(), 90_000);

      const userMsg: UiChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: clean,
        imageUrl: imgUrl,
        time: nowTimeShort(),
      };

      const nextMessages = [...messages, userMsg];
      setMessages(nextMessages);
      setDraft('');
      setPendingImage(null);
      setImageErr(null);
      setSending(true);
      setConfirmMsgId(null);

      try {
        const historyPayload: ChatTurnPayload[] = nextMessages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const res = await sendAiChat({
          messages: historyPayload,
          alertname: alertName,
          image_data_url: imgUrl,
        }, request.signal);
        if (chatRequest.current !== request) return;

        const botMsg: UiChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          time: nowTimeShort(),
          quickReplies: res.quick_replies,
          suggestedAction: res.suggested_action,
        };
        setMessages((prev) => [...prev, botMsg]);
      } catch (err) {
        if (chatRequest.current !== request) return;
        let explanation = 'No pude conectarme en este momento. Puedes volver a enviar tu pregunta.';
        if (request.signal.aborted) {
          explanation = 'La consulta tardó demasiado. Puedes volver a enviar tu pregunta.';
        } else if (err instanceof ChatRequestRejected) {
          explanation = err.message;
        } else if (err instanceof Error) {
          explanation = `Tuve un problema para responder (${err.message}). Puedes volver a enviar tu pregunta.`;
        }
        const errMsg: UiChatMessage = {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: explanation,
          time: nowTimeShort(),
        };
        setMessages((prev) => [...prev, errMsg]);
        if (!(err instanceof ChatRequestRejected)) {
          setDraft(clean);
          if (imgUrl) setPendingImage({ dataUrl: imgUrl, name: pendingImage?.name || 'captura.png' });
        }
      } finally {
        window.clearTimeout(timeout);
        if (chatRequest.current === request) {
          chatRequest.current = null;
          setSending(false);
        }
      }
    },
    [messages, pendingImage],
  );

  useEffect(() => {
    if (externalPrompt && externalPrompt.seq > 0) {
      setOpen(true);
      setShowBubbleHint(false);
      void sendMessage(externalPrompt.text, externalPrompt.alertName, '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt?.seq]);

  const handleConfirmAction = async (msgId: string, action: ChatSuggestedAction) => {
    const token = operatorTokenInput.current?.value.trim();
    if (!token) {
      operatorTokenInput.current?.focus();
      return;
    }
    if (operatorTokenInput.current) operatorTokenInput.current.value = '';
    setRunningActionMsgId(msgId);
    try {
      const res = await executeSafeAction({
        action_id: action.action_id,
        reason: action.reason,
      }, token);
      const isStop = Boolean(res.is_stop_action || action.action_id.startsWith('stop_'));
      const followUpContent = isStop
        ? `¡Listo! ${res.message} Cuando quieras volver a levantarlo, solo dímelo.`
        : res.verified_healthy
          ? `¡Listo! Ya ejecuté «${res.label}» y verifiqué que la plataforma volvió a operar con normalidad (${res.after.errores_5xx_pct}% errores). ¿Te ayudo con algo más?`
          : `Apliqué «${res.label}», pero todavía conviene darle unos segundos y volver a revisar. ¿Quieres que verifique el estado otra vez?`;
      const followUpChips = isStop
        ? ['Levantar servicio ahora', '¿Ya saltó la alerta?']
        : ['Verificar estado ahora', 'Todo bien, gracias'];

      setMessages((prev) => [
        ...prev.map((m) => (m.id === msgId ? { ...m, actionExecuted: true } : m)),
        {
          id: `done-${Date.now()}`,
          role: 'assistant',
          content: followUpContent,
          time: nowTimeShort(),
          quickReplies: followUpChips,
        },
      ]);
      setConfirmMsgId(null);
      onActionCompleted?.();
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-act-${Date.now()}`,
          role: 'assistant',
          content: `No pude completar la acción (${err instanceof Error ? err.message : 'error inesperado'}). ¿Quieres que intentemos otra opción?`,
          time: nowTimeShort(),
          quickReplies: ['Revisar qué pasó'],
        },
      ]);
    } finally {
      setRunningActionMsgId(null);
    }
  };

  const handleResetChat = () => {
    chatRequest.current?.abort();
    chatRequest.current = null;
    setSending(false);
    setMessages([buildWelcomeMessage(systemHealthy, activeAlertsCount)]);
    setConfirmMsgId(null);
    setPendingImage(null);
    setImageErr(null);
    setDraft('');
  };

  const lastAssistantIdx = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant') return i;
    }
    return -1;
  })();

  const canSend = !sending && (Boolean(draft.trim()) || Boolean(pendingImage));

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Compact Conversational Floating Window */}
      {open && (
        <div
          className={`mb-3 flex h-[530px] max-h-[calc(100vh-110px)] w-[374px] max-w-[calc(100vw-28px)] flex-col overflow-hidden rounded-[24px] border shadow-2xl transition-all ${
            dark
              ? 'border-slate-700/90 bg-[#0F172A] text-slate-100 shadow-black/60'
              : 'border-slate-200/95 bg-white text-slate-900 shadow-slate-900/15'
          }`}
        >
          {/* Warm Friendly Header */}
          <div className="relative bg-gradient-to-r from-[#00356B] via-[#004A8C] to-[#0066CC] px-4 py-3.5 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur-xs">
                  <Sparkles className="h-4.5 w-4.5 text-white" />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#004A8C] ${
                      systemHealthy ? 'bg-emerald-400' : 'bg-rose-400 animate-pulse'
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[13.5px] font-extrabold leading-tight truncate">
                    Asistente Cineplanet
                  </p>
                  <p className="mt-0.5 text-[11px] text-sky-100/90 truncate">
                    {sending ? 'Observando y escribiendo…' : systemHealthy ? 'En línea · listo para conversar' : 'En línea · alerta detectada'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleResetChat}
                  title="Nueva conversación"
                  className="rounded-xl p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  title="Minimizar asistente"
                  className="rounded-xl p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Natural Conversation */}
          <div
            ref={scrollRef}
            className={`flex-1 space-y-3.5 overflow-y-auto px-4 py-4 ${
              dark ? 'bg-[#0B1220]' : 'bg-[#F8FAFD]'
            }`}
          >
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const showChips = !isUser && idx === lastAssistantIdx && !sending && (msg.quickReplies?.length ?? 0) > 0;
              const isConfirming = confirmMsgId === msg.id;
              const isRunning = runningActionMsgId === msg.id;

              return (
                <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                  <div className={`flex max-w-[88%] items-end gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                    {!isUser && (
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#004A8C] to-[#0078D4] text-white shadow-2xs">
                        <Sparkles className="h-3 w-3" />
                      </div>
                    )}
                    <div
                      className={`rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-2xs ${
                        isUser
                          ? 'rounded-br-md bg-[#004A8C] text-white'
                          : dark
                            ? 'rounded-bl-md border border-slate-800 bg-slate-900 text-slate-100'
                            : 'rounded-bl-md border border-slate-200/80 bg-white text-slate-800'
                      }`}
                    >
                      {msg.imageUrl && (
                        <div className="mb-2 overflow-hidden rounded-xl border border-white/20 bg-black/10">
                          <img
                            src={msg.imageUrl}
                            alt="Imagen compartida"
                            className="max-h-44 w-full object-cover"
                          />
                        </div>
                      )}
                      <p className="whitespace-pre-line">{msg.content}</p>

                      {/* Optional Safe Action Card INSIDE the chat only when relevant */}
                      {msg.suggestedAction && !msg.actionExecuted && (() => {
                        const isStop = msg.suggestedAction.action_id.startsWith('stop_');
                        return (
                          <div
                            className={`mt-3 rounded-xl border p-2.5 ${
                              isStop
                                ? dark
                                  ? 'border-rose-500/35 bg-rose-500/10'
                                  : 'border-rose-200 bg-rose-50/85'
                                : dark
                                  ? 'border-sky-500/30 bg-sky-500/10'
                                  : 'border-blue-100 bg-[#EFF6FF]/90'
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              <Wrench className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${isStop ? 'text-rose-600' : 'text-[#0052CC]'}`} />
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-[12px] font-bold ${
                                    isStop
                                      ? dark
                                        ? 'text-rose-200'
                                        : 'text-rose-900'
                                      : dark
                                        ? 'text-sky-200'
                                        : 'text-[#003B73]'
                                  }`}
                                >
                                  {msg.suggestedAction.label}
                                </p>
                                <p className={`mt-0.5 text-[11px] ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                                  {msg.suggestedAction.reason}
                                </p>
                              </div>
                            </div>

                            {isConfirming && (
                              <label className="mt-2 block text-xs">
                                Credencial de operador
                                <input ref={operatorTokenInput} type="password" autoComplete="off"
                                  className="mt-1 block w-full rounded border p-1" />
                              </label>
                            )}
                            <div className="mt-2.5 flex items-center gap-1.5">
                              {!isConfirming ? (
                                <button
                                  type="button"
                                  disabled={runningActionMsgId !== null}
                                  onClick={() => setConfirmMsgId(msg.id)}
                                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors disabled:opacity-50 ${
                                    isStop
                                      ? 'bg-rose-600 hover:bg-rose-700'
                                      : 'bg-[#004A8C] hover:bg-[#003B73]'
                                  }`}
                                >
                                  {isStop ? 'Detener servicio' : 'Aplicar solución'}
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    disabled={isRunning}
                                    onClick={() => void handleConfirmAction(msg.id, msg.suggestedAction!)}
                                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-white disabled:opacity-60 ${
                                      isStop
                                        ? 'bg-rose-600 hover:bg-rose-700'
                                        : 'bg-emerald-600 hover:bg-emerald-700'
                                    }`}
                                  >
                                    {isRunning ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <CheckCircle2 className="h-3 w-3" />
                                    )}
                                    {isRunning ? 'Ejecutando…' : isStop ? 'Sí, detener' : 'Sí, confirmar'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isRunning}
                                    onClick={() => setConfirmMsgId(null)}
                                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                                      dark
                                        ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                    }`}
                                  >
                                    Ahora no
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {msg.actionExecuted && (
                        <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Solución aplicada
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className={`mt-1 px-1 text-[10px] ${
                      dark ? 'text-slate-500' : 'text-slate-400'
                    } ${isUser ? '' : 'pl-8'}`}
                  >
                    {msg.time}
                  </span>

                  {/* Conversational Follow-up Quick Replies */}
                  {showChips && (
                    <div className="mt-2 flex flex-wrap gap-1.5 pl-8">
                      {msg.quickReplies!.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => void sendMessage(chip, undefined, '')}
                          className={`rounded-full border px-3 py-1 text-[11.5px] font-medium transition-all ${
                            dark
                              ? 'border-slate-700 bg-slate-900 text-sky-300 hover:border-sky-500/50 hover:bg-slate-800'
                              : 'border-blue-200/90 bg-white text-[#004A8C] shadow-2xs hover:border-[#004A8C] hover:bg-[#EFF6FF]'
                          }`}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Friendly Typing Bubble */}
            {sending && (
              <div className="flex items-end gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#004A8C] to-[#0078D4] text-white">
                  <Sparkles className="h-3 w-3" />
                </div>
                <div
                  className={`flex items-center gap-1.5 rounded-2xl rounded-bl-md border px-3.5 py-2.5 ${
                    dark ? 'border-slate-800 bg-slate-900' : 'border-slate-200/80 bg-white'
                  }`}
                >
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0078D4] [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0078D4] [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0078D4]" />
                </div>
              </div>
            )}
          </div>

          {/* Pending Single-Image Preview Bar */}
          {(pendingImage || imageErr) && (
            <div
              className={`border-t px-3.5 py-2 ${
                dark ? 'border-slate-800 bg-slate-900/90' : 'border-slate-200/80 bg-slate-50/90'
              }`}
            >
              {imageErr ? (
                <div className="flex items-center justify-between gap-2 text-[11.5px] text-rose-600">
                  <span>{imageErr}</span>
                  <button type="button" onClick={() => setImageErr(null)} className="p-0.5 hover:opacity-75">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                pendingImage && (
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={pendingImage.dataUrl}
                        alt="Vista previa"
                        className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 object-cover shadow-2xs"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-semibold">1 imagen adjunta</p>
                        <p className={`truncate text-[10.5px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                          Escribe tu pregunta o envíala directa
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPendingImage(null)}
                      title="Quitar imagen"
                      className={`rounded-full p-1 transition-colors ${
                        dark
                          ? 'text-slate-400 hover:bg-slate-800 hover:text-white'
                          : 'text-slate-400 hover:bg-slate-200/80 hover:text-slate-700'
                      }`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              )}
            </div>
          )}

          {/* Clean Message Composer with Single-Image Button + Paste Support */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(draft);
            }}
            className={`flex items-center gap-2 border-t px-3 py-2.5 ${
              dark ? 'border-slate-800 bg-[#0F172A]' : 'border-slate-200/80 bg-white'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={sending}
              onClick={() => fileInputRef.current?.click()}
              title={pendingImage ? 'Cambiar imagen adjunta' : 'Adjuntar 1 imagen o captura'}
              aria-label="Adjuntar una imagen"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors disabled:opacity-40 ${
                pendingImage
                  ? 'border-[#004A8C] bg-[#EFF6FF] text-[#004A8C]'
                  : dark
                    ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-sky-500 hover:text-sky-300'
                    : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-[#004A8C] hover:bg-[#EFF6FF] hover:text-[#004A8C]'
              }`}
            >
              <ImagePlus className="h-4 w-4" />
            </button>
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onPaste={handlePaste}
              disabled={sending}
              placeholder={pendingImage ? '¿Qué quieres que te explique?' : 'Escribe o pega una imagen…'}
              className={`flex-1 rounded-full border px-3.5 py-2 text-[13px] outline-none transition-colors ${
                dark
                  ? 'border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:border-sky-500'
                  : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-[#004A8C] focus:bg-white'
              }`}
            />
            <button
              type="submit"
              disabled={!canSend}
              aria-label="Enviar mensaje"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#004A8C] to-[#0066CC] text-white shadow-xs transition-all hover:brightness-110 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Subtle Proactive Greeting Bubble (when closed) */}
      {!open && showBubbleHint && (
        <div
          className={`mb-2.5 flex items-center gap-2 rounded-2xl rounded-br-sm border px-3.5 py-2 text-xs shadow-lg transition-all ${
            dark
              ? 'border-slate-700 bg-slate-900 text-slate-100'
              : 'border-slate-200/90 bg-white text-slate-700'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setShowBubbleHint(false);
            }}
            className="text-left leading-snug hover:text-[#004A8C]"
          >
            {!systemHealthy && activeAlertsCount > 0 ? (
              <span>
                <strong className="text-rose-600">¡Atención!</strong> Hay una alerta activa, ¿la vemos juntos?
              </span>
            ) : (
              <span>¿Todo claro o revisamos algo juntos? 👋</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowBubbleHint(false)}
            aria-label="Ocultar aviso"
            className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Little Friendly Floating Agent Button */}
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setShowBubbleHint(false);
        }}
        aria-label={open ? 'Cerrar asistente IA' : 'Abrir asistente IA'}
        className={`group relative flex items-center gap-2.5 rounded-full px-4 py-3 font-display text-xs font-bold text-white shadow-xl transition-all hover:scale-[1.03] active:scale-[0.98] ${
          !systemHealthy && activeAlertsCount > 0
            ? 'bg-gradient-to-r from-rose-600 to-[#E50246] shadow-rose-600/30'
            : 'bg-gradient-to-r from-[#003B73] via-[#004A8C] to-[#0066CC] shadow-[#004A8C]/30'
        }`}
      >
        <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
          {open ? <X className="h-3.5 w-3.5" /> : <MessageCircle className="h-3.5 w-3.5" />}
          {!open && (
            <span
              className={`absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#004A8C] ${
                systemHealthy ? 'bg-emerald-400' : 'bg-amber-300 animate-ping'
              }`}
            />
          )}
        </span>
        <span>{open ? 'Cerrar chat' : 'Asistente IA'}</span>
      </button>
    </div>
  );
}
