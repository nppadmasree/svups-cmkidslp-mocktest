import { useState } from "react";
import { Trophy, Award } from "lucide-react";
import { useT } from "./locale";
import { attendance, score } from "./answers";
import { WindowForm, timeIST } from "./features";

export function Tag({ status }) {
  const t = useT();
  return (
    <span
      className={
        "mode " +
        (status === "Attended offline"
          ? "offline"
          : status === "Absent"
            ? "absent"
            : "")
      }
    >
      {t(status === "Submitted" ? "Attended online" : status)}
    </span>
  );
}
function Controls({ p, x, id, name, state, run }) {
  const t = useT();
  const [points, set] = useState(x?.offlineScore ?? "");
  const published = p.status === "Published";
  const send = (action, details = {}) => {
    const desc =
      action === "offline"
        ? t("Attended offline") + " · " + points + " / " + p.q.length
        : action === "absent"
          ? t("Absent")
          : t("Reset timer") +
            " · " +
            (details.immediate ? t("Now") : timeIST(details.opens) + " IST");
    if (
      confirm(
        [
          name,
          desc,
          published
            ? t("This updates published results and ranks.")
            : t("Confirm changes?"),
        ].join("\n"),
      )
    )
      run(
        action,
        {
          id,
          paper: p.uid,
          version: x?.changedAt ?? 0,
          started: x?.started ?? 0,
          status: p.status,
          ...details,
        },
        "Updated",
      );
  };
  return (
    <div className="studentControls">
      {x?.incomplete && (
        <p>
          {t("Incomplete")} · {t("Saved answers available for review")}
        </p>
      )}
      {x?.restart && (
        <p>
          {t("New start window")} · {timeIST(x.restart.opens)} –{" "}
          {timeIST(x.restart.closes)} IST
        </p>
      )}
      {state !== "Writing" && (p.status === "Closed" || published) && (
        <>
          <form
            className="line"
            onSubmit={(e) => {
              e.preventDefault();
              send("offline", { points: Number(points) });
            }}
          >
            <label>
              {t("Offline score")} / {p.q.length}
              <input
                type="number"
                inputMode="numeric"
                required
                min="0"
                max={p.q.length}
                step="1"
                value={points}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <button>{t("Save offline score")}</button>
            <button
              type="button"
              className="soft"
              onClick={() => send("absent")}
            >
              {t("Mark absent")}
            </button>
          </form>
        </>
      )}
      {!published &&
        !x?.offline &&
        (x?.started || x?.restart || x?.absent || p.status === "Closed") && (
          <details>
            <summary>{t("Reset timer")}</summary>
            <p>
              {t(
                "Saved answers stay. The student gets 30 minutes from re-entry. Ask them to refresh and start again.",
              )}
            </p>
            <button
              type="button"
              onClick={() => send("restart", { immediate: true })}
            >
              {t("Allow restart now")}
            </button>
            <p>{t("Or choose a new start window")}</p>
            <WindowForm
              save={(w) => send("restart", w)}
              button="Schedule restart"
            />
          </details>
        )}
    </div>
  );
}
export function Participation({ p, rows, now, run, name, title, people }) {
  const t = useT();
  const [filter, choose] = useState("");
  const entries = new Map(
    rows.filter((x) => x.paper === p.uid).map((x) => [x.id, x]),
  );
  const roster = p.roster.map((id) => {
    const x = entries.get(id);
    return { id, x, state: attendance(p, x, id, now) };
  });
  const closed = ["Closed", "Published"].includes(p.status);
  const categories = [
    "Writing",
    "Submitted",
    "Incomplete",
    "Not yet started",
    "Attended offline",
    "Absent",
  ];
  return (
    <section className="monitor">
      <div className="line">
        <h2>
          {title(p)} · {t("Attendance")}
        </h2>
        <small>
          {t(p.status)} · {t("Students")} {roster.length}
        </small>
      </div>
      <div className="counts">
        {categories.map((s) => (
          <button
            key={s}
            aria-pressed={s === filter}
            onClick={() => choose(filter === s ? "" : s)}
          >
            <b>{roster.filter((r) => r.state === s).length}</b>
            {t(s)}
          </button>
        ))}
      </div>
      <small>
        {t("Tap a count to see names.")}{" "}
        {t("Writing means the timer is running.")} {t("Updated")} ·{" "}
        {new Date(now).toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
        })}{" "}
        IST
      </small>
      {closed && (
        <small>
          {t(
            "Students who never started are absent. Review incomplete attempts under Manage paper.",
          )}
        </small>
      )}
      {filter && (
        <div className="roster">
          <h3>{t(filter)}</h3>
          {!roster.some((r) => r.state === filter) && <p>{t("None")}</p>}
          {roster
            .filter((r) => r.state === filter)
            .map(({ id, x, state }) => {
              const label = name(id);
              const slot = x?.restart ?? p.slots?.[id];
              const detail =
                state === "Writing"
                  ? t("Time left") +
                    " · " +
                    Math.ceil((x.until - now) / 60000) +
                    " min · " +
                    timeIST(x.until) +
                    " IST" +
                    (x.autoExtra
                      ? " · " + t("Automatic 10 minutes added")
                      : "") +
                    (x.extra === "approved"
                      ? " · " + t("10 minutes added")
                      : "")
                  : x?.offline
                    ? score(x) + " / " + p.q.length
                    : x?.incomplete
                      ? t("Incomplete")
                      : state === "Not yet started" && slot
                        ? timeIST(slot.opens) + " IST"
                        : "";
              const item = (
                <>
                  {label} {detail && <small>{detail}</small>}
                </>
              );
              if (
                state === "Submitted" ||
                (x?.incomplete && x.m) ||
                people.find((y) => y.id === id)?.removed ||
                (!closed && !x?.started && !x?.restart)
              )
                return <p key={id}>{item}</p>;
              return (
                <details key={id + ":" + x?.changedAt}>
                  <summary>{item}</summary>
                  <Controls {...{ p, x, id, state, run }} name={label} />
                </details>
              );
            })}
        </div>
      )}
    </section>
  );
}
export function Highlights({ papers, rows, title }) {
  const t = useT();
  const results = papers
    .filter((p) => p.status === "Published" && p.rank)
    .map((p) => ({ p, n: score(rows.find((x) => x.paper === p.uid)) }))
    .sort((a, b) => b.p.published - a.p.published);
  if (!results.length) return null;
  const best = results.reduce((a, b) =>
    a.n / a.p.q.length >= b.n / b.p.q.length ? a : b,
  );
  const wins = results.filter((r) => r.p.rank <= 5);
  return (
    <section className="highlights">
      <h2>
        <Trophy /> {t("Personal best")}
      </h2>
      <div className="line">
        <strong>{title(best.p)}</strong>
        <b>
          {best.n} / {best.p.q.length} ·{" "}
          {Number(((100 * best.n) / best.p.q.length).toFixed(1))}%
        </b>
      </div>
      {!!wins.length && (
        <>
          <h3>
            <Award /> {t("Well done! You made the top 5.")}
          </h3>
          {wins.map(({ p, n }) => (
            <div key={p.uid} className="line">
              <span>
                {title(p)} · {n}/{p.q.length}
              </span>
              <b>
                {t("Rank")} {p.rank}
              </b>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
