function studyScan() {
  const user =
    '[class*="user-query"],[class*="userMessage"],[class*="user-message"],[class*="human-message"],[data-author="human"],[data-author-role=user],[data-role=human],[data-message-author=user],[data-speaker=user],[data-testid=user-prompt],[data-testid=user-message-text],[data-turn-role=user],[data-message-role="user"],[data-turn="human"],[data-message-author-role="human"],[data-testid="human-message"],.user-message-bubble-color,.font-user-message,[data-message-author-role="user"],[data-turn="user"],[data-testid="user-message"],[data-is-user-message="true"],[data-role="user"],[data-author="user"],[data-testid="user-message-content"]';
  const strong =
    '[data-author-role=assistant],[data-message-author=assistant],[data-speaker=assistant],[data-turn-role=assistant],[data-testid=assistant-turn],[data-testid="assistant-response"],[data-testid="assistant-message-content"],[data-message-role="assistant"],[data-role="model"],[data-is-assistant-message="true"],[data-message-author-role="assistant"],[data-turn="assistant"],[data-testid="assistant-message"],[data-testid="ai-message"],[data-role="assistant"],[data-author="assistant"],.font-claude-response,.font-claude-response-body';
  const assistant = strong + ",[data-is-streaming]:not(main):not(body)";
  const content =
    '.standard-markdown,.markdown,.markdown-body,.prose,[class*="markdown_"],[data-testid="message-content"],[data-testid="response-content"],.response-content';
  const turn =
    'article,[data-testid^="conversation-turn"],[data-turn], [data-testid="chat-message"],[role="listitem"]:not(li)';
  const ignored =
    "nav,aside,form,footer,[contenteditable=true],[hidden],[inert],[data-study-ui],dialog";
  const usable = (n) =>
    !n.closest(ignored) &&
    (n.getClientRects().length || getComputedStyle(n).display === "contents") &&
    getComputedStyle(n).visibility !== "hidden" &&
    (n.textContent.trim() || n.querySelector("img,canvas,svg"));
  const outer = (nodes) => {
    const set = new Set(nodes);
    return nodes.filter((n) => {
      for (let a = n.parentElement; a; a = a.parentElement)
        if (set.has(a)) return false;
      return true;
    });
  };
  const shell =
    'article,section[data-testid],[data-message-id],[data-testid^="conversation-turn"],[data-turn],[data-testid="chat-message"]';
  const order = (a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1);
  const human = new Set([...document.querySelectorAll(user)].filter(usable));
  const positive = new Set(
    [...document.querySelectorAll(strong)].filter(usable),
  );
  for (const n of document.querySelectorAll(shell)) {
    if (!usable(n) || n.querySelector(user + "," + strong)) continue;
    const title = (
      n.querySelector(
        "h1,h2,h3,h4,h5,h6,.sr-only,.visually-hidden,[role=heading],[data-message-author]",
      )?.textContent ||
      n.getAttribute("aria-label") ||
      ""
    ).trim();
    if (
      /^(you said|you asked|you wrote|your message|you|user|human|आपने कहा|आपने पूछा|आप)[:：]?$/i.test(
        title,
      ) ||
      n.querySelector(
        '[data-testid*="edit-message"],[aria-label="Edit message" i],[data-testid="edit-turn-action-button"]',
      )
    )
      human.add(n);
    else if (
      /^(chatgpt said|claude said|chatgpt|claude|assistant|chatgpt ने कहा)[:：]?$/i.test(
        title,
      ) ||
      n.querySelector(
        '[data-testid*="good-response"],[data-testid*="bad-response"],[aria-label="Good response" i],[aria-label="Bad response" i]',
      )
    )
      positive.add(n);
  }
  const questions = outer(
    [...human].filter((n) => !n.querySelector(strong) && !n.closest(strong)),
  ).sort(order);
  const isQuestion = (n) =>
    questions.some((q) => q.contains(n) || n.contains(q)) || !!n.closest(user);
  const valid = (n) =>
    usable(n) &&
    !isQuestion(n) &&
    !n.querySelector(user) &&
    !n.matches("button,main,body,html");
  function whole(n) {
    const group =
      n.closest('article,[data-testid^="conversation-turn"]') ||
      n.closest(shell);
    return group && valid(group) && !group.querySelector('[data-turn="user"]')
      ? group
      : n;
  }
  const trusted = outer([
    ...new Set([...positive].filter(valid).map(whole)),
  ]).sort(order);
  const answers = outer([
    ...new Set([
      ...trusted,
      ...[...document.querySelectorAll(assistant + "," + content)]
        .filter(valid)
        .map(whole),
    ]),
  ]);
  const tools = "button,[role=button]";
  const isCopy = (b) =>
    /copy-turn-action-button|copy-message|copy-response|^copy( response| message| answer| text)?$|^कॉपी करें$|^प्रतिलिपि बनाएँ$/i.test(
      b.getAttribute("data-testid") || "",
    ) ||
    /^(copy( response| message| answer| text)?|कॉपी करें|प्रतिलिपि बनाएँ)$/i.test(
      (b.getAttribute("aria-label") || b.title || b.textContent).trim(),
    );
  const bars = new Map();
  for (const copy of document.querySelectorAll(tools)) {
    if (!isCopy(copy) || copy.closest(ignored + ",pre,code," + user)) continue;
    let row = copy.parentElement;
    for (
      let i = 0;
      i < 4 && row.parentElement && row.querySelectorAll(tools).length < 2;
      i++
    ) {
      const next = row.parentElement;
      if (
        next.matches("body,main," + turn) ||
        next.querySelector("p," + content + "," + assistant)
      )
        break;
      row = next;
    }
    if (isQuestion(row) || isQuestion(copy.closest(shell) || copy)) continue;
    if (row.matches("body,main") || row.querySelector(user)) continue;
    let node = null;
    for (
      let parent = row, i = 0;
      parent && i < 9 && !parent.matches("body,main,html");
      parent = parent.parentElement, i++
    ) {
      if (parent.querySelector(user)) break;
      const found = answers.filter(
        (n) => parent.contains(n) || n.contains(parent),
      );
      if (found.length) {
        node = found.at(-1);
        break;
      }
      if (
        parent.previousElementSibling &&
        valid(parent.previousElementSibling) &&
        !parent.previousElementSibling.matches("button,[role=button]") &&
        !parent.previousElementSibling.querySelector(tools)
      ) {
        node = parent.previousElementSibling;
        break;
      }
    }
    if (node) {
      node = whole(node);
      if (!answers.some((a) => a.contains(node) || node.contains(a)))
        answers.push(node);
      bars.set(node, row);
    }
  }
  for (const n of document.querySelectorAll(
    'main article,[data-testid^="conversation-turn"]',
  )) {
    if (valid(n) && !answers.some((a) => a.contains(n) || n.contains(a)))
      answers.push(n);
  }
  // Recover unlabelled replies rendered next to a question inside a shared turn.
  for (const q of questions) {
    const group = q.closest(
      'article,[data-testid^="conversation-turn"],[data-testid="chat-message"]',
    );
    if (!group || group === q || answers.some((a) => group.contains(a)))
      continue;
    let child = q;
    while (child && child !== group) {
      for (let n = child.nextElementSibling; n; n = n.nextElementSibling) {
        if (
          !valid(n) ||
          n.matches("header,button,[role=toolbar],script,style") ||
          !n.querySelector(
            "p,pre,ul,ol,table,figure,img,canvas,h2,h3,[data-start]",
          )
        )
          continue;
        if (!answers.some((a) => a.contains(n) || n.contains(a)))
          answers.push(n);
      }
      child = child.parentElement;
    }
  }
  answers.sort(order);
  const recent = (n) => !questions.length || order(questions.at(-1), n) < 0;
  // Do not upgrade generic Markdown or a copy button to a reply when explicit authors are available.
  const confirmed = (n) =>
    trusted.some((a) => a === n || n.contains(a) || a.contains(n)) ||
    !!n.querySelector(
      '[data-testid*="good-response"],[data-testid*="bad-response"],[aria-label="Good response" i],[aria-label="Bad response" i]',
    );
  const safe = answers.filter((n) => {
    if (isQuestion(n) || n.closest("pre,code,textarea,[role=textbox]"))
      return false;
    if (confirmed(n)) return true;
    if (trusted.length) {
      const mixed = n.closest('article,[data-testid^="conversation-turn"]');
      return (
        !!mixed &&
        questions.some((q) => mixed.contains(q) && order(q, n) < 0) &&
        !mixed.querySelector(strong) &&
        !!n.querySelector("p,table,pre")
      );
    }
    if (!questions.length) return false;
    return (
      questions.some((q) => order(q, n) < 0) &&
      !n.querySelector('[aria-label*="Edit message" i]')
    );
  });
  answers.splice(0, answers.length, ...safe);
  // Recover mounted replies even when the site omits user/assistant attributes.
  const main =
    document.querySelector(
      'main,[role="main"],[data-testid="conversation"],#chat-messages',
    ) || document.body;
  const isPrompt = (n) =>
    isQuestion(n) ||
    !!n.closest(
      '[class*="user-query"],[class*="userMessage"],[class*="user-message"],[class*="human-message"],[data-author="human"],[data-testid*="prompt-input"]',
    ) ||
    !!n.querySelector(
      '[aria-label*="Edit message" i],[data-testid*="edit-message"]',
    );
  const rich =
    '.markdown,.standard-markdown,.markdown-body,.prose,[class*="markdown_"],[class*="Markdown"],[data-testid*="response"],[class*="response-content"],[class*="assistant-message"],[class*="assistantMessage"],[class*="message-content"],[class*="messageContent"]';
  const landmark =
    'article,[data-testid^="conversation-turn"],[data-message-id],[role="listitem"]:not(li)';
  const recovered = new Set();
  function addReply(n) {
    if (
      !n ||
      n
        .querySelector(".visually-hidden, .sr-only")
        ?.textContent.trim()
        .match(/^(you said|you asked|आपने कहा)/i) ||
      n === document.body ||
      n === main ||
      !valid(n) ||
      isPrompt(n) ||
      n.closest("pre,code,button,[role=toolbar]") ||
      n.querySelector("textarea,form,[contenteditable=true]")
    )
      return;
    if (answers.some((a) => a.contains(n) || n.contains(a))) return;
    answers.push(n);
    recovered.add(n);
  }
  for (const n of main.querySelectorAll(rich)) {
    if (!valid(n) || isPrompt(n)) continue;
    const turn = n.closest(landmark);
    if (turn && isPrompt(turn) && !turn.querySelector(user)) continue;
    if (
      !n.querySelector("p,li,table,pre,img,canvas,h1,h2,h3,br,[data-start]") &&
      !n.matches('[class*="assistant"],[data-testid*="response"]')
    )
      continue;
    addReply(turn && valid(turn) && !isPrompt(turn) ? turn : n);
  }
  for (const n of main.querySelectorAll(landmark)) {
    if (
      n.querySelectorAll("p,li,pre,table,h2,h3").length >= 2 ||
      n.querySelector(
        '[aria-label*="Read aloud" i],[aria-label*="Regenerate" i],[data-testid*="voice-play"]',
      )
    )
      addReply(n);
  }
  if (!answers.length) {
    for (const paragraph of main.querySelectorAll("p,pre,table,[data-start]")) {
      if (!valid(paragraph) || isPrompt(paragraph)) continue;
      let box = paragraph.parentElement;
      while (box && box !== main && box !== document.body) {
        if (
          box.querySelectorAll("p,li,pre,table,h2,h3,[data-start]").length > 1
        ) {
          addReply(box);
          break;
        }
        box = box.parentElement;
      }
    }
  }
  const anchor = globalThis.aiExporterProMaxSource;
  if (
    anchor?.isConnected &&
    anchor.ownerDocument === document &&
    anchor !== main &&
    !isPrompt(anchor)
  )
    addReply(anchor);
  answers.sort(order);
  for (const n of recovered) {
    const row =
      n.querySelector('[role=toolbar],[data-testid="message-actions"]') ||
      n.querySelector(
        '[aria-label="Copy" i],[data-testid="copy-turn-action-button"]',
      )?.parentElement;
    if (row && row !== n) bars.set(n, row);
  }
  const plausible = answers.filter(
    (n) =>
      recent(n) &&
      !isQuestion(n) &&
      (n.matches(
        '.standard-markdown,.markdown,.markdown-body,.response-content,[data-testid="response-content"]',
      ) ||
        n.querySelector(
          '.standard-markdown,.markdown,.markdown-body,.response-content,[data-testid="response-content"]',
        ) ||
        (bars.has(n) &&
          questions.length &&
          n.matches('article,[data-testid^="conversation-turn"]'))),
  );
  const last = answers
    .filter(
      (n) =>
        recent(n) &&
        (confirmed(n) || plausible.includes(n) || recovered.has(n)),
    )
    .at(-1);
  return {
    main,
    recovered,
    last,
    user,
    assistant,
    content,
    answers,
    questions,
    bars,
    order,
  };
}
