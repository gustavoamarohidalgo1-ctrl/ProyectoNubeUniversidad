export interface ChatSuggestedAction {
  action_id: string;
  label: string;
  reason: string;
}

export interface ChatTurnPayload {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiChatResponse {
  reply: string;
  quick_replies: string[];
  suggested_action: ChatSuggestedAction | null;
  timestamp_lima: string;
  duracion_ms: number;
}

export class ChatRequestRejected extends Error {}

export interface QuickHealthSnapshot {
  api_online: boolean;
  errores_5xx_pct: number;
  containers_up: number;
  containers_total: number;
  api_status: string;
  pagos_status: string;
  web_status: string;
}

export interface RemediationResponse {
  ok: boolean;
  action_id: string;
  is_stop_action?: boolean;
  label: string;
  target: string;
  message: string;
  verified_healthy: boolean;
  before: QuickHealthSnapshot;
  after: QuickHealthSnapshot;
  duration_ms: number;
  timestamp_lima: string;
}

export async function fetchAiHealth(): Promise<boolean> {
  try {
    const res = await fetch('/ai/health', { cache: 'no-store' });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.configured);
  } catch {
    return false;
  }
}

export async function sendAiChat(params: {
  messages: ChatTurnPayload[];
  alertname?: string;
  image_data_url?: string;
}, signal: AbortSignal): Promise<AiChatResponse> {
  const res = await fetch('/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    signal,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 422) {
    throw new ChatRequestRejected(data?.error || 'El asistente no puede responder a esta consulta.');
  }
  if (!res.ok) {
    throw new Error(data?.error || 'No pude responder en este momento, intenta de nuevo.');
  }
  if (typeof data?.reply !== 'string' || !data.reply.trim()) {
    throw new Error('El servicio devolvió una respuesta vacía.');
  }
  return data as AiChatResponse;
}

export async function executeSafeAction(params: {
  action_id: string;
  reason?: string;
}, operatorToken: string): Promise<RemediationResponse> {
  const res = await fetch('/ai/remediate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${operatorToken}` },
    body: JSON.stringify(params),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo aplicar la acción en este momento.');
  }
  return data as RemediationResponse;
}
