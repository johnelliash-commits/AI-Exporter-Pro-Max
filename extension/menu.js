document.querySelector("#openpdf").onclick = () =>
  chrome.tabs.create({ url: chrome.runtime.getURL("editor.html") });
for (const id of ["full", "last", "all", "sel", "pick"])
  document.getElementById(id).onclick = async () => {
    const msg = document.getElementById("msg");
    msg.textContent = "Finding answers…";
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["scan.js", "notes.js", "chat.js"],
      });
      const [res] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (mode) => notes(mode),
        args: [id],
      });
      if (res.result === "ok") window.close();
      else
        msg.textContent = res.result || "No answer found. Try Pick an answer.";
    } catch (e) {
      msg.textContent = "Reload the chat and try again. " + e.message;
    }
  };
