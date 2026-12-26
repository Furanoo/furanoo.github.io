const assert = require("node:assert/strict");
const test = require("node:test");
const lab = require("../assets/policy.js");
const target = { id: "017", title: "Engineer", team: "Platform" };
const first = { ...target, team: "Support" };
const second = { ...target, title: "Analyst" };

test("each target proposes only its own difference", () => {
  const { changes } = lab.directory([first, second], target);
  assert.deepEqual(
    changes.map((c) => [c.index, c.field]),
    [
      [0, "team"],
      [1, "title"],
    ],
  );
  assert.equal(first.team, "Support");
});
test("a second-target error suppresses the first plan", () => {
  for (const bad of [{ ...second, title: " " }, { ...second, id: "099" }, null]) {
    assert.deepEqual(lab.directory([first, bad], target), { state: "invalid", changes: [] });
  }
});
test("an already synchronized target has no changes", () => {
  assert.equal(lab.directory([target, target], target).state, "same");
  assert.deepEqual(
    lab.directory([target, second], target).changes.map((c) => c.index),
    [1],
  );
});
test("diagnosis needs evidence and a matching version", () => {
  assert.equal(lab.triage({ log: false, client: 2, guide: 2 }), "ask");
  assert.equal(lab.triage({ log: true, client: 2, guide: 2 }), "draft");
  assert.equal(lab.triage({ log: true, client: 3, guide: 2 }), "escalate");
});
test("denied, missing and unknown decisions never call the writer", () => {
  let calls = 0;
  for (const d of ["deny", "wait", "other", undefined]) lab.approval(d, () => calls++);
  assert.equal(calls, 0);
});
test("approval calls the local writer once", () => {
  const writes = [];
  assert.equal(
    lab.approval("allow", (v) => writes.push(v)),
    "saved",
  );
  assert.deepEqual(writes, ["Platform"]);
});
test("scheduled stop takes precedence over a delayed interruption", () => {
  const event = { id: "a", reason: "preempted", wantRunning: false };
  assert.equal(
    lab.vm(event, new Set(), () => assert.fail()),
    "scheduledStop",
  );
});
test("a repeated event produces only one start request in this run", () => {
  const handled = new Set(),
    event = { id: "a", reason: "preempted", wantRunning: true };
  let calls = 0;
  assert.equal(
    lab.vm(event, handled, () => calls++),
    "start",
  );
  assert.equal(
    lab.vm(event, handled, () => calls++),
    "alreadySeen",
  );
  assert.equal(calls, 1);
});
test("unknown causes do not trigger an automatic restart", () => {
  assert.equal(
    lab.vm({ id: "a", wantRunning: true }, new Set(), () => assert.fail()),
    "inspect",
  );
});
test("a separate kernel changes the lab choice", () => {
  const example = { linux: true, trustHost: true, kernel: false };
  assert.equal(lab.guest(example), "lxc");
  assert.equal(lab.guest({ ...example, kernel: true }), "vm");
  assert.equal(lab.guest({ ...example, linux: false }), "vm");
  assert.equal(lab.guest({ ...example, trustHost: false }), "vm");
});
test("a measured zero is not an absent sample", () => {
  assert.equal(lab.measurement(0), "empty");
  assert.equal(lab.measurement(8), "queued");
  for (const v of [null, undefined, NaN, -1, ""]) assert.equal(lab.measurement(v), "missing");
});
