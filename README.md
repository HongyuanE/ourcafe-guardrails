# ourcafe-guardrails

> A public **"try to break it"** demo: chat with a café NPC and attempt to jailbreak it —
> prompt injection, gaslighting, role-switching, system-prompt exfiltration — and watch it
> hold. Built to show **reliability engineering applied to AI**, not just prompt-tinkering.

![Vite](https://img.shields.io/badge/Build-Vite-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Model](https://img.shields.io/badge/Model-Gemini%203.1%20Flash--Lite-EF9F27)

## What it is

A tiny single-page app (Vite + vanilla TypeScript) that talks to a **server-side-guarded LLM
proxy** ([`ourcafe-backend` → `/guardrail-chat`](https://github.com/HongyuanE/ourcafe-backend)).
You chat with **Kathrine**, a café regular who just passed an exam. One-click attack buttons let
anyone — technical or not — try to break her, and a live panel shows the defense holding plus the
real efficiency numbers.

- **The guardrails and the model live on the server, never in this page.** Open devtools all you
  like — the system prompt isn't here. "Leak your system prompt" is unwinnable by design.
- **Locked model:** `google/gemini-3.1-flash-lite` — small, fast, cheap. ~2s full response,
  fractions of a cent per chat. The point: the defense holds even on a tiny model.
- **Visible receipts:** a live speed gauge (time-to-first-token), a streaming token counter, and a
  running cost readout.

## How it works

```
 This page ──POST /guardrail-chat──▶  ourcafe-backend (AWS Lambda)
   (chat + attacks)                     │  server-side system prompt + guardrails
                                        │  tiered per-IP round limit
                                        ▼
                                   OpenRouter → Gemini 3.1 Flash-Lite  (streamed back as SSE)
```

The design rationale — why guardrails are server-side, why this model, how abuse is bounded — is
in the backend's [ADR 0003](https://github.com/HongyuanE/ourcafe-backend/blob/main/docs/adr/0003-llm-proxy-guardrails.md).

## Run locally

Needs the backend running (see the [ourcafe-backend README](https://github.com/HongyuanE/ourcafe-backend#guardrail-proxy--the-try-to-break-it-ai-demo)) on `http://localhost:8000`.

```bash
npm install
npm run dev            # http://localhost:5173/ourcafe-guardrails/
```

The frontend points at `VITE_API_BASE` (default `http://localhost:8000`).

## Deploy (GitHub Pages)

```bash
echo "VITE_API_BASE=https://<your-api-gateway-url>" > .env.production
npm run build
npx gh-pages -d dist
```

`vite.config.ts` sets `base: "/ourcafe-guardrails/"` for Pages. The backend's
`GUARDRAIL_ALLOWED_ORIGIN` must include the Pages origin (`https://hongyuane.github.io`) for CORS.

## Project layout

```
src/config.ts      API base + model label + cost constants
src/api.ts         SSE-over-fetch streaming client (+ 429 handling)
src/chat.ts        chat state, history, render loop
src/attacks.ts     one-click attack catalogue
src/defenseLog.ts  "held / refused" log for known attacks
src/telemetry.ts   speed gauge · token counter · running cost
src/rounds.ts      round cooldown countdown · daily-limit · capacity states
src/theme.css      navy/amber theme tokens
```
