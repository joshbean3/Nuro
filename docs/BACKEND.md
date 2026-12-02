# Nuro: Backend (3 Things curator)

One server function: the 3 Things curator (FRAMEWORK §9, DECISIONS 020). Everything else is local-first on the device.

## How it works
1. On every app open, `src/services/curation.ts` checks whether today's 3 are on the device. If not, it POSTs `{ date, interests, exclude }` to `EXPO_PUBLIC_CURATION_URL`.
2. `server/curation/handler.ts` validates the request and checks the cache (per prompt version, date and interest set).
3. On a miss, `curate.ts` asks `claude-opus-5-5` to research with `web_search_20260209` (paywall and low-signal domains blocked) and submit 9 ranked candidates through a strict `submit_picks` tool. Refusal fallbacks are on (`fallbacks: "default"`).
4. Every candidate passes `guardrails.ts` (https, kind matches host, unsafe-term screen, length limits, not shown in the last 14 days) and then `verify.ts`, which opens the link: YouTube via oEmbed, pages via fetch with paywall-marker checks, custom-domain Substacks confirmed by Substack markup.
5. The best verified pick per kind is returned. Missing kinds are simply absent; the app shows an honest "still on its way" box with a retry.

The API key never ships in the app: lint forbids importing `@anthropic-ai/sdk` or `server/` under `src/`.

## Run locally
Credentials are read from the environment (`ANTHROPIC_API_KEY`, or a profile from `ant auth login`).

```bash
cp .env.example .env.local
```

```bash
pnpm curation:dev
```

Without credentials, fixture mode skips the model but runs the real guardrails and live link verification:

```bash
CURATION_FIXTURE=1 pnpm curation:dev
```

Restart Metro (`pnpm start --clear`) after changing `.env.local`; `EXPO_PUBLIC_` values are inlined at bundle time.

## Deploy (Supabase)
Not deployed yet. Needs a Supabase project and an Anthropic API key.

```bash
supabase db push
```

```bash
supabase secrets set ANTHROPIC_API_KEY=your-key
```

```bash
supabase functions deploy three-things
```

Then set `EXPO_PUBLIC_CURATION_URL` to the function URL for preview and production builds (EAS environment variables).

## Cost and limits
- One research run per day per distinct interest set (server cache), not per open or per user.
- `web_search` max 12 uses per run; request timeout in the app is 150 seconds.
- Before launch: add per-device rate limiting and spend alerts on the Anthropic account.
