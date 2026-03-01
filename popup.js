(function () {
  const STORAGE_KEY = "discordServerLinks";
  const STORAGE_KEY_FILE = "discordServerFileName";
  const fileInput = document.getElementById("file-input");
  const importBtn = document.getElementById("import-btn");
  const clearBtn = document.getElementById("clear-btn");
  const linksList = document.getElementById("links-list");
  const emptyState = document.getElementById("empty-state");
  const sourceFileEl = document.getElementById("source-file");
  const linksCountEl = document.getElementById("links-count");

  /** @type {FileSystemFileHandle | null} - in memory only, lost when panel closes */
  let fileHandle = null;

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function saveToStorage(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function getStoredFileName() {
    return localStorage.getItem(STORAGE_KEY_FILE) || "";
  }

  function setStoredFileName(name) {
    if (name) localStorage.setItem(STORAGE_KEY_FILE, name);
    else localStorage.removeItem(STORAGE_KEY_FILE);
  }

  /** Clear all extension data and return to initial state. */
  function clearExtensionData() {
    saveToStorage([]);
    setStoredFileName("");
    fileHandle = null;
    updateSourceFileUI("", false);
    renderList([]);
  }

  function updateSourceFileUI(fileName, hasHandle) {
    if (!fileName) {
      sourceFileEl.classList.add("hidden");
      sourceFileEl.textContent = "";
      sourceFileEl.title = "";
      return;
    }
    sourceFileEl.classList.remove("hidden");
    sourceFileEl.textContent = hasHandle
      ? `Source: ${fileName} · Deletes sync to file`
      : `Source: ${fileName} · Re-import to sync deletes`;
    sourceFileEl.title = hasHandle
      ? "Deleting a link will also remove it from this file."
      : "Re-import this file so deleting a link will update the file too.";
  }

  function normalizeLink(line) {
    const t = line.trim();
    if (!t) return null;
    const lower = t.toLowerCase();
    if (lower.startsWith("https://discord.gg/")) return t;
    if (lower.startsWith("http://discord.gg/")) return t;
    if (lower.startsWith("discord.gg/")) return "https://discord.gg/" + t.slice(11);
    if (/^discord\.gg\/\S+$/i.test(t)) return "https://discord.gg/" + t.replace(/^discord\.gg\//i, "");
    return null;
  }

  function parseTxt(text) {
    const lines = text.split(/\r?\n/);
    const seen = new Set();
    const items = [];
    for (const line of lines) {
      const link = normalizeLink(line);
      if (link && !seen.has(link)) {
        seen.add(link);
        items.push({ link, copied: false });
      }
    }
    return items;
  }

  /** Write current items back to the file (one link per line). */
  async function writeToFile(items) {
    if (!fileHandle) return;
    try {
      const content = items.map((i) => i.link).join("\n") + (items.length ? "\n" : "");
      const writable = await fileHandle.createWritable();
      await writable.write(content);
      await writable.close();
    } catch (err) {
      console.error("Could not write to file:", err);
    }
  }

  function renderList(items) {
    linksList.innerHTML = "";
    items.forEach((item, index) => {
      const li = document.createElement("li");
      li.className = "link-row" + (item.copied ? " copied" : "");
      li.dataset.index = String(index);

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "row-checkbox";
      checkbox.checked = item.copied;
      checkbox.setAttribute("tabindex", "-1");

      const linkWrap = document.createElement("span");
      linkWrap.className = "link-text-wrap";

      const linkEl = document.createElement("span");
      linkEl.className = "link-text";
      linkEl.textContent = item.link.replace(/^https?:\/\//i, "");
      linkEl.title = item.link;

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "del-btn";
      delBtn.title = "Delete (from list and from file if synced)";
      delBtn.setAttribute("aria-label", "Delete link");
      delBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`;

      linkWrap.appendChild(linkEl);
      li.appendChild(checkbox);
      li.appendChild(linkWrap);
      li.appendChild(delBtn);

      function copyAndMark() {
        if (item.copied) return;
        copyToClipboard(item.link).then(() => {
          item.copied = true;
          checkbox.checked = true;
          li.classList.add("copied");
          saveToStorage(items);
        });
      }

      linkEl.addEventListener("click", (e) => {
        e.preventDefault();
        copyAndMark();
      });

      li.addEventListener("click", (e) => {
        if (e.target === delBtn || delBtn.contains(e.target)) return;
        if (e.target === checkbox) return;
        copyAndMark();
      });

      checkbox.addEventListener("change", () => {
        item.copied = checkbox.checked;
        li.classList.toggle("copied", checkbox.checked);
        saveToStorage(items);
      });

      delBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        items.splice(index, 1);
        saveToStorage(items);
        await writeToFile(items);
        renderList(items);
      });

      linksList.appendChild(li);
    });

    emptyState.classList.toggle("hidden", items.length > 0);

    if (linksCountEl) {
      if (items.length === 0) {
        linksCountEl.classList.add("hidden");
        linksCountEl.textContent = "";
      } else {
        linksCountEl.classList.remove("hidden");
        linksCountEl.textContent = items.length === 1 ? "1 link" : `${items.length} links`;
      }
    }
  }

  function copyToClipboard(text) {
    return navigator.clipboard.writeText(text);
  }

  function applyImport(text, fileName, handle) {
    const newItems = parseTxt(text);
    const existing = loadFromStorage();
    const existingLinks = new Set(existing.map((x) => x.link));
    for (const item of newItems) {
      if (!existingLinks.has(item.link)) {
        existingLinks.add(item.link);
        existing.push(item);
      }
    }
    saveToStorage(existing);
    if (fileName) {
      setStoredFileName(fileName);
      fileHandle = handle || null;
      updateSourceFileUI(fileName, !!fileHandle);
    }
    renderList(existing);
  }

  async function importWithPicker() {
    if (typeof window.showOpenFilePicker !== "function") {
      fileInput.click();
      return;
    }
    try {
      const [handle] = await window.showOpenFilePicker({
        types: [{ accept: { "text/plain": [".txt"] } }],
        multiple: false,
        mode: "readwrite",
      });
      const file = await handle.getFile();
      const text = await file.text();
      applyImport(text, file.name, handle);
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error(err);
      fileInput.click();
    }
  }

  importBtn.addEventListener("click", () => importWithPicker());

  clearBtn.addEventListener("click", () => clearExtensionData());

  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text !== "string") return;
      applyImport(text, file.name, null);
    };
    reader.readAsText(file);
    fileInput.value = "";
  });

  const initial = loadFromStorage();
  const storedName = getStoredFileName();
  updateSourceFileUI(storedName, !!fileHandle);
  renderList(initial);
})();
