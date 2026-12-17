function notes(mode, targetNode) {
  const key = "ai-exporter-pro-max-v2-view";
  if (typeof globalThis.aiExporterProMaxCancelPick === "function")
    globalThis.aiExporterProMaxCancelPick();
  const old = document.getElementById(key);
  if (old?.tagName !== "IFRAME") old?.remove();
  const sel = getSelection();
  if (mode === "sel" && sel.rangeCount && !sel.isCollapsed) {
    let n = sel.getRangeAt(0).commonAncestorContainer;
    if (n.nodeType !== 1) n = n.parentElement;
    globalThis.aiExporterProMaxSource =
      n.closest(
        'article,.markdown,.prose,.standard-markdown,[data-message-id],[class*="response-content"]',
      ) ||
      n.closest("section,div") ||
      n;
  }
  const {
    main,
    recovered,
    last,
    user,
    assistant,
    content,
    answers,
    questions,
    order,
  } = studyScan();
  const raw =
    mode === "full" &&
    (!questions.length || !answers.length) &&
    main !== document.body &&
    !!main.querySelector("p,li,pre,table,[data-start]") &&
    (!questions.length || answers.length);
  if (mode === "last" && !last && questions.length && answers.length)
    return "No recent assistant reply detected. Wait for the reply or click Pick another answer.";
  if (
    !raw &&
    (((mode === "full" || mode === "all") && !answers.length) ||
      (mode === "last" && !last))
  ) {
    if (old?.tagName === "IFRAME")
      return "Click Pick another answer, then click the body of the reply.";
    return notes("pick");
  }
  let list = raw
    ? [main]
    : mode === "last"
      ? [last]
      : mode === "one"
        ? [targetNode]
        : mode === "full"
          ? [...answers, ...questions].sort(order)
          : answers;
  const skip =
    ".visually-hidden,[data-testid=message-actions],h5.sr-only,h6.sr-only,[data-testid=message-actions],[data-study-ui],[role=toolbar],nav,aside,footer,form,script,style,iframe,object,embed,button:not(:has(img,canvas)),textarea,input,[contenteditable=true],[aria-hidden=true]:not(.katex-html):not(svg):not(.katex-html *),[hidden],.sr-only";
  const selection = getSelection();
  const savedRange =
    mode === "sel" && selection.rangeCount
      ? selection.getRangeAt(0).cloneRange()
      : null;
  if (mode === "sel") {
    if (!selection.rangeCount || selection.isCollapsed)
      return "Select some text first.";
    const range = selection.getRangeAt(0);
    let parent = range.commonAncestorContainer;
    if (parent.nodeType === 3) parent = parent.parentElement;
    list = [parent];
  }
  if (mode === "pick") {
    old?.remove();
    const banner = document.createElement("div");
    banner.id = key;
    banner.textContent = "Click inside an answer • Esc to cancel";
    banner.style.cssText =
      "position:fixed;top:8px;left:10%;background:#075c55;color:white;padding:14px;z-index:2147483647;pointer-events:none";
    document.body.append(banner);
    const stop = () => {
      delete globalThis.aiExporterProMaxCancelPick;
      banner.remove();
      document.removeEventListener("click", pick, true);
      document.removeEventListener("keydown", esc, true);
    };
    function esc(e) {
      if (e.key === "Escape") stop();
    }
    function pick(e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      stop();
      if (questions.some((q) => q.contains(e.target))) {
        alert("Choose the assistant reply below the question.");
        return;
      }
      const target =
        answers.find((a) => a.contains(e.target)) ||
        e.target.closest(assistant) ||
        e.target.closest(content) ||
        e.target.closest("article,section,[role=listitem]") ||
        e.target.parentElement;
      if (target) {
        globalThis.aiExporterProMaxSource = target;
        const result = show([target]);
        if (result !== "ok") alert(result);
      }
    }
    globalThis.aiExporterProMaxCancelPick = stop;
    document.addEventListener("click", pick, true);
    document.addEventListener("keydown", esc, true);
    return "ok";
  }
  if (!list.length) return "No answer found. Try Pick an answer.";
  return show(mode === "last" ? list.slice(-1) : list);
  function show(items) {
    const frame = document.createElement("iframe");
    frame.id = key;
    frame.title = "AI Exporter Pro Max preview";
    frame.style.cssText =
      "position:fixed!important;inset:0!important;display:block!important;width:100vw!important;height:100vh!important;z-index:2147483647!important;border:0!important;background:white!important";
    document.body.append(frame);
    try {
      const d = frame.contentDocument;
      const make = (name, text) => {
        const el = d.createElement(name);
        if (text) el.textContent = text;
        return el;
      };
      const css = make(
        "style",
        `
 body{margin:0;background:#edf3f6;color:#142942;font:16px/1.65 system-ui;overflow-wrap:anywhere}
 header{position:sticky;top:0;background:#143248;color:white;padding:12px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;z-index:9}
 button{background:#d7fff3;border:none;padding:9px 14px;border-radius:8px;cursor:pointer;font:inherit}
 article{max-width:var(--sourceWidth,820px);margin:24px auto;padding:32px;background:white}
 img,svg,canvas{max-width:100%;height:auto;break-inside:avoid}
 table{border-collapse:collapse;width:100%}td,th{border:1px solid #acbbc6;padding:6px}
 pre{white-space:pre-wrap;background:#eef3f6;padding:14px}tr,h2,h3,.katex-display{break-inside:avoid}
 .katex-mathml{display:none}.katex{white-space:nowrap}.katex-display{display:block;text-align:center;margin:1em 0}
 @media print{@page{size:A4;margin:10mm}header{display:none}body,article{background:white;margin:0;padding:0;max-width:none;print-color-adjust:exact}article+article{border-top:1px solid #aaa;padding-top:6px;margin-top:8px}body{font:11pt/1.38 system-ui}p,ul,ol,pre,blockquote{margin-block:4px}h1,h2,h3,h4{margin:7px 0 3px;break-after:avoid}article,article div{break-inside:auto}.katex-display{margin:4px 0}}
 `,
      );
      css.textContent += `
 .process-arrow{display:block;line-height:1.35;break-before:avoid;break-after:avoid}
 article svg.inline-symbol:not(.katex *){display:inline-block!important;vertical-align:middle;margin:0!important;max-width:1.4em!important;max-height:1.4em!important}
  .speaker{display:block;color:#06695e;font-size:13px;margin:0 0 3px}
 article :is(img,canvas,svg):not(.katex *):not(svg *){display:block;margin:3px auto;max-height:var(--figure,none);max-width:100%;object-fit:contain;width:auto;height:auto}
 article p:has(>img:only-child){margin:2px 0;line-height:0}
 article [data-comparison] :is(img,canvas){max-width:100%;display:block;margin-inline:auto}
 article [data-comparison] {break-inside:avoid!important}
 main[data-layout=stacked] [data-comparison]{display:flex!important;flex-direction:column!important;align-items:center!important;break-inside:auto!important;gap:10px!important}
 main[data-layout=stacked] [data-comparison]>*{max-width:100%!important;flex:none!important;break-inside:avoid!important;text-align:center!important}
 main[data-layout=stacked] [data-comparison]>:not(img,svg,canvas){width:100%!important}
 main[data-layout=stacked] [data-comparison] [data-connector]{transform:rotate(90deg);width:auto!important;align-self:center;break-before:avoid;break-after:avoid}
 main[data-layout=stacked] [data-comparison] img{max-height:var(--figure,108mm)!important;margin-inline:auto!important}
 article,article :is(p,div,li,pre,td,span):not(.katex *){min-width:0;overflow-wrap:anywhere}
 article [data-wrap]{white-space:normal!important;max-width:100%!important;overflow-wrap:anywhere!important}
 article pre,article pre *{white-space:pre-wrap!important;overflow-wrap:anywhere!important}
 article .katex-display,article .katex,article .katex-html{white-space:normal!important;max-width:100%!important;width:auto!important;height:auto!important;overflow:visible!important}
 article .katex-html>.base{max-width:100%!important;width:auto!important;height:auto!important}
 article .katex-html>.base:has(.mord.text),article .katex-html>.base:has(.mrel){white-space:normal!important;overflow-wrap:anywhere!important}
 article .katex-html>.base>.text,article .katex-html>.base>.text>.mord{white-space:normal!important;overflow-wrap:anywhere!important}
 article [data-flow-math],article [data-flow-math] :is(.base,.mord,.mrel,.text,.mspace,.minner):not(.vlist *){white-space:normal!important;display:inline!important;width:auto!important;height:auto!important;overflow-wrap:anywhere!important}
 article [data-flow-math]{line-height:1.8!important}
 article [data-flow-math] .strut{display:none!important}
 
 article *{print-color-adjust:exact;-webkit-print-color-adjust:exact}
  `;
      d.head.append(css);
      document.fonts.forEach((f) => {
        if (/katex|math/i.test(f.family))
          try {
            d.fonts.add(f);
          } catch {}
      });
      const bar = make("header"),
        status = make("span"),
        print = make("button", "Print / Save PDF"),
        close = make("button", "Close ×");
      const copyBtn = make(
        "button",
        mode === "full" ? "Copy full chat" : "Copy answers",
      );
      const size = make("select");
      for (const [value, title] of [
        ["none", "Original size"],
        ["88mm", "Compact images"],
        ["58mm", "Small images"],
        ["155mm", "Large images"],
      ]) {
        const option = make("option", title);
        option.value = value;
        size.append(option);
      }
      size.style.cssText =
        "color:#142942;background:white;border-radius:6px;padding:10px";
      size.onchange = () =>
        d.documentElement.style.setProperty("--figure", size.value);
      const layout = make("select");
      layout.setAttribute("aria-label", "Image layout");
      size.setAttribute("aria-label", "Image size");
      layout.style.cssText = size.style.cssText;
      for (const [id, label] of [
        ["side", "Side by side"],
        ["stacked", "Stacked"],
      ]) {
        const opt = make("option", label);
        opt.value = id;
        layout.append(opt);
      }
      layout.onchange = () => {
        output.dataset.layout = layout.value;
        for (const el of output.querySelectorAll("[data-stack-order]"))
          el.style.order =
            layout.value === "stacked" ? el.dataset.stackOrder : "";
      };
      bar.append(
        make("span", "Images"),
        layout,
        size,
        make("strong", "AI Exporter Pro Max • " + items.length),
        print,
        copyBtn,
        close,
        status,
      );
      const output = make("main");
      copyBtn.onclick = async () => {
        const r = d.createRange(),
          sel = d.getSelection();
        frame.contentWindow.focus();
        r.selectNodeContents(output);
        sel.removeAllRanges();
        sel.addRange(r);
        try {
          if (!d.execCommand("copy")) throw Error();
          status.textContent =
            "Copied " + output.children.length + " message(s)";
        } catch {
          try {
            await navigator.clipboard.writeText(output.innerText);
            status.textContent = "Copied as text";
          } catch {
            status.textContent =
              "Press Ctrl+C to copy the highlighted messages";
          }
        }
      };
      d.body.append(bar, output);
      const pickAgain = make("button", "Pick another answer");
      pickAgain.onclick = () => notes("pick");
      bar.insertBefore(pickAgain, close);
      for (const [id, title] of [
        ["full", "Full chat"],
        ["all", "All answers"],
        ["last", "Last answer"],
      ]) {
        if (mode === id) continue;
        const change = make("button", title);
        change.onclick = () => {
          const result = notes(id);
          if (result !== "ok") status.textContent = result;
        };
        bar.insertBefore(change, close);
      }
      close.onclick = () => frame.remove();
      print.onclick = async () => {
        print.disabled = true;
        const ok = await Promise.race([
          ready,
          new Promise((resolve) => setTimeout(() => resolve(false), 10000)),
        ]);
        print.disabled = false;
        if (
          frame.isConnected &&
          (ok ||
            frame.contentWindow.confirm(
              "Some images are still loading or unavailable. Print anyway?",
            ))
        )
          frame.contentWindow.print();
      };
      d.addEventListener("keydown", (e) => {
        if (e.key === "Escape") frame.remove();
      });
      const range = savedRange;
      // Transfer presentation only, without site scripts or stylesheet dependencies.
      const originals = new WeakMap();
      function decorate(src, dst) {
        const style = getComputedStyle(src),
          out = dst.style;
        originals.set(dst, src);
        const box = ["Top", "Right", "Bottom", "Left"].some(
          (side) => parseFloat(style["border" + side + "Width"]) > 0,
        );
        const fill =
          style.backgroundColor !== "rgba(0, 0, 0, 0)" &&
          style.backgroundColor !== "transparent";
        const compact = src.getBoundingClientRect().height < 760;
        out.boxSizing = "border-box";
        if (box || fill || style.borderRadius !== "0px") {
          for (const k of [
            "borderTop",
            "borderRight",
            "borderBottom",
            "borderLeft",
            "borderRadius",
            "backgroundColor",
          ])
            out[k] = style[k];
          if (fill) out.color = style.color;
          if (compact && (box || fill) && !src.matches("img,canvas")) {
            out.padding = style.padding;
            out.marginTop = style.marginTop;
            out.marginBottom = style.marginBottom;
            out.breakInside = "avoid";
            out.maxWidth = "100%";
          }
        }
        if (src.matches("img,canvas")) {
          const r = src.getBoundingClientRect();
          if (r.width && r.height) {
            out.width = r.width + "px";
            out.aspectRatio = r.width + " / " + r.height;
            out.objectFit = style.objectFit;
            out.objectPosition = style.objectPosition;
            out.borderRadius = style.borderRadius;
            out.height = "auto";
          }
        }
        if (
          compact &&
          /flex|grid/.test(style.display) &&
          !src.closest("pre,code")
        ) {
          for (const k of [
            "display",
            "flexDirection",
            "alignItems",
            "justifyContent",
            "alignContent",
            "justifyItems",
            "gap",
          ])
            out[k] = style[k];
          if (style.display.includes("grid")) {
            const cols = style.gridTemplateColumns.split(" ");
            if (cols.every((v) => v.endsWith("px")))
              out.gridTemplateColumns = cols
                .map((v) => "minmax(0," + parseFloat(v) + "fr)")
                .join(" ");
          }
          if (style.alignItems === "center" && style.flexDirection === "column")
            out.textAlign = "center";
        }
        return dst;
      }
      function arrange(src, dst) {
        const children = Array.from(dst.children).filter((el) =>
          originals.has(el),
        );
        const media = "img,canvas,svg";
        if (
          children.length < 2 ||
          children.length > 16 ||
          src.closest("pre,table,.katex") ||
          !src.querySelector(media)
        )
          return;
        const metrics = children
          .map((el) => {
            const orig = originals.get(el),
              r = orig.getBoundingClientRect();
            const pic = orig.matches(media) ? orig : orig.querySelector(media);
            const p = pic?.getBoundingClientRect();
            return { el, r, p };
          })
          .filter((o) => o.r.width && o.r.height);
        const pics = metrics.filter((o) => o.p?.width > 45 && o.p.height > 32);
        if (pics.length < 2) return;
        const [one, two] = pics;
        if (
          Math.min(one.p.bottom, two.p.bottom) <=
            Math.max(one.p.top, two.p.top) ||
          Math.abs(one.p.left - two.p.left) < 30
        )
          return;
        const cs = getComputedStyle(src);
        const s = dst.style;
        s.display = "grid";
        s.maxWidth = "100%";
        s.minWidth = "0";
        s.columnGap = cs.columnGap === "normal" ? "4px" : cs.columnGap;
        s.rowGap = cs.rowGap === "normal" ? "4px" : cs.rowGap;
        s.alignItems = cs.alignItems === "normal" ? "center" : cs.alignItems;
        s.breakInside = "avoid";
        const tracks = cs.display.includes("grid")
          ? cs.gridTemplateColumns.split(" ")
          : [];
        const widths =
          tracks.length >= 2 && tracks.every((v) => v.endsWith("px"))
            ? tracks.map(parseFloat)
            : metrics
                .filter((o) => o.r.top < one.r.bottom && o.r.bottom > one.r.top)
                .map((o) => o.r.width);
        s.gridTemplateColumns = (
          widths.length > 1 ? widths : pics.map((o) => o.r.width)
        )
          .map((w) => "minmax(0," + Math.max(1, w) + "fr)")
          .join(" ");
        for (const { el } of metrics) {
          el.style.minWidth = "0";
          el.style.maxWidth = "100%";
          el.style.marginInline = "0";
          el.style.breakInside = "avoid";
          const os = getComputedStyle(originals.get(el));
          if (tracks.length) {
            el.style.gridColumn = os.gridColumn;
            el.style.gridRow = os.gridRow;
          }
        }
        for (const { el } of metrics) {
          if (
            /^[→⟶➜⇒➡]$/.test(el.textContent.trim()) ||
            el.querySelector('svg[class*="arrow-right"]')
          )
            el.dataset.connector = "true";
        }
        if (
          metrics.length > pics.length &&
          metrics.slice(-1)[0].r.top >= one.r.bottom - 1
        ) {
          for (const { el, r } of metrics) {
            const mid = r.left + r.width / 2;
            const col = pics.findIndex(
              ({ p }) => mid >= p.left && mid <= p.right,
            );
            if (col >= 0)
              el.dataset.stackOrder = String(
                col * 3 + (r.top >= one.r.bottom - 1 ? 1 : 0),
              );
            else if (el.dataset.connector) el.dataset.stackOrder = "2";
          }
        }
        dst.dataset.comparison = "true";
      }
      const radio =
        'input[type="radio"],[role="radio"],[role="option"],[data-testid="quiz-option"],[data-testid="answer-option"]';
      function marker(checked) {
        const dot = make("span");
        dot.dataset.choice = checked ? "selected" : "empty";
        dot.setAttribute("aria-label", checked ? "Selected" : "Not selected");
        dot.style.cssText =
          "display:inline-block;box-sizing:border-box;flex:none;width:17px;height:17px;border-radius:50%;vertical-align:middle;margin-right:8px;line-height:0;border:" +
          (checked ? "6px solid #111" : "1.4px solid #999");
        const symbol = make("span", checked ? "◉ " : "○ ");
        symbol.style.fontSize = "0";
        dot.append(symbol);
        return dot;
      }
      function selected(n) {
        return (
          !!n &&
          (n.checked === true ||
            n.matches(
              "[aria-checked=true],[aria-selected=true],[aria-pressed=true],[data-state=checked],[data-selected=true],[data-checked=true]",
            ))
        );
      }
      function roundIcon(node) {
        if (!node || node.textContent.trim() || !node.matches("span,div,i,svg"))
          return false;
        const s = getComputedStyle(node),
          r = node.getBoundingClientRect();
        return (
          r.width >= 10 &&
          r.width <= 30 &&
          Math.abs(r.height - r.width) < 2 &&
          (parseFloat(s.borderRadius) >= r.width / 2 ||
            node.querySelector("circle"))
        );
      }
      function choiceRow(n, control, icon) {
        const row = make("div"),
          body = make("div");
        row.style.cssText =
          "display:flex;align-items:flex-start;gap:0;break-inside:avoid;margin:7px 0;line-height:1.5;text-align:left";
        body.style.minWidth = "0";
        let on = selected(control) || selected(n);
        if (!control && icon) {
          const cs = getComputedStyle(icon);
          on =
            on ||
            parseFloat(cs.borderTopWidth) >= 4 ||
            !!icon.querySelector("[data-state=checked],.selected");
        }
        const dot = marker(on);
        dot.style.marginTop = "3px";
        row.append(dot, body);
        for (const child of n.childNodes) {
          if (
            child === control ||
            child === icon ||
            (child.nodeType === 1 && child.matches("svg,[aria-hidden=true]"))
          )
            continue;
          const part = clone(child, true);
          if (part) body.append(part);
        }
        if (!body.textContent.trim() && !body.querySelector("img,canvas,svg"))
          body.textContent = n.getAttribute("aria-label") || "";
        return row;
      }
      function clone(n, inChoice = false) {
        if (range && !range.intersectsNode(n)) return null;
        if (n.nodeType === 3)
          return d.createTextNode(
            n.data.slice(
              range?.startContainer === n ? range.startOffset : 0,
              range?.endContainer === n ? range.endOffset : undefined,
            ),
          );
        if (n.nodeType !== 1 || (mode !== "full" && n.matches(user)))
          return null;
        if (
          !inChoice &&
          !n.matches("[hidden],[data-study-ui],script,style,iframe")
        ) {
          if (n.matches("input[type=radio]")) return marker(n.checked);
          if (
            n.matches("[role=radio]") &&
            !n.textContent.trim() &&
            !n.getAttribute("aria-label")
          )
            return marker(selected(n));
          if (n.matches("form") && n.querySelector(radio)) {
            const sheet = make("div");
            for (const ch of n.childNodes) {
              const part = clone(ch);
              if (part) sheet.append(part);
            }
            return sheet;
          }
          const icon = n.firstElementChild;
          const ctrl = n.matches("label,button")
            ? n.querySelector(radio)
            : null;
          if (
            n.matches(radio) ||
            ctrl ||
            (n.localName === "label" &&
              n.control?.type === "radio" &&
              n.contains(n.control))
          )
            return choiceRow(n, ctrl, roundIcon(icon) ? icon : null);
          if (
            n.matches("div,label,button,li") &&
            n.textContent.trim() &&
            roundIcon(icon) &&
            !n.closest("pre,code,nav,[role=toolbar]") &&
            Array.from(n.parentElement?.children || []).filter((x) =>
              roundIcon(x.firstElementChild),
            ).length >= 2
          )
            return choiceRow(n, null, icon);
        }
        if (n.matches(skip) || (inChoice && n.matches(radio))) return null;
        const tag = n.localName;
        if (tag === "canvas") {
          const c = make("canvas");
          c.width = n.width;
          c.height = n.height;
          c.getContext("2d").drawImage(n, 0, 0);
          return decorate(n, c);
        }
        if (tag === "img") {
          const img = make("img");
          img.alt = n.alt || "Image";
          img.src = n.currentSrc || n.src;
          const rect = n.getBoundingClientRect();
          if (rect.width) img.style.width = rect.width + "px";
          return decorate(n, img);
        }
        if (
          ["foreignObject", "animate", "set", "animateTransform"].includes(tag)
        )
          return null;
        const vector = n.namespaceURI === "http://www.w3.org/2000/svg";
        const el = vector
          ? d.createElementNS(n.namespaceURI, tag)
          : make(
              /^(p|span|h[1-6]|strong|b|i|em|small|u|s|pre|code|sup|sub|blockquote|ol|ul|li|table|thead|tbody|tr|th|td|br|hr|div|math|mrow|mi|mn|mo|msup|mfrac)$/.test(
                tag,
              )
                ? tag
                : "div",
            );
        if (!vector && !n.closest(".katex,.katex-display")) {
          decorate(n, el);
          const cs = getComputedStyle(n);
          for (const prop of [
            "font-size",
            "font-family",
            "font-style",
            "font-weight",
            "line-height",
            "letter-spacing",
            "text-align",
            "text-decoration-line",
            "list-style-type",
            "white-space",
          ])
            el.style.setProperty(prop, cs.getPropertyValue(prop));
          if (n.matches("p,h1,h2,h3,h4,h5,h6,ul,ol,li,blockquote,pre,table")) {
            for (const prop of [
              "margin-top",
              "margin-bottom",
              "padding-inline-start",
              "padding-inline-end",
            ])
              el.style.setProperty(prop, cs.getPropertyValue(prop));
          }
          if (cs.whiteSpace === "nowrap" && !n.closest("pre,code"))
            el.dataset.wrap = "true";
          if (tag === "ol" && n.hasAttribute("start")) el.start = n.start;
          if (tag === "td" || tag === "th") {
            el.colSpan = n.colSpan;
            el.rowSpan = n.rowSpan;
          }
          if (n.matches("div,span") && cs.display === "inline")
            el.style.display = "inline";
          if (n.matches("div,span") && cs.display === "block")
            el.style.display = "block";
          if (
            n.matches("div,span") &&
            cs.display === "flex" &&
            cs.flexDirection === "column" &&
            cs.alignItems === "center"
          )
            el.style.textAlign = "center";

          if (
            ["center", "right", "left", "justify", "end"].includes(cs.textAlign)
          )
            el.style.textAlign = cs.textAlign;
          if (["pre-wrap", "pre-line", "break-spaces"].includes(cs.whiteSpace))
            el.style.whiteSpace = cs.whiteSpace;
          if (cs.direction === "rtl") el.dir = "rtl";
          if (cs.fontWeight >= 600) el.style.fontWeight = cs.fontWeight;
          if (cs.fontStyle === "italic") el.style.fontStyle = "italic";
          if (
            ["flex", "grid", "inline-flex"].includes(cs.display) &&
            cs.justifyContent === "center"
          )
            el.style.textAlign = "center";
        }
        if (vector || n.closest("math")) {
          if (!vector) {
            const math = d.createElementNS(
              "http://www.w3.org/1998/Math/MathML",
              tag,
            );
            for (const child of n.childNodes) {
              const part = clone(child);
              if (part) math.append(part);
            }
            return math;
          }
          for (const a of n.attributes)
            if (
              !/^on|^style|href/i.test(a.name) ||
              (/href/i.test(a.name) && a.value.startsWith("#"))
            )
              el.setAttribute(a.name, a.value);
          const s = getComputedStyle(n);
          el.style.stroke = s.stroke;
          el.style.fill = s.fill;
          for (const k of [
            "strokeWidth",
            "strokeDasharray",
            "strokeLinecap",
            "strokeLinejoin",
            "fontSize",
            "fontFamily",
            "textAnchor",
            "opacity",
            "color",
          ])
            el.style[k] = s[k];
          if (tag === "svg") originals.set(el, n);
        }
        if (n.closest(".katex,.katex-display")) {
          el.className.baseVal !== undefined
            ? el.setAttribute("class", n.getAttribute("class") || "")
            : (el.className = n.className);
          const s = getComputedStyle(n);
          for (const prop of [
            "display",
            "position",
            "top",
            "left",
            "right",
            "bottom",
            "vertical-align",
            "font-family",
            "font-size",
            "font-style",
            "font-weight",
            "line-height",
            "margin",
            "padding",
            "height",
            "width",
            "border-top",
            "border-bottom",
            "text-align",
            "transform",
            "overflow",
          ])
            el.style.setProperty(prop, s.getPropertyValue(prop));
        }
        for (const ch of n.childNodes) {
          const sub = clone(ch, inChoice);
          if (sub) el.append(sub);
        }
        if (!vector && !n.closest(".katex,.katex-display")) arrange(n, el);
        return el;
      }
      for (const item of items) {
        const a = make("article");
        const source =
          item.querySelector(
            '.markdown,.standard-markdown,.prose,[class*="response-content"]',
          ) || item;
        const width = source.getBoundingClientRect().width;
        if (width > 260 && width < 1200)
          a.style.setProperty("--sourceWidth", width + "px");
        let copy;
        try {
          copy = clone(item);
        } catch (err) {
          copy = make("div", item.innerText);
          copy.style.whiteSpace = "pre-wrap";
          a.append(
            make("small", "Text fallback • Review diagrams before saving"),
          );
        }
        if (copy) a.append(copy);
        if (!a.textContent.trim() && !a.querySelector("img,canvas,svg")) {
          if (mode === "last") {
            frame.remove();
            return "The latest answer is empty. Wait for the reply to finish.";
          }
          a.textContent = item.innerText || "";
        }
        if (!a.textContent.trim() && !a.querySelector("img,canvas,svg"))
          continue;
        if (mode === "full" && questions.includes(item))
          a.style.whiteSpace = "pre-wrap";
        if (mode === "full" && !raw) {
          const label = make(
            "strong",
            questions.includes(item) ? "You" : "Assistant",
          );
          label.className = "speaker";
          a.prepend(label);
        }
        if (!a.textContent.trim() && !a.querySelector("img,canvas,svg"))
          continue;
        a.dataset.role = questions.includes(item) ? "user" : "assistant";
        output.append(a);
      }
      if (
        ![...d.querySelectorAll("article")].some(
          (a) => a.textContent.trim() || a.querySelector("img,canvas,svg"),
        )
      ) {
        frame.remove();
        return "Empty preview. Try selecting text.";
      }
      // Keep line breaks and inherited text alignment, including inline arrows.
      for (const math of output.querySelectorAll(".katex-html")) {
        if (/[→⟶⇒]/.test(math.textContent) && math.textContent.length > 42) {
          math.dataset.flowMath = "true";
          for (const node of math.querySelectorAll(".mrel")) {
            if (/[→⟶⇒]/.test(node.textContent)) node.after(make("wbr"));
          }
        }
      }
      for (const el of output.querySelectorAll(".katex-display")) {
        el.style.setProperty("width", "100%", "important");
      }
      for (const el of output.querySelectorAll("svg:not(.katex *)")) {
        if (
          parseFloat(el.getAttribute("width")) <= 32 &&
          parseFloat(el.getAttribute("height")) <= 32
        )
          el.classList.add("inline-symbol");
      }
      const count = output.querySelectorAll(
        "article[data-role=assistant]",
      ).length;
      if (!count && mode !== "sel") {
        frame.remove();
        return "No assistant content found. Try Pick an answer.";
      }
      if (
        !raw &&
        mode === "full" &&
        questions.length &&
        order(questions.at(-1), answers.at(-1)) > 0
      )
        status.dataset.warning = "Last question has no detected reply. ";
      if (mode === "full")
        bar.querySelector("strong").textContent =
          output.children.length - count + " questions • " + count + " answers";
      if (raw) {
        bar.querySelector("strong").textContent = "Visible conversation";
        status.dataset.warning = "Check the included messages. ";
      } else if (items.some((n) => recovered.has(n)))
        status.dataset.warning = "Detected by layout • Check the reply. ";
      old?.remove();
      status.textContent = "Checking images…";
      const ready = Promise.allSettled([
        ...Array.from(d.images, (i) => i.decode()),
        d.fonts.ready,
      ]).then((r) => {
        status.textContent =
          (status.dataset.warning || "") +
          (r.some((v) => v.status === "rejected")
            ? "Some images failed to load."
            : "Review before saving.");
        return r.every((v) => v.status === "fulfilled");
      });
      frame.focus();
      return "ok";
    } catch (e) {
      frame.remove();
      return "Preview error — " + e.message;
    }
  }
}
