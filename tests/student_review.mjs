import assert from "node:assert/strict";
import { studentReview } from "../app/answers.js";
const papers = ["Maths","English","GK","EVS","Malayalam"].map((subject,i) => ({
  subject, uid: subject, q: i===0 ? ["1","2","3"] : ["1","2"],
  published: 10-i, status: i===3 ? "Closed" : "Published"
}));
const rows = papers.map(({uid}) => ({
  paper:uid, id:"me", sent:1, m:[true,false], answers:["yes","no"]
}));
rows[0].m=[true,false,false];
rows[0].answers.push("");
rows[1].m=[true,true];
rows[2].offline=true;
rows[2].offlineScore=1;
rows[4].id="someoneElse";
const review = studentReview(papers, rows, "me");
assert.equal(review.latest.p.subject,"Maths");
assert.equal(review.best.p.subject,"English");
assert.equal(review.results.length,3);
assert.deepEqual([...review.mistakes.keys()],["Maths"]);
assert.deepEqual(review.mistakes.get("Maths").map(x=>x.answer),["no",""]);
assert.equal(studentReview(papers,rows,"new").results.length,0);
console.log("Published scores, student isolation, subject filters and unanswered questions passed");
