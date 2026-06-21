import { useState } from 'react';

// Read persisted auth state from localStorage
const storedToken = localStorage.getItem('jncrd_token');
const storedEmail = localStorage.getItem('jncrd_email');
const storedQuestionsRemaining = localStorage.getItem('jncrd_questions_remaining');
const storedIsVerified = localStorage.getItem('jncrd_is_verified');

export function useAuth(API_URL: string) {
  const [email, setEmail] = useState(storedEmail ?? '');
  const [isVerified, setIsVerified] = useState(storedIsVerified === 'true');
  const [token, setToken] = useState<string | null>(storedToken);
  const [questionsRemaining, setQuestionsRemaining] = useState(
    storedQuestionsRemaining !== null ? parseInt(storedQuestionsRemaining, 10) : 3
  );
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  /**
   * Wrapper that also persists questionsRemaining to localStorage
   * so the count survives page refresh.
   */
  const updateQuestionsRemaining = (n: number) => {
    setQuestionsRemaining(n);
    localStorage.setItem('jncrd_questions_remaining', String(n));
  };

  /**
   * Escalate to backup/local bot mode — ephemeral, NOT persisted.
   */
  const escalateToBackupMode = () => {
    setIsVerified(true);
    // Intentionally not writing to localStorage — backup mode is ephemeral.
  };

  const handleRequestOtp = async (
    onSuccess: () => void,
    onError: (msg: string) => void,
    onBackendDown: () => void
  ) => {
    if (!email) return;
    setIsAuthLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setOtpSent(true);
        onSuccess();
      } else {
        const error = await res.json();
        let errMsg = 'Failed to send OTP';
        if (typeof error.detail === 'string') errMsg = error.detail;
        else if (Array.isArray(error.detail)) errMsg = error.detail[0].msg;
        onError(errMsg);
      }
    } catch (err) {
      console.warn('Auth request failed. Switching to local backup chatbot.', err);
      onBackendDown();
    }
    setIsAuthLoading(false);
  };

  const handleVerifyOtp = async (
    onSuccess: () => void,
    onError: (msg: string) => void,
    onBackendDown: () => void
  ) => {
    if (!otpCode) return;
    setIsAuthLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp_code: otpCode }),
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.access_token);
        const remaining =
          data.questions_remaining !== undefined
            ? data.questions_remaining
            : questionsRemaining;
        updateQuestionsRemaining(remaining);
        setIsVerified(true);

        // Persist auth state to survive page refresh
        localStorage.setItem('jncrd_token', data.access_token);
        localStorage.setItem('jncrd_email', email);
        localStorage.setItem('jncrd_is_verified', 'true');
        localStorage.setItem('jncrd_questions_remaining', String(remaining));

        onSuccess();
      } else {
        const error = await res.json();
        let errMsg = 'Invalid OTP';
        if (typeof error.detail === 'string') errMsg = error.detail;
        else if (Array.isArray(error.detail)) errMsg = error.detail[0].msg;
        onError(errMsg);
      }
    } catch (err) {
      console.warn('OTP verification failed. Switching to local backup chatbot.', err);
      onBackendDown();
    }
    setIsAuthLoading(false);
  };

  return {
    email,
    setEmail,
    otpSent,
    otpCode,
    setOtpCode,
    isVerified,
    setIsVerified,
    token,
    questionsRemaining,
    setQuestionsRemaining: updateQuestionsRemaining,
    isAuthLoading,
    escalateToBackupMode,
    handleRequestOtp,
    handleVerifyOtp,
  };
}
