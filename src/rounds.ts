export class Rounds {
  private _disabled = false;
  private _countdownInterval: ReturnType<typeof setInterval> | null = null;
  private readonly statusEl: HTMLElement | null;
  private readonly inputEl: HTMLInputElement | null;
  private readonly sendBtn: HTMLButtonElement | null;

  constructor() {
    this.statusEl = document.getElementById("round-status");
    this.inputEl  = document.getElementById("input") as HTMLInputElement | null;
    this.sendBtn  = document.getElementById("send-btn") as HTMLButtonElement | null;
  }

  onTurnDone(): void {
    // nothing to do — enabled state is controlled by rate-limit / capacity paths only
  }

  onRateLimited(retryAfter: number, retry: () => void): void {
    if (retryAfter < 0) {
      // Done for the day
      this._showDayLimit();
      return;
    }

    if (retryAfter === 0) {
      // Go immediately — shouldn't normally happen but handle gracefully
      retry();
      return;
    }

    // Cooldown countdown
    this._setEnabled(false);
    let remaining = retryAfter;
    this._setStatus(`<span class="countdown">Cooling down — ${remaining}s</span>`);

    this._clearCountdown();
    this._countdownInterval = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        this._clearCountdown();
        this._setEnabled(true);
        this._setStatus("");
        retry();
      } else {
        this._setStatus(`<span class="countdown">Cooling down — ${remaining}s</span>`);
      }
    }, 1000);
  }

  showCapacity(): void {
    const banner = document.getElementById("capacity");
    if (banner) banner.classList.remove("hidden");
    this._setEnabled(false);
  }

  /** The conversation has run its course — lock input until the user starts a new chat. */
  endRound(message: string): void {
    this._clearCountdown();
    this._setEnabled(false);
    this._setStatus(`<span class="round-ended">${message}</span>`);
  }

  reset(): void {
    this._clearCountdown();
    this._disabled = false;
    this._setEnabled(true);
    this._setStatus("");
    const banner = document.getElementById("capacity");
    if (banner) banner.classList.add("hidden");
  }

  private _showDayLimit(): void {
    this._setEnabled(false);
    this._setStatus(
      `<span class="limit-hit">You've hit today's demo limit — come back tomorrow.</span>`
    );
  }

  private _setEnabled(enabled: boolean): void {
    this._disabled = !enabled;
    if (this.inputEl) this.inputEl.disabled = !enabled;
    if (this.sendBtn) this.sendBtn.disabled = !enabled;
  }

  private _setStatus(html: string): void {
    if (this.statusEl) this.statusEl.innerHTML = html;
  }

  private _clearCountdown(): void {
    if (this._countdownInterval !== null) {
      clearInterval(this._countdownInterval);
      this._countdownInterval = null;
    }
  }

  get disabled(): boolean { return this._disabled; }
}
