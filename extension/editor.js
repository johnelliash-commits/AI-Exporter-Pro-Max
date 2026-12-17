import * as reader from "./pdf.min.mjs";
reader.GlobalWorkerOptions.workerSrc = "./pdf.worker.min.mjs";
const $ = (id) => document.getElementById(id),
  PDF = PDFLib.PDFDocument,
  c = document.querySelector("canvas"),
  ctx = c.getContext("2d"),
  base = document.createElement("canvas"),
  pages = [];
let pos = 0,
  busy = false,
  stroke;
function paint(g, m) {
  g.save();
  g.strokeStyle = g.fillStyle = m.color;
  g.lineJoin = g.lineCap = "round";
  if (m.type === "Text") {
    g.font = m.size + "px sans-serif";
    g.fillText(m.text, ...m.points[0]);
  } else {
    g.lineWidth = m.type === "Pen" ? 2.5 : m.size;
    if (m.type === "Highlight") {
      g.globalAlpha = 0.35;
      g.strokeStyle = "#ffce00";
    }
    g.beginPath();
    g.moveTo(...m.points[0]);
    for (const p of m.points) g.lineTo(...p);
    g.stroke();
  }
  g.restore();
}
function redraw() {
  ctx.save();
  ctx.resetTransform();
  ctx.drawImage(base, 0, 0);
  ctx.restore();
  pages[pos].marks.forEach((m) => paint(ctx, m));
}
async function render() {
  stroke = null;
  const p = pages[pos];
  $("count").textContent = pages.length
    ? pos + 1 + " / " + pages.length
    : "0 / 0";
  c.hidden = true;
  if (!p) {
    $("info").textContent = "Choose a PDF or images.";
    return;
  }
  const page = await p.view.getPage(p.i + 1),
    v = page.getViewport({ scale: 1 });
  p.w = v.width;
  p.h = v.height;
  const scale = Math.min(2, 3000 / Math.max(p.w, p.h));
  base.width = c.width = Math.ceil(p.w * scale);
  base.height = c.height = Math.ceil(p.h * scale);
  await page.render({
    canvasContext: base.getContext("2d"),
    viewport: page.getViewport({ scale }),
  }).promise;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(base, 0, 0);
  ctx.scale(scale, scale);
  p.scale = scale;
  redraw();
  c.hidden = false;
  $("info").textContent =
    "Type text and click to place it. Drag to draw or highlight. Rotation applies on export • " +
    p.rot +
    "°";
}
async function run(fn) {
  if (busy) return;
  busy = true;
  try {
    await fn();
    await render();
  } catch (e) {
    $("info").textContent = e.message;
  } finally {
    busy = false;
  }
}
$("files").onchange = () =>
  run(async () => {
    const list = [...$("files").files];
    $("files").value = "";
    let first = pages.length,
      failed = [];
    for (const f of list)
      try {
        let bytes = new Uint8Array(await f.arrayBuffer());
        if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") {
          const im = new Image(),
            url = URL.createObjectURL(f);
          try {
            im.src = url;
            await im.decode();
          } finally {
            URL.revokeObjectURL(url);
          }
          const a = document.createElement("canvas"),
            s = Math.min(1, 4000 / Math.max(im.naturalWidth, im.naturalHeight));
          a.width = Math.max(1, im.naturalWidth * s);
          a.height = Math.max(1, im.naturalHeight * s);
          const g = a.getContext("2d");
          g.fillStyle = "white";
          g.fillRect(0, 0, a.width, a.height);
          g.drawImage(im, 0, 0, a.width, a.height);
          const d = await PDF.create(),
            img = await d.embedPng(a.toDataURL()),
            page = d.addPage(a.width > a.height ? [842, 595] : [595, 842]),
            { width: w, height: h } = page.getSize(),
            k = Math.min((w - 40) / a.width, (h - 40) / a.height);
          page.drawImage(img, {
            x: (w - a.width * k) / 2,
            y: (h - a.height * k) / 2,
            width: a.width * k,
            height: a.height * k,
          });
          bytes = await d.save();
        }
        const doc = await PDF.load(bytes),
          view = await reader.getDocument({
            data: bytes.slice(),
            isEvalSupported: false,
          }).promise;
        doc
          .getPages()
          .forEach((_, i) => pages.push({ doc, view, i, rot: 0, marks: [] }));
      } catch (e) {
        failed.push(f.name);
      }
    if (pages.length > first) pos = first;
    if (failed.length) alert("Could not open — " + failed.join(", "));
  });
for (const id of ["prev", "next", "left", "right", "del", "rotate", "undo"])
  $(id).onclick = () =>
    run(() => {
      if (!pages.length) return;
      const p = pages[pos],
        j = pos + (["prev", "left"].includes(id) ? -1 : 1);
      if (id === "del") {
        if (confirm("Remove this page?")) pages.splice(pos, 1);
        pos = Math.max(0, Math.min(pos, pages.length - 1));
      } else if (id === "rotate") p.rot = (p.rot + 90) % 360;
      else if (id === "undo") p.marks.pop();
      else if (pages[j]) {
        if (["left", "right"].includes(id))
          [pages[pos], pages[j]] = [pages[j], p];
        pos = j;
      }
    });
function point(e) {
  const b = c.getBoundingClientRect(),
    s = pages[pos].scale;
  return [
    ((e.clientX - b.left) * c.width) / b.width / s,
    ((e.clientY - b.top) * c.height) / b.height / s,
  ];
}
c.onpointerdown = (e) => {
  if (busy || !e.isPrimary) return;
  const p = pages[pos],
    type = $("tool").value,
    text = $("words").value;
  if (type === "Text" && !text) return $("words").focus();
  const m = {
    type,
    text,
    size: Math.min(100, Math.max(6, +$("size").value)),
    points: [point(e)],
    color: $("ink").value,
  };
  p.marks.push(m);
  if (type !== "Text") {
    stroke = m;
    c.setPointerCapture(e.pointerId);
  }
  redraw();
};
c.onpointermove = (e) => {
  if (stroke && e.isPrimary) {
    stroke.points.push(point(e));
    redraw();
  }
};
c.onpointerup =
  c.onpointercancel =
  c.onlostpointercapture =
    () => (stroke = null);
$("save").onclick = () =>
  run(async () => {
    if (!pages.length) return;
    const out = await PDF.create();
    for (const p of pages) {
      const [page] = await out.copyPages(p.doc, [p.i]);
      out.addPage(page);
      const r = (page.getRotation().angle + 360) % 360;
      if (p.marks.length) {
        const a = document.createElement("canvas");
        a.width = Math.ceil(p.w * p.scale);
        a.height = Math.ceil(p.h * p.scale);
        const g = a.getContext("2d");
        g.scale(p.scale, p.scale);
        p.marks.forEach((m) => paint(g, m));
        const { x, y, width: w, height: h } = page.getCropBox();
        page.drawImage(await out.embedPng(a.toDataURL()), {
          x: x + ([90, 180].includes(r) ? w : 0),
          y: y + ([180, 270].includes(r) ? h : 0),
          width: r % 180 ? h : w,
          height: r % 180 ? w : h,
          rotate: PDFLib.degrees(r),
        });
      }
      page.setRotation(PDFLib.degrees((r + p.rot) % 360));
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([await out.save()], { type: "application/pdf" }),
    );
    link.download = ($("namebox").value || "Notes") + ".pdf";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  });
