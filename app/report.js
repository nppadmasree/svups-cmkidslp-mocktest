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
