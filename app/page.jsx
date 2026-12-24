"use client";
import { ResultSummary, MistakeBook } from "./StudentReview";
import { BookOpenCheck, NotebookPen } from "lucide-react";
import { Practice, Reminder } from "./Practice";
import { Diagram, Attachment, Analysis } from "./Review";
import { Participation, TeacherAttendance, Tag, Highlights } from "./Participation";
import {
  answered,
  complete,
  score,
  graded,
  attendance,
  studentPapers,
  studentReview,
} from "./answers.js";
import {
  Upcoming,
  Schedule,
  Planner,
  Individual,
  Requests,
  AskTime,
  Clock,
  Importer,
  Report,
  useExam,
  timeIST,
} from "./features";
import { Locale, useT, translate } from "./locale";
import "@fontsource/noto-sans-malayalam/400.css";
import "@fontsource/noto-sans-malayalam/700.css";
import { useState, useEffect, useRef } from "react";
import {
  GraduationCap,
  Presentation,
  ShieldCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
  CircleHelp,
  RefreshCw,
  LogOut,
  Printer,
  ClipboardList,
  ChartColumn,
  Users,
  Trophy,
  KeyRound,
  School,
  Check,
  X,
} from "lucide-react";
const subjects = ["Malayalam", "EVS", "GK", "English", "Maths"];
const roles = {
  Student: GraduationCap,
  Teacher: Presentation,
  Admin: ShieldCheck,
};
const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
const fmt = (n) => (n == null ? "—" : Number(n.toFixed(1)));
const split = (t) => {
  const re = /^\s*(?:Q\s*)?\d{1,2}(?:[.):、]|-\s)\s*/i,
    lines = t.trim().split(/\n/);
  return (
    lines.filter((x) => re.test(x)).length >= 2 ||
    /^\s*(?:Q\s*)?1[.):、]\s+/i.test(lines[0])
      ? lines.reduce((a, l) => {
          if (re.test(l) || !a.length) a.push(l.replace(re, ""));
          else a[a.length - 1] += "\n" + l;
          return a;
        }, [])
      : lines
  )
    .map((x) => x.trim())
    .filter(Boolean);
};
function Table({ titles, rows }) {
  const tr = useT(),
    t = tr;
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {titles.map((t) => (
              <th key={t}>{tr(t)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p>{t("No records yet.")}</p>}
    </div>
  );
}
function Password({
  name = "password",
  label = "Password",
  placeholder = "Enter your password",
  login = false,
}) {
  const t = useT();
  const [show, set] = useState(false);
  return (
    <label>
      {t(label)}
      <span className="field">
        <LockKeyhole />
        <input
          name={name}
          autoComplete={login ? "current-password" : "new-password"}
          required
          minLength={login ? 1 : 8}
          maxLength={100}
          placeholder={t(placeholder)}
          type={show ? "text" : "password"}
        />
        <button
          type="button"
          aria-label={show ? t("Hide password") : t("Show password")}
          onClick={() => set(!show)}
        >
          {show ? <EyeOff /> : <Eye />}
        </button>
      </span>
    </label>
  );
}
function Form({ children, on }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget;
        on(Object.fromEntries(new FormData(f)), f);
      }}
    >
      {children}
    </form>
  );
}
function StudentName({ person, run }) {
  const t = useT();
  const [draft, setDraft] = useState(null);
  if (!draft)
    return (
      <div className="student-name">
        <span>{person.name}</span>
        <button
          className="link"
          onClick={() => setDraft({ previous: person.name, name: person.name })}
        >
          {t("Edit name")}
        </button>
      </div>
    );
  return (
    <form
      className="rename-student"
      onSubmit={(e) => {
        e.preventDefault();
        run("renameStudent", { id: person.id, ...draft }, "Student name updated", () => setDraft(null));
      }}
    >
      <small>{t("Login ID")} · {person.id}</small>
      <label>
        {t("Full name")}
        <input
          autoFocus
          required
          maxLength={80}
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          onKeyDown={(e) => { if (e.key === "Escape") setDraft(null); }}
        />
      </label>
      <div className="line">
        <button disabled={!answered(draft.name) || draft.name.trim() === draft.previous}>
          {t("Save name")}
        </button>
        <button type="button" className="soft" onClick={() => setDraft(null)}>
          {t("Cancel")}
        </button>
      </div>
    </form>
  );
}

