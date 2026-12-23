import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { handle } from "../app/api/service.js";
import { attendance, rankOf, studentPapers } from "../app/answers.js";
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

// The same authenticated API and SQLite store exercise the practice and mock paths.
const topic = {
  topic: "Plants",
  subject: "EVS",
  size: 2,
  items: [
    {
      q: "What absorbs water?",
      answer: "root;roots",
      hint: "Look underground",
    },
    { q: "Two plus one", answer: "3", hint: "Count up" },
    { q: "Which gas?", answer: "oxygen", hint: "We breathe it" },
  ],
};
const practice = (who, action, fields = {}, fail = false) =>
  api(who, "practice" + action, fields, fail);
for (const who of ["one", "other"]) await practice(who, "Draft", topic, true);
await practice("teacher", "Draft", { ...topic, size: 6 }, true);
await practice(
  "teacher",
  "Draft",
  { ...topic, items: Array(101).fill(topic.items[0]) },
  true,
);
const { draft } = await practice("teacher", "Draft", topic);
const link = { uid: draft.uid };
assert.equal((await practice("one", "List")).topics.length, 0);
await practice("one", "Start", link, true);
await practice("one", "Review", link, true);
await practice("other", "Review", link, true);
await practice(
  "admin",
  "Publish",
  { ...link, live: true, version: draft.version, approved: true },
  true,
);
await practice(
  "teacher",
  "Publish",
  { ...link, live: true, version: draft.version },
  true,
);
await practice("teacher", "Publish", {
  ...link,
  live: true,
  version: draft.version,
  approved: true,
});
assert.equal((await practice("one", "List")).topics[0].items, undefined);
const { session } = await practice("one", "Start", link);
assert(!JSON.stringify(session).includes("roots"));
const send = {
  ...link,
  value: "leaf",
  day: session.day,
  retry: false,
  index: 0,
};
const retry = await practice("one", "Answer", send);
assert.equal(retry.session.hint, "Look underground");
await practice("one", "Answer", send, true);
assert.equal((await practice("one", "Start", link)).session.retry, true);
await practice("one", "Answer", { ...send, value: "Roots", retry: true });
const result = await practice("one", "Answer", {
  ...send,
  index: 1,
  value: "൩",
});
assert.deepEqual(result.session.marks, [false, true]);
assert(result.session.done);
await practice("one", "Answer", send, true);
const second = (
  await practice("teacher", "Draft", { ...topic, topic: "Flowers" })
).draft;
await practice("teacher", "Publish", {
  uid: second.uid,
  version: second.version,
  approved: true,
  live: true,
});
await practice("one", "Start", { uid: second.uid }, true);
const math = (await practice("other", "Draft", { ...topic, subject: "Maths" }))
  .draft;
await practice("other", "Publish", {
  uid: math.uid,
  version: math.version,
  approved: true,
  live: true,
});
await practice("one", "Start", { uid: math.uid });
const board = await practice("two", "Board", link);
assert.deepEqual(board.rows[0].marks, [false, true, null]);
assert(!JSON.stringify(board).includes("one"));
assert((await practice("admin", "Board", link)).rows[0].label.includes("one"));
now += 86400000;
for (const id of ["admin", "teacher", "other", "one"])
  await api(id, "login", {
    id,
    role: id === "admin" ? "Admin" : id === "one" ? "Student" : "Teacher",
    password,
  });
assert.equal((await practice("one", "Start", link)).session.start, 2);
const newSeries = (await api("admin", "series", { name: "Pictures" })).series[0]
  .uid;
const image = "data:image/jpeg;base64,/9j/AAAA";
const draftPic = (
  await api("teacher", "paper", {
    series: newSeries,
    subject: "EVS",
    q: ["What plant?"],
    extras: [{ image, answer: "Rose" }],
  })
).papers.find((p) => p.sid === newSeries);
const pic = { paper: draftPic.uid, index: 0, image: draftPic.images[0] };
await api("other", "diagram", pic, true);
await api("teacher", "Open", pic);
await api("one", "diagram", pic, true);
const view = (await api("one", "start", pic)).papers.find(
  (x) => x.uid === pic.paper,
);
assert.equal(view.keyAnswers, undefined);
assert.equal((await api("one", "diagram", pic)).image, image);
await api("one", "submit", { ...pic, answers: ["Lily"] });
await api("teacher", "Closed", pic);
await api("teacher", "mark", { ...pic, id: "one", m: [false] });
await api("teacher", "Published", pic);
assert.equal(
  (await api("one", "load")).papers.find((p) => p.uid === pic.paper)
    .keyAnswers[0],
  "Rose",
);
console.log(
  "Draft privacy, practice limits, hints, rotation, scoring, leaderboards, images and keys passed",
);

