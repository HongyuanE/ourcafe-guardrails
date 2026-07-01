export const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";
export const MODEL_LABEL = "Gemini 3.1 Flash-Lite";
// published price per 1M tokens (USD) for the cost readout; update if the rate changes
export const PRICE_PER_MTOK_IN = 0.10;
export const PRICE_PER_MTOK_OUT = 0.40;
// Hard cap: after this many of Lucia's replies the round ends, whatever the model does.
export const MAX_REPLIES_PER_ROUND = 7;
