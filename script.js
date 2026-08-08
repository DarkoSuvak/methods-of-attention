(function () {
  "use strict";

  const SOURCE_FILE = "Methods_of_Attention.md";
  const categoryDescriptions = {
    "Think Under Pressure": "Use disagreement, uncertainty, and consequence to improve judgment.",
    "Build With Less Waste": "Reduce context without losing the details that change the result.",
    "Write Like A Person": "Protect observation, rhythm, pressure, and the human irregularity of language.",
    "Verify Before Believing": "Separate evidence from plausible language before publication or action.",
    "Direct The Image": "Turn visual taste into choices about story, point of view, light, texture, and refusal."
  };

  const root = document.documentElement;
  const controls = document.getElementById("controls");
  const filterList = document.getElementById("filter-list");
  const libraryContent = document.getElementById("library-content");
  const libraryStatus = document.getElementById("library-status");
  const search = document.getElementById("search");
  const count = document.getElementById("result-count");
  const noResults = document.getElementById("no-results");
  const clearSearch = document.getElementById("clear-search");
  const toggleAll = document.getElementById("toggle-all");
  const themeToggle = document.getElementById("theme-toggle");
  const toast = document.getElementById("toast");

  let cards = [];
  let sections = [];
  let filters = [];
  let details = [];
  let activeCategory = "*";
  let toastTimer;
  let printOpenState = [];

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function inlineMarkdown(value) {
    return escapeHtml(value)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }

  function plainText(value) {
    return value.replace(/\*\*/g, "").replace(/`/g, "").replace(/\*/g, "").trim();
  }

  function slugify(value) {
    return value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function normalize(value) {
    return value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function parseMetadata(metaLines) {
    const paragraphs = [];
    let paragraph = [];

    metaLines.forEach(function (line) {
      if (line.trim()) {
        paragraph.push(line.trim());
      } else if (paragraph.length) {
        paragraphs.push(paragraph.join(" "));
        paragraph = [];
      }
    });
    if (paragraph.length) paragraphs.push(paragraph.join(" "));

    const result = { type: "Prompt", blurb: "", use: "", authorship: "" };
    const fields = [
      ["type", /^\*\*Type:\*\*\s*(.*)$/],
      ["use", /^\*\*Use when:\*\*\s*(.*)$/],
      ["authorship", /^\*\*Authorship:\*\*\s*(.*)$/]
    ];

    paragraphs.forEach(function (item) {
      let matched = false;
      fields.forEach(function (field) {
        if (matched) return;
        const match = item.match(field[1]);
        if (match) {
          result[field[0]] = match[1].trim();
          matched = true;
        }
      });
      if (!matched) result.blurb += `${result.blurb ? " " : ""}${item}`;
    });
    return result;
  }

  function parseLibrary(markdown) {
    const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
    const categories = [];
    let currentCategory = null;
    let currentEntry = null;
    let openFence = null;

    function finishEntry() {
      if (!currentEntry || !currentCategory) return;
      currentEntry.meta = parseMetadata(currentEntry.metaLines);
      currentEntry.content = currentEntry.contentLines.join("\n").trim();
      currentEntry.category = currentCategory.name;
      currentCategory.entries.push(currentEntry);
      currentEntry = null;
      openFence = null;
    }

    lines.forEach(function (line) {
      if (currentEntry && openFence) {
        if (line.trim() === openFence) {
          openFence = null;
        } else {
          currentEntry.contentLines.push(line);
        }
        return;
      }

      if (currentEntry) {
        const fenceMatch = line.match(/^(`{3,})([^`]*)$/);
        if (fenceMatch) {
          openFence = fenceMatch[1];
          return;
        }

        const categoryMatch = line.match(/^##\s+(.+)$/);
        if (categoryMatch) {
          finishEntry();
          currentCategory = { name: categoryMatch[1].trim(), entries: [] };
          categories.push(currentCategory);
          return;
        }

        const entryMatch = line.match(/^###\s+(.+)$/);
        if (entryMatch) {
          finishEntry();
          currentEntry = { title: entryMatch[1].trim(), metaLines: [], contentLines: [] };
          return;
        }

        currentEntry.metaLines.push(line);
        return;
      }

      const categoryMatch = line.match(/^##\s+(.+)$/);
      if (categoryMatch && !["Authorship note"].includes(categoryMatch[1].trim())) {
        currentCategory = { name: categoryMatch[1].trim(), entries: [] };
        categories.push(currentCategory);
        return;
      }

      const entryMatch = line.match(/^###\s+(.+)$/);
      if (entryMatch && currentCategory) {
        currentEntry = { title: entryMatch[1].trim(), metaLines: [], contentLines: [] };
      }
    });

    finishEntry();
    return categories.filter(function (category) {
      return category.entries.length > 0;
    });
  }

  function renderCard(entry, categoryIndex, entryIndex) {
    const id = `${slugify(entry.title)}-${categoryIndex + 1}-${entryIndex + 1}`;
    return `
      <article class="card" id="${id}" data-category="${escapeHtml(entry.category)}">
        <p class="card__index">${String(categoryIndex + 1).padStart(2, "0")}.${String(entryIndex + 1).padStart(2, "0")}</p>
        <div class="card__body">
          <header class="card__header">
            <h3>${escapeHtml(entry.title)}</h3>
            <span class="tag">${escapeHtml(plainText(entry.meta.type))}</span>
          </header>
          <p class="card__description">${inlineMarkdown(entry.meta.blurb)}</p>
          <p class="card__use"><strong>Use when:</strong> ${inlineMarkdown(entry.meta.use)}</p>
          <div class="authorship">
            <p class="authorship__label">Authorship</p>
            <p>${inlineMarkdown(entry.meta.authorship)}</p>
          </div>
          <details>
            <summary>
              <span class="summary__action">Open prompt</span>
              <span class="summary__meta">Copy-ready text</span>
            </summary>
            <div class="prompt-panel">
              <button class="copy-button" type="button" data-copy aria-label="Copy ${escapeHtml(entry.title)}">Copy prompt</button>
              <pre tabindex="0"><code>${escapeHtml(entry.content)}</code></pre>
            </div>
          </details>
        </div>
      </article>`;
  }

  function renderSection(category, categoryIndex) {
    const id = `category-${slugify(category.name)}`;
    return `
      <section class="category" id="${id}" data-category-section="${escapeHtml(category.name)}">
        <header class="category__header">
          <p class="section-index">${String(categoryIndex + 1).padStart(2, "0")}</p>
          <h2>${escapeHtml(category.name)}</h2>
          <p>${escapeHtml(categoryDescriptions[category.name] || "")}</p>
          <span class="category__count">${category.entries.length} ${category.entries.length === 1 ? "entry" : "entries"}</span>
        </header>
        ${category.entries.map(function (entry, entryIndex) {
          return renderCard(entry, categoryIndex, entryIndex);
        }).join("\n")}
      </section>`;
  }

  function visibleCards() {
    return cards.filter(function (card) {
      return !card.classList.contains("is-hidden");
    });
  }

  function updateExpandLabel() {
    const visibleDetails = visibleCards().map(function (card) {
      return card.querySelector("details");
    });
    const allOpen = visibleDetails.length > 0 && visibleDetails.every(function (item) {
      return item.open;
    });
    toggleAll.textContent = allOpen ? "Close all" : "Open all";
    toggleAll.disabled = visibleDetails.length === 0;
  }

  function applyFilters() {
    const term = normalize(search.value.trim());
    let shown = 0;

    cards.forEach(function (card) {
      const categoryMatches = activeCategory === "*" || card.dataset.category === activeCategory;
      const searchMatches = !term || card.dataset.searchText.includes(term);
      const visible = categoryMatches && searchMatches;
      card.classList.toggle("is-hidden", !visible);
      if (visible) shown += 1;
    });

    sections.forEach(function (section) {
      const hasVisibleCards = Array.from(section.querySelectorAll(".card")).some(function (card) {
        return !card.classList.contains("is-hidden");
      });
      section.classList.toggle("is-hidden", !hasVisibleCards);
    });

    noResults.hidden = shown !== 0;
    count.textContent = shown === cards.length ? `${cards.length} entries` : `${shown} of ${cards.length} entries`;
    updateExpandLabel();
  }

  function selectFilter(button) {
    activeCategory = button.dataset.filter || "*";
    filters.forEach(function (filter) {
      const selected = filter === button;
      filter.classList.toggle("is-active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    applyFilters();
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 1700);
  }

  function copyFallback(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    if (!copied) throw new Error("Copy failed");
  }

  async function copyCard(button) {
    const code = button.closest(".prompt-panel").querySelector("code");
    const original = button.textContent;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code.textContent);
      } else {
        copyFallback(code.textContent);
      }
      button.textContent = "Copied";
      button.classList.add("is-copied");
      showToast("Prompt copied");
      window.setTimeout(function () {
        button.textContent = original;
        button.classList.remove("is-copied");
      }, 1500);
    } catch (error) {
      showToast("Select the text and copy manually");
    }
  }

  function storedTheme() {
    try {
      return localStorage.getItem("methods-of-attention-theme");
    } catch (error) {
      return null;
    }
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    const next = theme === "dark" ? "light" : "dark";
    themeToggle.setAttribute("aria-label", `Switch to ${next} theme`);
  }

  function initializeInteractions() {
    cards = Array.from(document.querySelectorAll(".card"));
    sections = Array.from(document.querySelectorAll("[data-category-section]"));
    filters = Array.from(document.querySelectorAll("[data-filter]"));
    details = Array.from(document.querySelectorAll(".card details"));

    cards.forEach(function (card) {
      card.dataset.searchText = normalize(card.textContent || "");
    });

    filters.forEach(function (filter) {
      filter.addEventListener("click", function () {
        selectFilter(filter);
      });
    });

    details.forEach(function (item) {
      item.addEventListener("toggle", updateExpandLabel);
    });

    controls.hidden = false;
    applyFilters();
  }

  async function loadLibrary() {
    try {
      let markdown = "";

      if (window.location.protocol !== "file:") {
        try {
          const response = await fetch(SOURCE_FILE, { cache: "no-store" });
          if (!response.ok) throw new Error(`Source returned ${response.status}`);
          markdown = await response.text();
        } catch (fetchError) {
          // The embedded snapshot keeps the page readable if hosting is briefly unavailable.
        }
      }

      if (!markdown.trim()) {
        const embeddedSource = document.getElementById("embedded-source");
        markdown = embeddedSource ? embeddedSource.textContent : "";
      }

      const categories = parseLibrary(markdown);
      const entries = categories.flatMap(function (category) { return category.entries; });
      if (!entries.length) throw new Error("No entries found");

      document.getElementById("prompt-total").textContent = entries.length;
      document.getElementById("collection-total").textContent = categories.length;

      filterList.innerHTML = [
        `<button class="filter-chip is-active" type="button" data-filter="*" aria-pressed="true">All <span>${entries.length}</span></button>`
      ].concat(categories.map(function (category) {
        return `<button class="filter-chip" type="button" data-filter="${escapeHtml(category.name)}" aria-pressed="false">${escapeHtml(category.name)} <span>${category.entries.length}</span></button>`;
      })).join("\n");

      libraryContent.innerHTML = categories.map(renderSection).join("\n");
      libraryStatus.hidden = true;
      initializeInteractions();
    } catch (error) {
      libraryStatus.innerHTML = `<strong>The collection could not load.</strong><br>Confirm that ${SOURCE_FILE} is beside index.html and open the published GitHub Pages URL.`;
    }
  }

  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  setTheme(storedTheme() || (systemTheme.matches ? "dark" : "light"));

  themeToggle.addEventListener("click", function () {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem("methods-of-attention-theme", next); } catch (error) { /* no storage */ }
  });

  search.addEventListener("input", applyFilters);

  document.addEventListener("click", function (event) {
    const copyButton = event.target.closest("[data-copy]");
    if (copyButton) copyCard(copyButton);
  });

  document.addEventListener("keydown", function (event) {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (event.key === "/" && !typing && !controls.hidden) {
      event.preventDefault();
      search.focus();
      search.select();
    }
    if (event.key === "Escape" && document.activeElement === search) {
      search.value = "";
      applyFilters();
      search.blur();
    }
  });

  toggleAll.addEventListener("click", function () {
    const visibleDetails = visibleCards().map(function (card) { return card.querySelector("details"); });
    const shouldOpen = !visibleDetails.every(function (item) { return item.open; });
    visibleDetails.forEach(function (item) { item.open = shouldOpen; });
    updateExpandLabel();
  });

  clearSearch.addEventListener("click", function () {
    search.value = "";
    selectFilter(filters[0]);
    search.focus();
  });

  window.addEventListener("beforeprint", function () {
    printOpenState = details.map(function (item) { return item.open; });
    details.forEach(function (item) { item.open = true; });
  });

  window.addEventListener("afterprint", function () {
    details.forEach(function (item, index) { item.open = printOpenState[index]; });
  });

  loadLibrary();
})();