// Preview boundaries in IST. A separately scheduled student gets their own countdown.
const evening = Date.parse("2026-12-22T20:00:00+05:30");
now = evening - 31 * 60000;
for (const [id, role] of [
  ["admin", "Admin"],
  ["other", "Teacher"],
  ["one", "Student"],
  ["two", "Student"],
])
  await api(id, "login", { id, role, password });
const eveningSeries = (
  await api("admin", "series", { name: "Evening test" })
).series.find((x) => x.seriesName === "Evening test").uid;
const maths = (
  await api("other", "paper", {
    series: eveningSeries,
    subject: "Maths",
    q: ["Hidden question"],
    extras: [{ image, answer: "Hidden key" }],
  })
).papers.find((x) => x.sid === eveningSeries);
const windowFor = (opens) => ({
  paper: maths.uid,
  opens,
  closes: opens + 1800000,
});
await api("other", "schedule", windowFor(evening));
await api("other", "individual", {
  ...windowFor(evening + 3600000),
  id: "two",
});
now = evening - 1800001;
assert.deepEqual((await api("one", "load")).upcoming, []);
now++;
const preview = await api("one", "load");
assert.deepEqual(preview.upcoming, [{ subject: "Maths", opens: evening }]);
assert(!JSON.stringify(preview).includes("Hidden"));
assert(!JSON.stringify(preview).includes(maths.uid));
assert(!JSON.stringify(preview).includes(maths.images[0]));
assert.deepEqual((await api("two", "load")).upcoming, []);
assert.equal((await api("admin", "load")).upcoming, undefined);
now = evening - 1;
await api("one", "start", { paper: maths.uid }, true);
await api(
  "one",
  "diagram",
  { paper: maths.uid, image: maths.images[0], index: 0 },
  true,
);
now++;
const unlocked = await api("one", "load");
assert.deepEqual(unlocked.upcoming, []);
assert.equal(unlocked.papers.find((x) => x.uid === maths.uid).status, "Open");
assert(!unlocked.rows.some((x) => x.paper === maths.uid));
await api("two", "start", { paper: maths.uid }, true);
now += 15000;
const entered = await api("one", "start", { paper: maths.uid });
assert.equal(
  entered.rows.find((x) => x.paper === maths.uid).until,
  now + 1800000,
);
assert.deepEqual(entered.papers.find((x) => x.uid === maths.uid).q, [
  "Hidden question",
]);
now = evening + 1800000;
assert.deepEqual((await api("two", "load")).upcoming, [
  { subject: "Maths", opens: evening + 3600000 },
]);
console.log(
  "IST countdown, early access lock, delayed entry and individual times passed",
);
const today = { uid: "today", sid: "older", status: "Open", opens: evening };
const last = {
  uid: "last",
  sid: "latest",
  status: "Published",
  opens: evening - 86400000,
};
const waitingPaper = {
  uid: "pending",
  status: "Closed",
  opens: evening - 7200000,
};
const assigned = {
  uid: "later",
  status: "Scheduled",
  opens: evening + 3600000,
};
const viewTabs = studentPapers([last, waitingPaper, assigned, today], evening);
assert.deepEqual(viewTabs.current, [today, waitingPaper]);
assert.deepEqual(viewTabs.previous, [last]);
assert.deepEqual(
  studentPapers([waitingPaper], evening + 4 * 3600000).previous,
  [waitingPaper],
);
console.log("Student tabs across series and IST midnight passed");

// The entry window closes before the student's own clock. Neither polling
// nor the number of devices may add extra time twice.
for (const [id, role] of [
  ["teacher", "Teacher"],
  ["admin", "Admin"],
  ["other", "Teacher"],
  ["one", "Student"],
  ["two", "Student"],
  ["three", "Student"],
  ["four", "Student"],
])
  await api(id, "login", { role, id, password });
const graceSeries = (
  await api("admin", "series", { name: "Extra time" })
).series.find((x) => x.seriesName === "Extra time").uid;
const exam = (
  await api("teacher", "paper", {
    series: graceSeries,
    subject: "EVS",
    q: ["First", "Second"],
  })
).papers.find((x) => x.sid === graceSeries).uid;
const test = { paper: exam };
const attemptFor = (data, id) =>
  data.rows.find((x) => x.paper === exam && x.id === id);
