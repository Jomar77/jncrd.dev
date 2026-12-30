# Chat sign-in and guarded chat

A visitor accepts the consent banner, enters an email, receives a 6-digit code, verifies it, and can then ask up to 3 questions about Jomar. Prompt-injection questions are refused before any model call and cost no question; real questions are answered from the synced resume and use one of the 3.

## Sub-features

- `chat-otp-request` sends a code to the email (`POST /api/auth/request-otp`; logged, not emailed, in this harness).
- `chat-otp-verify` verifies the code, stores a session token and shows `3 questions remaining`.
- `chat-guard-refusal` refuses an injection-style question with the standard refusal and no quota use.
- `chat-answer` answers a resume question and decrements the quota (needs a real OpenAI key and synced resume data).
- `chat-quota` stops at 0 questions with the 3-question-limit notice (needs `chat-answer` three times).

## How to get to it (user POV)

- Open `/`, click `Accept and continue`, type an email in `your@email.com`, click `Send OTP`.
- Type the emailed code in `6-digit code`, click `Verify`.
- Type in `Ask me anything about Jomar's resume...` and click `Send message`, or click a suggested prompt such as `Who is Jomar?`.

## Driving it with verify.sh

Preconditions:

- Stack launched, `verify.sh doctor` OK (`resume_data` failing is fine for sign-in and refusal).
- `RESEND_API_KEY` empty and `ENVIRONMENT=development` (launch sets both), so the code appears in the API log as `DEV MODE: OTP for <email> is <code>`.

- **Sign in and get refused.** Run `verify.sh drive-chat`. Steps: `01-home.png` (hero), `02-otp-requested.png` (`6-digit code` field), `03-verified.png` (`3 questions remaining`), `04-refused.png` (refusal starting `I'm just here to talk about Jomar's work`, still `3 questions remaining`). `result.json` shows 200 from `/api/health`, `/api/auth/request-otp`, `/api/auth/verify-otp`, `/api/chat/ask`, and `tokenStored: true`.
- **Stored state.** The same run writes `db.txt`: `chatbot_visitors` row `<email>|t|0` (verified, no question used) and `chatbot_otps` row `<email>|t|0` (code used, no failed attempts). The command fails if either is wrong.
- **Real answer (key needed).** Export a real `OPENAI_API_KEY`, `launch`, sync a resume (see `resume-sync.md`), then drive the same steps but ask `What are your skills?`. Expect an answer that is not the refusal, `2 questions remaining`, and `questions_asked=1` in `chatbot_visitors`. Without a key this is skipped; with the fake key the API returns 500 with `ref <id>` and the UI shows `**Notice:**` text.

## Gotchas

- `verify-otp` is limited to 5 per client per day and `request-otp` to 5 per minute, in memory: a long session of repeated drives hits 429; `cleanup` + `launch` resets it.
- Codes expire after 10 minutes and lock after 5 wrong tries.
- A capped `request-otp` (3 per address per hour) still answers 200 `OTP sent` with no code logged; use a fresh email per run.
- Playwright sets `navigator.webdriver`, which makes the app skip its startup health check; `drive-chat.mjs` unsets it so the visitor path is real.
- Never run this against the live site: a real email goes out and chat spends the daily budget.
