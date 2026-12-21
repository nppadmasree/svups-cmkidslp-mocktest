// Malayalam conjuncts may include invisible joiners. Preserve them in the stored text.
export const answered = (value) =>
  typeof value === "string" &&
  /[^\u2800\p{White_Space}\p{Default_Ignorable_Code_Point}\p{Cc}\p{Cf}\p{M}]/u.test(
    value,
  );
export const complete = (answers, n) =>
  Array.isArray(answers) && answers.length === n && answers.every(answered);

export const score = (x) =>
  x?.offlineScore ?? x?.m?.filter(Boolean).length ?? 0;
export const graded = (x) =>
  Number.isInteger(x?.offlineScore) ||
  (x?.m && x.m.every((y) => typeof y === "boolean"));
export function rankOf(group, own) {
  if (!own || !graded(own)) return null;
  const higher = group
    .filter(graded)
    .map(score)
    .filter((s) => s > score(own));
  return 1 + new Set(higher).size;
}
export function attendance(p, x, id, now) {
  if (x?.offline) return "Attended offline";
  if (x?.sent) return "Submitted";
  if (x?.absent) return "Absent";
  if (x?.started && !x.incomplete && x.until > now) return "Writing";
  const w = x?.restart || p.slots?.[id];
  if (
    !x?.started &&
    (w ? w.closes > now : ["Open", "Scheduled"].includes(p.status))
  )
    return "Not yet started";
  return "Absent";
}
