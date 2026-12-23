import { useState, useEffect, useRef, useMemo } from "react";
import {
  Timer,
  FileDown,
  Medal,
  Star,
  TrendingUp,
  BookOpenCheck,
  Trophy,
  CalendarClock,
  Upload,
} from "lucide-react";
import { score } from "./answers";
import { useT } from "./locale";
export function Upcoming({ exams, serverNow, receivedAt, refresh }) {
  const t = useT();
  const [now, setNow] = useState(serverNow);
  const next = exams[0]?.opens;
  const poll = useRef(refresh);
  poll.current = refresh;
  useEffect(() => {
    const base = receivedAt;
    const time = () => serverNow + performance.now() - base;
    // Refresh exactly at the normal 19:30 IST preview boundary, including
    // when the student signed in earlier. A resumed tab rechecks the server.
    const day = 86400000;
    const preview =
      Math.floor((serverNow + 19800000) / day) * day + 14 * 3600000;
    const target = Math.min(
      next ?? Infinity,
      preview > serverNow ? preview : preview + day,
    );
    const check = () => {
      if (!document.hidden) poll.current();
    };
    const deadline = setTimeout(check, Math.max(0, target - time()) + 30);
    document.addEventListener("visibilitychange", check);
    setNow(time());
    const tick = next && setInterval(() => setNow(time()), 250);
    return () => {
      clearTimeout(deadline);
      clearInterval(tick);
      document.removeEventListener("visibilitychange", check);
    };
  }, [serverNow, next, receivedAt]);
  return exams.map(({ subject, opens }, i) => {
    const left = Math.max(0, Math.ceil((opens - now) / 1000));
    const digits = (n) => String(n).padStart(2, "0");
    return (
      <section className="exam-preview line" key={subject + opens + i}>
        <div>
          <strong>
            <CalendarClock size={19} /> {t("Upcoming exam")}
          </strong>
          <h2>{t(subject)}</h2>
          <span>
            {t("Opens")} · {timeIST(opens)} IST
          </span>
        </div>
        <div className="exam-count">
          <small>{t(left ? "Starts in" : "Checking availability…")}</small>
          <b role="timer">
            {digits(Math.floor(left / 60))}:{digits(left % 60)}
          </b>
        </div>
      </section>
    );
  });
}
export function timeIST(x) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(x);
}
function dateField(x) {
  return x ? new Date(x + 19800000).toISOString().slice(0, 16) : "";
}
const parseIST = (x) => Date.parse(x + ":00+05:30");
export function WindowForm({ initial, save, button, disabled = false }) {
  const t = useT();
  const [day, changeDay] = useState(dateField(initial?.opens).slice(0, 10));
  const [time, changeTime] = useState(
    dateField(initial?.opens).slice(11, 16) || "20:00",
  );
  const [minutes, changeMinutes] = useState(
    initial?.closes && initial?.opens
      ? Math.round((initial.closes - initial.opens) / 60000)
      : 30,
  );
  const start = day && time ? parseIST(day + "T" + time) : 0;
  const end = start + Number(minutes) * 60000;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save({ opens: start, closes: end });
      }}
    >
      <div className="timing">
        <label>
          {t("Exam date")}
          <input
            type="date"
            required
            value={day}
            onChange={(e) => changeDay(e.target.value)}
          />
        </label>
        <label>
          {t("Start time")} · IST
          <input
            type="time"
            required
            value={time}
            onChange={(e) => changeTime(e.target.value)}
          />
        </label>
        <label>
          {t("Entry window (minutes)")}
          <input
            required
            type="number"
            min={1}
            value={minutes}
            onChange={(e) => changeMinutes(e.target.value)}
          />
        </label>
        <button disabled={disabled}>{t(button)}</button>
      </div>
      {!!start && Number.isFinite(end) && end < 8640000000000000 && (
        <small>
          {t("Start before")} {timeIST(end)} IST ·{" "}
          {t("30 minutes from starting")}
        </small>
      )}
    </form>
  );
}
export function Planner({ subjects, group, series, run }) {
  const t = useT();
  const available = subjects.filter(
    (s) => !group.some((x) => x.subject === s && !x.canEdit),
  );
  const [picked, pick] = useState("");
  const subject = available.includes(picked) ? picked : available[0];
  if (!subject) return null;
  const x = group.find((y) => y.subject === subject);
  return (
    <section>
      <div className="line">
        <h2>
          <CalendarClock /> {t("Series timetable")}
        </h2>
        <select
          aria-label={t("Teaching subject")}
          value={subject}
          onChange={(e) => pick(e.target.value)}
        >
          {available.map((s) => (
            <option key={s} value={s}>
              {t(s)}
            </option>
          ))}
        </select>
      </div>
      <p>
        {t(
          "Assign a date to each subject. The teacher can add questions before release.",
        )}
      </p>
      <WindowForm
        key={subject + ":" + x?.opens + ":" + x?.closes}
        initial={x}
        button={x?.opens ? "Update schedule" : "Assign date"}
        save={(window) =>
          run(
            "plan",
            { series, subject, original: x?.uid, ...window },
            "Schedule saved",
            (data) => {
              const next = available.find(
                (s) =>
                  !data.papers.some(
                    (y) => y.sid === series && y.subject === s && y.opens,
                  ),
              );
              if (next) pick(next);
            },
          )
        }
      />
    </section>
  );
}
export function Schedule({ p, run }) {
  const t = useT();
  return (
    <section>
      <h2>
        <CalendarClock /> {t("Exam schedule")} · IST
      </h2>
      <p>
        {t(
          "The entry window controls when students can begin. Each gets 30 minutes from starting.",
        )}
      </p>
      <WindowForm
        initial={p}
        button={p.status === "Scheduled" ? "Update schedule" : "Schedule paper"}
        save={(window) =>
          run("schedule", { paper: p.uid, ...window }, "Schedule saved")
        }
      />
      {p.status === "Scheduled" && (
        <button
          className="soft"
          onClick={() =>
            confirm(t("Cancel this schedule and any individual times?")) &&
            run("cancelSchedule", { paper: p.uid }, "Returned to draft")
          }
        >
          {t("Cancel schedule")}
        </button>
      )}
    </section>
  );
}
export function Individual({ p, students, rows, run }) {
  const t = useT();
  const [chosen, choose] = useState("");
  const times = p.slots || {};
  const eligible = students
    .filter(
      (x) =>
        !x.removed && !rows.some((y) => y.paper === p.uid && y.id === x.id),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  const id = eligible.some((x) => x.id === chosen) ? chosen : eligible[0]?.id;
  if (!id) return null;
  const overrides = eligible.filter((x) => Object.hasOwn(times, x.id));
  return (
    <section>
      <h2>{t("Individual schedule")}</h2>
      <p>
        {t(
          "For students who have not started. This replaces the class time for the selected student only.",
        )}
      </p>
      <label className="student-choice">
        {t("Student")}
        <select value={id} onChange={(e) => choose(e.target.value)}>
          {eligible.map((x) => (
            <option value={x.id} key={x.id}>
              {x.name} ({x.id})
            </option>
          ))}
        </select>
      </label>
      <WindowForm
        key={id + ":" + times[id]?.opens + ":" + times[id]?.closes}
        initial={times[id]}
        button="Save individual time"
        save={(win) =>
          run(
            "individual",
            { paper: p.uid, id, ...win },
            "Individual time saved",
          )
        }
      />
      {overrides.map((x) => (
        <div key={x.id} className="line special-time">
          <div>
            <b>
              {x.name} ({x.id})
            </b>
            <small>
              {timeIST(times[x.id].opens)} – {timeIST(times[x.id].closes)} IST
            </small>
          </div>
          <button
            className="soft"
            onClick={() =>
              run(
                "clearIndividual",
                { paper: p.uid, id: x.id },
                "Class time restored",
              )
            }
          >
            {t("Use class time")}
          </button>
        </div>
      ))}
    </section>
  );
}
export function Requests({ rows, papers, run, name, title }) {
  const t = useT();
  const waiting = rows.filter(
    (x) => x.extra === "pending" && !x.sent && !x.incomplete,
  );
  if (!waiting.length) return null;
  return (
    <section className="requests">
      <h2>
        {t("Extra time requests")} · {waiting.length}
      </h2>
      {waiting.map((x) => (
        <div className="line special-time" key={x.paper + x.id}>
          <div>
            <b>{name(x.id)}</b>
            <small>
              {title(papers.find((p) => p.uid === x.paper))} · {t("Deadline")}{" "}
              {timeIST(x.until)} IST
            </small>
          </div>
          <div className="line">
            <button
              onClick={() =>
                run(
                  "grantTime",
                  { paper: x.paper, id: x.id },
                  "10 minutes added",
                )
              }
            >
              {t("Add 10 minutes")}
            </button>
            <button
              className="soft"
              onClick={() =>
                confirm(t("Decline this request?")) &&
                run(
                  "denyTime",
                  { paper: x.paper, id: x.id },
                  "Request declined",
                )
              }
            >
              {t("Decline")}
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
export function AskTime({ mine, run, remaining }) {
  const t = useT();
  if (!mine.autoExtra && !mine.extra)
    return (
      <p className="time-note">
        {t(
          "If you have unanswered questions at 30 minutes, you get 10 more minutes automatically.",
        )}
      </p>
    );
  return (
    <div className="line extra-time">
      {mine.autoExtra && <b>{t("Automatic 10 minutes added")}</b>}
      {mine.extra ? (
        <b>
          {t(
            {
              pending: "Waiting for time approval",
              approved: "10 minutes added",
              declined: "Request declined",
            }[mine.extra],
          )}
        </b>
      ) : (
        <button
          disabled={!remaining}
          className="soft"
          onClick={() => run("askTime", { paper: mine.paper }, "Request sent")}
        >
          {t("Request 10 extra minutes")}
        </button>
      )}
      {!mine.extra || mine.extra === "pending" ? (
        <small>
          {t("Keep working. Approval is required before the timer ends.")}
        </small>
      ) : null}
    </div>
  );
}
export async function post(body, keepalive = false) {
  const res = await fetch("/api", {
    method: "POST",
    headers: { "content-type": "application/json", "x-school": "svups" },
    body: JSON.stringify(body),
    keepalive,
  });
  return res.json();
}
export function useExam({
  student,
  papers,
  rows,
  p,
  mine,
  run,
  d,
  busy,
  answers,
  page,
}) {
  const [clock, setClock] = useState(Date.now),
    [status, setStatus] = useState(""),
    last = useRef(null),
    inFlight = useRef(null);
  const offset = useRef(0);
  const receivedAt = useMemo(() => performance.now(), [d.now]);
  useEffect(() => {
    if (d.now) offset.current = d.now - Date.now();
    setClock(Date.now() + offset.current);
  }, [d.now]);
  const live =
    student &&
    p?.status === "Open" &&
    mine?.started &&
    !mine.sent &&
    !mine.incomplete;
  const remaining = live
    ? Math.max(0, Math.ceil((mine.until - clock) / 1000))
    : 0;
  // Keep a single staff poller across data updates. Home guards against
  // concurrent requests and discards responses from a previous page.
  const poll = useRef(run);
  useEffect(() => { poll.current = run; });
  useEffect(() => {
    if (!d.user || student || !["Papers", "Paper", "Attendance", "Rank lists"].includes(page)) return;
    const refresh = () => { if (!document.hidden) poll.current("poll"); };
    const interval = setInterval(refresh, d.user.role === "Teacher" ? 5000 : 8000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [d.user?.id, d.user?.role, student, page]);
  useEffect(() => {
    if (!student) return;
    let retry = 0,
      lastPoll = Date.now(),
      stopped = false,
      checking = false;
    const id = setInterval(() => {
      const now = Date.now() + offset.current;
      if (live) setClock(now);
      if (
        !busy &&
        !checking &&
        Date.now() - lastPoll >=
          (live ? (mine.extra === "pending" ? 3000 : 12000) : 8000) &&
        document.visibilityState !== "hidden"
      ) {
        lastPoll = Date.now();
        if (live) {
          checking = true;
          post({ action: "clock", paper: p.uid })
            .then((result) => {
              if (
                !stopped &&
                (result.reset ||
                  result.extra !== mine.extra ||
                  result.until !== mine.until ||
                  result.done)
              )
                run("load");
            })
            .catch(() => {})
            .finally(() => {
              checking = false;
            });
        } else if (page === "Papers") run("poll");
      }
      if (
        student &&
        !busy &&
        now > retry &&
        (page === "Papers" ||
          page === "Paper" ||
          page === "Attendance" ||
          page === "Rank lists") &&
        (papers.some(
          (x) =>
            (x.status === "Scheduled" && x.q.length && x.opens <= now) ||
            (x.status === "Open" &&
              x.closes <= now &&
              !(
                student &&
                rows.some(
                  (r) =>
                    r.paper === x.uid && r.started && !r.sent && !r.incomplete,
                )
              )),
        ) ||
          rows.some(
            (x) =>
              x.started &&
              !x.sent &&
              !x.incomplete &&
              x.until &&
              x.until <= now,
          ))
      ) {
        retry = now + 4000;
        run("load");
      }
    }, 1000);
    return () => {
      stopped = true;
      clearInterval(id);
    };
  }, [d, page, busy, p?.uid, live]);
  useEffect(() => {
    last.current = JSON.stringify(mine?.answers);
    setStatus("");
  }, [mine]);
  useEffect(() => {
    if (!live || busy) return;
    const data = JSON.stringify(answers);
    if (data === last.current) return;
    setStatus("Saving…");
    let active = true,
      timer;
    const send = async () => {
      if (inFlight.current) {
        timer = setTimeout(send, 120);
        return;
      }
      try {
        const request = post({
          action: "draft",
          quick: true,
          paper: p.uid,
          started: mine.started,
          answers,
        });
        inFlight.current = request;
        const result = await request;
        if (!result.saved) {
          if (
            result.expired ||
            result.error === "This paper is closed." ||
            result.error?.startsWith("Time is up")
          ) {
            run("load");
            return;
          }
          throw Error();
        }
        if (active) {
          last.current = data;
          setStatus("Saved");
        }
      } catch {
        if (active) {
          setStatus("Save failed. Retrying…");
          timer = setTimeout(send, 2000);
        }
      } finally {
        inFlight.current = null;
      }
    };
    timer = setTimeout(send, 300);
    const leave = () => {
      if (data !== last.current)
        post(
          {
            action: "draft",
            quick: true,
            paper: p.uid,
            started: mine.started,
            answers,
          },
          true,
        ).catch(() => {});
    };
    window.addEventListener("pagehide", leave);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener("pagehide", leave);
    };
  }, [answers, live, p?.uid, mine?.started, busy]);
  return { live, remaining, status, inFlight, receivedAt };
}
export function Clock({ remaining, status }) {
  const t = useT();
  return (
    <div className={"clock " + (remaining < 120 ? "urgent" : "")}>
      <Timer />
      {t("Time left")}{" "}
      <b>
        {String(Math.floor(remaining / 60)).padStart(2, "0")}:
        {String(remaining % 60).padStart(2, "0")}
      </b>
      <small>{t(status || "Autosave on")}</small>
    </div>
  );
}
export function Importer({ people, run }) {
  const t = useT(),
    [batch, set] = useState([]),
    [error, E] = useState(""),
    [loading, W] = useState(false),
    [count, C] = useState(0);
  async function template() {
    try {
      const { default: write } = await import("write-excel-file/browser");
      await write(
        [
          ["Name", "Login ID", "Password"].map((value) => ({
            value,
            fontWeight: "bold",
            backgroundColor: "#08796D",
            color: "#FFFFFF",
          })),
        ],
        { columns: [{ width: 34 }, { width: 24 }, { width: 26 }] },
      ).toFile("SVUPS-Students.xlsx");
    } catch {
      E("Unable to download template.");
    }
  }
  async function read(file) {
    set([]);
    E("");
    C(0);
    if (!file) return;
    W(true);
    try {
      if (file.size > 2000000 || !file.name.toLowerCase().endsWith(".xlsx"))
        throw Error();
      const { readSheet } = await import("read-excel-file/browser");
      const [header, ...rows] = await readSheet(file);
      if (
        header
          ?.slice(0, 3)
          .map((x) => String(x).trim().toLowerCase())
          .join("|") !== "name|login id|password"
      )
        throw Error();
      const seen = new Set(people.map((x) => x.id));
      const values = [];
      for (const [i, r] of rows.entries()) {
        if (!r.some((x) => x != null && String(x).trim())) continue;
        const [name, id, password] = [
          String(r[0] ?? "").trim(),
          String(r[1] ?? "")
            .trim()
            .toLowerCase(),
          String(r[2] ?? ""),
        ];
        const problem =
          !name || name.length > 80
            ? "Enter a name."
            : !/^[a-z0-9._-]{2,32}$/.test(id)
              ? "Invalid login ID"
              : seen.has(id)
                ? "Duplicate login ID"
                : password.length < 8 ||
                    password.length > 100 ||
                    !password.trim()
                  ? "Use 8–100 characters for your password."
                  : "";
        if (problem) {
          E(t("Row") + " " + (i + 2) + " · " + t(problem));
          return;
        }
        seen.add(id);
        values.push({ name, id, password });
      }
      if (!values.length) throw Error();
      set(values);
    } catch {
      E("Use the .xlsx template with at least one student (max 2 MB).");
    } finally {
      W(false);
    }
  }
  async function upload() {
    W(true);
    E("");
    let done = 0;
    try {
      while (done < batch.length) {
        const result = await post({
          action: "import",
          students: batch.slice(done, done + 5),
        });
        if (!result.added)
          throw Error(
            result.error || "Import stopped. Check accounts before retrying.",
          );
        done += result.added;
        C(done);
      }
      set([]);
      await run("load", {}, t("Students added") + " · " + done);
    } catch (e) {
      set([]);
      E(
        t("Import stopped. Check accounts before retrying.") +
          " " +
          done +
          " " +
          t("Students added"),
      );
      await run("load");
    } finally {
      W(false);
    }
  }
  return (
    <section>
      <div className="line">
        <h2>
          <Upload /> {t("Import students from Excel")}
        </h2>
        <button className="soft" onClick={template}>
          {t("Download template")}
        </button>
      </div>
      <p>
        {t(
          "Use the first sheet. Enter one student per row and keep passwords private. Format IDs and passwords as text to preserve leading zeros.",
        )}
      </p>
      <input
        type="file"
        aria-label={t("Excel file")}
        accept=".xlsx"
        disabled={loading}
        onChange={(e) => {
          read(e.target.files[0]);
          e.target.value = "";
        }}
      />
      {error && (
        <p role="alert">
          <strong>{t(error)}</strong>
        </p>
      )}
      {!!batch.length && (
        <>
          <p>
            {batch.length} · {t("Students")} ·{" "}
            {batch
              .slice(0, 4)
              .map((x) => x.name + " (" + x.id + ")")
              .join(", ")}
            {batch.length > 4 ? " …" : ""}
          </p>
          <button disabled={loading} onClick={upload}>
            {loading
              ? count + " / " + batch.length
              : t("Create student accounts")}
          </button>
        </>
      )}
    </section>
  );
}
export function Report({ user, people, report, rows, title }) {
  const t = useT(),
    [id, set] = useState(""),
    [busy, W] = useState(false),
    [error, E] = useState(false);
  const student = user.role === "Student",
    person = student ? user : people.find((x) => x.id === id) || people[0];
  if (!person) return null;
  const results = report
    .filter((p) => student || p.roster.includes(person.id))
    .map((p) => {
      const group = rows.filter((y) => y.paper === p.uid && y.sent),
        z = group.find((x) => x.id === person.id);

      const mean = student
        ? p.avg
        : group.length
          ? group.reduce((a, x) => a + score(x), 0) / group.length
          : null;
      return {
        name: title(p),
        subject: p.subject,
        sid: p.sid,
        max: p.q.length,
        points: z ? score(z) : null,
        incomplete:
          !z &&
          p.status !== "Published" &&
          rows.some(
            (y) => y.paper === p.uid && y.id === person.id && y.incomplete,
          ),
        mean,
        rate: z ? score(z) / p.q.length : null,
      };
    });
  const taken = results.filter((x) => x.points != null);
  const badges = [
    [BookOpenCheck, "First paper", "Complete one paper", taken.length > 0],
    [
      Star,
      "High scorer",
      "Score at least 80%",
      taken.some((x) => x.rate >= 0.8),
    ],
    [
      Trophy,
      "Perfect score",
      "Get every answer right",
      taken.some((x) => x.rate === 1),
    ],
    [
      TrendingUp,
      "Improving",
      "Raise your percentage in the same subject",
      taken.some((x, i) =>
        taken
          .slice(0, i)
          .some((y) => y.subject === x.subject && y.rate < x.rate),
      ),
    ],
    [
      Medal,
      "All five",
      "Complete all five subjects in a series",
      taken.some((x) => taken.filter((y) => x.sid === y.sid).length === 5),
    ],
  ].filter((_, i) => i < 4 || user.role !== "Teacher");
  async function download() {
    W(true);
    E(false);
    try {
      const { makePDF } = await import("./report");
      await makePDF(
        person,
        results,
        badges.filter((x) => x[3]).map((x) => t(x[1])),
        t,
      );
    } catch {
      E(true);
    } finally {
      W(false);
    }
  }
  return (
    <section>
      <div className="line">
        <h2>{t("Individual report")}</h2>
        {!student && (
          <select
            value={person.id}
            onChange={(e) => set(e.target.value)}
            aria-label={t("Student")}
          >
            {people.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} ({x.id})
              </option>
            ))}
          </select>
        )}
        <button onClick={download} disabled={busy || !results.length}>
          <FileDown />
          {t("Download PDF")}
        </button>
      </div>
      {error && <p>{t("Unable to download report. Please retry.")}</p>}
      {student && (
        <>
          <h3>
            {t("Achievement badges")} · {badges.filter((x) => x[3]).length} /{" "}
            {badges.length}
          </h3>
          <div className="badges">
            {badges.map(([Icon, name, hint, won]) => (
              <div className={won ? "earned" : ""} key={name}>
                <Icon />
                <b>{t(name)}</b>
                <small>{t(hint)}</small>
                <span>{t(won ? "Earned" : "Locked")}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
