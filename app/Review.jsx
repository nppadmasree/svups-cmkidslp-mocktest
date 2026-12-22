import { useEffect, useState } from "react";
import { ImagePlus, FileDown } from "lucide-react";
import { post } from "./features";
import { useT } from "./locale";

export function compress(source, max = 1250, limit = 87000) {
  const canvas = document.createElement("canvas");
  let scale = Math.min(1, max / Math.max(source.width, source.height));
  for (let n = 0; n < 9; n++) {
    canvas.width = Math.max(1, Math.round(source.width * scale));
    canvas.height = Math.max(1, Math.round(source.height * scale));
    const c = canvas.getContext("2d");
    c.fillStyle = "white";
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.drawImage(source, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL("image/jpeg", 0.85);
    if (data.length <= limit) return data;
    scale *= 0.82;
  }
  throw Error("Choose a smaller picture.");
}
export async function picture(file, ...opts) {
  const pic = await createImageBitmap(file);
  try {
    return compress(pic, ...opts);
  } finally {
    pic.close();
  }
}
export function Diagram({ p, i, refId = p.images?.[i] }) {
  const [src, set] = useState(""),
    [retry, R] = useState(0),
    t = useT();
  useEffect(() => {
    let cancel = false;
    set("");
    if (refId && !refId.startsWith("data:"))
      post({ action: "diagram", paper: p.uid, index: i, image: refId })
        .then((x) => {
          if (!cancel) set(x.image || "error");
        })
        .catch(() => {
          if (!cancel) set("error");
        });
    return () => {
      cancel = true;
    };
  }, [refId, p.uid, i, retry]);
  if (!refId) return null;
  if (src === "error")
    return (
      <button className="soft" onClick={() => R(retry + 1)}>
        {t("Retry image")}
      </button>
    );
  const url = refId.startsWith("data:") ? refId : src;
  return url ? (
    <img className="diagram" src={url} alt={t("Question") + " " + (i + 1)} />
  ) : (
    <small>{t("Loading image…")}</small>
  );
}
export function Attachment({ paper, i, value, update }) {
  const t = useT();
  return (
    <div className="attachment">
      <Diagram p={{ uid: paper }} i={i} refId={value.image} />
      <div className="line">
        <label className="pick">
          <ImagePlus size={17} /> {t("Add image")}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={async (e) => {
              const f = e.target.files[0];
              e.target.value = "";
              if (!f) return;
              try {
                update({ image: await picture(f) });
              } catch {
                alert(t("Choose a smaller picture."));
              }
            }}
          />
        </label>
        {value.image && (
          <button className="link" onClick={() => update({ image: null })}>
            {t("Remove image")}
          </button>
        )}
        <input
          aria-label={t("Correct answer") + " " + (i + 1)}
          maxLength={500}
          placeholder={t("Correct answer (optional)")}
          value={value.answer || ""}
          onChange={(e) => update({ answer: e.target.value })}
        />
      </div>
    </div>
  );
}
export function Analysis({ p, list, name, title, run }) {
  const t = useT(),
    [editing, E] = useState(null),
    [busy, W] = useState(false);
  if (!p.q.length) return null;
  const data = p.q
    .map((q, i) => {
      const group = (v) =>
        list.filter((x) => !x.offline && x.m?.[i] === v).map((x) => name(x.id));
      const yes = group(true),
        no = group(false),
        n = yes.length + no.length;
      return { i, q, yes, no, n, rate: n ? no.length / n : -1 };
    })
    .sort((a, b) => b.rate - a.rate);
  return (
    <section className="analysis">
      <div className="line">
        <h2>{t("Question analysis")}</h2>
        <button
          className="soft"
          disabled={busy || !data[0].n}
          onClick={async () => {
            W(true);
            try {
              await (await import("./report")).questionPDF(title, data, t);
            } catch {
              alert(t("Unable to download report. Please retry."));
            } finally {
              W(false);
            }
          }}
        >
          <FileDown />
          {t("Download PDF")}
        </button>
      </div>
      <p>{t("Highest error rate first · Graded online answers only")}</p>
      {data
        .filter((x) => x.n)
        .map((x) => (
          <details key={x.i}>
            <summary>
              Q{x.i + 1} · {Math.round(x.rate * 100)}% {t("Wrong")} ·{" "}
              {x.q.slice(0, 85)}
            </summary>
            <p className="pre">{x.q}</p>
            <Diagram p={p} i={x.i} />
            <p className="rightMark">
              {t("Correct")} ({x.yes.length}) · {x.yes.join(", ") || "—"}
            </p>
            <p className="wrongMark">
              {t("Wrong")} ({x.no.length}) · {x.no.join(", ") || "—"}
            </p>
          </details>
        ))}
      {!editing ? (
        <button
          className="link"
          onClick={() =>
            E({
              previous: p.keyAnswers || [],
              keys: p.q.map((_, i) => p.keyAnswers?.[i] || ""),
            })
          }
        >
          {t("Edit answer key")}
        </button>
      ) : (
        <>
          <p>
            {t(
              "Students see this key after publication. Marks stay unchanged.",
            )}
          </p>
          {p.q.map((q, i) => (
            <label key={i}>
              {i + 1}. {q}
              <input
                maxLength={500}
                value={editing.keys[i]}
                onChange={(e) =>
                  E({
                    ...editing,
                    keys: editing.keys.map((a, j) =>
                      j === i ? e.target.value : a,
                    ),
                  })
                }
              />
            </label>
          ))}
          <div className="line">
            <button
              onClick={() =>
                run(
                  "keyAnswers",
                  { paper: p.uid, q: p.q, ...editing },
                  "Updated",
                  () => E(null),
                )
              }
            >
              {t("Save answer key")}
            </button>
            <button className="soft" onClick={() => E(null)}>
              {t("Cancel")}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
