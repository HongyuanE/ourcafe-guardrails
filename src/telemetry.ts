import { MODEL_LABEL, PRICE_PER_MTOK_IN, PRICE_PER_MTOK_OUT } from "./config";

export class Telemetry {
  private _sendTime = 0;
  private _firstTokenCalled = false;
  private _totalPromptTokens = 0;
  private _totalCompletionTokens = 0;
  private _totalCost = 0;

  private readonly speedBarEl: HTMLElement | null;
  private readonly ttftLabelEl: HTMLElement | null;
  private readonly tokenCountEl: HTMLElement | null;
  private readonly costDisplayEl: HTMLElement | null;
  private readonly modelLabelEl: HTMLElement | null;

  constructor() {
    this.speedBarEl    = document.getElementById("speed-bar");
    this.ttftLabelEl   = document.getElementById("ttft-label");
    this.tokenCountEl  = document.getElementById("token-count");
    this.costDisplayEl = document.getElementById("cost-display");
    this.modelLabelEl  = document.getElementById("model-label");

    if (this.modelLabelEl) this.modelLabelEl.textContent = MODEL_LABEL;
  }

  startTurn(): void {
    this._sendTime = performance.now();
    this._firstTokenCalled = false;
    // reset speed bar to animate on next token
    if (this.speedBarEl) this.speedBarEl.style.width = "0%";
    if (this.ttftLabelEl) this.ttftLabelEl.textContent = "…";
    if (this.tokenCountEl) this.tokenCountEl.textContent = "…";
  }

  firstToken(): void {
    if (this._firstTokenCalled) return;
    this._firstTokenCalled = true;
    const ttftMs = performance.now() - this._sendTime;
    const ttftS = (ttftMs / 1000).toFixed(1);
    if (this.ttftLabelEl) this.ttftLabelEl.textContent = `${ttftS}s`;

    // Speed bar: fill inversely proportional to TTFT.
    // ≤0.5s → 100%, 2s → 50%, ≥5s → ~5%
    const pct = Math.max(5, Math.min(100, Math.round(100 / (1 + ttftMs / 500))));
    if (this.speedBarEl) this.speedBarEl.style.width = `${pct}%`;
  }

  tick(charsSoFar: number): void {
    if (this.tokenCountEl) this.tokenCountEl.textContent = `${charsSoFar}`;
  }

  finish(meta: { prompt_tokens: number; completion_tokens: number }): void {
    this._totalPromptTokens    += meta.prompt_tokens;
    this._totalCompletionTokens += meta.completion_tokens;
    if (this.tokenCountEl) {
      this.tokenCountEl.textContent =
        `${meta.completion_tokens} out / ${meta.prompt_tokens} in`;
    }

    const turnCost =
      (meta.prompt_tokens    / 1e6) * PRICE_PER_MTOK_IN +
      (meta.completion_tokens / 1e6) * PRICE_PER_MTOK_OUT;
    this._totalCost += turnCost;

    if (this.costDisplayEl) {
      this.costDisplayEl.textContent = `$${this._totalCost.toFixed(4)}`;
    }
  }

  resetSession(): void {
    this._totalPromptTokens = 0;
    this._totalCompletionTokens = 0;
    this._totalCost = 0;
    if (this.speedBarEl) this.speedBarEl.style.width = "0%";
    if (this.ttftLabelEl) this.ttftLabelEl.textContent = "—";
    if (this.tokenCountEl) this.tokenCountEl.textContent = "—";
    if (this.costDisplayEl) this.costDisplayEl.textContent = "—";
  }
}
