(() => {
  if (globalThis.aiExporterProMax5Installed) return;
  globalThis.aiExporterProMax5Installed = true;
  const controls = new Map();
  function run(mode, target) {
    try {
      const msg = notes(mode, target);
      if (msg !== "ok") alert(msg);
    } catch (e) {
      alert("AI Exporter Pro Max • " + e.message);
    }
  }
  function button(label, fn) {
    const b = document.createElement("button");
    b.type = "button";
    b.title = label;
    b.setAttribute("aria-label", label);
    b.dataset.studyUi = "true";
    b.style.cssText =
      "display:inline-flex;align-items:center;gap:5px;white-space:nowrap;cursor:pointer;flex:none;padding:4px 6px;font:500 13px system-ui;color:inherit;background:transparent;border:0;border-radius:6px;line-height:20px;pointer-events:auto";
    const icon = document.createElement("span");
    icon.textContent = "PDF";
    icon.style.cssText =
      "display:inline-grid;place-items:center;background:#202124;color:white;border-radius:4px;font:bold 9px system-ui;width:21px;height:21px";
    b.append(icon, document.createTextNode(label));
    b.onclick = (e) => {
      e.stopPropagation();
      e.preventDefault();
      fn();
    };
    return b;
  }
  const floating = button("Full chat to PDF", () => run("full"));
  floating.style.cssText +=
    ";position:fixed;right:14px;bottom:22px;z-index:2147483600;padding:9px 12px;background:white;color:#202124;border:1px solid #d8dce4;box-shadow:0 3px 14px #0002;border-radius:24px";
  function attach() {
    if (!floating.isConnected) document.body.append(floating);
    const { answers, bars } = studyScan();
    const rows = new Set();
    for (const n of answers) {
      let row = bars.get(n);
      if (!row) {
        const turn =
          n.closest(
            'article,[data-testid^="conversation-turn"],[data-turn="assistant"]',
          ) || n;
        row = turn.querySelector(
          '[role="toolbar"],[data-testid="message-actions"]',
        );
      }
      if (row && rows.has(row)) continue;
      if (row) rows.add(row);
      let btn = controls.get(n);
      if (!btn) {
        btn = button("Convert to PDF", () => run("one", n));
        btn.style.cssText +=
          ";border-left:1px solid #9996;border-radius:0;margin-left:4px;padding-left:9px";
        controls.set(n, btn);
      }
      if (row) {
        if (btn.parentNode !== row) row.append(btn);
      } else if (n.nextElementSibling !== btn) n.after(btn);
    }
    for (const [n, b] of controls)
      if (!answers.includes(n)) {
        b.remove();
        controls.delete(n);
      }
    if (!floating.isConnected) document.body.append(floating);
  }
  let timer;
  new MutationObserver(() => {
    if (!timer)
      timer = setTimeout(() => {
        timer = null;
        attach();
      }, 350);
  }).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["data-turn", "data-message-author-role", "aria-label"],
  });
  attach();
})();
