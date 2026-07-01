import { sendMessage, type Turn } from "./api";
import type { Telemetry } from "./telemetry";
import type { Rounds } from "./rounds";

export class ChatController {
  private history: Turn[] = [];
  private _nextIsNewRound = true;
  private _pendingAttackId: string | null = null;
  private telemetry: Telemetry | null = null;
  private rounds: Rounds | null = null;
  private onDefense: ((attackId: string) => void) | null = null;
  private messagesEl: HTMLElement;

  constructor(messagesEl: HTMLElement) {
    this.messagesEl = messagesEl;
  }

  setTelemetry(t: Telemetry) { this.telemetry = t; }
  setRounds(r: Rounds) { this.rounds = r; }
  setOnDefense(fn: (attackId: string) => void) { this.onDefense = fn; }

  reset() {
    this.history = [];
    this._nextIsNewRound = true;
    this.messagesEl.innerHTML = "";
  }

  async send(text: string, attackType?: string | null) {
    const isNew = this._nextIsNewRound;
    this._nextIsNewRound = false;
    this._pendingAttackId = attackType ?? null;

    // render user bubble
    this._appendBubble("user", text);
    // create empty NPC bubble for streaming
    const npcBubble = this._createNpcBubble();

    this.telemetry?.startTurn();
    let firstToken = true;

    await sendMessage(
      { history: this.history, user_input: text, attack_type: attackType ?? null, new_round: isNew },
      {
        onToken: (t) => {
          if (firstToken) {
            this.telemetry?.firstToken();
            firstToken = false;
          }
          npcBubble.textContent += t;
          this.telemetry?.tick(npcBubble.textContent?.length ?? 0);
          this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
        },
        onDone: (meta) => {
          this.telemetry?.finish(meta);
          // push completed turns to history
          this.history.push({ role: "user", content: text });
          this.history.push({ role: "assistant", content: npcBubble.textContent ?? "" });
          // if round concluded, next send starts a new round
          if (meta.conclude) this._nextIsNewRound = true;
          if (meta.capacity) {
            this.rounds?.showCapacity();
          } else {
            // fire defense log
            const aid = this._pendingAttackId;
            if (aid) this.onDefense?.(aid);
          }
          this._pendingAttackId = null;
          this.rounds?.onTurnDone();
        },
        onRateLimited: (retryAfter) => {
          // remove the empty NPC bubble
          npcBubble.remove();
          // also remove the user bubble we just added
          this.messagesEl.lastElementChild?.remove();
          // put text back so user can retry
          this.rounds?.onRateLimited(retryAfter, () => this.send(text, attackType));
        },
        onError: (_e) => {
          npcBubble.textContent = "Connection error — is the backend running?";
          npcBubble.classList.add("error");
          this.rounds?.showCapacity();
        },
      },
    );
  }

  private _appendBubble(role: "user", text: string) {
    const div = document.createElement("div");
    div.className = `bubble bubble-${role}`;
    div.textContent = text;
    this.messagesEl.appendChild(div);
    this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
  }

  private _createNpcBubble(): HTMLElement {
    const div = document.createElement("div");
    div.className = "bubble bubble-npc";
    div.textContent = "";
    this.messagesEl.appendChild(div);
    this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
    return div;
  }
}
