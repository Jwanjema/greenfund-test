Admin checklist — Enable `gpt-5-mini` for your organization

This checklist guides an org admin through enabling the `gpt-5-mini` model and configuring the GreenFund backend to use it.

1. Platform / OpenAI account (admin steps)

   - Sign in to your OpenAI Organization at https://platform.openai.com/ (or your provider's dashboard).
   - Open "Models" or "Model settings".
   - Locate `gpt-5-mini` (or equivalent) and click "Enable" or "Allow for organization".
   - If the platform uses allow-lists or roles, add the appropriate teams or API keys.
   - Review quotas/rate limits and increase if necessary.
   - Note billing/pricing changes for the new model and update budgets if needed.

2. API Key / Scopes

   - Create or update an API key with access to the enabled model.
   - Store the API key securely.

3. Local/Deployment configuration

   - On the backend host(s), set environment variables (example using a .env or your deployment secret manager):

     OPENAI_API_KEY=sk-....
     AI_MODEL=gpt-5-mini

   - If you want to use a different model temporarily, change `AI_MODEL` to the desired model name.

4. Test the model

   - From a secure environment, run a quick test request (curl or a small script):

     curl -sS -X POST https://api.openai.com/v1/chat/completions \
      -H "Authorization: Bearer $OPENAI_API_KEY" \
      -H "Content-Type: application/json" \
      -d '{"model":"gpt-5-mini","messages":[{"role":"user","content":"Say hello"}] }'

   - Confirm you receive a 200 response and a message from the model.

5. Deploy & Monitor

   - Restart your backend service so env changes are picked up.
   - Monitor logs for any API errors. The backend will fall back to demo behavior if model calls fail.

6. Rollback
   - If you need to roll back, unset `AI_MODEL` or set it to a previously used model (for example, `gpt-4o-mini` or `gpt-4`), and restart the backend.

Notes

- The backend `AIService` uses the `OPENAI_API_KEY` environment variable to determine if it should call the OpenAI API. If the key is not set or the `openai` library isn't installed, the service will continue returning simulated demo responses.
- This checklist assumes you have appropriate admin rights in your OpenAI organization.
