# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: webhook-data.spec.js >> Webhook Data Sync & Retrieval >> syncs data via webhook and queries it via chat
- Location: tests\e2e\webhook-data.spec.js:15:3

# Error details

```
Error: apiRequestContext.post: connect ECONNREFUSED ::1:8000
Call log:
  - → POST http://localhost:8000/sync/resume
    - user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.7778.96 Safari/537.36
    - accept: */*
    - accept-encoding: gzip,deflate,br
    - Content-Type: application/json
    - x-webhook-signature: sha256=929149214f076cb9dddb5b3fefc3dce3136fd669b2eeb48a74103a6897334992
    - x-webhook-timestamp: 1781170663
    - content-length: 327

```