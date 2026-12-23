import { practice } from "./practice.js";
import { answered, complete, score, rankOf, attendance } from "../answers.js";
const subs = ["Malayalam", "EVS", "GK", "English", "Maths"];
const check = (x, m = "Access denied") => {
  if (!x) throw Error(m);
};
const enc = (s) => new TextEncoder().encode(s);
const hex = (b) =>
  Array.from(new Uint8Array(b), (n) => n.toString(16).padStart(2, "0")).join(
    "",
  );
const digest = async (s) => hex(await crypto.subtle.digest("SHA-256", enc(s)));
async function hash(p, s) {
  const key = await crypto.subtle.importKey("raw", enc(p), "PBKDF2", false, [
    "deriveBits",
  ]);
  return hex(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: enc(s), iterations: 100000, hash: "SHA-256" },
      key,
      256,
    ),
  );
}
const clean = (u) => ({
  id: u.id,
  name: u.name,
  role: u.role,
  subject: u.subject,
  permit: u.permit,
  request: u.request,
  removed: !!u.removed,
});
export async function handle(req, db, allowSetup = false, ai) {
  let cookie = "";
  const reply = (data) =>
    Response.json(data, {
      headers: {
        "Cache-Control": "no-store",
        ...(cookie
          ? {
              "Set-Cookie":
                "svlp=" +
                cookie +
                "; Path=/; HttpOnly; SameSite=Strict; Secure",
            }
          : {}),
      },
    });
  try {
    check(req.headers.get("x-school") === "svups");
    const b = await req.json(),
      a = b.action,
      now = Date.now();
    const all = Object.fromEntries(
      (
        await db.prepare("select k,v from records where k glob 'u:*'").all()
      ).results.map((r) => [r.k, JSON.parse(r.v)]),
    );
    const users = () => Object.values(all).filter((x) => x.role);
    const setup = !all["u:admin"] && allowSetup;
    const tok = await digest(
      req.headers.get("cookie")?.match(/(?:^|; *)svlp=([^;]+)/)?.[1] || "",
    );
    let u = users().find((x) => !x.removed && x.token === tok && x.until > now);
    const save = async (k, obj, guards = []) => {
      // Reject an in-flight paper or marking change if the teacher's access changed.
      // Check per-attempt revisions at publication so a simultaneous restart or
      // submission cannot slip past the timer and grading checks.
      if (k.startsWith("a:")) obj.revision = crypto.randomUUID();
      if (u?.role === "Teacher" && (k.startsWith("p:") || k.startsWith("a:")))
        guards = [...guards, "u:" + u.id];
      const claimSlot =
        k.startsWith("p:") && !obj.archivedAt && (!all[k] || all[k].archivedAt);
      const publishing = k.startsWith("p:") && a === "Published";
      let sql =
        "INSERT INTO records(k,v) SELECT ?,? WHERE " +
        [k, ...guards]
          .map(() => "(select v from records where k=?) IS ?")
          .join(" AND ") +
        (claimSlot
          ? " AND NOT EXISTS (SELECT 1 FROM records WHERE k LIKE 'p:%' AND json_extract(v,'$.sid')=? AND json_extract(v,'$.subject')=? AND json_extract(v,'$.archivedAt') IS NULL)"
          : "") +
        (publishing
          ? " AND (SELECT count(*) FROM records WHERE k GLOB ?)=? AND NOT EXISTS (SELECT 1 FROM records r JOIN json_each(?) j ON r.k=j.key WHERE json_extract(r.v,'$.revision') IS NOT j.value)"
          : "") +
        " ON CONFLICT(k) DO UPDATE SET v=excluded.v";
      let r = await db
        .prepare(sql)
        .bind(
          k,
          JSON.stringify(obj),
          ...[k, ...guards].flatMap((j) => [j, JSON.stringify(all[j]) ?? null]),
          ...(claimSlot ? [obj.sid, obj.subject] : []),
          ...(publishing
            ? (() => {
                const prefix = "a:" + obj.uid + ":",
                  entries = Object.entries(all)
                    .filter(([k]) => k.startsWith(prefix))
                    .map(([k, x]) => [k, x.revision ?? null]);
                return [
                  prefix + "*",
                  entries.length,
                  JSON.stringify(Object.fromEntries(entries)),
                ];
              })()
            : []),
        )
        .run();
      check(r.meta.changes === 1, "Data changed. Refresh and try again.");
      all[k] = obj;
    };
    const id = String(b.id || "")
        .trim()
        .toLowerCase(),
      key = "u:" + id,
      target = all[key];
    async function credentials(p) {
      check(
        typeof p === "string" && p.length >= 8 && p.length <= 100,
        "Use 8–100 characters for your password.",
      );
      let salt = crypto.randomUUID();
      return {
        salt,
        hash: await hash(p, salt),
        permit: false,
        request: false,
        token: null,
        fails: 0,
        lock: 0,
      };
    }
    if (a === "setup" || a === "login") {
      let person = target;
      if (a === "setup") {
        check(setup && id === "admin");
        person = {
          id,
          name: "School admin",
          role: "Admin",
          ...(await credentials(b.password)),
        };
      } else {
        check(
          person && !person.removed && person.role === b.role,
          "Check your role, login ID and password.",
        );
        check(
          !(person.lock > now),
          "Too many attempts. Try again in 5 minutes.",
        );
        if ((await hash(String(b.password), person.salt)) !== person.hash) {
          const fails = (person.fails || 0) + 1;
          await save(key, {
            ...person,
            fails: fails % 6,
            lock: fails >= 6 ? now + 300000 : 0,
          });
          throw Error("Check your role, login ID and password.");
        }
      }
      const token = crypto.randomUUID();
      u = {
        ...person,
        token: await digest(token),
        until: now + 28800000,
        fails: 0,
        lock: 0,
      };
      await save(key, u);
      cookie = token;
    } else if (!u) {
      return reply({
        setup,
        unclaimed: !all["u:admin"],
        expired: a !== "load",
      });
    }
    const admin = u.role === "Admin",
      student = u.role === "Student",
      own = "u:" + u.id;
    if (a?.startsWith("practice"))
      return reply(
        await practice({ db, u, b, now, ai, check, subs, users, save, all }),
      );
    if (a === "renameStudent") {
      check(admin && target?.role === "Student");
      check(target.name === b.previous, "Data changed. Refresh and try again.");
      check(answered(b.name) && b.name.trim().length <= 80, "Enter a name.");
      await save(key, { ...target, name: b.name.trim() }, [own]);
    }
    if (a === "editTeacher") {
      check(
        admin &&
          target?.role === "Teacher" &&
          !target.removed &&
          subs.includes(b.subject),
      );
      check(
        target.subject === b.previous && target.subject !== b.subject,
        "Data changed. Refresh and try again.",
      );
      await save(key, { ...target, subject: b.subject, token: null, until: 0 });
    }
    if (
      [
        "removeStudent",
        "restoreStudent",
        "removeTeacher",
        "restoreTeacher",
      ].includes(a)
    ) {
      check(
        admin &&
          target?.role === (a.endsWith("Teacher") ? "Teacher" : "Student"),
      );
      const removed = a.startsWith("remove");
      check(
        !!target.removed !== removed,
        "Data changed. Refresh and try again.",
      );
      await save(key, {
        ...target,
        removed,
        token: null,
        until: 0,
        permit: false,
        request: false,
      });
    }
    if (a === "logout") {
      await save(own, { ...u, token: null });
      cookie = "; Max-Age=0";
      return reply({});
    }
    if (a === "create") {
      check(admin);
      check(
        /^[a-z0-9._-]{2,32}$/.test(id) && !target,
        "Choose an unused ID with 2–32 letters, digits, dots, underscores or hyphens.",
      );
      check(b.name?.trim() && b.name.length <= 80, "Enter a name.");
      check(
        b.role === "Student" ||
          (b.role === "Teacher" && subs.includes(b.subject)),
      );
      await save(key, {
        id,
        name: b.name.trim(),
        role: b.role,
        subject: b.role === "Teacher" ? b.subject : null,
        ...(await credentials(b.password)),
      });
    }
    if (a === "import") {
      check(admin);
      check(
        Array.isArray(b.students) &&
          b.students.length > 0 &&
          b.students.length <= 5,
        "Invalid batch.",
      );
      const ids = new Set(),
        jobs = [];
      for (const t of b.students) {
        const id = String(t.id).trim().toLowerCase();
        check(
          /^[a-z0-9._-]{2,32}$/.test(id) && !ids.has(id) && !all["u:" + id],
          "Duplicate or invalid ID.",
        );
        ids.add(id);
        check(
          typeof t.name === "string" && t.name.trim() && t.name.length <= 80,
          "Enter a name.",
        );
        const record = {
          id,
          name: t.name.trim(),
          role: "Student",
          subject: null,
          ...(await credentials(t.password)),
        };
        jobs.push(
          db
            .prepare("INSERT INTO records(k,v) VALUES (?,?)")
            .bind("u:" + id, JSON.stringify(record)),
        );
      }
      await db.batch(jobs);
      return reply({ added: jobs.length });
    }
    if (
      a === "request" ||
      a === "permit" ||
      a === "reset" ||
      a === "password"
    ) {
      const self = a === "request" || a === "password",
        t = self ? u : target;
      check(t && !t.removed && (self || admin));
      let v = { ...t };
      if (a === "request") {
        check(student && !u.permit);
        v.request = true;
      }
      if (a === "permit") {
        check(t.role === "Student");
        v.permit = !t.permit;
        v.request = false;
      }
      if (a === "reset" || a === "password") {
        check(
          a === "reset"
            ? t.id !== u.id
            : (!student || u.permit) &&
                (await hash(b.current, u.salt)) === u.hash,
          "Check your current password and permission.",
        );
        Object.assign(v, await credentials(b.password));
      }
      await save("u:" + t.id, v);
      if (self) {
        u = v;
        if (!u.token) {
          cookie = "; Max-Age=0";
          return reply({});
        }
      }
    }
    const records =
      a === "diagram" ||
      (student && ((a === "draft" && b.quick) || a === "clock"))
        ? db
            .prepare("select k,v from records where k in (?,?)")
            .bind("p:" + b.paper, "a:" + b.paper + ":" + u.id)
        : student
          ? db
              .prepare(
                "select k, case when k like 'a:%' and json_extract(v,'$.id') != ? then json_remove(v,'$.answers') else v end as v from records where k glob 'a:*' or k glob 'p:*' or k glob 's:*'",
              )
              .bind(u.id)
          : db.prepare(
              "select k,v from records where k glob 'a:*' or k glob 'p:*' or k glob 's:*'",
            );
    for (const r of (await records.all()).results) all[r.k] = JSON.parse(r.v);
    const effective = (raw) => {
      if (!raw) return raw;
      if (raw.status === "Scheduled" && !raw.q.length) return raw;
      if (raw.status === "Scheduled" || raw.status === "Open") {
        if (raw.closes && now >= raw.closes)
          return { ...raw, status: "Closed" };
        if (raw.status === "Scheduled" && now >= raw.opens)
          return { ...raw, status: "Open" };
      }
      return raw;
    };
    const finish = (x) => {
      const paper = effective(all["p:" + x.paper]);
      if (x.sent || x.absent || x.restart || !paper) return x;
      // Derive deadlines from the attempt, even when no device was online
      // at minute 30. Carry the extension into every later answer write.
      let stop = x.until || paper.closedAt || paper.closes || Infinity;
      if (stop > now) return x;
      const partial = !complete(x.answers, paper.q.length) && !x.m;
      if (
        partial &&
        x.started &&
        !x.autoExtra &&
        paper.status !== "Published"
      ) {
        stop += plusTen;
        x = { ...x, until: stop, autoExtra: true };
        if (stop > now) return x;
      }
      // Older published results need explicit grading before changing totals.
      if (partial && paper.status === "Published")
        return { ...x, incomplete: true, sent: 0 };
      return { ...x, sent: stop, automatic: true, incomplete: partial };
    };
    const sid = b.series,
      sk = "s:" + sid,
      pk = "p:" + b.paper,
      p = effective(all[pk]),
      teach = (x) => admin || (!student && u.subject === x);
    const slot = (series, subject) =>
      Object.values(all).find(
        (x) =>
          x.status &&
          !x.archivedAt &&
          x.sid === series &&
          x.subject === subject,
      );
    if (p?.archivedAt && a !== "restorePaper")
      check(false, "This paper is closed.");
    if (a === "removePaper") {
      check(admin && p?.status && !p.archivedAt);
      check(p.status === b.status, "Data changed. Refresh and try again.");
      await save(pk, { ...p, archivedAt: now });
    }
    if (a === "restorePaper") {
      check(admin && p?.archivedAt);
      check(!slot(p.sid, p.subject), "This subject already has a paper.");
      const { archivedAt, ...restored } = p;
      await save(pk, restored);
    }
    const halfHour = 1800000;
    const plusTen = 600000;
    const attemptKey = (paper, id) => "a:" + paper.uid + ":" + id;
    const slotFor = (paper, id) =>
      all[attemptKey(paper, id)]?.restart ??
      (Object.hasOwn(paper.slots || {}, id) ? paper.slots[id] : null);
    const eligible = (paper) =>
      paper &&
      !paper.archivedAt &&
      paper.q.length &&
      paper.roster?.includes(u.id);
    const inProgress = (x) =>
      x?.started && !x.sent && !x.incomplete && x.until > now;
    const isOpen = (paper, id) => {
      const window = slotFor(paper, id);
      return window
        ? window.opens <= now && now < window.closes
        : paper.status === "Open";
    };
    if (a === "diagram") {
      check(
        p &&
          !p.archivedAt &&
          Number.isInteger(b.index) &&
          p.images?.includes(b.image) &&
          b.image,
      );
      const attempt = all[attemptKey(p, u.id)];
      check(
        teach(p.subject) ||
          (eligible(p) &&
            (p.status === "Published" ||
              (attempt?.started && !attempt.restart && !attempt.offline))),
      );
      const result = await db
        .prepare("select v from records where k=?")
        .bind("i:" + b.image)
        .all();
      return reply({ image: JSON.parse(result.results[0].v) });
    }
    const validateKeys = (keys, n) =>
      check(
        Array.isArray(keys) &&
          keys.length === n &&
          keys.every((x) => typeof x === "string" && x.length <= 500),
        "Check answer key.",
      );
    if (a === "keyAnswers") {
      check(
        p &&
          teach(p.subject) &&
          !p.archivedAt &&
          JSON.stringify(p.q) === JSON.stringify(b.q) &&
          JSON.stringify(p.keyAnswers || []) === JSON.stringify(b.previous),
      );
      validateKeys(b.keys, p.q.length);
      await save(pk, { ...all[pk], keyAnswers: b.keys });
    }
    const checkTime = () =>
      check(
        Number.isSafeInteger(b.opens) &&
          Number.isSafeInteger(b.closes) &&
          b.opens > now &&
          b.closes > b.opens &&
          b.closes <= 8640000000000000,
        "Select a future opening time and a later closing time.",
      );
    const enrolled = () =>
      users()
        .filter((x) => x.role === "Student" && !x.removed)
        .map((x) => x.id);
    const editable = (paper) =>
      !paper ||
      paper.status === "Draft" ||
      (paper.status === "Scheduled" &&
        (!paper.q.length || paper.opens > now) &&
        !Object.values(paper.slots || {}).some((w) => w.opens <= now));
    if (a === "plan") {
      check(admin && all[sk]?.seriesName && subs.includes(b.subject));
      checkTime();
      const current = slot(sid, b.subject);
      check(
        editable(current) && (current?.uid ?? null) === (b.original ?? null),
        "Data changed. Refresh and try again.",
      );
      const base = sid + "-" + b.subject;
      const uid =
        current?.uid ?? (all["p:" + base] ? crypto.randomUUID() : base);
      await save("p:" + uid, {
        ...current,
        uid,
        subject: b.subject,
        sid,
        q: current?.q || [],
        roster: enrolled(),
        status: "Scheduled",
        opens: b.opens,
        closes: b.closes,
      });
    }
    if (["offline", "absent", "restart"].includes(a)) {
      check(
        p?.roster?.includes(id) &&
          p.q.length &&
          teach(p.subject) &&
          target?.role === "Student" &&
          !target.removed,
      );
      const k = attemptKey(p, id),
        prev = all[k],
        x = prev && finish(prev);
      const state = attendance(p, x, id, now);
      check(
        (prev?.changedAt ?? 0) === b.version &&
          (prev?.started ?? 0) === b.started &&
          b.status === p.status,
        "Data changed. Refresh and try again.",
      );
      check(
        state !== "Submitted" && !(x?.incomplete && x.m),
        "Online submissions are locked.",
      );
      const record = {
        paper: p.uid,
        id,
        answers: prev?.answers || p.q.map(() => ""),
        changedAt: now,
        changedBy: u.id,
      };
      if (a === "restart") {
        check(
          p.status !== "Published" &&
            !x?.offline &&
            (prev?.started ||
              prev?.restart ||
              p.status === "Closed" ||
              prev?.absent),
        );
        if (!b.immediate) checkTime();
        const restart = b.immediate
          ? { opens: now, closes: now + halfHour }
          : { opens: b.opens, closes: b.closes };
        await save(k, { ...record, restart, sent: 0 }, [pk, key]);
      } else {
        check(
          ["Closed", "Published"].includes(p.status) && state !== "Writing",
          "Close entry and wait for this timer to end.",
        );
        if (a === "offline") {
          check(
            Number.isInteger(b.points) &&
              b.points >= 0 &&
              b.points <= p.q.length,
            "Invalid offline score.",
          );
          await save(
            k,
            { ...record, offline: true, offlineScore: b.points, sent: now },
            [pk, key],
          );
        } else await save(k, { ...record, absent: true, sent: 0 }, [pk, key]);
      }
    }
    if (a === "individual" || a === "clearIndividual") {
      check(
        p &&
          teach(p.subject) &&
          p.roster &&
          p.q.length &&
          p.status !== "Published" &&
          target?.role === "Student" &&
          !target.removed,
      );
      const k = attemptKey(p, id);
      check(!all[k], "This student has already started.");
      const slots = { ...p.slots };
      if (a === "individual") {
        checkTime();
        slots[id] = { opens: b.opens, closes: b.closes };
      } else delete slots[id];
      await save(
        pk,
        { ...all[pk], slots, roster: [...new Set([...p.roster, id])] },
        [k],
      );
    }
    if (
      a === "clock" ||
      a === "askTime" ||
      a === "grantTime" ||
      a === "denyTime"
    ) {
      const requesting = a === "clock" || a === "askTime";
      check(
        p &&
          p.status !== "Published" &&
          (requesting ? student : teach(p.subject)),
      );
      const k = attemptKey(p, requesting ? u.id : id),
        x = all[k] && finish(all[k]);
      if (a === "clock" && x?.restart)
        return reply({ reset: true, done: true, now });
      check(x?.started);
      if (a === "clock")
        return reply({
          now,
          until: x.until,
          extra: x.extra,
          done: !inProgress(x),
        });
      check(inProgress(x), "The timer has ended.");
      if (requesting) {
        check(x.autoExtra, "The first 10 minutes are automatic.");
        check(!x.extra, "An extension has already been requested.");
        await save(k, { ...x, extra: "pending", askedAt: now }, [pk, own]);
      } else {
        check(x.extra === "pending", "There is no pending request.");
        const yes = a === "grantTime";
        await save(
          k,
          {
            ...x,
            extra: yes ? "approved" : "declined",
            until: x.until + (yes ? plusTen : 0),
          },
          [pk],
        );
      }
    }
    if (a === "series") {
      check(
        admin && b.name?.trim() && b.name.length <= 60,
        "Enter a series name.",
      );
      check(
        !Object.values(all).some((x) => x.seriesName === b.name.trim()),
        "Series already exists.",
      );
      let uid = crypto.randomUUID();
      await save("s:" + uid, { seriesName: b.name.trim(), uid, time: now });
    }
    if (a === "paper") {
      check(all[sk] && subs.includes(b.subject) && teach(b.subject));
      const base = sid + "-" + b.subject,
        current = slot(sid, b.subject);
      check(
        (b.original ?? null) === (current?.uid ?? null),
        "Data changed. Refresh and try again.",
      );
      const uid =
          current?.uid ?? (all["p:" + base] ? crypto.randomUUID() : base),
        k = "p:" + uid;
      check(editable(current), "Paper already opened.");
      if (current?.status === "Scheduled")
        check(
          current.opens > now &&
            Object.values(current.slots || {}).every((w) => w.opens > now),
          "Reschedule the paper before uploading questions.",
        );
      check(
        Array.isArray(b.q) &&
          b.q.length &&
          b.q.length <= 20 &&
          b.q.every(
            (x) => typeof x === "string" && x.trim() && x.length <= 3000,
          ),
        "Use 1–20 questions, each up to 3,000 characters.",
      );
      const extras =
        b.extras ??
        b.q.map((_, i) => ({
          image: current?.images?.[i],
          answer: current?.keyAnswers?.[i],
        }));
      check(Array.isArray(extras) && extras.length === b.q.length);
      const keyAnswers = extras.map((x) => x?.answer ?? "");
      validateKeys(keyAnswers, b.q.length);
      const images = [];
      for (const item of extras) {
        const image = item?.image;
        if (!image || current?.images?.includes(image)) {
          images.push(image || null);
          continue;
        }
        check(
          typeof image === "string" &&
            image.length < 300000 &&
            /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(image),
          "Choose a smaller picture.",
        );
        const ref = crypto.randomUUID();
        await save("i:" + ref, image);
        images.push(ref);
      }
      await save(
        k,
        current?.status === "Scheduled"
          ? { ...current, images, keyAnswers, q: b.q, roster: enrolled() }
          : {
              uid,
              sid,
              subject: b.subject,
              images,
              keyAnswers,
              q: b.q,
              status: "Draft",
            },
      );
    }
    const attempts = () =>
      Object.values(all)
        .filter((x) => x.paper)
        .map(finish);
    if (a === "schedule" || a === "cancelSchedule") {
      check(p && teach(p.subject) && editable(all[pk]));
      if (a === "cancelSchedule") {
        check(p.status === "Scheduled", "Already open.");
        await save(pk, {
          uid: p.uid,
          sid: p.sid,
          subject: p.subject,
          q: p.q,
          images: p.images,
          keyAnswers: p.keyAnswers,
          status: "Draft",
        });
      } else {
        check(["Draft", "Scheduled"].includes(p.status));
        checkTime();
        const roster = users()
          .filter((x) => x.role === "Student" && !x.removed)
          .map((x) => x.id);
        check(roster.length || !p.q.length, "Add students first.");
        await save(pk, {
          ...p,
          roster,
          status: "Scheduled",
          opens: b.opens,
          closes: b.closes,
        });
      }
    }
    if (["Open", "Closed", "Published"].includes(a)) {
      check(
        p &&
          teach(p.subject) &&
          { Draft: "Open", Open: "Closed", Closed: "Published" }[p.status] ===
            a,
      );
      const list = attempts().filter((x) => x.paper === p.uid && x.sent);
      if (a === "Published") {
        check(
          !attempts().some((x) => x.paper === p.uid && inProgress(x)),
          "Wait for active timers to finish.",
        );
        check(
          !attempts().some(
            (x) =>
              x.paper === p.uid &&
              x.restart?.closes > now &&
              !all["u:" + x.id]?.removed,
          ) &&
            !Object.entries(p.slots || {}).some(
              ([id, w]) =>
                w.closes > now &&
                !all["u:" + id]?.removed &&
                !all[attemptKey(p, id)],
            ),
          "An individual start window is still pending.",
        );
      }
      if (a === "Published")
        check(
          list.every(
            (x) =>
              x.offline ||
              (x.m?.length === p.q.length &&
                x.m.every((y) => typeof y === "boolean")),
          ),
          "Finish marking all submissions first.",
        );
      const roster = users()
        .filter((x) => x.role === "Student" && !x.removed)
        .map((x) => x.id);
      if (a === "Open") {
        check(roster.length, "Add students first.");
        check(p.q.length, "Add questions first.");
      }
      await save(pk, {
        ...p,
        status: a,
        ...(a === "Open" ? { roster, opens: now, timed: true } : {}),
        ...(a === "Closed" ? { closedAt: now } : {}),
        ...(a === "Published" ? { published: now } : {}),
      });
    }
    if (a === "start") {
      check(
        student && eligible(p) && p.status !== "Published" && isOpen(p, u.id),
        "This paper is closed.",
      );
      const k = "a:" + p.uid + ":" + u.id;
      check(
        !all[k]?.absent && !all[k]?.sent && !all[k]?.started,
        "This paper is closed.",
      );
      await save(
        k,
        {
          paper: p.uid,
          id: u.id,
          answers: all[k]?.answers || p.q.map(() => ""),
          ...(all[k]?.restart
            ? {
                restarted: true,
                changedAt: all[k].changedAt,
                changedBy: all[k].changedBy,
              }
            : {}),
          started: now,
          until: now + halfHour,
          sent: 0,
        },
        [pk, own],
      );
    }
    if (a === "submit" || a === "draft") {
      check(
        student && eligible(p) && p.status !== "Published",
        "This paper is closed.",
      );
      const k = attemptKey(p, u.id),
        active = all[k] && finish(all[k]);
      check(
        inProgress(active) &&
          (!active.restarted || b.started === active.started),
        "Time is up or the test has already been submitted.",
      );
      check(
        Array.isArray(b.answers) &&
          b.answers.length === p.q.length &&
          b.answers.every((x) => typeof x === "string" && x.length <= 2000),
        "Answers must be at most 2,000 characters each.",
      );
      if (a === "submit")
        check(
          complete(b.answers, p.q.length),
          "Answer every question before submitting.",
        );
      await save(
        k,
        { ...active, answers: b.answers, sent: a === "submit" ? now : 0 },
        [pk, own],
      );
      if (a === "draft" && b.quick) return reply({ saved: true, now });
    }
    if (a === "mark") {
      let k = "a:" + b.paper + ":" + id,
        x = all[k] && finish(all[k]);
      const correction =
        p?.status === "Published" &&
        x?.incomplete &&
        !x.sent &&
        b.confirmPublished === true;
      check(
        (x?.sent || correction) &&
          !x.offline &&
          teach(p.subject) &&
          (correction || ["Scheduled", "Open", "Closed"].includes(p.status)),
      );
      check(
        b.m?.length === p.q.length &&
          b.m.every((y) => y === null || typeof y === "boolean"),
      );
      const m = b.m.map((mark, i) => (answered(x.answers[i]) ? mark : false));
      check(
        !correction || m.every((v) => typeof v === "boolean"),
        "Finish marking all submissions first.",
      );
      await save(k, { ...x, m, sent: x.sent || x.until || now }, [pk]);
    }
    const series = Object.values(all)
      .filter((x) => x.seriesName)
      .sort((x, y) => y.time - x.time);
    // Keep the preview separate from papers and attempts. Only disclose
    // the assigned subject and opening time in the last half hour.
    const upcoming = [];
    if (student) {
      for (const paper of Object.values(all)) {
        if (
          !paper.status ||
          paper.archivedAt ||
          !paper.roster?.includes(u.id) ||
          ["Draft", "Published"].includes(paper.status)
        )
          continue;
        const attempt = all[attemptKey(paper, u.id)];
        if (attempt && !attempt.restart) continue;
        const slot = slotFor(paper, u.id);
        if (!slot && paper.status !== "Scheduled") continue;
        const opens = slot?.opens ?? paper.opens;
        if (now < opens && opens - now <= halfHour)
          upcoming.push({ subject: paper.subject, opens });
      }
      upcoming.sort((a, b) => a.opens - b.opens);
    }
    const papers = Object.values(all)
      .filter((x) => x.status && !x.archivedAt)
      .map(effective)
      .filter((x) => (student ? eligible(x) : teach(x.subject)))
      .map((x) => {
        if (!student) return { ...x, canEdit: editable(all["p:" + x.uid]) };
        const rawAttempt = all[attemptKey(x, u.id)],
          ownAttempt = rawAttempt && finish(rawAttempt),
          window = slotFor(x, u.id);
        if (!ownAttempt && (window?.opens ?? x.opens) > now) return null;
        const status =
          x.status === "Published"
            ? "Published"
            : ownAttempt?.restart?.opens > now
              ? "Scheduled"
              : ownAttempt?.absent || ownAttempt?.offline
                ? "Closed"
                : inProgress(ownAttempt) || isOpen(x, u.id)
                  ? "Open"
                  : "Closed";
        return {
          uid: x.uid,
          sid: x.sid,
          subject: x.subject,
          status,
          restart: !!ownAttempt?.restart,
          opens: window?.opens ?? x.opens,
          closes: window?.closes ?? x.closes,
          published: x.published,
          images:
            status === "Published" ||
            (ownAttempt?.started && !ownAttempt.restart && !ownAttempt.offline)
              ? x.images
              : undefined,
          keyAnswers: status === "Published" ? x.keyAnswers : undefined,
          q: x.q,
        };
      })
      .filter(Boolean);
    const rows = attempts().filter((x) =>
      papers.some((y) => y.uid === x.paper),
    );
    const visible = student
      ? rows
          .filter((x) => x.id === u.id)
          .map(({ changedBy, revision, offlineScore, ...x }) => ({
            ...x,
            ...(x.offline || x.absent || x.restart ? { answers: [] } : {}),
            offlineScore:
              all["p:" + x.paper].status === "Published"
                ? offlineScore
                : undefined,
            m: all["p:" + x.paper].status === "Published" ? x.m : null,
          }))
      : rows.map((x) => {
          // Autosaves change the draft revision constantly. Only report changes
          // to the timer or attendance until the paper is ready for marking.
          if (!inProgress(x)) return x;
          const { answers, revision, ...status } = x;
          return status;
        });
    if (student)
      for (const y of papers.filter((x) => x.status === "Published")) {
        const group = rows.filter((x) => x.sent && x.paper === y.uid);
        y.rank = rankOf(
          group,
          group.find((x) => x.id === u.id),
        );
        y.avg = group.length
          ? group.reduce((s, x) => s + score(x), 0) / group.length
          : null;
      }
    return reply({
      now,
      user: clean(u),
      upcoming: student ? upcoming : undefined,
      archived: admin
        ? Object.values(all)
            .filter((x) => x.archivedAt)
            .sort((a, b) => b.archivedAt - a.archivedAt)
            .map((x) => ({
              uid: x.uid,
              sid: x.sid,
              subject: x.subject,
              status: effective(x).status,
              archivedAt: x.archivedAt,
              count: x.q.length,
              preview: x.q[0]?.slice(0, 120) || "—",
            }))
        : [],
      people: student
        ? []
        : users()
            .filter((x) => admin || x.role === "Student")
            .map((x) =>
              admin ? clean(x) : { name: x.name, id: x.id, role: x.role },
            ),
      series: student
        ? series.filter((x) => papers.some((y) => y.sid === x.uid))
        : series,
      papers: student
        ? papers.map(({ roster, ...y }) => ({
            ...y,
            count: y.q.length,
            q:
              y.status !== "Published" &&
              !all["a:" + y.uid + ":" + u.id]?.started &&
              (!all["a:" + y.uid + ":" + u.id]?.sent ||
                all["a:" + y.uid + ":" + u.id]?.offline)
                ? []
                : y.q,
          }))
        : papers,
      rows: visible,
    });
  } catch (e) {
    return reply({
      error: e.message.includes("D1")
        ? "Storage unavailable. Please retry."
        : e.message,
    });
  }
}
