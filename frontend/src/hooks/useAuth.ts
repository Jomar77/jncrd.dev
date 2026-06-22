import { useState } from 'react';
import { useToast } from '@chakra-ui/react';

function resolveApiUrl(): string {
  const envUrl = import.meta.env.VITE_API_URL as string | undefined;
  if (envUrl) return envUrl;

  if (import.meta.env.PROD) {
    console.error(
      '[jncrd.dev] VITE_API_URL is not set. ' +
        'Set it in Vercel Dashboard → Settings → Environment Variables. ' +
        'Falling back to localhost — the real chatbot will NOT work in production.',
    );
  }
  return 'http://localhost:8000/api';
}

export const API_URL = resolveApiUrl();

const storedToken = localStorage.getItem('jncrd_token');
const storedEmail = localStorage.getItem('jncrd_email');
const storedQuestionsRemaining = localStorage.getItem('jncrd_questions_remaining');
const storedIsVerified = localStorage.getItem('jncrd_is_verified');

export function useAuth(onBackupMode: () => void) {
  const [email, setEmail] = useState(storedEmail ?? '');
  const [isVerified, setIsVerified] = useState(storedIsVerified === 'true');
  const [token, setToken] = useState<string | null>(storedToken);
  const [questionsRemaining, setQuestionsRemaining] = useState(
    storedQuestionsRemaining !== null ? parseInt(storedQuestionsRemaining, 10) : 3
  );
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const toast = useToast();

  const updateQuestionsRemaining = (n: number) => {
    setQuestionsRemaining(n);
    localStorage.setItem('jncrd_questions_remaining', String(n));
  };

  const escalateToBackupMode = () => {
    onBackupMode();
    setIsVerified(true);
  };

  const handleRequestOtp = async () => {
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
        toast({ title: 'OTP Sent!', description: 'Check your email.', status: 'success', duration: 3000 });
      } else {
        const error = await res.json();
        let errMsg = 'Failed to send OTP';
        if (typeof error.detail === 'string') errMsg = error.detail;
        else if (Array.isArray(error.detail)) errMsg = error.detail[0].msg;
        toast({ title: 'Error', description: errMsg, status: 'error' });
      }
    } catch (err) {
      console.warn('Auth request failed. Switching to local backup chatbot.', err);
      escalateToBackupMode();
      toast({
        title: 'Backend Unreachable',
        description: 'Switched to local backup chatbot. Verification bypassed!',
        status: 'info',
        duration: 5000,
        isClosable: true,
      });
    }
    setIsAuthLoading(false);
  };

  const handleVerifyOtp = async () => {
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
        const remaining = data.questions_remaining !== undefined ? data.questions_remaining : questionsRemaining;
        updateQuestionsRemaining(remaining);
        setIsVerified(true);

        localStorage.setItem('jncrd_token', data.access_token);
        localStorage.setItem('jncrd_email', email);
        localStorage.setItem('jncrd_is_verified', 'true');
        localStorage.setItem('jncrd_questions_remaining', String(remaining));

        toast({ title: 'Verified!', description: 'You can now chat with the AI.', status: 'success', duration: 3000 });
      } else {
        const error = await res.json();
        let errMsg = 'Invalid OTP';
        if (typeof error.detail === 'string') errMsg = error.detail;
        else if (Array.isArray(error.detail)) errMsg = error.detail[0].msg;
        toast({ title: 'Error', description: errMsg, status: 'error' });
      }
    } catch (err) {
      console.warn('OTP verification failed. Switching to local backup chatbot.', err);
      escalateToBackupMode();
      toast({
        title: 'Backend Unreachable',
        description: 'Switched to local backup chatbot. Verification bypassed!',
        status: 'info',
        duration: 5000,
        isClosable: true,
      });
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
