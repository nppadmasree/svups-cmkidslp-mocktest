import { useState } from "react";
import { Trophy, ClipboardCheck, NotebookPen, ArrowRight } from "lucide-react";
import { useT } from "./locale";
import { timeIST } from "./features";
import { Diagram } from "./Review";
import { answered } from "./answers";

export function ResultSummary({ review, title, open, go }) {
  const t = useT();
  const { latest, best, mistakes } = review;
  if (!latest) return null;
  const perfect = best.n === best.p.q.length;
  return (
    <div className="result-summary">
      <section className="best-result">
        <h2><Trophy /> {t("Personal best")}</h2>
        <strong>{title(best.p)}</strong>
        <div className="result-score">
          {best.n} / {best.p.q.length}
          <span>{Number((100 * best.n / best.p.q.length).toFixed(1))}%</span>
        </div>
        <p>{t(perfect ? "Fantastic! You got every question right!" :
          best.n > 0 ? "Well done! Keep building on your best score." :
          "Keep practising. Every question is a chance to learn.")}</p>
      </section>
      <section className="latest-result">
        <h2><ClipboardCheck /> {t("Latest result")}</h2>
        <strong>{title(latest.p)}</strong>
        <div className="result-score">
          {latest.n} / {latest.p.q.length}
          {latest.p.rank && <span>{t("Rank")} {latest.p.rank}</span>}
        </div>
        <small>{t("Published")} · {timeIST(latest.p.published)} IST</small>
        <button className="link" onClick={() => open(latest.p)}>
          {t("View result")} <ArrowRight />
        </button>
      </section>
      {!!mistakes.size && (
        <button className="soft revision-link" onClick={() => go("My Mistake Book")}>
          <NotebookPen /> {t("My Mistake Book")} <ArrowRight />
        </button>
      )}
    </div>
  );
}

export function MistakeBook({ review, subjects, title }) {
  const t = useT();
  const [selected, select] = useState("");
  const { mistakes, results } = review;
  const active = selected || mistakes.keys().next().value;
  const items = mistakes.get(active) || [];
  return (
    <div className="mistake-book">
      <h1>{t("My Mistake Book")}</h1>
      <p>{t("Review wrong and unanswered questions from published online exams.")}</p>
      <div className="subject-picks" role="group" aria-label={t("Subject")}>
        {subjects.map(s => (
          <button key={s} aria-pressed={active === s} onClick={() => select(s)}>
            {t(s)} <b>{mistakes.get(s)?.length || 0}</b>
          </button>
        ))}
      </div>
      {!items.length && <section>{t(results.length ?
        "No questions to review here yet." : "Your questions will appear after results are published.")}</section>}
      {items.map(({p,i,answer}) => (
        <section key={p.uid + ":" + i}>
          <small>{title(p)} · {t("Question")} {i+1}</small>
          <h3 className="pre">{p.q[i]}</h3>
          <Diagram p={p} i={i} />
          <div className="wrongMark">
            <b>{t("Your answer")}</b>
            <div className="pre">{answered(answer) ? answer : t("No answer")}</div>
          </div>
          {p.keyAnswers?.[i]?.trim() ? (
            <div className="rightMark">
              <b>{t("Correct answer")}</b>
              <div className="pre">{p.keyAnswers[i]}</div>
            </div>
          ) : <p>{t("Ask your teacher for the correct answer.")}</p>}
        </section>
      ))}
    </div>
  );
}