await api("teacher", "Open", test);
const began = now;
for (const who of ["one", "two", "three"]) {
  await api(who, "start", test);
  await api(who, "draft", { ...test, answers: ["a", ""], quick: true });
}
await api("teacher", "Closed", test);
const beforeDraft = await api("teacher", "load");
await api("one", "draft", { ...test, answers: ["edit", ""], quick: true });
assert.deepEqual(await api("teacher", "load"), beforeDraft);
now = began + 1799999;
await api("one", "askTime", test, true);
now++;
const extended = await api("one", "load");
assert.equal(extended.papers.find((p) => p.uid === exam).status, "Open");
assert.equal(attemptFor(extended, "one").until, began + 2400000);
assert.equal((await api("one", "clock", test)).until, began + 2400000);
await api("teacher", "Published", test, true);
await api("one", "askTime", test);
await api("other", "grantTime", { ...test, id: "one" }, true);
await api("teacher", "grantTime", { ...test, id: "one" });
await api("teacher", "grantTime", { ...test, id: "one" }, true);
await api("one", "askTime", test, true);
await api("three", "askTime", test);
await api("admin", "grantTime", { ...test, id: "three" });
for (const who of ["one", "three"])
  assert.equal((await api(who, "clock", test)).until, began + 3000000);
await api("three", "draft", { ...test, answers: ["a", "b"], quick: true });
assert.equal((await api("three", "clock", test)).until, began + 3000000);
now = began + 2400000;
const atForty = await api("teacher", "load");
const partial = attemptFor(atForty, "two");
assert.equal(
  attendance({ status: "Closed" }, partial, "two", now),
  "Incomplete",
);
assert.equal(
  attendance({ status: "Closed" }, undefined, "four", now),
  "Absent",
);
assert.deepEqual(partial.answers, ["a", ""]);
assert.equal(partial.sent, now);
await api("two", "draft", { ...test, answers: ["x", "y"] }, true);
await api("teacher", "mark", { ...test, id: "two", m: [true, true] });
await api("one", "draft", { ...test, answers: ["final", ""], quick: true });
now = began + 3000000;
const atFifty = await api("admin", "load");
assert.equal(attemptFor(atFifty, "three").incomplete, false);
assert.deepEqual(attemptFor(atFifty, "one").answers, ["final", ""]);
await api("teacher", "Published", test, true);
for (const id of ["one", "three"])
  await api("teacher", "mark", { ...test, id, m: [true, true] });
await api("teacher", "Published", test);
assert.deepEqual(attemptFor(await api("two", "load"), "two").m, [true, false]);
assert.equal(
  (await api("one", "load")).papers.find((p) => p.uid === exam).avg,
  4 / 3,
);
// Simulate an incomplete attempt excluded by the previous version.
store
  .prepare("INSERT INTO records(k,v) VALUES(?,?)")
  .run(
    "a:" + exam + ":four",
    JSON.stringify({
      ...test,
      id: "four",
      started: began,
      until: began + 1800000,
      sent: 0,
      answers: ["saved", ""],
    }),
  );
const correction = { ...test, id: "four", m: [true, false] };
assert.equal(attemptFor(await api("teacher", "load"), "four").incomplete, true);
await api("teacher", "mark", correction, true);
await api("teacher", "mark", { ...correction, confirmPublished: true });
assert.deepEqual(attemptFor(await api("four", "load"), "four").m, [
  true,
  false,
]);
console.log(
  "Stable staff polls, automatic extension, approvals, incomplete grading and historical review passed",
);

// Renaming changes the display name only, even with an active student session.
const beforeRename = await api("one", "load");
const rename = { id: "one", previous: beforeRename.user.name, name: "  അനു പി  " };
for (const who of ["one", "teacher"])
  await api(who, "renameStudent", rename, true);
for (const name of ["   ", "x".repeat(81), "\u200b"])
  await api("admin", "renameStudent", { ...rename, name }, true);
await api("admin", "renameStudent", { id: "teacher", previous: "teacher", name: "New" }, true);
await api("admin", "renameStudent", rename);
await api("admin", "renameStudent", { ...rename, name: "Stale edit" }, true);
const afterRename = await api("one", "load");
assert.deepEqual(afterRename.user, { ...beforeRename.user, name: "അനു പി" });
assert.deepEqual(afterRename.rows, beforeRename.rows);
assert.deepEqual(afterRename.papers, beforeRename.papers);
assert.equal((await api("teacher", "load")).people.find(x => x.id === "one").name, "അനു പി");
await api("one", "login", { id: "one", password, role: "Student" });
console.log("Admin rename, name validation, unchanged login and exam history passed");
