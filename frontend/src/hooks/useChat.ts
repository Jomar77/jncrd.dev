import { useState, useEffect, useRef } from 'react';
import { getSemanticBackupResponse } from '@/lib/backupBot';
import { API_URL } from '@/hooks/useAuth';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface UseChatOptions {
  token: string | null;
  isVerified: boolean;
  questionsRemaining: number;
  setQuestionsRemaining: (n: number) => void;
  onBackupMode: () => void;
}

export interface UseChatResult {
  messages: Message[];
  input: string;
  setInput: (v: string) => void;
  isTyping: boolean;
  showWelcome: boolean;
  isBackendDown: boolean;
  isBackendBusy: boolean;
  inputRef: React.RefObject<HTMLInputElement>;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  handleSend: (text?: string) => Promise<void>;
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

// 429 and 5xx mean the API answered but can't serve right now: stay on the real chat.
export const BUSY_MESSAGE = 'The assistant is busy, try again shortly.';
const isBusyStatus = (status: number) => status === 429 || status >= 500;

export function useChat({
  token,
  isVerified,
  questionsRemaining,
  setQuestionsRemaining,
  onBackupMode,
}: UseChatOptions): UseChatResult {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);

  // FORCE_BACKUP_BOT: explicit override wins; otherwise default to false (real AI)
  const forceBackupBot = import.meta.env.VITE_USE_BACKUP_BOT === 'true';

  // isBackendDown starts as false — only flips after a failed health check or API call
  const [isBackendDown, setIsBackendDown] = useState(forceBackupBot);
  // The API answered with 429 or 5xx: keep the real chat, but say it's busy.
  const [isBackendBusy, setIsBackendBusy] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  // Health-check the backend on mount.
  // If FORCE_BACKUP_BOT is set, skip the check and stay in backup mode.
  useEffect(() => {
    if (forceBackupBot) return;

    // Skip health check in Playwright / testMode — e2e tests mock the API directly
    const isTestEnv = navigator.webdriver || window.location.search.includes('testMode=true');
    if (isTestEnv) return;

    const checkBackend = async () => {
      try {
        // Switch to /health/live once the API has it (#9).
        const res = await fetch(`${API_URL}/health`);
        // Any HTTP answer means the API is reachable; only a network failure means down.
        // A 5xx without CORS headers (some proxy errors) still throws here and falls back.
        setIsBackendDown(false);
        setIsBackendBusy(isBusyStatus(res.status));
      } catch (err) {
        console.warn('Backend is not available. Enabling local backup bot.', err);
        setIsBackendDown(true);
        onBackupMode(); // inform parent (auth hook) to skip verification
      }
    };
    void checkBackend();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = async (text?: string) => {
    const message = text ?? input.trim();
    if (!message) return;
    if (!isBackendDown && !forceBackupBot && questionsRemaining <= 0) return;

    if (!isVerified) return; // AuthGate should prevent this, but guard anyway

    setShowWelcome(false);
    setMessages(prev => [...prev, { role: 'user', content: message }]);
    setInput('');
    setIsTyping(true);

    try {
      if (forceBackupBot || isBackendDown) {
        const backupResponse = getSemanticBackupResponse(message);
        setTimeout(() => {
          setMessages(prev => [...prev, { role: 'assistant', content: backupResponse }]);
          setIsTyping(false);
        }, 600);
        return;
      }

      const res = await fetch(`${API_URL}/chat/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question: message }),
      });

      // A proxy's 502/503 page may not be JSON; that's still an answer, not an outage.
      const data = await res.json().catch(() => ({})) as { answer?: string; detail?: string; questions_remaining?: number };

      if (res.ok) {
        setIsBackendBusy(false);
        setMessages(prev => [...prev, { role: 'assistant', content: data.answer ?? '' }]);
        if (data.questions_remaining !== undefined) setQuestionsRemaining(data.questions_remaining);
        setIsTyping(false);
      } else if (isBusyStatus(res.status)) {
        setIsBackendBusy(true);
        // Keep the API's own text (e.g. the daily budget message or an error ref); a rate
        // limit or a proxy page has none, so fall back to the generic busy text.
        const busyMsg = typeof data.detail === 'string' ? data.detail : BUSY_MESSAGE;
        setMessages(prev => [...prev, { role: 'assistant', content: `**Notice:** ${busyMsg}` }]);
        setIsTyping(false);
      } else {
        const errMsg = typeof data.detail === 'string' ? data.detail : 'An error occurred.';
        setMessages(prev => [...prev, { role: 'assistant', content: `**Notice:** ${errMsg}` }]);
        if (res.status === 403) setQuestionsRemaining(0);
        setIsTyping(false);
      }
    } catch (err) {
      console.warn('Chat API call failed. Falling back to local semantic chatbot.', err);
      setIsBackendDown(true);
      onBackupMode();
      const backupResponse = getSemanticBackupResponse(message);
      setMessages(prev => [...prev, { role: 'assistant', content: backupResponse }]);
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return {
    messages,
    input,
    setInput,
    isTyping,
    showWelcome,
    isBackendDown,
    isBackendBusy,
    inputRef,
    messagesEndRef,
    handleSend,
    handleKeyDown,
  };
}
