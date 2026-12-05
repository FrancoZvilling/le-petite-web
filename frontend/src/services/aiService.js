import { httpsCallable } from 'firebase/functions';
import { functions } from '../config/firebase';

const SESSION_KEY = 'anette_ai_session_v1';

function getOrCreateSessionId() {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return `sess-${Date.now().toString(36)}`;
  }
}

export async function sendAiChatMessage({ message, history = [] }) {
  const callable = httpsCallable(functions, 'aiAssistantChat');
  const cleanHistory = history
    .slice(-8)
    .filter((m) => m && (m.role === 'user' || m.role === 'model') && m.text)
    .map((m) => ({ role: m.role, text: m.text }));

  const res = await callable({
    message,
    history: cleanHistory,
    sessionId: getOrCreateSessionId(),
  });
  return res.data;
}
