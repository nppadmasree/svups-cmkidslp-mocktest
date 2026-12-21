import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { handle } from "../app/api/service.js";
import { attendance, rankOf } from "../app/answers.js";
import { readFileSync } from "node:fs";
const store = new DatabaseSync(":memory:");
store.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
const db = {
  prepare(sql) {
    const stmt = store.prepare(sql);
    const bind = (...params) => ({
      all: () => ({ results: stmt.all(...params) }),
      run: () => ({ meta: stmt.run(...params) }),
    });
    return { ...bind(), bind };
  },
};
const cookies = {};
const password = crypto.randomUUID();
let now = Date.now();
Date.now = () => now;
const api = async (who, action, fields = {}, reject = false) => {
  const res = await handle(
    new Request("https://school.test/api", {
      method: "POST",
      headers: { cookie: cookies[who] || "", "x-school": "svups" },
      body: JSON.stringify({ action, ...fields }),
    }),
    db,
    action === "setup",
  );
  const obj = await res.json();
  if (reject) assert.ok(obj.error, action + " should fail");
  else assert.ok(!obj.error, action + " " + obj.error);
  if (res.headers.has("set-cookie"))
    cookies[who] = res.headers.get("set-cookie").split(";")[0];
  return obj;
};
await api("admin", "setup", { id: "admin", password });
for (const [id, subject] of [
  ["teacher", "EVS"],
  ["other", "Maths"],
  ["one"],
  ["two"],
  ["three"],
  ["four"],
]) {
  const role = subject ? "Teacher" : "Student";
  await api("admin", "create", { id, subject, name: id, role, password });
  await api(id, "login", { id, role, password });
}
const series = (await api("admin", "series", { name: "Sample" })).series[0].uid;
const paper = (
  await api("teacher", "paper", {
    series,
    subject: "EVS",
    q: ["First", "Second"],
  })
).papers[0].uid;
const opened = await api("teacher", "Open", { paper });
assert.equal(attendance(opened.papers[0], null, "one", now), "Not yet started");
const start = now;
await api("one", "start", { paper });
await api("one", "draft", { paper, answers: ["saved", ""], quick: true });
await api("two", "start", { paper });
await api("two", "submit", { paper, answers: ["yes", "no"] });
const closed = await api("teacher", "Closed", { paper });
assert.equal(
  attendance(
    closed.papers[0],
    closed.rows.find((x) => x.id === "one"),
    "one",
    now,
  ),
  "Writing",
);
assert.equal(attendance(closed.papers[0], null, "three", now), "Absent");
const data = {
  paper,
  id: "three",
  status: "Closed",
  version: 0,
  started: 0,
  points: 1,
};
for (const actor of ["one", "other"]) await api(actor, "offline", data, true);
await api("teacher", "offline", { ...data, points: 3 }, true);
await api("teacher", "offline", { ...data, id: "two", started: start }, true);
await api("teacher", "absent", { ...data, id: "one", started: start }, true);
await api("teacher", "offline", data);
const hidden = await api("three", "load");
assert.equal(hidden.rows[0].offlineScore, undefined);
assert.equal(hidden.papers[0].q.length, 0);
assert.equal(hidden.rows.length, 1);
await api("teacher", "mark", { paper, id: "two", m: [true, true] });
now += 1900000;
const reset = {
  ...data,
  id: "one",
  started: start,
  opens: now + 60000,
  closes: now + 120000,
};
await api("teacher", "restart", reset);
await api("teacher", "Published", { paper }, true);
const waiting = await api("one", "load");
assert.equal(waiting.papers[0].status, "Scheduled");
assert.deepEqual(waiting.papers[0].q, []);
await api("one", "start", { paper }, true);
now += 61000;
const reentry = await api("one", "start", { paper });
assert.equal(reentry.rows[0].until, now + 1800000);
assert.deepEqual(reentry.rows[0].answers, ["saved", ""]);
await api(
  "one",
  "draft",
  { paper, answers: ["stale", ""], started: start },
  true,
);
await api(
  "one",
  "submit",
  { paper, answers: ["saved", ""], started: now },
  true,
);
await api("one", "submit", { paper, answers: ["saved", "new"], started: now });
await api("teacher", "mark", { paper, id: "one", m: [true, false] });
await api("teacher", "Published", { paper });
const published = await api("three", "load");
assert.equal(published.papers[0].rank, 2);
assert.equal(published.papers[0].avg, 4 / 3);
assert.equal(published.rows[0].offlineScore, 1);
assert.equal(published.rows[0].changedBy, undefined);
assert.equal((await api("four", "load")).papers[0].rank, null);
const late = { ...data, status: "Published", id: "four", points: 0 };
await api("admin", "restart", { ...late, immediate: true }, true);
await api("teacher", "offline", late);
assert.equal((await api("four", "load")).papers[0].rank, 3);
await api("admin", "absent", { ...late, version: now });
assert.equal((await api("four", "load")).papers[0].rank, null);
const group = [6, 5, 4, 3, 2, 2, 1].map((offlineScore) => ({ offlineScore }));
assert.deepEqual(
  group.map((x) => rankOf(group, x)),
  [1, 2, 3, 4, 5, 5, 6],
);
console.log(
  "Attendance, permissions, timer, preserved drafts, publication, ranks and corrections passed",
);
// Simulate an immediate reset while the old device is still online.
const series2 = (await api("admin", "series", { name: "Second sample" }))
  .series[0].uid;
const paper2 = (
  await api("teacher", "paper", {
    series: series2,
    subject: "EVS",
    q: ["New question"],
  })
).papers.find((x) => x.sid === series2).uid;
await api("teacher", "Open", { paper: paper2 });
const oldStart = now;
await api("four", "start", { paper: paper2 });
now += 1000;
await api("admin", "restart", {
  paper: paper2,
  id: "four",
  started: oldStart,
  version: 0,
  status: "Open",
  immediate: true,
});
assert.equal((await api("four", "clock", { paper: paper2 })).reset, true);
now += 1000;
const again = await api("four", "start", { paper: paper2 });
assert.equal(again.rows.find((r) => r.paper === paper2).until, now + 1800000);
await api(
  "four",
  "draft",
  { paper: paper2, quick: true, answers: ["old"], started: oldStart },
  true,
);
await api("four", "draft", {
  paper: paper2,
  quick: true,
  answers: ["new"],
  started: now,
});
now += 1801000;
await api(
  "teacher",
  "restart",
  {
    paper: paper2,
    id: "four",
    started: again.now,
    version: again.now - 1000,
    status: "Open",
    immediate: true,
  },
  true,
);
assert.ok(
  (await api("teacher", "load")).rows.find((x) => x.paper === paper2).automatic,
);
console.log("Immediate reset and protection of automatic submissions passed");
