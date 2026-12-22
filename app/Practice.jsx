import { useState, useEffect } from "react";
import {
  BookOpenCheck,
  Sparkles,
  Trophy,
  Lightbulb,
  CheckCircle,
  Plus,
  ChevronRight,
} from "lucide-react";
import { useT } from "./locale";
import { post } from "./features";
import { picture, compress } from "./Review";
async function ask(action, fields = {}) {
  const result = await post({ action: "practice" + action, ...fields });
  if (result.error || result.expired || result.user)
    throw Error(result.error || "Refresh and sign in again.");
  return result;
}
export function Reminder({ go }) {
  const [count, C] = useState(0),
    t = useT();
  useEffect(() => {
    let active = true;
    ask("List")
      .then(({ topics, sessions }) => {
        if (active)
          C(
            new Set(
              topics
                .filter(
                  (x) =>
                    !sessions.some(
                      (s) =>
                        s.subject === x.subject && (s.done || s.uid !== x.uid),
                    ),
                )
                .map((x) => x.subject),
            ).size,
          );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return count > 0 ? (
    <section className="practiceTip line">
      <b>
        <BookOpenCheck /> {t("Practice is ready")} · {count} {t("subjects")}
      </b>
      <button onClick={() => go("Practice")}>
        {t("Open practice")}
        <ChevronRight />
      </button>
    </section>
  ) : null;
}
const blank = () => ({ q: "", answer: "", hint: "" });
export function Practice({ student, subs, papers, title, role }) {
  const t = useT(),
    [data, D] = useState(null),
    [busy, W] = useState(false),
    [error, E] = useState(""),
    [view, V] = useState(null),
    [filter, F] = useState("");
  async function task(fn) {
    if (busy) return;
    W(true);
    E("");
    try {
      await fn();
    } catch (err) {
      E(err.message || "Please retry.");
      window.scrollTo(0, 0);
    } finally {
      W(false);
    }
  }
  async function refresh() {
    D(await ask("List"));
  }
  function show(next) {
    E("");
    V(next);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    task(refresh);
  }, []);
  const back = () =>
    task(async () => {
      await refresh();
      show(null);
    });
  const board = (x) =>
    task(async () =>
      show({ topic: x, board: (await ask("Board", { uid: x.uid })).rows }),
    );
  const start = (x) =>
    task(async () =>
      show({ topic: x, ...(await ask("Start", { uid: x.uid })) }),
    );
  const props = { task, back, show, subs, papers, title, board, role };
  const topics =
    data?.topics.filter((x) => !filter || x.subject === filter) || [];
  return (
    <div className="practice">
      <div className="line">
        <h1>{t("Daily practice")}</h1>
        {view ? (
          <button
            className="soft"
            onClick={() => {
              if (
                !view.edit ||
                confirm(t("Leave the editor? Unsaved changes will be lost."))
              )
                back();
            }}
          >
            {t("All topics")}
          </button>
        ) : (
          !student && (
            <button
              onClick={() =>
                show({
                  edit: {
                    subject: filter || subs[0],
                    topic: "",
                    size: 1,
                    items: [],
                  },
                })
              }
            >
              <Plus />
              {t("Create topic")}
            </button>
          )
        )}
      </div>
      {error && (
        <p className="notice wrongMark" role="alert">
          {t(error)}
        </p>
      )}
      {busy && (
        <div className="work" role="status">
          {t("Working…")}
        </div>
      )}
      <fieldset disabled={busy}>
        {view?.edit ? (
          <Editor initial={view.edit} {...props} />
        ) : view?.review ? (
          <Review draft={view.review} {...props} />
        ) : view?.session ? (
          <Session {...view} {...props} />
        ) : view?.board ? (
          <Board {...view} />
        ) : (
          <>
            <section className="practiceHero">
              <BookOpenCheck />
              <div>
                <h2>
                  {t(
                    student
                      ? "A little practice every day"
                      : "Practice library",
                  )}
                </h2>
                <p>
                  {t(
                    student
                      ? "One unit per subject each day. A correct first try earns one point. Get a hint and try again if needed. Resets at midnight IST."
                      : "Build a bank of up to 100 questions per topic. Review the answers and hints before publishing units of 1–5 questions.",
                  )}
                </p>
              </div>
            </section>
            <div className="line">
              <select
                aria-label={t("Subject")}
                value={filter}
                onChange={(e) => F(e.target.value)}
              >
                <option value="">{t("All subjects")}</option>
                {subs.map((s) => (
                  <option key={s} value={s}>
                    {t(s)}
                  </option>
                ))}
              </select>
              <button className="link" onClick={back}>
                {t("Refresh")}
              </button>
            </div>
            <div className="topicGrid">
              {topics.map((x) => {
                const session = data.sessions.find(
                    (s) => s.subject === x.subject,
                  ),
                  mine = session?.uid === x.uid;
                return (
                  <section key={x.uid}>
                    <small>
                      {t(x.subject)} ·{" "}
                      {student
                        ? t(
                            mine
                              ? session.done
                                ? "Completed"
                                : "In progress"
                              : session
                                ? "Come back tomorrow"
                                : "Ready",
                          )
                        : t(
                            x.live
                              ? "Published"
                              : x.sealed
                                ? "Paused"
                                : "Draft",
                          )}
                    </small>
                    <h2>{x.topic}</h2>
                    <p>
                      {x.count} {t("Questions")} · {Math.ceil(x.count / x.size)}{" "}
                      {t("units")} · {x.size} {t("per unit")}
                    </p>
                    <div className="line">
                      {student ? (
                        <button
                          disabled={!!session && !mine}
                          onClick={() => start(x)}
                        >
                          {t(
                            mine
                              ? session.done
                                ? "Review"
                                : "Resume"
                              : session
                                ? "Daily limit"
                                : "Start practice",
                          )}
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            task(async () => {
                              const { draft } = await ask("Review", {
                                uid: x.uid,
                              });
                              show({ review: draft });
                            })
                          }
                        >
                          {t("Review")}
                        </button>
                      )}
                      {(student || x.sealed) && (
                        <button className="soft" onClick={() => board(x)}>
                          <Trophy />
                          {t("Leaderboard")}
                        </button>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
            {data && !topics.length && (
              <section>
                {t(
                  student
                    ? "No published practice yet."
                    : "Create a topic to get started.",
                )}
              </section>
            )}
          </>
        )}
      </fieldset>
    </div>
  );
}
function Review({ draft, task, show, back, role }) {
  const t = useT(),
    [approved, A] = useState(false);
  return (
    <section>
      <small>
        {t(draft.subject)} · {t("Review")}
      </small>
      <h2>{draft.topic}</h2>
      {!draft.sealed && (
        <button className="soft" onClick={() => show({ edit: draft })}>
          {t("Edit draft")}
        </button>
      )}
      {draft.items.map((x, i) => (
        <div className="reviewItem" key={i}>
          {i % draft.size === 0 && (
            <small>
              {t("Unit")} {1 + i / draft.size}
            </small>
          )}
          <h3>
            {i + 1}. {x.q}
          </h3>
          <b>
            {t("Correct answer")} · {x.answer || "—"}
          </b>
          <p>
            {t("Hint")} · {x.hint || "—"}
          </p>
        </div>
      ))}
      {!draft.live && role === "Admin" ? (
        <p>{t("The subject teacher must approve publication.")}</p>
      ) : (
        <>
          {!draft.live && (
            <label className="approve">
              <input
                type="checkbox"
                checked={approved}
                onChange={(e) => A(e.target.checked)}
              />
              {t(
                "I checked all questions, answers and hints. Publish these units to students and lock this version.",
              )}
            </label>
          )}
          <button
            disabled={!draft.live && !approved}
            onClick={() =>
              task(async () => {
                await ask("Publish", {
                  uid: draft.uid,
                  version: draft.version,
                  live: !draft.live,
                  approved,
                });
                await back();
              })
            }
          >
            {t(draft.live ? "Pause practice" : "Approve and publish")}
          </button>
        </>
      )}
    </section>
  );
}
function Editor({ initial, subs, papers, title, show, task }) {
  const t = useT(),
    [draft, D] = useState(initial),
    [text, T] = useState(""),
    [consent, C] = useState(false),
    [count, N] = useState(5),
    [file, H] = useState(null),
    [page, P] = useState(1);
  const { subject, topic, items, size } = draft;
  const change = (patch) => {
    D({ ...draft, ...patch });
    C(false);
  };
  const append = (more) => {
    if (!more.length || items.length + more.length > 100)
      throw Error("Use 1–100 questions.");
    change({ items: [...items, ...more] });
  };
  const samples = papers.filter(
    (p) => p.subject === subject && p.status === "Published",
  );
  const suggest = (extract) =>
    task(async () => {
      if (text.length > 16000)
        throw Error("Select up to 16,000 characters for AI.");
      const result = await ask("AI", {
        subject,
        topic,
        consent,
        count: Math.min(count, 100 - items.length),
        sample: text,
        extract,
      });
      append(result.items);
    });
  async function read() {
    let content = "";
    if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
      const pdf = await import("pdfjs-dist");
      pdf.GlobalWorkerOptions.workerSrc = (
        await import("pdfjs-dist/build/pdf.worker.min.mjs?url")
      ).default;
      const doc = await pdf.getDocument({
        data: await file.arrayBuffer(),
        isEvalSupported: false,
      }).promise;
      try {
        if (page < 1 || page > doc.numPages)
          throw Error("Check the page number.");
        const sheet = await doc.getPage(page);
        content = (await sheet.getTextContent()).items
          .map((s) => (s.str || "") + (s.hasEOL ? "\n" : " "))
          .join("")
          .trim();
        if (content.length < 25) {
          if (!consent || !topic.trim())
            throw Error(
              "Enter a topic and allow AI to read this scanned page.",
            );
          const canvas = document.createElement("canvas"),
            base = sheet.getViewport({ scale: 1 }),
            viewport = sheet.getViewport({
              scale: 1800 / Math.max(base.width, base.height),
            });
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await sheet.render({
            canvasContext: canvas.getContext("2d"),
            viewport,
          }).promise;
          content = (
            await ask("AI", {
              subject,
              topic,
              consent,
              image: compress(canvas, 1800, 1400000),
            })
          ).text;
        }
      } finally {
        await doc.destroy();
      }
    } else if (file.name.toLowerCase().endsWith(".txt"))
      content = await file.text();
    else
      content = (
        await ask("AI", {
          subject,
          topic,
          consent,
          image: await picture(file, 1800, 1400000),
        })
      ).text;
    T((old) => [old, content].filter(Boolean).join("\n"));
    C(false);
  }
  return (
    <>
      <section>
        <h2>{t("Topic settings")}</h2>
        <div className="line">
          <label>
            {t("Subject")}
            <select
              value={subject}
              disabled={!!draft.uid}
              onChange={(e) => {
                change({ subject: e.target.value });
                T("");
              }}
            >
              {subs.map((s) => (
                <option key={s} value={s}>
                  {t(s)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Topic")}
            <input
              value={topic}
              maxLength={90}
              placeholder={t("e.g. Place value")}
              onChange={(e) => change({ topic: e.target.value })}
            />
          </label>
          <label>
            {t("Questions per unit")}
            <select
              value={size}
              onChange={(e) => change({ size: +e.target.value })}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
      </section>
      <section>
        <h2>
          <Sparkles /> {t("Source material")}
        </h2>
        <p>
          {t(
            "Paste one question per line. Separate the answer and hint with | and alternate answers with ;",
          )}
        </p>
        <select
          value=""
          aria-label={t("Use mock paper")}
          onChange={(e) => {
            const p = samples.find((s) => s.uid === e.target.value);
            if (p) {
              T(p.q.map((q, i) => i + 1 + ". " + q).join("\n"));
              C(false);
            }
          }}
        >
          <option value="">{t("Use mock paper")}</option>
          {samples.map((p) => (
            <option key={p.uid} value={p.uid}>
              {title(p)}
            </option>
          ))}
        </select>
        <textarea
          rows={6}
          value={text}
          onChange={(e) => {
            T(e.target.value);
            C(false);
          }}
          placeholder="12 + 8 = ? | 20; twenty | Start at 12 and count on by 8."
        />
        <button
          className="soft"
          disabled={!text.trim()}
          onClick={() =>
            task(async () => {
              const rows = text
                .split(/\r?\n/)
                .filter((x) => x.trim())
                .map((x) => {
                  const [q, answer = "", ...hint] = x.split("|");
                  return { q, answer, hint: hint.join("|") };
                });
              append(rows);
              T("");
            })
          }
        >
          {t("Add typed questions")}
        </button>
        <details>
          <summary>{t("Import a photo, PDF page or text file")}</summary>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,.pdf,.txt"
            onChange={(e) => {
              H(e.target.files[0]);
              P(1);
              C(false);
            }}
          />
          {file && /\.pdf$/i.test(file.name) && (
            <label>
              {t("PDF page")}
              <input
                type="number"
                min="1"
                value={page}
                onChange={(e) => {
                  P(+e.target.value);
                  C(false);
                }}
              />
            </label>
          )}
          <p>
            {t(
              "Use one page at a time. Check the extracted text before adding questions. Photos and scans need AI permission below.",
            )}
          </p>
          <button
            className="soft"
            disabled={
              !file ||
              (!/\.(txt|pdf)$/i.test(file.name) && (!consent || !topic.trim()))
            }
            onClick={() => task(read)}
          >
            {t("Read into source material")}
          </button>
        </details>
        <label className="approve">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => C(e.target.checked)}
          />
          {t(
            "Allow Cloudflare AI to process this topic and selected material for drafts. Use permitted material without student information.",
          )}
        </label>
        <div className="line">
          <label>
            {t("Draft count")}
            <select value={count} onChange={(e) => N(+e.target.value)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <button
            className="soft"
            disabled={
              !topic.trim() || !consent || !text.trim() || items.length >= 100
            }
            onClick={() => suggest(true)}
          >
            {t("Extract questions")}
          </button>
          <button
            disabled={!topic.trim() || !consent || items.length >= 100}
            onClick={() => suggest(false)}
          >
            <Sparkles />
            {t("Generate similar questions")}
          </button>
        </div>
      </section>
      <section>
        <h2>
          {t("Question bank")} · {items.length}/100
        </h2>
        <p>
          {t("Check every answer and hint. Order determines the daily units.")}
        </p>
        {items.map((x, i) => (
          <div className="reviewItem" key={i}>
            <div className="line">
              <b>
                {t("Unit")} {Math.floor(i / size) + 1} · Q{i + 1}
              </b>
              <button
                className="link"
                onClick={() =>
                  change({ items: items.filter((_, j) => j !== i) })
                }
              >
                {t("Remove question")}
              </button>
            </div>
            {Object.entries({
              q: "Question",
              answer: "Correct answer",
              hint: "Hint",
            }).map(([k, label]) => (
              <label key={k}>
                {t(label)}
                <textarea
                  rows={k === "q" ? 2 : 1}
                  maxLength={{ q: 1200, answer: 300, hint: 500 }[k]}
                  value={x[k]}
                  onChange={(e) =>
                    change({
                      items: items.map((row, j) =>
                        i === j ? { ...row, [k]: e.target.value } : row,
                      ),
                    })
                  }
                />
              </label>
            ))}
          </div>
        ))}
        <div className="line">
          <button
            className="soft"
            disabled={items.length >= 100}
            onClick={() => append([blank()])}
          >
            <Plus />
            {t("Add question")}
          </button>
          <button
            disabled={!topic.trim() || items.length < size}
            onClick={() =>
              task(async () => {
                const result = await ask("Draft", draft);
                show({ review: result.draft });
              })
            }
          >
            {t("Save and review")}
          </button>
        </div>
      </section>
    </>
  );
}
function Session({ topic, session, task, show, board }) {
  const t = useT(),
    [value, S] = useState("");
  const {
    question,
    retry,
    hint,
    marks,
    review,
    total,
    done,
    start,
    day,
    responses,
  } = session;
  const points = marks.filter(Boolean).length;
  return (
    <section>
      <small>
        {t(topic.subject)} · {t("Unit")} {1 + start / topic.size}
      </small>
      <h2>{topic.topic}</h2>
      <progress max={total} value={marks.length} />
      <div className="line">
        <b>
          {marks.length} / {total} {t("answered")}
        </b>
        <b>
          {t("Score")} · {points}/{total}
        </b>
      </div>
      {done ? (
        <div className="practiceHero">
          <CheckCircle />
          <h2>{t(points === total ? "Perfect score" : "Practice complete")}</h2>
          <button onClick={() => board(topic)}>
            <Trophy />
            {t("Leaderboard")}
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            task(async () => {
              const result = await ask("Answer", {
                uid: topic.uid,
                index: marks.length,
                day,
                value,
                retry,
              });
              S("");
              show({ topic, ...result });
            });
          }}
        >
          <h3 className="pre">
            {marks.length + 1}. {question}
          </h3>
          {retry && (
            <div className="hint">
              <Lightbulb /> {t("Try once more")} · {hint}
            </div>
          )}
          <input
            required
            maxLength={300}
            aria-label={t("Write your answer")}
            placeholder={t("Write your answer")}
            value={value}
            onChange={(e) => S(e.target.value)}
          />
          <button disabled={!value.trim()}>{t("Check answer")}</button>
        </form>
      )}
      {review
        .map((x, i) => (
          <div className="reviewItem" key={i}>
            <b>
              {i + 1}. {x.q}
            </b>
            <p className={responses[i].right ? "rightMark" : "wrongMark"}>
              {t(
                marks[i]
                  ? "✓ Correct"
                  : responses[i].right
                    ? "Correct with hint"
                    : "✗ Wrong",
              )}{" "}
              · {responses[i].value}
            </p>
            <p>
              {t("Correct answer")} · {x.answer}
            </p>
          </div>
        ))
        .reverse()}
    </section>
  );
}
function Board({ topic, board }) {
  const t = useT(),
    [q, Q] = useState(-1);
  const rows = board
    .filter((x) => q < 0 || x.marks[q] != null)
    .map((x) => ({
      ...x,
      score: q < 0 ? x.marks.filter(Boolean).length : +x.marks[q],
    }))
    .sort((x, y) => y.score - x.score);
  const scores = [...new Set(rows.map((x) => x.score))];
  return (
    <section>
      <small>
        {t(topic.subject)} · {t("Leaderboard")}
      </small>
      <h2>{topic.topic}</h2>
      <select
        aria-label={t("Leaderboard")}
        value={q}
        onChange={(e) => Q(+e.target.value)}
      >
        <option value={-1}>{t("Entire topic")}</option>
        {Array.from({ length: topic.count }, (_, i) => (
          <option key={i} value={i}>
            {t("Question")} {i + 1}
          </option>
        ))}
      </select>
      <p>
        {t(
          "Best first-try score per question from completed units. Ties share a rank.",
        )}
      </p>
      {rows.map((x) => (
        <div key={x.label} className={"boardRow " + (x.mine ? "mine" : "")}>
          <b>{scores.indexOf(x.score) + 1}</b>
          <span>
            {x.label} {x.mine && t("(You)")}
          </span>
          <strong>
            {x.score} / {q < 0 ? topic.count : 1}
          </strong>
        </div>
      ))}
      {!rows.length && <p>{t("No completed units yet.")}</p>}
    </section>
  );
}
