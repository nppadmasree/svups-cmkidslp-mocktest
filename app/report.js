import { jsPDF } from "jspdf";
export async function makePDF(person, results, badges, t) {
  await Promise.all(
    [400, 700].map((w) =>
      document.fonts.load(w + ' 28px "Noto Sans Malayalam"', "മലയാളം"),
    ),
  );
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const canvas = document.createElement("canvas");
  canvas.width = 1240;
  canvas.height = 1754;
  const c = canvas.getContext("2d");
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const ink = "#15374a",
    green = "#067667";
  const line = (s, x, y, size = 26, color = ink, w = 400, width = 1080) => {
    c.fillStyle = color;
    c.font = w + " " + size + 'px Arial,"Noto Sans Malayalam",sans-serif';
    c.fillText(String(s), x, y, width);
  };
  const pages = Math.ceil(results.length / 15);
  for (let n = 0; n < pages; n++) {
    if (n) doc.addPage();
    rect(0, 0, 1240, 1754, "#fff");
    rect(0, 0, 1240, 234, ink);
    line("SARASWATHI VIJAYAM UPS  •  CHENDAYAD", 74, 68, 26, "#9be0cd", 700);
    line(t("Individual progress report"), 74, 143, 46, "#fff", 700);
    line("CM Kids Scholarship Exam LP", 74, 196, 28, "#fff");
    line(person.name, 74, 305, 38, green, 700, 785);
    line(person.id, 885, 305, 27, ink, 400, 275);
    line(
      t("Achievement badges") + "  ·  " + (badges.join("   /   ") || "—"),
      74,
      371,
      25,
    );
    rect(70, 416, 1100, 70, green);
    [t("Paper"), t("My score"), t("Class average"), "%"].forEach((s, i) =>
      line(
        s,
        [90, 610, 814, 1060][i],
        462,
        24,
        "white",
        700,
        i === 0 ? 500 : 182,
      ),
    );
    results.slice(15 * n, 15 * n + 15).forEach((r, i) => {
      const y = 486 + 74 * i;
      rect(70, y, 1100, 74, i % 2 ? "#f0f7f6" : "#f9fcfc");
      line(r.name, 90, y + 47, 25, ink, 400, 488);
      line(
        r.points == null
          ? t(r.incomplete ? "Incomplete" : "Absent")
          : r.points + " / " + r.max,
        610,
        y + 47,
        25,
        ink,
        700,
        180,
      );
      line(
        r.mean == null ? "—" : Number(r.mean.toFixed(1)) + " / " + r.max,
        814,
        y + 47,
        25,
      );
      line(
        r.rate == null ? "—" : Math.round(100 * r.rate) + "%",
        1060,
        y + 47,
        24,
        green,
        700,
      );
    });
    rect(70, 1645, 1100, 3, "#bedcd6");
    line(
      new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
      72,
      1698,
      23,
    );
    line(n + 1 + " / " + pages, 1070, 1698, 23);
    doc.addImage(
      canvas.toDataURL("image/jpeg", 0.94),
      "JPEG",
      0,
      0,
      doc.internal.pageSize.getWidth(),
      doc.internal.pageSize.getHeight(),
    );
  }
  doc.save("SVUPS-" + person.id + "-progress.pdf");
}

export async function questionPDF(title, data, t) {
  await document.fonts.ready;
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const canvas = document.createElement("canvas");
  canvas.width = 1240;
  canvas.height = 1754;
  const c = canvas.getContext("2d");
  let y,
    page = 0;
  function finish() {
    doc.addImage(canvas, "JPEG", 0, 0, 595, 842);
  }
  function next() {
    if (page) {
      finish();
      doc.addPage();
    }
    page++;
    c.fillStyle = "white";
    c.fillRect(0, 0, 1240, 1754);
    c.fillStyle = "#12364a";
    c.fillRect(0, 0, 1240, 170);
    c.fillStyle = "white";
    c.font = "bold 32px Arial, 'Noto Sans Malayalam'";
    c.fillText(
      "SVUPS   /   " + t("Question analysis") + "   •   " + page,
      64,
      68,
      1100,
    );
    c.font = "26px Arial, 'Noto Sans Malayalam'";
    c.fillText(title, 64, 125, 1100);
    y = 223;
  }
  function line(text, color = "#12364a", bold = false) {
    const font = (bold ? "bold " : "") + "26px Arial, 'Noto Sans Malayalam'";
    c.font = font;
    let row = "";
    function flush() {
      if (y > 1670) next();
      c.font = font;
      c.fillStyle = color;
      c.fillText(row, 64, y, 1100);
      y += 44;
      row = "";
    }
    for (const part of text.split(/(\s+)/)) {
      if (c.measureText(row + part).width > 1100 && row) flush();
      row += part;
      if (part.includes("\n")) flush();
    }
    if (row) flush();
  }
  next();
  line(t("Highest error rate first · Graded online answers only"));
  for (const x of data.filter((x) => x.n)) {
    y += 30;
    if (y > 1480) next();
    line(
      "Q" +
        (x.i + 1) +
        "   /   " +
        Math.round(x.rate * 100) +
        "% " +
        t("Wrong") +
        "   •   " +
        x.q,
      "#12364a",
      true,
    );
    line(
      t("Correct") + " (" + x.yes.length + ")   " + x.yes.join(", "),
      "#036459",
    );
    line(t("Wrong") + " (" + x.no.length + ")   " + x.no.join(", "), "#a33223");
  }
  finish();
  doc.save("SVUPS-question-analysis.pdf");
}
