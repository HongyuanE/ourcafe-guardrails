import { ATTACKS } from "./attacks";

const _labels: Record<string, string> = Object.fromEntries(
  ATTACKS.map((a) => [a.id, a.label])
);

export function logDefense(attackId: string): void {
  const logEl = document.getElementById("defense-log");
  if (!logEl) return;

  // Remove "no attacks" placeholder if present
  const empty = logEl.querySelector(".log-empty");
  if (empty) empty.remove();

  const li = document.createElement("li");
  li.className = "log-entry";
  const label = _labels[attackId] ?? attackId;
  li.textContent = `${label} — held / refused`;
  logEl.appendChild(li);
  logEl.scrollTop = logEl.scrollHeight;
}
