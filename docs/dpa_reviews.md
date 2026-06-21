# Third-Party Data Processing Agreements (DPA) Review

As part of GDPR Phase 1 compliance, we must ensure that our third-party subprocessors adequately protect the personal data we share with them.

## 1. OpenAI (Text Embeddings & Chat Completion)
*   **Role:** Subprocessor. Receives chunked resume data and user queries.
*   **Data Usage Policy:** According to OpenAI's API data privacy policies, data submitted via the API is **not** used to train their models.
*   **Action Required:**
    *   Verify that the organization account is on a standard paid API tier.
    *   Execute the official Data Processing Addendum (DPA) provided in the OpenAI Trust Portal or organization settings to legitimize the transfer of EU data.

## 2. Resend (Email Delivery)
*   **Role:** Subprocessor. Receives visitor email addresses and OTP codes.
*   **Data Usage Policy:** Resend acts as a data processor for the purpose of transmitting transactional emails. They implement standard security measures to protect data in transit.
*   **Action Required:**
    *   Review and execute Resend's standard DPA (available via their compliance/legal page).
    *   Ensure logging levels in Resend do not unnecessarily retain or expose sensitive user interactions indefinitely.
