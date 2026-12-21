// Malayalam conjuncts may include invisible joiners. Preserve them in the stored text.
export const answered = (value) =>
  typeof value === "string" &&
  /[^\u2800\p{White_Space}\p{Default_Ignorable_Code_Point}\p{Cc}\p{Cf}\p{M}]/u.test(
    value,
  );
export const complete = (answers, n) =>
  Array.isArray(answers) && answers.length === n && answers.every(answered);
