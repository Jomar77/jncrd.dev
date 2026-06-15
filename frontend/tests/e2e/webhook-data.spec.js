import { test, expect } from '@playwright/test';
import { Client } from 'pg';
import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend .env
dotenv.config({ path: path.resolve(__dirname, '../../../backend/.env') });

test.describe('Webhook Data Sync & Retrieval', () => {
  test('syncs data via webhook and queries it via chat', async ({ request }) => {
    const backendUrl = 'http://127.0.0.1:8000/api';
    const secret = process.env.WEBHOOK_SECRET || 'test_secret_for_local_dev';
    const timestamp = Math.floor(Date.now() / 1000).toString();
    
    // 1. Create Webhook Payload with unique identifiers
    const uniqueJobTitle = `Galactic Integration Specialist ${Date.now()}`;
    const payload = {
      version: 1,
      data: {
        profile: {
          name: "Webhook Tester",
          jobTitle: uniqueJobTitle,
          summary: "Expert in interdimensional webhooks.",
          avoidIndustries: ["Boring Inc"],
          workType: "Remote"
        },
        workHistory: [],
        achievements: [],
        techDepths: [],
        softSkills: [],
        interviewStories: [],
        skillProfiles: []
      }
    };

    const bodyStr = JSON.stringify(payload);
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(bodyStr);
    const signature = `sha256=${hmac.digest('hex')}`;

    // 2. Send Webhook to inject data
    const syncRes = await request.post(`${backendUrl}/sync/resume`, {
      headers: {
        'Content-Type': 'application/json',
        'x-webhook-signature': signature,
        'x-webhook-timestamp': timestamp,
      },
      data: bodyStr
    });
    
    expect(syncRes.ok()).toBeTruthy();

    // 3. Request OTP for Authentication
    const email = `test_${Date.now()}@example.com`;
    const otpRes = await request.post(`${backendUrl}/auth/request-otp`, {
      data: { email }
    });
    expect(otpRes.ok()).toBeTruthy();

    // Wait a brief moment to ensure DB transaction commits
    await new Promise(r => setTimeout(r, 500));

    // 4. Fetch OTP directly from the test Database
    const dbUrl = process.env.DATABASE_URL || 'postgresql://user:password@127.0.0.1:5433/dbname';
    const client = new Client({ connectionString: dbUrl });
    await client.connect();
    
    const res = await client.query(`
      SELECT otp_code FROM chatbot_otps 
      WHERE email = $1 
      ORDER BY created_at DESC LIMIT 1
    `, [email]);
    
    await client.end();
    
    const otpCode = res.rows[0]?.otp_code;
    expect(otpCode).toBeDefined();

    // 5. Verify OTP
    const verifyRes = await request.post(`${backendUrl}/auth/verify-otp`, {
      data: { email, otp_code: otpCode }
    });
    expect(verifyRes.ok()).toBeTruthy();
    
    const verifyData = await verifyRes.json();
    const token = verifyData.access_token;
    expect(token).toBeDefined();

    // 6. Ask Question to verify RAG returns the synced data
    // Increase timeout for AI response
    test.setTimeout(60000); 

    const chatRes = await request.post(`${backendUrl}/chat/ask`, {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      data: { question: "What is the exact job title of Webhook Tester?" }
    });
    expect(chatRes.ok()).toBeTruthy();
    
    const chatData = await chatRes.json();
    // The AI should respond mentioning our highly unique job title
    expect(chatData.answer).toContain('Galactic Integration Specialist');
  });
});
