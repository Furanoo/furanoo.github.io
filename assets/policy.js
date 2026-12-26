// Standalone teaching models. All data is fictional, local and disposable.
const Lab = (() => {
  function directory(targets, desired) {
    const valid = (row) =>
      row && ["id", "team", "title"].every((k) => typeof row[k] === "string" && row[k].trim() !== "");
    if (!valid(desired) || targets.some((row) => !valid(row) || row.id !== desired.id)) {
      return { state: "invalid", changes: [] };
    }
    const changes = targets.flatMap((row, index) =>
      ["team", "title"]
        .filter((k) => row[k] !== desired[k])
        .map((field) => ({ index, field, from: row[field], to: desired[field] })),
    );
    return { state: changes.length ? "review" : "same", changes };
  }

  function triage({ log, client, guide }) {
    if (!log || !client) return "ask";
    return client === guide ? "draft" : "escalate";
  }

  function approval(decision, save) {
    if (decision !== "allow") return decision === "deny" ? "denied" : "pending";
    save("Platform");
    return "saved";
  }

  function vm(event, handled, requestStart) {
    if (!event.wantRunning) return "scheduledStop";
    if (handled.has(event.id)) return "alreadySeen";
    if (event.reason !== "preempted") return "inspect";
    requestStart();
    handled.add(event.id);
    return "start";
  }

  function guest({ kernel, linux, trustHost }) {
    return kernel || !linux || !trustHost ? "vm" : "lxc";
  }

  function measurement(value) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return "missing";
    return value === 0 ? "empty" : "queued";
  }
  return { directory, triage, approval, vm, guest, measurement };
})();
if (typeof module !== "undefined") module.exports = Lab;