function TeacherAccounts({ teachers, run, reset }) {
  const t = useT();
  const [editing, edit] = useState("");
  const [subject, choose] = useState("");
  const active = teachers.filter((x) => !x.removed);
  const removed = teachers.filter((x) => x.removed);
  const selected = active.find((x) => x.id === editing);
  const label = (x) => x.name + " (" + x.id + ")";
  function changeAccess(x) {
    const action = x.removed ? "restoreTeacher" : "removeTeacher";
    const prompt = x.removed
      ? "Restore this login with its existing password?"
      : "Remove teacher access? This signs the teacher out and keeps all papers and results.";
    if (confirm(label(x) + " — " + t(prompt)))
      run(
        action,
        { id: x.id },
        x.removed ? "Teacher login restored" : "Teacher login removed",
        () => {
          edit("");
          reset("");
        },
      );
  }
  return (
    <>
      <section>
        <h2>{t("Teachers")}</h2>
        {selected && (
          <div className="role-editor">
            <h3>
              {t("Edit role")} · {label(selected)}
            </h3>
            <p>
              {t(
                "Saving changes signs the teacher out. Their next login gives access only to the selected subject.",
              )}
            </p>
            <div className="line">
              <label>
                {t("Teaching subject")}
                <select
                  value={subject}
                  onChange={(e) => choose(e.target.value)}
                >
                  {subjects.map((s) => (
                    <option value={s} key={s}>
                      {t(s)}
                    </option>
                  ))}
                </select>
              </label>
              <button className="soft" onClick={() => edit("")}>
                {t("Cancel")}
              </button>
              <button
                disabled={selected.subject === subject}
                onClick={() =>
                  run(
                    "editTeacher",
                    { id: selected.id, subject, previous: selected.subject },
                    "Teacher role updated",
                    () => edit(""),
                  )
                }
              >
                {t("Save role")}
              </button>
            </div>
          </div>
        )}
        <Table
          titles={[
            "Name",
            "Login ID",
            "Teaching subject",
            "Role",
            "Recovery",
            "Login access",
          ]}
          rows={active.map((x) => [
            x.name,
            x.id,
            t(x.subject),
            <button
              className="soft"
              onClick={() => {
                reset("");
                choose(x.subject);
                edit(x.id);
                requestAnimationFrame(() =>
                  document
                    .querySelector(".role-editor")
                    ?.scrollIntoView({ block: "center" }),
                );
              }}
            >
              {t("Edit role")}
            </button>,
            <button
              onClick={() => {
                edit("");
                reset(x.id);
                requestAnimationFrame(() =>
                  document
                    .querySelector(".password-reset")
                    ?.scrollIntoView({ block: "center" }),
                );
              }}
            >
              {t("Reset")}
            </button>,
            <button className="remove-login" onClick={() => changeAccess(x)}>
              {t("Remove login")}
            </button>,
          ])}
        />
      </section>
      {removed.length > 0 && (
        <section>
          <h2>{t("Removed teacher logins")}</h2>
          <Table
            titles={["Name", "Login ID", "Teaching subject", "Login access"]}
            rows={removed.map((x) => [
              x.name,
              x.id,
              t(x.subject),
              <button className="soft" onClick={() => changeAccess(x)}>
                {t("Restore login")}
              </button>,
            ])}
          />
        </section>
      )}
    </>
  );
}
function Ranks({ rows, headers, title }) {
  const t = useT();
  let last = null,
    rank = 0;
  return (
    <section>
      <div className="line">
        <h2>{title}</h2>
        <button
          className="soft"
          onClick={(e) => {
            const node = e.currentTarget.closest("section");
            node.classList.add("printing");
            window.print();
            node.classList.remove("printing");
          }}
        >
          <Printer />
          {t("Print / PDF")}
        </button>
      </div>
      <Table
        titles={["Rank", "Student", ...headers]}
        rows={rows
          .sort(
            (a, b) =>
              (b.total ?? -1) - (a.total ?? -1) || a.name.localeCompare(b.name),
          )
          .map((r) => {
            if (last !== r.total) {
              last = r.total;
              rank++;
            }
            return [r.total == null ? "—" : rank, r.name, ...r.cols];
          })}
      />
      <p>
        {t(
          "Equal scores share a rank. Absent and unmarked entries are unranked.",
        )}
      </p>
    </section>
  );
}
export default function Home() {
  const [d, D] = useState({}),
    [role, R] = useState("Student"),
    [setup, S] = useState(false),
    [help, H] = useState(false),
    [page, P] = useState("Papers"),
    [history, setHistory] = useState(false),
    [pid, I] = useState(""),
    [sid, J] = useState(""),
    [subject, B] = useState(""),
    [extras, setExtras] = useState([]),
    [text, T] = useState(""),
    [msg, M] = useState(""),
    [busy, W] = useState(false),
    [filter, F] = useState(""),
    [selected, L] = useState(""),
    [answers, A] = useState([]),
    [marks, K] = useState([]),
    [reset, Z] = useState(""),
    [mode, V] = useState("Student");
  const pending = useRef(false),
    polling = useRef(false),
    generation = useRef(0);
  const original = useRef(null);
  const [ml, setML] = useState(false);
  const t = (x) => translate(x, ml);
  useEffect(() => {
    setML(localStorage.getItem("sv-lang") === "ml");
  }, []);
  useEffect(() => {
    document.documentElement.lang = ml ? "ml" : "en";
  }, [ml]);
  const { user: u, series = [], papers = [], people = [], rows = [] } = d;
  const teacher = u?.role === "Teacher",
    admin = u?.role === "Admin",
    student = u?.role === "Student",
    subs = admin || student ? subjects : [u?.subject],
    students = people.filter((x) => x.role === "Student");
  const name = (id) => {
    let x = students.find((y) => y.id === id);
    return x ? x.name + " (" + id + ")" : id;
  };
  const seriesName = (id) => series.find((s) => s.uid === id)?.seriesName;
  const p = papers.find((x) => x.uid === pid),
    mine = rows.find((x) => x.paper === pid && x.id === u?.id),
    list = rows.filter((x) => x.paper === pid && (x.sent || x.incomplete));
  const running = (x, id) =>
    rows.some(
      (y) =>
        y.paper === x.uid &&
        y.id === id &&
        y.started &&
        !y.sent &&
        !y.incomplete,
    );

  const unfinished = (paper, id) =>
    rows.some((y) => y.paper === paper.uid && y.id === id && y.incomplete);
  const missingLabel = (paper, id) =>
    t(unfinished(paper, id) ? "Incomplete" : "Absent");
  const firstBlank = p?.q.findIndex((_, i) => !answered(answers[i])) ?? -1;
  const doneCount = p?.q.filter((_, i) => answered(answers[i])).length || 0;
  const active = sid || series[0]?.uid,
    group = papers.filter((x) => x.sid === active);

  const questions = split(text);
  const timer = useExam({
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
  });
  const saving = timer.live && timer.status && timer.status !== "Saved";
  function go(s) {
    generation.current++;
    if (s === "Papers" && page !== "Paper") setHistory(false);
    P(s);
    M("");
    I("");
    L("");
    Z("");
    F("");
    window.scrollTo(0, 0);
  }
  async function run(action, body = {}, success = "", done) {
    if (pending.current) return;
    if (action === "poll") {
      if (polling.current) return;
      const seq = generation.current;
      polling.current = true;
      try {
        const data = await fetch("/api", {
          method: "POST",
          headers: { "content-type": "application/json", "x-school": "svups" },
          body: JSON.stringify({ action: "load" }),
        }).then((r) => r.json());
        if (seq !== generation.current || data.error) return;
        if (!data.user || data.user.id !== u.id) {
          go("Papers");
          D(data);
          return;
        }
        // Keep a stable tree on an unchanged attendance poll, including open forms.
        const { now: before, ...oldData } = d,
          { now: after, ...newData } = data;
        const crossed = (n) => before < n && n <= after;
        if (
          (teacher && ["Papers", "Paper", "Attendance"].includes(page)) ||
          JSON.stringify(oldData) !== JSON.stringify(newData) ||
          rows.some(
            (r) =>
              crossed(r.restart?.closes) ||
              crossed(r.restart?.opens) ||
              crossed(r.until),
          ) ||
          papers.some((y) =>
            Object.values(y.slots || {}).some(
              (w) => crossed(w.opens) || crossed(w.closes),
            ),
          )
        )
          D(data);
        if (page === "Paper" && !data.papers.some((x) => x.uid === pid))
          go("Papers");
      } catch {
      } finally {
        polling.current = false;
      }
      return;
    }
    generation.current++;
    pending.current = true;
    W(true);
    M("");
    if (action === "submit" || action === "draft" || action === "askTime")
      await timer.inFlight.current?.catch(() => {});
    try {
      const res = await fetch("/api", {
        method: "POST",
        headers: { "content-type": "application/json", "x-school": "svups" },
        body: JSON.stringify({
          ...body,
          action,
          ...(["draft", "submit", "askTime"].includes(action)
            ? { started: mine?.started }
            : {}),
        }),
      });
      const data = await res.json();
      if (data.error) {
        M(data.error);
        return;
      }
      D(data);
      if (
        student &&
        page === "Paper" &&
        mine?.started &&
        data.user &&
        data.rows?.some(
          (y) =>
            y.paper === pid &&
            (y.restart || (y.started && y.started !== mine.started)),
        )
      ) {
        go("Papers");
        A([]);
        M("Your timer was reset. Open the paper again.");
        return;
      }
      if (
        data.user &&
        page === "Paper" &&
        !data.papers.some((y) => y.uid === pid)
      ) {
        go("Papers");
        A([]);
        K([]);
        if (action === "load") success = "This paper is closed.";
      }
      if (!data.user || action === "login" || action === "setup") {
        go("Papers");
        S(false);
        setHistory(false);
        J("");
        T("");
        A([]);
        K([]);
        B("");
        V("Student");
      }
      if (data.expired) {
        M("Session ended. Please sign in again.");
        return;
      }
      done?.(data);
      M(success);
    } catch {
      M("Connection interrupted. Check your internet and retry.");
    } finally {
      pending.current = false;
      W(false);
    }
  }
  useEffect(() => {
    run("load");
  }, []);
  function open(x) {
    if (
      student &&
      x.status === "Open" &&
      !rows.some(
        (y) => y.paper === x.uid && y.id === u.id && (y.started || y.sent),
      )
    ) {
      if (
        confirm(
          t(
            "Start your 30-minute timer? Unfinished tests get 10 extra minutes automatically. Saved answers go to your teacher when time runs out.",
          ),
        )
      )
        run("start", { paper: x.uid }, "", (data) =>
          display(
            data.papers.find((y) => y.uid === x.uid),
            data.rows,
          ),
        );
    } else display(x, rows);
  }
  function display(x, records) {
    go("Paper");
    I(x.uid);
    A(
      records.find((y) => y.paper === x.uid && y.id === u.id)?.answers ||
        x.q.map(() => ""),
    );
  }
  function edit(s) {
    go("Editor");
    B(s);
    const current = group.find((x) => x.subject === s);
    setExtras(
      current?.q.map((_, i) => ({
        image: current.images?.[i],
        answer: current.keyAnswers?.[i],
      })) || [],
    );
    original.current = group.find((x) => x.subject === s)?.uid ?? null;
    T(
      group
        .find((x) => x.subject === s)
        ?.q.map((q, i) => i + 1 + ". " + q)
        .join("\n") || "",
    );
  }
  const selector = (
    <select
      aria-label={t("Series")}
      value={active || ""}
      onChange={(e) => J(e.target.value)}
    >
      {series.map((s) => (
        <option key={s.uid} value={s.uid}>
          {s.seriesName}
        </option>
      ))}
    </select>
  );
  const pick = (
    <select
      aria-label={t("Filter by subject")}
      value={filter}
      onChange={(e) => F(e.target.value)}
    >
      <option value="">{t("All subjects")}</option>
      {subs.map((s) => (
        <option value={s} key={s}>
          {t(s)}
        </option>
      ))}
    </select>
  );
  const title = (x) => seriesName(x.sid) + " · " + t(x.subject);
  const archived = (d.archived || []).filter((x) => x.sid === active);
  function removePaper(x) {
    const attempts = rows.filter((y) => y.paper === x.uid).length;
    if (
      confirm(
        [
          title(x) + " · " + t(x.status),
          x.q.length +
            " " +
            t("Questions") +
            " · " +
            attempts +
            " " +
            t("Attempts"),
          t(
            "Remove this trial paper? Its questions, attempts and results will be hidden from exams and reports. You can restore it while the subject slot is empty.",
          ),
        ].join("\n"),
      )
    )
      run(
        "removePaper",
        { paper: x.uid, status: x.status },
        "Trial paper removed",
        () => go("Papers"),
      );
  }
  const report = papers
    .filter(
      (x) => x.status === "Published" && (!filter || filter === x.subject),
    )
    .sort((a, b) => a.published - b.published);
  const nav = [
    ["Papers", ClipboardList],
    ["Progress", ChartColumn],
    ...(student ? [["My Mistake Book", NotebookPen]] : []),
    ["Practice", BookOpenCheck],
    ...(student
      ? []
      : [
          ["Rank lists", Trophy],
          ["Attendance", Users],
        ]),
    ...(admin ? [["Accounts", KeyRound]] : []),
    ["Password", LockKeyhole],
  ];
  const show = page === "Paper" || page === "Editor" ? "Papers" : page;
  const schedule =
    student && page === "Papers" ? studentPapers(papers, d.now) : null;
  const review = student && ["Papers", "Progress", "My Mistake Book"].includes(page)
    ? studentReview(papers, rows, u.id) : null;
  const visiblePapers = schedule?.[history ? "previous" : "current"] || [];
  const ready =
    group.length === 5 && group.every((y) => y.status === "Published");
  const totalSet = [...new Set(group.flatMap((y) => y.roster || []))];
  const attempt = (x, id) =>
    rows.find((y) => y.paper === x.uid && y.id === id && y.sent);
  const progress = (x) => {
    let group = rows.filter((y) => y.paper === x.uid && y.sent),
      mean = student ? x.avg : avg(group.map(score)),
      z = attempt(x, u.id);
    return [
      title(x),
      ...(student
        ? [
            z ? score(z) + " / " + x.q.length : missingLabel(x, u.id),
            z ? <meter min="0" max={x.q.length} value={score(z)} /> : null,
          ]
        : [group.length + " / " + x.roster.length]),
      fmt(mean) + " / " + x.q.length,
      student
        ? z
          ? fmt(score(z) - mean)
          : "—"
        : mean == null
          ? "—"
          : fmt((mean * 100) / x.q.length) + "%",
    ];
  };
  const entry = selected && list.find((y) => y.id === selected && !y.offline);
  const canMark =
    p?.status !== "Published" || (entry?.incomplete && !entry.sent);
  const monitor = (x) => (
    <Participation
      key={"monitor:" + x.uid}
      p={x}
      {...{ rows, run, name, title, people }}
      now={d.now}
    />
  );
  const attendanceMode = (x, id) =>
    attendance(
      x,
      rows.find((y) => y.paper === x.uid && y.id === id),
      id,
      d.now,
    );
  return (
    <Locale.Provider value={t}>
      <header>
        <div className="brand">
          <img
            className="school-logo"
            src="/svups.webp"
            alt="SVUPS"
            width="68"
            height="68"
          />
          <div>
            {t("Saraswathi Vijayam UPS")}
            <small>{t("Chendayad")}</small>
          </div>
        </div>
        <button
          className="lang soft"
          onClick={() => {
            localStorage.setItem("sv-lang", ml ? "en" : "ml");
            setML(!ml);
          }}
        >
          {ml ? "English" : "മലയാളം"}
        </button>
        {u ? (
          <div className="line">
            <span>
              {u.name} · {t(u.subject || u.role)}
            </span>
            <button className="soft" onClick={() => run("logout")}>
              <LogOut />
              {t("Sign out")}
            </button>
          </div>
        ) : (
          <button className="help" onClick={() => H(true)}>
            <CircleHelp />
            {t("Need help?")}
          </button>
        )}
      </header>
      {u && (
        <div className="portal-name" lang="en">
          CM KIDS SCHOLARSHIP LP LEARNING PORTAL <span>by SVUPS</span>
        </div>
      )}
      {help && (
        <div className="shade" onClick={() => H(false)}>
          <section role="dialog" onClick={(e) => e.stopPropagation()}>
            <h2>{t("Sign-in help")}</h2>
            <p>
              {t(
                "Choose your role and use the login ID and password issued by the school. For a forgotten password, contact your school admin.",
              )}
            </p>
            <button onClick={() => H(false)}>{t("Close")}</button>
          </section>
        </div>
      )}
      {!u ? (
        <main className="welcome">
          <div className="hero">
            <div className="badge">
              <GraduationCap />
              {t(" LP MOCK TEST PORTAL")}
            </div>
            <h1>
              {t("CM Kids")}
              <br />
              <em>{t("Scholarship Exam")}</em>
            </h1>
            <img
              src="/chendayad-campus.webp"
              alt={
                ml
                  ? "ചെണ്ടയാട് സരസ്വതി വിജയം യു പി സ്കൂളും കളിസ്ഥലവും"
                  : "Cartoon of Saraswathi Vijayam UPS, Chendayad, with the Jubilee Block and playground"
              }
              width="1672"
              height="941"
              fetchPriority="high"
            />
          </div>
          <div className="login">
            <h2>{setup ? t("Set up admin") : t("Welcome back!")}</h2>
            <p>
              {setup
                ? t("Create the school password for login ID admin.")
                : t("Sign in to your mock test portal.")}
            </p>
            <div className="tabs">
              {Object.entries(roles).map(([r, Icon]) => (
                <button
                  key={r}
                  className={role === r ? "active" : ""}
                  onClick={() => {
                    R(r);
                    S(false);
                    M("");
                  }}
                >
                  <Icon />
                  {t(r)}
                </button>
              ))}
            </div>
            <Form
              key={role + setup}
              on={(b) => run(setup ? "setup" : "login", { ...b, role })}
            >
              <label>
                {t("Login ID")}
                <span className="field">
                  <UserRound />
                  <input
                    name="id"
                    autoComplete="username"
                    defaultValue={role === "Admin" ? "admin" : ""}
                    readOnly={setup}
                    required
                    placeholder={t("Enter your login ID")}
                  />
                </span>
              </label>
              <Password
                login={!setup}
                placeholder={
                  setup ? t("At least 8 characters") : t("Enter your password")
                }
              />
              {msg && <strong role="alert">{t(msg)}</strong>}
              <button disabled={busy}>
                {setup ? t("Create admin account") : t("Sign in")}
              </button>
            </Form>
            {role === "Admin" && d.setup ? (
              <button
                className="link"
                onClick={() => {
                  S(!setup);
                  M("");
                }}
              >
                {setup ? t("Back to sign in") : t("Set up school admin")}
              </button>
            ) : (
              <button className="link" onClick={() => H(true)}>
                {t("Forgot password?")}
              </button>
            )}
          </div>
        </main>
      ) : (
        <main className="app">
          <nav hidden={!!timer.live}>
            {nav.map(([n, Icon]) => (
              <button
                key={n}
                className={n === show ? "active" : ""}
                onClick={() => go(n)}
              >
                <Icon />
                {t(n)}
              </button>
            ))}
            <button
              aria-label={t("Refresh")}
              onClick={() => run("load", {}, "Updated")}
            >
              <RefreshCw />
            </button>
          </nav>
          {msg && (
            <div className="notice" role="status">
              {t(msg)}
              <button onClick={() => M("")}>
                <X />
              </button>
            </div>
          )}
          <fieldset disabled={busy}>
            {!student && (
              <Requests
                rows={rows}
                papers={papers}
                title={title}
                name={name}
                run={run}
              />
            )}
            {teacher && ["Papers", "Paper", "Attendance"].includes(page) && (
              <TeacherAttendance
                key={"teacher-attendance:" + page}
                {...{page, papers, rows, run, name, title, people}}
                selectedPaper={p}
                seriesId={active}
                now={d.now}
              />
            )}
            {schedule && !history && (
              <h1 className="student-welcome">{t("Welcome,")} {u.name}!</h1>
            )}
            {student && page === "My Mistake Book" && (
              <MistakeBook {...{ review, title, subjects }} />
            )}
            {schedule && (
              <div
                className="paper-tabs"
                role="group"
                aria-label={t("My mock tests")}
              >
                <button
                  aria-pressed={!history}
                  onClick={() => setHistory(false)}
                >
                  {t("Current Exam")}
                </button>
                <button aria-pressed={history} onClick={() => setHistory(true)}>
                  {t("Previous Results")}
                </button>
              </div>
            )}
            {schedule && !history && (
              <Upcoming
                exams={d.upcoming || []}
                serverNow={d.now}
                receivedAt={timer.receivedAt}
                refresh={() => run("poll")}
              />
            )}
            {page === "Practice" && (
              <Practice
                key={u.id}
                {...{ student, subs, papers, title, role: u.role }}
              />
            )}
            {student && page === "Progress" && (
              <Highlights {...{ review, title }} />
            )}
            {page === "Papers" && (
              <>
                {!student && (
                  <div className="line">
                    <h1>{t("Mock test papers")}</h1>
                    {series.length > 0 && selector}
                  </div>
                )}
                {admin && (
                  <section>
                    <Form
                      on={(b, f) =>
                        run("series", b, "Series created", (data) => {
                          J(data.series[0].uid);
                          f.reset();
                        })
                      }
                    >
                      <div className="line">
                        <input
                          required
                          maxLength="60"
                          name="name"
                          placeholder={t("Series name, e.g. Mock Test 1")}
                          aria-label={t("New series name")}
                        />
                        <button>{t("Create series")}</button>
                      </div>
                    </Form>
                  </section>
                )}
                {admin &&
                  group
                    .filter(
                      (x) =>
                        x.roster &&
                        (x.status === "Open" ||
                          (x.status === "Closed" &&
                            rows.some(
                              (y) =>
                                y.paper === x.uid &&
                                (y.restart?.closes > d.now || running(x, y.id)),
                            ))),
                    )
                    .map(monitor)}
                {admin && active && (
                  <Planner
                    key={active}
                    subjects={subjects}
                    group={group}
                    series={active}
                    run={run}
                  />
                )}
                {student &&
                  !visiblePapers.length &&
                  (history || !d.upcoming?.length) && (
                    <section>
                      <h2>
                        {t(
                          history
                            ? "No previous results yet"
                            : "No exam open right now",
                        )}
                      </h2>
                      {!history && (
                        <p>
                          {t(
                            "Your exam countdown appears 30 minutes before the scheduled start.",
                          )}
                        </p>
                      )}
                    </section>
                  )}
                {!student && !series.length && (
                  <section>
                    {t(
                      admin
                        ? "Create a series and add students in Accounts before opening the first paper."
                        : "Ask the school admin to create a series.",
                    )}
                  </section>
                )}
                {(student
                  ? visiblePapers
                  : series.length
                    ? subs.map((s) => group.find((y) => y.subject === s))
                    : []
                ).map((x, index) => {
                  const s = x?.subject ?? subs[index],
                    z = x && attempt(x, u.id);
                  return (
                    <section key={student ? x.uid : s} className="line">
                      <div>
                        <h2>{t(s)}</h2>
                        {student && <small>{seriesName(x.sid)}</small>}
                        <p>
                          {x
                            ? (x.count || x.q.length) +
                              t(" questions · ") +
                              (student &&
                              unfinished(x, u.id) &&
                              (x.status !== "Published" || !z)
                                ? t("Incomplete")
                                : student && x.status === "Published"
                                  ? z
                                    ? score(z) + t(" marks")
                                    : t("Absent")
                                  : student && z
                                    ? t("Submitted · Awaiting result")
                                    : t(x.status))
                            : t("No paper yet")}
                        </p>
                        {x && !student && !x.q.length && (
                          <strong>{t("Questions needed")}</strong>
                        )}
                        {student && x?.restart && (
                          <strong>
                            {t("Your timer was reset. Open the paper again.")}
                          </strong>
                        )}
                        {student && z?.offline && (
                          <Tag status="Attended offline" />
                        )}
                        {x?.closes && (
                          <p>
                            {t("Entry window")} · {timeIST(x.opens)} –{" "}
                            {timeIST(x.closes)}
                            {t(" IST")}
                          </p>
                        )}
                        {student &&
                          x?.status === "Open" &&
                          !z &&
                          !unfinished(x, u.id) && (
                            <p>
                              {t("30 minutes from starting")} ·{" "}
                              {t("Autosave on")}
                            </p>
                          )}
                      </div>
                      <div className="line">
                        {(!x || x.status === "Draft" || x.canEdit) && (
                          <button className="soft" onClick={() => edit(s)}>
                            {x?.q.length ? t("Edit draft") : t("Add questions")}
                          </button>
                        )}
                        {x && (
                          <button
                            disabled={student && x.status === "Scheduled"}
                            onClick={() => open(x)}
                          >
                            {student
                              ? unfinished(x, u.id) &&
                                (x.status !== "Published" || !z)
                                ? t("View paper")
                                : x.status === "Published"
                                  ? t("View result")
                                  : z
                                    ? t("View submission")
                                    : x.status === "Scheduled"
                                      ? t("Upcoming")
                                      : x.status === "Open"
                                        ? rows.some(
                                            (r) =>
                                              r.paper === x.uid && r.started,
                                          )
                                          ? t("Resume test")
                                          : t("Take test")
                                        : t("View paper")
                              : t("Manage paper")}
                          </button>
                        )}
                        {admin && x && (
                          <button
                            className="remove-login"
                            onClick={() => removePaper(x)}
                          >
                            {t("Remove trial paper")}
                          </button>
                        )}
                      </div>
                    </section>
                  );
                })}
                {student && !history && (
                  <>
                    <ResultSummary {...{ review, title, open, go }} />
                    <Reminder key={u.id} go={go} />
                  </>
                )}
                {student && history && (
                  <Highlights {...{ review, title }} />
                )}
              </>
            )}
            {page === "Papers" && admin && archived.length > 0 && (
              <section>
                <h2>{t("Removed trial papers")}</h2>
                <Table
                  titles={[
                    "Teaching subject",
                    "Questions",
                    "Removed on",
                    "Status",
                    "Recovery",
                  ]}
                  rows={archived.map((x) => [
                    t(x.subject),
                    x.count + " · " + x.preview,
                    timeIST(x.archivedAt) + " IST",
                    t(x.status),
                    group.some((y) => y.subject === x.subject) ? (
                      t("Subject in use")
                    ) : (
                      <button
                        className="soft"
                        onClick={() =>
                          confirm(
                            title(x) +
                              " · " +
                              t(x.status) +
                              "\n" +
                              t(
                                "Restore this paper with its original schedule, attempts and results?",
                              ),
                          ) &&
                          run(
                            "restorePaper",
                            { paper: x.uid },
                            "Paper restored",
                          )
                        }
                      >
                        {t("Restore paper")}
                      </button>
                    ),
                  ])}
                />
              </section>
            )}
            {page === "Editor" && (
              <section>
                <h2>
                  {seriesName(active)} · {t(subject)}
                </h2>
                <p>
                  {t(
                    "Paste up to 20 questions. Use one per line or start each numbered question with 1. or 2. to keep options on separate lines. Each question carries one mark.",
                  )}
                </p>
                <textarea
                  rows="10"
                  aria-label={t("Questions")}
                  value={text}
                  placeholder={
                    "1. What is the capital of Kerala?\n2. കേരളത്തിന്റെ സംസ്ഥാന പക്ഷി ഏത്?"
                  }
                  onChange={(e) => T(e.target.value)}
                />
                <h3>
                  {t("Preview · ")}
                  {questions.length} / 20
                </h3>
                {questions.map((x, i) => (
                  <div className="line" key={i}>
                    <p className="pre">
                      {i + 1}. {x}
                    </p>
                    <Attachment
                      paper={original.current}
                      i={i}
                      value={extras[i] || {}}
                      update={(patch) =>
                        setExtras((old) => {
                          const n = old.slice();
                          n[i] = { ...n[i], ...patch };
                          return n;
                        })
                      }
                    />
                    {admin && (
                      <button
                        className="remove-login"
                        onClick={() => {
                          setExtras((old) =>
                            Array.from(
                              { length: questions.length },
                              (_, j) => old[j],
                            ).filter((_, j) => j !== i),
                          );
                          T(
                            questions
                              .filter((_, j) => j !== i)
                              .map((q, j) => j + 1 + ". " + q)
                              .join("\n"),
                          );
                        }}
                      >
                        {t("Remove question")}
                      </button>
                    )}
                  </div>
                ))}
                <div className="line">
                  <button className="soft" onClick={() => go("Papers")}>
                    {t("Cancel")}
                  </button>
                  <button
                    disabled={!questions.length || questions.length > 20}
                    onClick={() =>
                      run(
                        "paper",
                        {
                          q: questions,
                          extras: questions.map((_, i) => extras[i] || {}),
                          subject,
                          series: active,
                          original: original.current,
                        },
                        group.find((x) => x.subject === subject)?.status ===
                          "Scheduled"
                          ? "Questions scheduled"
                          : "Draft saved",
                        () => go("Papers"),
                      )
                    }
                  >
                    {t(
                      group.find((x) => x.subject === subject)?.status ===
                        "Scheduled"
                        ? "Save scheduled questions"
                        : "Save draft",
                    )}
                  </button>
                </div>
              </section>
            )}
            {page === "Paper" && p && (
              <>
                <div className="line">
                  <h1>{title(p)}</h1>
                  {admin && (
                    <button
                      className="remove-login"
                      onClick={() => removePaper(p)}
                    >
                      {t("Remove trial paper")}
                    </button>
                  )}
                  <button
                    disabled={!!saving}
                    className="soft"
                    onClick={() => go("Papers")}
                  >
                    {t(
                      student && history
                        ? "Previous Results"
                        : "Back to papers",
                    )}
                  </button>
                </div>
                {timer.live && (
                  <>
                    <Clock {...timer} />
                    <AskTime
                      mine={mine}
                      run={run}
                      remaining={timer.remaining}
                    />
                  </>
                )}
                {student ? (
                  <>
                    <section>
                      <h2>
                        {mine?.incomplete &&
                        (!mine.sent || p.status !== "Published")
                          ? t("Incomplete")
                          : p.status === "Published"
                            ? mine?.sent
                              ? t("Your score · ") +
                                score(mine) +
                                " / " +
                                p.q.length
                              : t("Absent")
                            : mine?.sent
                              ? t("Submitted · Awaiting result")
                              : p.status === "Open"
                                ? t("Answer all questions")
                                : t("Paper closed")}
                      </h2>
                      {mine?.offline && <Tag status="Attended offline" />}
                      {p.rank && (
                        <p>
                          {t("Rank")} {p.rank}
                        </p>
                      )}
                      {mine?.incomplete && (
                        <p>
                          {t(
                            "Time ended. Your saved answers are available to your teacher.",
                          )}
                        </p>
                      )}
                      {timer.live && (
                        <div className="coverage">
                          <progress value={doneCount} max={p.q.length} />
                          <b>
                            {doneCount} / {p.q.length} {t("answered")}
                          </b>
                          <p>
                            {t("Answer each question to unlock the next one.")}
                          </p>
                        </div>
                      )}
                      {p.status === "Published" && (
                        <p>
                          {t("Class average · ")}
                          {fmt(p.avg)} / {p.q.length}
                        </p>
                      )}
                    </section>
                    {!mine?.offline &&
                      p.q.map((q, i) =>
                        timer.live &&
                        firstBlank >= 0 &&
                        i > firstBlank ? null : (
                          <section
                            key={i}
                            className={
                              timer.live && i === firstBlank
                                ? "required-question"
                                : ""
                            }
                          >
                            <h3 className="pre">
                              {i + 1}. {q}
                            </h3>
                            <Diagram p={p} i={i} />
                            {timer.live ? (
                              <textarea
                                required
                                id={"answer-" + i}
                                disabled={!timer.remaining}
                                aria-label={t("Answer ") + (i + 1)}
                                rows="2"
                                maxLength="2000"
                                placeholder={t("Write your answer")}
                                aria-required="true"
                                value={answers[i] || ""}
                                onChange={(e) =>
                                  A(
                                    answers.map((v, j) =>
                                      i === j ? e.target.value : v,
                                    ),
                                  )
                                }
                              />
                            ) : (
                              <p className="pre">
                                {mine?.answers[i] || t("No answer")}
                              </p>
                            )}
                            {mine?.m && (
                              <div
                                className={
                                  mine.m[i] ? "rightMark" : "wrongMark"
                                }
                              >
                                <b>
                                  {mine.m[i] ? t("✓ Correct") : t("✗ Wrong")}
                                </b>
                                {p.keyAnswers?.[i] && (
                                  <p>
                                    {t("Correct answer")} · {p.keyAnswers[i]}
                                  </p>
                                )}
                              </div>
                            )}
                          </section>
                        ),
                      )}
                    {timer.live && (
                      <section className="line">
                        <button
                          className="soft"
                          onClick={() =>
                            run(
                              "draft",
                              { answers, paper: pid },
                              "Answers saved",
                            )
                          }
                        >
                          {t("Save answers")}
                        </button>
                        {firstBlank >= 0 && (
                          <button
                            className="soft"
                            onClick={() =>
                              document
                                .getElementById("answer-" + firstBlank)
                                ?.focus()
                            }
                          >
                            {t("Answer question")} {firstBlank + 1}
                          </button>
                        )}
                        <button
                          disabled={
                            !timer.remaining || !complete(answers, p.q.length)
                          }
                          onClick={() =>
                            complete(answers, p.q.length) &&
                            confirm(
                              t(
                                "Submit all answers now? You cannot edit them afterwards.",
                              ),
                            ) &&
                            run("submit", { answers, paper: pid }, "Submitted")
                          }
                        >
                          {t("Submit test")}
                        </button>
                      </section>
                    )}
                  </>
                ) : (
                  <>
                    {p.canEdit && (
                      <Schedule
                        key={p.uid + ":" + p.opens + ":" + p.closes}
                        p={p}
                        run={run}
                      />
                    )}
                    <Analysis
                      {...{ p, list, name }}
                      title={title(p)}
                      run={run}
                    />
                    {p.canEdit && (
                      <button className="soft" onClick={() => edit(p.subject)}>
                        {t(p.q.length ? "Edit draft" : "Add questions")}
                      </button>
                    )}
                    {admin && !!p.q.length && p.roster && (
                      <details
                        className="live-panel"
                        key={"attendance:" + p.uid}
                      >
                        <summary>
                          {t("Attendance")} · {t("Writing")}{" "}
                          {
                            rows.filter(
                              (x) => x.paper === pid && running(p, x.id),
                            ).length
                          }
                        </summary>
                        {monitor(p)}
                      </details>
                    )}
                    {!!p.q.length && p.roster && p.status !== "Published" && (
                      <Individual
                        key={"individual:" + p.uid}
                        p={p}
                        students={students}
                        rows={rows}
                        run={run}
                      />
                    )}
                    <section className="submission-list">
                      <div className="line">
                        <h2>
                          {t(p.status)} ·{" "}
                          {list.filter((x) => !x.offline).length}
                          {t(" submitted · ")}
                          {list.filter((x) => x.offline).length}{" "}
                          {t("Attended offline")} · {list.filter(graded).length}
                          {t(" marked")}
                        </h2>
                        {!!p.q.length &&
                          !["Scheduled", "Published"].includes(p.status) && (
                            <button
                              onClick={() => {
                                const [next, question] = {
                                  Draft: [
                                    "Open",
                                    "Open to all current students? The roster and questions will be locked.",
                                  ],
                                  Open: [
                                    "Closed",
                                    "Close class entry now? Running timers and individual start windows will continue.",
                                  ],
                                  Closed: [
                                    "Published",
                                    "Publish results and lock marks?",
                                  ],
                                }[p.status];
                                if (confirm(t(question)))
                                  run(
                                    next,
                                    { paper: pid },
                                    "Paper updated",
                                    () => L(""),
                                  );
                              }}
                            >
                              {
                                {
                                  Draft: t("Open paper"),
                                  Open: t("Close entry"),
                                  Closed: t("Publish results"),
                                }[p.status]
                              }
                            </button>
                          )}
                      </div>
                      {["Draft", "Scheduled"].includes(p.status) &&
                      !list.length ? (
                        p.q.map((q, i) => (
                          <p className="pre" key={i}>
                            {i + 1}. {q}
                            <Diagram p={p} i={i} />
                          </p>
                        ))
                      ) : (
                        <Table
                          titles={["Student", "Score", "Review"]}
                          rows={list.map((x) => [
                            <>
                              {name(x.id)}
                              {x.incomplete && (
                                <small>
                                  {t("Incomplete")} ·{" "}
                                  {x.answers.filter(answered).length}/
                                  {p.q.length} {t("answered")}
                                </small>
                              )}
                            </>,
                            graded(x)
                              ? score(x) + " / " + p.q.length
                              : t("Pending"),
                            x.offline ? (
                              <Tag status="Attended offline" />
                            ) : (
                              <button
                                onClick={() => {
                                  L(x.id);
                                  K(
                                    p.q.map((_, i) =>
                                      answered(x.answers[i])
                                        ? (x.m?.[i] ?? null)
                                        : false,
                                    ),
                                  );
                                  requestAnimationFrame(() =>
                                    document
                                      .querySelector(".marking")
                                      ?.scrollIntoView(),
                                  );
                                }}
                              >
                                {p.status === "Published" && x.sent
                                  ? t("View")
                                  : t("Mark answers")}
                              </button>
                            ),
                          ])}
                        />
                      )}
                    </section>
                    {entry && (
                      <section className="marking">
                        <h2>{name(selected)}</h2>
                        {p.q.map((q, i) => (
                          <div className="answer" key={i}>
                            <h3 className="pre">
                              {i + 1}. {q}
                            </h3>
                            <p className="pre">
                              <Diagram p={p} i={i} />
                              {entry.answers[i] || t("No answer")}
                            </p>
                            <div className="choices">
                              {[true, false].map((v) => (
                                <button
                                  disabled={
                                    !canMark || !answered(entry.answers[i])
                                  }
                                  key={String(v)}
                                  className={
                                    marks[i] === v ? (v ? "yes" : "no") : "soft"
                                  }
                                  onClick={() =>
                                    K(marks.map((x, j) => (i === j ? v : x)))
                                  }
                                >
                                  {v ? <Check /> : <X />}
                                  {v ? t("Correct") : t("Wrong")}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                        {canMark && (
                          <button
                            onClick={() => {
                              const confirmPublished = p.status === "Published";
                              if (
                                confirmPublished &&
                                !confirm(
                                  t(
                                    "This updates published results and ranks.",
                                  ),
                                )
                              )
                                return;
                              run(
                                "mark",
                                {
                                  paper: pid,
                                  id: selected,
                                  m: marks,
                                  confirmPublished,
                                },
                                "Marks saved",
                                () => {
                                  L("");
                                  requestAnimationFrame(() =>
                                    document
                                      .querySelector(".submission-list")
                                      ?.scrollIntoView({ block: "start" }),
                                  );
                                },
                              );
                            }}
                          >
                            {t("Save marks · ")}
                            {marks.filter((x) => x !== null).length} /{" "}
                            {marks.length}
                          </button>
                        )}
                      </section>
                    )}
                  </>
                )}
              </>
            )}
            {page === "Progress" && (
              <>
                <div className="line">
                  <h1>{student ? t("My progress") : t("Exam progress")}</h1>
                  {pick}
                </div>
                <Report
                  report={papers
                    .filter((x) => x.status === "Published")
                    .sort((a, b) => a.published - b.published)}
                  user={u}
                  people={students}
                  rows={rows}
                  title={title}
                />
                <section>
                  <h2>{t("Published papers")}</h2>
                  <Table
                    titles={
                      student
                        ? [
                            "Paper",
                            "My score",
                            "Progress",
                            "Class average",
                            "Difference",
                          ]
                        : ["Paper", "Present", "Class average", "Average %"]
                    }
                    rows={report.map(progress)}
                  />
                </section>
                {subs
                  .filter((s) => !filter || filter === s)
                  .map((s) => {
                    const exams = report.filter((x) => x.subject === s);
                    if (!exams.length) return null;
                    return (
                      <section key={s}>
                        <h2>{t(s)}</h2>
                        {student ? (
                          <Table
                            titles={["Series", "My score", "Class average"]}
                            rows={exams.map((x) => [
                              seriesName(x.sid),
                              attempt(x, u.id)
                                ? score(attempt(x, u.id)) + " / " + x.q.length
                                : missingLabel(x, u.id),
                              fmt(x.avg),
                            ])}
                          />
                        ) : (
                          <>
                            <Table
                              titles={[
                                "Student",
                                ...exams.map(
                                  (x) => seriesName(x.sid) + " / " + x.q.length,
                                ),
                              ]}
                              rows={students.map((kid) => [
                                name(kid.id),
                                ...exams.map((x) =>
                                  attempt(x, kid.id)
                                    ? score(attempt(x, kid.id))
                                    : x.roster.includes(kid.id)
                                      ? missingLabel(x, kid.id)
                                      : "—",
                                ),
                              ])}
                            />
                            <h3>{t("Most common mistakes")}</h3>
                            <Table
                              titles={[
                                "Series",
                                "Question",
                                "Wrong / marked",
                                "Error rate",
                              ]}
                              rows={exams
                                .flatMap((x) => {
                                  let g = rows.filter(
                                    (y) =>
                                      y.paper === x.uid &&
                                      !y.offline &&
                                      graded(y),
                                  );
                                  return x.q.map((q, i) => [
                                    seriesName(x.sid),
                                    q,
                                    g.filter((y) => !y.m[i]).length,
                                    g.length,
                                  ]);
                                })
                                .filter((r) => r[2])
                                .sort((a, b) => b[2] - a[2])
                                .map(([n, q, c, m]) => [
                                  n,
                                  q,
                                  c + " / " + m,
                                  fmt((c * 100) / m) + "%",
                                ])}
                            />
                          </>
                        )}
                      </section>
                    );
                  })}
              </>
            )}
            {admin && page === "Attendance" && (
              <>
                <div className="line">
                  <h1>{t("Attendance")}</h1>
                  {pick}
                </div>
                {papers
                  .filter(
                    (x) =>
                      x.roster &&
                      x.q.length &&
                      (!filter || filter === x.subject),
                  )
                  .map(monitor)}
                {!papers.some(
                  (x) =>
                    x.roster && x.q.length && (!filter || filter === x.subject),
                ) && <section>{t("No records yet.")}</section>}
              </>
            )}
            {page === "Rank lists" && (
              <>
                <div className="line">
                  <h1>{t("Rank lists")}</h1>
                  {series.length > 0 && selector}
                </div>
                {admin &&
                  (ready ? (
                    <Ranks
                      title={seriesName(active) + t(" · Overall")}
                      headers={[
                        ...subjects,
                        t("Total / ") +
                          group.reduce((n, x) => n + x.q.length, 0),
                      ]}
                      rows={totalSet.map((id) => {
                        let cols = subjects.map((s) => {
                            let x = group.find((y) => y.subject === s),
                              z = attempt(x, id);
                            return z
                              ? score(z)
                              : x.roster.includes(id)
                                ? missingLabel(x, id)
                                : "—";
                          }),
                          total = cols.every((x) => typeof x === "number")
                            ? cols.reduce((a, b) => a + b, 0)
                            : null;
                        return {
                          name: name(id),
                          cols: [
                            ...cols.map((v, i) =>
                              typeof v === "number" ? (
                                <>
                                  {v}{" "}
                                  <Tag
                                    status={attendanceMode(
                                      group.find(
                                        (x) => x.subject === subjects[i],
                                      ),
                                      id,
                                    )}
                                  />
                                </>
                              ) : (
                                v
                              ),
                            ),
                            total ?? t("Incomplete"),
                          ],
                          total,
                        };
                      })}
                    />
                  ) : (
                    <section>
                      {t(
                        "Overall ranks will appear after all five papers are published.",
                      )}
                    </section>
                  ))}
                {!group.some((x) => x.roster) && (
                  <section>{t("No papers opened yet.")}</section>
                )}
                {group
                  .filter(
                    (x) =>
                      x.roster &&
                      (x.status !== "Scheduled" ||
                        rows.some((y) => y.paper === x.uid)),
                  )
                  .map((x) => (
                    <Ranks
                      key={x.uid}
                      title={
                        title(x) +
                        " · " +
                        (x.status === "Published"
                          ? t("Final")
                          : t("Provisional"))
                      }
                      headers={[t("Score / ") + x.q.length, "Attendance"]}
                      rows={x.roster.map((id) => {
                        let z = attempt(x, id),
                          total = graded(z) ? score(z) : null;
                        return {
                          name: name(id),
                          total,
                          cols: [
                            total ?? (z ? t("Unmarked") : "—"),
                            <Tag status={attendanceMode(x, id)} />,
                          ],
                        };
                      })}
                    />
                  ))}
              </>
            )}
            {page === "Accounts" && admin && (
              <>
                <h1>{t("School accounts")}</h1>
                <Importer run={run} people={people} />
                <section>
                  <h2>{t("Create an account")}</h2>
                  <Form
                    on={(b, f) =>
                      run(
                        "create",
                        { ...b, role: mode },
                        "Account created. Give the student or teacher their login details privately.",
                        () => f.reset(),
                      )
                    }
                  >
                    <div className="line">
                      <select
                        aria-label={t("Role")}
                        value={mode}
                        onChange={(e) => V(e.target.value)}
                      >
                        <option value="Student">{t("Student")}</option>
                        <option value="Teacher">{t("Teacher")}</option>
                      </select>
                      {mode === "Teacher" && (
                        <select
                          aria-label={t("Teaching subject")}
                          name="subject"
                        >
                          {subjects.map((s) => (
                            <option value={s} key={s}>
                              {t(s)}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                    <div className="line">
                      <input
                        required
                        name="name"
                        maxLength="80"
                        placeholder={t("Full name")}
                        aria-label={t("Full name")}
                      />
                      <input
                        name="id"
                        required
                        placeholder={t("Unique login ID")}
                        aria-label={t("Login ID")}
                        autoComplete="off"
                      />
                    </div>
                    <Password placeholder={t("At least 8 characters")} />
                    <button>{t("Create account")}</button>
                  </Form>
                </section>
                {reset && (
                  <section className="password-reset">
                    <h2>
                      {t("Reset password · ")}
                      {reset}
                    </h2>
                    <Form
                      key={reset}
                      on={(b) =>
                        run(
                          "reset",
                          { ...b, id: reset },
                          "Password reset",
                          () => Z(""),
                        )
                      }
                    >
                      <Password />
                      <button>{t("Save new password")}</button>
                    </Form>
                  </section>
                )}
                <TeacherAccounts
                  teachers={people
                    .filter((x) => x.role === "Teacher")
                    .sort((a, b) => a.name.localeCompare(b.name))}
                  run={run}
                  reset={Z}
                />
                <section>
                  <h2>{t("Students")}</h2>
                  <Table
                    titles={[
                      "Name",
                      "Login ID",
                      "Role",
                      "Password change",
                      "Recovery",
                      "Login access",
                    ]}
                    rows={people
                      .filter((x) => x.role === "Student" && !x.removed)
                      .sort(
                        (a, b) =>
                          Number(b.request) - Number(a.request) ||
                          a.name.localeCompare(b.name),
                      )
                      .map((x) => [
                        <StudentName key={x.id} person={x} run={run} />,
                        x.id,
                        t(x.subject || x.role),
                        x.role === "Student" ? (
                          <>
                            {x.request && <b>{t("Requested ")}</b>}
                            <button
                              className="soft"
                              onClick={() =>
                                run(
                                  "permit",
                                  { id: x.id },
                                  "Permission updated",
                                )
                              }
                            >
                              {x.permit
                                ? t("Revoke permission")
                                : t("Allow once")}
                            </button>
                          </>
                        ) : (
                          "—"
                        ),
                        <button
                          onClick={() => {
                            Z(x.id);
                            requestAnimationFrame(() =>
                              document
                                .querySelector(".password-reset")
                                ?.scrollIntoView({ block: "center" }),
                            );
                          }}
                        >
                          {t("Reset")}
                        </button>,
                        x.role === "Student" ? (
                          <button
                            className="remove-login"
                            onClick={() => {
                              if (
                                confirm(
                                  name(x.id) +
                                    " — " +
                                    t(
                                      "Remove login access? This signs the student out and keeps past results.",
                                    ),
                                )
                              )
                                run(
                                  "removeStudent",
                                  { id: x.id },
                                  "Student login removed",
                                  () => Z(""),
                                );
                            }}
                          >
                            {t("Remove login")}
                          </button>
                        ) : (
                          "—"
                        ),
                      ])}
                  />
                </section>
                {students.some((x) => x.removed) && (
                  <section>
                    <h2>{t("Removed student logins")}</h2>
                    <Table
                      titles={["Name", "Login ID", "Login access"]}
                      rows={students
                        .filter((x) => x.removed)
                        .map((x) => [
                          <StudentName key={x.id} person={x} run={run} />,
                          x.id,
                          <button
                            className="soft"
                            onClick={() =>
                              confirm(
                                name(x.id) +
                                  " — " +
                                  t(
                                    "Restore this login with its existing password?",
                                  ),
                              ) &&
                              run(
                                "restoreStudent",
                                { id: x.id },
                                "Student login restored",
                              )
                            }
                          >
                            {t("Restore login")}
                          </button>,
                        ])}
                    />
                  </section>
                )}
              </>
            )}
            {page === "Password" && (
              <section>
                <h2>{t("Change password")}</h2>
                {student && !u.permit ? (
                  <>
                    <p>
                      {u.request
                        ? t(
                            "Waiting for admin approval. Refresh to check again.",
                          )
                        : t(
                            "Ask the school admin for permission to change your password.",
                          )}
                    </p>
                    {!u.request && (
                      <button onClick={() => run("request")}>
                        {t("Request permission")}
                      </button>
                    )}
                  </>
                ) : (
                  <Form
                    on={(b) =>
                      run("password", b, "Password changed. Sign in again.")
                    }
                  >
                    <Password
                      login
                      name="current"
                      label={t("Current password")}
                    />
                    <Password
                      label={t("New password")}
                      placeholder={t("At least 8 characters")}
                    />
                    <button>{t("Update password")}</button>
                  </Form>
                )}
              </section>
            )}
          </fieldset>
        </main>
      )}
      {!u && (
        <footer>
          <ShieldCheck />
          {t(" Secure access for students and staff")}
        </footer>
      )}
    </Locale.Provider>
  );
}
