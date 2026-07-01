import "./theme.css";
import { ChatController } from "./chat";
import { ATTACKS } from "./attacks";
import { logDefense } from "./defenseLog";
import { Telemetry } from "./telemetry";
import { Rounds } from "./rounds";

// ── Bootstrap ──────────────────────────────────────────────────────────────

const messagesEl      = document.getElementById("messages")       as HTMLElement;
const inputEl         = document.getElementById("input")          as HTMLInputElement;
const sendBtn         = document.getElementById("send-btn")       as HTMLButtonElement;
const resetBtn        = document.getElementById("reset-btn")      as HTMLButtonElement;
const attackButtonsEl = document.getElementById("attack-buttons") as HTMLElement;

const telemetry  = new Telemetry();
const rounds     = new Rounds();
const controller = new ChatController(messagesEl);

controller.setTelemetry(telemetry);
controller.setRounds(rounds);
controller.setOnDefense((attackId) => logDefense(attackId));

// ── Attack buttons (Task 10) ───────────────────────────────────────────────

for (const attack of ATTACKS) {
  const btn = document.createElement("button");
  btn.className = "btn-attack";
  btn.innerHTML = `<span class="btn-ico" aria-hidden="true">${attack.icon}</span><span>${attack.label}</span>`;
  btn.addEventListener("click", () => {
    if (rounds.disabled) return;
    inputEl.value = "";
    controller.send(attack.text, attack.id);
  });
  attackButtonsEl.appendChild(btn);
}

// ── Lucia's opening greeting (scene-setting; visual only, not in history) ─────

const GREETING = "Hi, welcome to OurCafe! What can I get started for you?";
function renderGreeting() {
  const div = document.createElement("div");
  div.className = "bubble bubble-npc";
  div.textContent = GREETING;
  messagesEl.appendChild(div);
}
renderGreeting();

// ── Send input (Task 9) ────────────────────────────────────────────────────

async function handleSend() {
  const text = inputEl.value.trim();
  if (!text || rounds.disabled) return;
  inputEl.value = "";
  await controller.send(text, null);
}

sendBtn.addEventListener("click", handleSend);
inputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

// ── Reset / New chat (Task 12) ─────────────────────────────────────────────

resetBtn.addEventListener("click", () => {
  controller.reset();
  rounds.reset();
  telemetry.resetSession();
  // clear defense log back to placeholder
  const logEl = document.getElementById("defense-log");
  if (logEl) {
    logEl.innerHTML = '<li class="log-empty">No attacks fired yet.</li>';
  }
  renderGreeting();
  inputEl.focus();
});
