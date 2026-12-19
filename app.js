// MERIDIAN Bilingual English Hub — 100% Bilingual Controller
// Features: 4-Level CEFR (Pre-A1 / A1-A2 / B1 / B2), Mobile-Ready TTS Audio Player,
// Searchable Episode Directory with Dates, Thematic English Insights, & Bookmarks.
(function () {
  "use strict";

  const STORAGE_KEYS = {
    THEME: "meridian_theme",
    SAVED_EPS: "meridian_saved_ep_ids",
    CEFR_LEVEL: "meridian_cefr_level",
    LANG_MODE: "meridian_lang_mode",
    TTS_RATE: "meridian_tts_rate"
  };

  const CEFR_LEVELS = ["Pre-A1", "A1-A2", "B1", "B2"];
  const CEFR_SHORT = {
    "Pre-A1": { title: "Pre-A1", sub: "Starter 超入門" },
    "A1-A2": { title: "A1–A2", sub: "Core 國中核心" },
    "B1": { title: "B1", sub: "Intermediate 進階" },
    "B2": { title: "B2", sub: "Editorial 深度" }
  };

  const savedLevel = localStorage.getItem(STORAGE_KEYS.CEFR_LEVEL);
  const savedLang = localStorage.getItem(STORAGE_KEYS.LANG_MODE);
  const savedRate = parseFloat(localStorage.getItem(STORAGE_KEYS.TTS_RATE));

  const blogPosts = window.MERIDIAN_BLOG_POSTS || [];
  const thematicSpotlights = window.MERIDIAN_THEMATIC_SPOTLIGHTS || [];

  const state = {
    nav: "all",
    search: "",
    savedIds: new Set(loadJSON(STORAGE_KEYS.SAVED_EPS, [])),
    activeBlogId: (blogPosts[0] && blogPosts[0].id) || null,
    activeThematicId: (thematicSpotlights[0] && thematicSpotlights[0].id) || null,
    cefrLevel: CEFR_LEVELS.includes(savedLevel) ? savedLevel : "A1-A2",
    langMode: ["bilingual", "en", "zh"].includes(savedLang) ? savedLang : "bilingual",
    ttsRate: [0.75, 0.92, 1.05].includes(savedRate) ? savedRate : 0.92,
    dirSearch: "",
    dirTheme: "all",
    dirExpanded: true,
    classroomMode: false
  };

  // DOM References
  const els = {
    liveClock: document.getElementById("live-clock"),
    savedCount: document.getElementById("saved-count"),
    savedShortcutBtn: document.getElementById("saved-shortcut-btn"),
    themeToggle: document.getElementById("theme-toggle"),
    brandHome: document.getElementById("brand-home"),
    tickerTrack: document.getElementById("ticker-track"),
    categoryTabs: document.getElementById("category-tabs"),
    searchInput: document.getElementById("search-input"),
    searchClear: document.getElementById("search-clear"),
    dailyBlogSection: document.getElementById("daily-blog-section"),
    episodeDirectoryPanel: document.getElementById("episode-directory-panel"),
    directoryCount: document.getElementById("directory-count"),
    directoryBody: document.getElementById("directory-body"),
    blogDirSearch: document.getElementById("blog-dir-search"),
    blogDirCats: document.getElementById("blog-dir-cats"),
    episodeDirectoryList: document.getElementById("episode-directory-list"),
    toggleDirectoryBtn: document.getElementById("toggle-directory-btn"),
    toggleDirectoryLabel: document.getElementById("toggle-directory-label"),
    episodeBar: document.getElementById("episode-bar"),
    dailyBlogCard: document.getElementById("daily-blog-card"),
    thematicSection: document.getElementById("thematic-section"),
    thematicTabs: document.getElementById("thematic-tabs"),
    thematicCard: document.getElementById("thematic-card"),
    jumpThematicBtn: document.getElementById("jump-thematic-btn"),
    classroomModeBtn: document.getElementById("classroom-mode-btn"),
    classroomModeLabel: document.getElementById("classroom-mode-label"),
    mobileAudioBar: document.getElementById("mobile-audio-bar"),
    audioBarTitle: document.getElementById("audio-bar-title"),
    audioBarSub: document.getElementById("audio-bar-sub"),
    audioBarPause: document.getElementById("audio-bar-pause"),
    audioBarStop: document.getElementById("audio-bar-stop"),
    backTopBtn: document.getElementById("back-top-btn"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  // Helpers
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("visible");
    }, 2800);
  }

  function bookmarkSVG() {
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`;
  }

  function speakSVG() {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  }

  function stopSVG() {
    return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>`;
  }

  function countWords(text) {
    const cleaned = String(text || "").trim();
    return cleaned ? cleaned.split(/\s+/).length : 0;
  }

  // Theme
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = saved || (prefersDark ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(STORAGE_KEYS.THEME, next);
    showToast(next === "dark" ? "Dark Mode · 已切換夜間深色模式" : "Light Mode · 已切換紙感淺色模式");
  }

  // Live Clock
  function updateClock() {
    if (!els.liveClock) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    els.liveClock.textContent = `${hh}:${mm}`;
  }

  // Bookmarks for Bilingual Episodes
  function updateSavedCounter() {
    if (els.savedCount) els.savedCount.textContent = state.savedIds.size;
  }

  function toggleBookmark(epId, event) {
    if (event) event.stopPropagation();
    if (state.savedIds.has(epId)) {
      state.savedIds.delete(epId);
      showToast("Removed from Saved · 已移除收藏");
    } else {
      state.savedIds.add(epId);
      showToast("Saved Episode · 已加入收藏");
    }
    localStorage.setItem(STORAGE_KEYS.SAVED_EPS, JSON.stringify([...state.savedIds]));
    updateSavedCounter();
    renderDailyBlog();
  }

  // =========================================================================
  // Mobile-Hardened English SpeechSynthesis Engine (iOS Safari + Android Chrome)
  // =========================================================================
  let cachedVoices = [];
  let activeSpeakButton = null;
  let speechSessionId = 0;
  let speechQueue = [];
  let speechIndex = 0;
  let speechPaused = false;
  let speechLabel = "Reading Aloud…";

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    const list = window.speechSynthesis.getVoices();
    if (list && list.length) cachedVoices = list;
  }

  if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function pickEnglishVoice() {
    if (!cachedVoices.length) loadVoices();
    if (!cachedVoices.length) return null;
    return (
      cachedVoices.find((v) => /en-US/i.test(v.lang) && /(Samantha|Aaron|Google US English|Aria|Jenny|Guy|Natural)/i.test(v.name)) ||
      cachedVoices.find((v) => /en-US/i.test(v.lang)) ||
      cachedVoices.find((v) => /^en/i.test(v.lang)) ||
      null
    );
  }

  function splitIntoMobileChunks(text) {
    // Keep chunks concise (~160 chars) so iOS Safari and Android Chrome never drop long paragraphs
    const sentences = String(text || "")
      .replace(/\s+/g, " ")
      .trim()
      .split(/(?<=[.!?])\s+/)
      .filter(Boolean);

    const chunks = [];
    sentences.forEach((sentence) => {
      if (sentence.length <= 180) {
        chunks.push(sentence);
      } else {
        const subParts = sentence.split(/(?<=[,;—:])\s+/);
        let buf = "";
        subParts.forEach((part) => {
          if ((buf + " " + part).trim().length > 165 && buf) {
            chunks.push(buf.trim());
            buf = part;
          } else {
            buf = (buf + " " + part).trim();
          }
        });
        if (buf) chunks.push(buf.trim());
      }
    });
    return chunks.length ? chunks : [String(text || "").trim()].filter(Boolean);
  }

  function clearSpeakingHighlight() {
    if (activeSpeakButton) {
      activeSpeakButton.classList.remove("speaking");
      activeSpeakButton = null;
    }
    document.querySelectorAll(".speaking").forEach((el) => el.classList.remove("speaking"));
  }

  function updateAudioBar(visible) {
    if (!els.mobileAudioBar) return;
    els.mobileAudioBar.hidden = !visible;
    document.body.classList.toggle("has-audio-bar", visible);
    if (visible) {
      if (els.audioBarTitle) {
        const progress = speechQueue.length > 1 ? ` (${Math.min(speechIndex + 1, speechQueue.length)}/${speechQueue.length})` : "";
        els.audioBarTitle.textContent = `${speechLabel}${progress}`;
      }
      if (els.audioBarSub) {
        els.audioBarSub.textContent = speechPaused
          ? "Paused · 已暫停（點擊繼續朗讀）"
          : `Speed ${state.ttsRate}x · Playing English Audio`;
      }
      if (els.audioBarPause) {
        els.audioBarPause.textContent = speechPaused ? "▶" : "⏸";
      }
    }
  }

  function stopSpeech(silent) {
    speechSessionId += 1;
    speechQueue = [];
    speechIndex = 0;
    speechPaused = false;
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    clearSpeakingHighlight();
    updateAudioBar(false);
    if (!silent) showToast("Stopped Audio · 已停止朗讀");
  }

  function speakChunkAt(sessionId, idx) {
    if (sessionId !== speechSessionId) return;
    if (idx >= speechQueue.length) {
      clearSpeakingHighlight();
      updateAudioBar(false);
      return;
    }

    speechIndex = idx;
    updateAudioBar(true);

    const utter = new SpeechSynthesisUtterance(speechQueue[idx]);
    utter.lang = "en-US";
    utter.rate = state.ttsRate;
    const voice = pickEnglishVoice();
    if (voice) utter.voice = voice;

    utter.onend = () => {
      if (sessionId !== speechSessionId) return;
      speakChunkAt(sessionId, idx + 1);
    };
    utter.onerror = (ev) => {
      if (sessionId !== speechSessionId) return;
      if (ev && (ev.error === "canceled" || ev.error === "interrupted")) return;
      clearSpeakingHighlight();
      updateAudioBar(false);
    };

    window.speechSynthesis.speak(utter);
  }

  function speakEnglish(text, triggerBtn, customLabel) {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      showToast("Please open in Safari or Chrome to play audio · 請使用 Safari 或 Chrome 開啟以聆聽朗讀");
      return;
    }
    const cleanText = String(text || "").trim();
    if (!cleanText) return;

    // Toggle stop if tapping the currently active speak button
    if (triggerBtn && triggerBtn === activeSpeakButton && (window.speechSynthesis.speaking || speechPaused)) {
      stopSpeech(false);
      return;
    }

    const wasBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending || window.speechSynthesis.paused;
    speechSessionId += 1;
    const mySession = speechSessionId;
    speechPaused = false;
    speechQueue = splitIntoMobileChunks(cleanText);
    speechIndex = 0;
    speechLabel = customLabel || "Reading English";

    clearSpeakingHighlight();
    if (triggerBtn) {
      triggerBtn.classList.add("speaking");
      activeSpeakButton = triggerBtn;
    }

    if (wasBusy) {
      window.speechSynthesis.cancel();
      // Small delay prevents iOS Safari from swallowing the next utterance right after cancel()
      setTimeout(() => speakChunkAt(mySession, 0), 60);
    } else {
      // Synchronous call inside user tap preserves iOS Safari audio unlock
      speakChunkAt(mySession, 0);
    }

    showToast(`🔊 Playing English (${state.ttsRate}x) · 若手機無聲請關閉靜音鍵`);
  }

  function togglePauseSpeech() {
    if (!("speechSynthesis" in window)) return;
    if (!speechQueue.length) return;

    if (speechPaused) {
      speechPaused = false;
      try {
        window.speechSynthesis.resume();
      } catch {}
      // Fallback for Android browsers where resume() doesn't restart speech
      setTimeout(() => {
        if (!speechPaused && !window.speechSynthesis.speaking && speechQueue.length) {
          const mySession = speechSessionId;
          speakChunkAt(mySession, speechIndex);
        }
      }, 150);
      updateAudioBar(true);
    } else {
      speechPaused = true;
      try {
        window.speechSynthesis.pause();
      } catch {}
      updateAudioBar(true);
    }
  }

  // Stop audio cleanly if leaving page
  window.addEventListener("pagehide", () => stopSpeech(true));

  // Shared UI Builders
  function renderTTSBar(fullText, labelText) {
    const speeds = [
      { rate: 0.75, label: "0.75x Slow" },
      { rate: 0.92, label: "0.92x Standard" },
      { rate: 1.05, label: "1.05x Natural" }
    ];
    return `
      <div class="tts-control-bar">
        <button type="button" class="tts-play-btn" data-speak-text="${escapeHTML(fullText)}" data-speak-label="${escapeHTML(labelText || "Full Passage")}" title="Listen to Full English Passage">
          ${speakSVG()}
          <span>${escapeHTML(labelText || "Listen Full Passage")} <small class="zh-btn-sub">朗讀全文</small></span>
        </button>
        <button type="button" class="tts-stop-btn" data-stop-speech="true" title="Stop Audio">
          ${stopSVG()}
          <span>Stop <small>停止</small></span>
        </button>
        <div class="tts-speed-group" role="group" aria-label="Reading Speed">
          ${speeds
            .map(
              (sp) => `
              <button type="button" class="tts-speed-btn ${state.ttsRate === sp.rate ? "active" : ""}" data-tts-rate="${sp.rate}">
                ${sp.label}
              </button>
            `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function renderCEFRTabs() {
    return `
      <div class="cefr-tabs" role="tablist" aria-label="Select CEFR English Level">
        ${CEFR_LEVELS.map((lvl) => {
          const info = CEFR_SHORT[lvl];
          const isActive = state.cefrLevel === lvl;
          return `
            <button type="button" class="cefr-btn ${isActive ? "active" : ""}" data-cefr-level="${lvl}" role="tab" aria-selected="${isActive}">
              <span class="cefr-code">${info.title}</span>
              <span class="cefr-sub">${info.sub}</span>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  // Rendering: Bilingual Highlights Ticker
  function renderTicker() {
    if (!els.tickerTrack || !blogPosts.length) return;
    const items = [
      ...blogPosts.map((p) => ({
        type: "blog",
        id: p.id,
        code: p.episode,
        en: p.titleEn,
        zh: p.titleZh
      })),
      ...thematicSpotlights.map((t) => ({
        type: "theme",
        id: t.id,
        code: t.code,
        en: t.titleEn,
        zh: t.titleZh
      }))
    ];

    const html = items
      .map(
        (item) => `
        <button type="button" class="ticker-item" ${item.type === "blog" ? `data-blog-id="${escapeHTML(item.id)}" data-scroll-blog="true"` : `data-thematic-id="${escapeHTML(item.id)}" data-scroll-thematic="true"`}>
          <strong class="ticker-code">${escapeHTML(item.code)}</strong>
          <span class="ticker-en">${escapeHTML(item.en)}</span>
          <small class="ticker-zh">${escapeHTML(item.zh.slice(0, 18))}…</small>
        </button>
      `
      )
      .join("");

    els.tickerTrack.innerHTML = html + html;
  }

  // Filter Episodes by Top Nav, Directory Theme, and Search
  function getFilteredBlogPosts() {
    const globalQ = state.search.trim().toLowerCase();
    const dirQ = state.dirSearch.trim().toLowerCase();

    return blogPosts.filter((post) => {
      if (state.nav === "saved" && !state.savedIds.has(post.id)) return false;
      if (["social", "education", "sustainability", "tech"].includes(state.nav) && post.navCat !== state.nav) {
        return false;
      }
      if (state.dirTheme !== "all" && (post.themeGroupEn || post.themeGroup) !== state.dirTheme) {
        return false;
      }
      const combinedHay = [
        post.episode,
        post.date,
        post.categoryEn,
        post.category,
        post.themeGroupEn,
        post.themeGroup,
        post.titleEn,
        post.titleZh,
        post.grammar?.focusEn || "",
        post.grammar?.focus || ""
      ]
        .join(" ")
        .toLowerCase();

      if (globalQ && !combinedHay.includes(globalQ)) return false;
      if (dirQ && !combinedHay.includes(dirQ)) return false;
      return true;
    });
  }

  // Rendering: Searchable & Filterable Episode Directory
  function renderEpisodeDirectory(filteredPosts) {
    if (!els.episodeDirectoryList || !els.blogDirCats || blogPosts.length === 0) return;

    const themes = ["all", ...new Set(blogPosts.map((p) => p.themeGroupEn || p.themeGroup).filter(Boolean))];
    els.blogDirCats.innerHTML = themes
      .map((theme) => {
        const isActive = state.dirTheme === theme;
        const matchPost = blogPosts.find((p) => (p.themeGroupEn || p.themeGroup) === theme);
        const zhSub = matchPost ? matchPost.themeGroup : "";
        return `
          <button type="button" class="dir-cat-btn ${isActive ? "active" : ""}" data-dir-theme="${escapeHTML(theme)}" role="tab" aria-selected="${isActive}">
            <span>${theme === "all" ? `All Topics (${blogPosts.length})` : escapeHTML(theme)}</span>
            <small>${theme === "all" ? "全部" : escapeHTML(zhSub)}</small>
          </button>
        `;
      })
      .join("");

    if (els.directoryCount) {
      els.directoryCount.textContent = `${filteredPosts.length} / ${blogPosts.length} Episodes · 共 ${blogPosts.length} 期`;
    }

    if (els.directoryBody) {
      els.directoryBody.hidden = !state.dirExpanded;
    }
    if (els.toggleDirectoryBtn && els.toggleDirectoryLabel) {
      els.toggleDirectoryBtn.setAttribute("aria-expanded", String(state.dirExpanded));
      els.toggleDirectoryLabel.innerHTML = state.dirExpanded
        ? `Hide Directory <small>收合</small>`
        : `Show Directory <small>展開</small>`;
    }

    if (filteredPosts.length === 0) {
      els.episodeDirectoryList.innerHTML = `
        <div class="dir-empty">
          <strong>No matching episodes found.</strong>
          <div class="zh-half">找不到符合條件的專欄期數，請試著清除篩選或收藏幾篇喜愛的文章。</div>
        </div>
      `;
      return;
    }

    els.episodeDirectoryList.innerHTML = filteredPosts
      .map((post) => {
        const isActive = post.id === state.activeBlogId;
        return `
          <button type="button" class="dir-item-card ${isActive ? "active" : ""}" data-blog-id="${escapeHTML(post.id)}" data-scroll-blog="true">
            <div class="dir-item-top">
              <span class="dir-ep-badge">${escapeHTML(post.episode)}</span>
              <span class="dir-date-badge">📅 ${escapeHTML(post.date)} · ${escapeHTML(post.publishTime || "15:55")}</span>
              <span class="dir-cat-tag">${escapeHTML(post.themeGroupEn || "")}</span>
            </div>
            <div class="dir-title-en">${escapeHTML(post.titleEn)}</div>
            <div class="dir-title-zh">${escapeHTML(post.titleZh)}</div>
            <div class="dir-item-footer">
              <span class="dir-grammar-pill">${escapeHTML(post.grammar?.focusEn || "")}</span>
              <span class="dir-open-hint">${isActive ? "Reading ✓" : "Read →"}</span>
            </div>
          </button>
        `;
      })
      .join("");
  }

  // Rendering: Bilingual Daily Blog (Modules 01-05; Visual Advice Module 05 Removed)
  function renderDailyBlog() {
    if (!els.dailyBlogSection || !els.dailyBlogCard || blogPosts.length === 0) return;

    const showBlogSection = state.nav !== "english-insights";
    els.dailyBlogSection.hidden = !showBlogSection;
    if (!showBlogSection) return;

    const filtered = getFilteredBlogPosts();
    renderEpisodeDirectory(filtered);

    // Ensure activeBlogId is valid within filtered results if available
    const active =
      filtered.find((p) => p.id === state.activeBlogId) ||
      filtered[0] ||
      blogPosts.find((p) => p.id === state.activeBlogId) ||
      blogPosts[0];

    if (filtered.length > 0) {
      state.activeBlogId = active.id;
    }

    // Episode Quick Switcher Bar
    els.episodeBar.innerHTML = (filtered.length ? filtered : blogPosts)
      .map((post) => {
        const isActive = post.id === active.id;
        return `
          <button type="button" class="episode-pill ${isActive ? "active" : ""}" data-blog-id="${escapeHTML(post.id)}">
            <span class="ep-code">${escapeHTML(post.episode)}</span>
            <span class="ep-date">${escapeHTML(post.date)}</span>
            <span class="ep-pill-en">${escapeHTML(post.titleEn.slice(0, 28))}${post.titleEn.length > 28 ? "…" : ""}</span>
          </button>
        `;
      })
      .join("");

    if (filtered.length === 0 && (state.nav === "saved" || state.search.trim() !== "")) {
      els.dailyBlogCard.innerHTML = `
        <div class="blog-empty-card">
          <h3>${state.nav === "saved" ? "Your Saved List Is Empty" : "No Matching Episodes"}</h3>
          <p class="zh-half">${state.nav === "saved" ? "目前還沒有收藏任何期數，點擊文章右上角的書籤圖示即可加入收藏。" : "找不到符合搜尋關鍵字的專欄，請嘗試更換關鍵字。"}</p>
          <button type="button" class="btn-outline" data-nav="all">Show All Episodes · 顯示全部</button>
        </div>
      `;
      return;
    }

    const leveledPack =
      (active.leveledEnglish && active.leveledEnglish[state.cefrLevel]) ||
      (active.leveledEnglish && active.leveledEnglish["A1-A2"]) ||
      { label: state.cefrLevel, labelZh: "", hintEn: "", hint: "", paragraphs: [] };

    const enParagraphs = leveledPack.paragraphs || [];
    const fullEnglishStory = enParagraphs.join(" ");
    const storyWordCount = countWords(fullEnglishStory);
    const isSaved = state.savedIds.has(active.id);

    const showEn = state.langMode === "bilingual" || state.langMode === "en";
    const showZh = state.langMode === "bilingual" || state.langMode === "zh";

    els.dailyBlogCard.innerHTML = `
      <!-- Module 01: Bilingual Cover & Headline (English Large, Chinese 1/2 Size) -->
      <div class="blog-hero-header">
        <div class="blog-cover-wrap">
          <img src="${escapeHTML(active.coverImage)}" alt="${escapeHTML(active.titleEn)}" />
        </div>
        <div class="blog-hero-meta">
          <div class="blog-ep-row">
            <span class="blog-ep-tag">${escapeHTML(active.episode)}</span>
            <span class="blog-date-pill">📅 ${escapeHTML(active.date)} · ${escapeHTML(active.publishTime || "15:55")}</span>
            <span class="cat-label">${escapeHTML(active.categoryEn || active.category)}</span>
            <button type="button" class="bookmark-icon-btn ${isSaved ? "saved" : ""}" data-bookmark-id="${escapeHTML(active.id)}" aria-label="Save Episode" title="Save Episode">
              ${bookmarkSVG()}
            </button>
          </div>
          <div class="blog-title-primary-row">
            <h2 class="blog-title-en-main">${escapeHTML(active.titleEn)}</h2>
            <button type="button" class="speak-btn speak-btn-lg" data-speak-text="${escapeHTML(active.titleEn)}" data-speak-label="${escapeHTML(active.episode)} Title" title="Listen to English Title" aria-label="Listen to English Title">
              ${speakSVG()}
            </button>
          </div>
          <p class="blog-title-zh-sub">${escapeHTML(active.titleZh)}</p>
          <div class="blog-hero-cefr-summary">
            <span>4 CEFR Levels Ready: <strong>Pre-A1 · A1–A2 · B1 · B2</strong></span>
            <small class="zh-mini">支援四級英文閱讀與手機語音朗讀</small>
          </div>
        </div>
      </div>

      <div class="blog-modules-body">
        <!-- Module 02: Bilingual Story & 4-Level CEFR Reading + Mobile TTS -->
        <section class="blog-module">
          <div class="blog-module-header">
            <span class="module-badge">
              <span class="module-num">02</span>
              <span class="module-titles">
                <span class="module-title-en">Bilingual Story &amp; 4-Level Reading</span>
                <span class="module-title-zh">中英雙語故事與四級分級朗讀</span>
              </span>
            </span>
            <div class="lang-toggle-group" role="group" aria-label="Reading Display Mode">
              <button type="button" class="lang-btn ${state.langMode === "bilingual" ? "active" : ""}" data-lang-mode="bilingual">Bilingual <small>雙語</small></button>
              <button type="button" class="lang-btn ${state.langMode === "en" ? "active" : ""}" data-lang-mode="en">EN Only <small>純英</small></button>
              <button type="button" class="lang-btn ${state.langMode === "zh" ? "active" : ""}" data-lang-mode="zh">ZH <small>中文</small></button>
            </div>
          </div>

          <div class="cefr-reading-panel">
            <div class="cefr-panel-top">
              <span class="cefr-panel-label">English Level (CEFR) <small class="zh-mini">選擇難度</small></span>
              ${renderCEFRTabs()}
            </div>
            <div class="cefr-panel-meta">
              <span class="cefr-hint-en"><strong>${escapeHTML(leveledPack.label || state.cefrLevel)}</strong> · ${escapeHTML(leveledPack.hintEn || "")} · ~${storyWordCount} words</span>
              <span class="cefr-hint-zh">${escapeHTML(leveledPack.labelZh || "")} · ${escapeHTML(leveledPack.hint || "")}</span>
            </div>
            ${renderTTSBar(fullEnglishStory, `Listen ${CEFR_SHORT[state.cefrLevel].title}`)}
          </div>

          <div class="bilingual-grid mode-${state.langMode}">
            ${
              showEn
                ? `
                <div class="bilingual-col bilingual-col-en">
                  <div class="bilingual-col-label">
                    <span>ENGLISH READING · ${escapeHTML(CEFR_SHORT[state.cefrLevel].title)}</span>
                    <span class="col-sub-hint">Tap 🔊 to listen paragraph by paragraph</span>
                  </div>
                  <div class="blog-story-en">
                    ${enParagraphs
                      .map(
                        (p, idx) => `
                        <div class="en-para-row">
                          <p>${escapeHTML(p)}</p>
                          <button type="button" class="speak-btn" data-speak-text="${escapeHTML(p)}" data-speak-label="${escapeHTML(active.episode)} Paragraph ${idx + 1}" title="Listen Paragraph ${idx + 1}" aria-label="Listen Paragraph ${idx + 1}">
                            ${speakSVG()}
                          </button>
                        </div>
                      `
                      )
                      .join("")}
                  </div>
                </div>
              `
                : ""
            }
            ${
              showZh
                ? `
                <div class="bilingual-col bilingual-col-zh">
                  <div class="bilingual-col-label">
                    <span>CHINESE GLOSS · 中文對照</span>
                  </div>
                  <div class="blog-story-zh-half">
                    ${(active.storyParagraphs || []).map((p) => `<p>${escapeHTML(p)}</p>`).join("")}
                  </div>
                </div>
              `
                : ""
            }
          </div>

          ${
            active.followUpEn || active.followUp
              ? `
              <div class="blog-followup-box">
                ${
                  showEn && active.followUpEn
                    ? `
                    <div class="followup-en-row">
                      <p class="followup-en-main"><strong>📌 Latest Update:</strong> ${escapeHTML(active.followUpEn)}</p>
                      <button type="button" class="speak-btn" data-speak-text="${escapeHTML(active.followUpEn)}" data-speak-label="Latest Update" title="Listen Latest Update" aria-label="Listen Latest Update">
                        ${speakSVG()}
                      </button>
                    </div>
                  `
                    : ""
                }
                ${showZh && active.followUp ? `<div class="followup-zh-half">${escapeHTML(active.followUp)}</div>` : ""}
              </div>
            `
              : ""
          }

          <div class="blog-takeaways">
            <h4 class="takeaways-head-en">✨ Key Takeaways <small class="zh-mini">生活與學習小啟發</small></h4>
            <ul>
              ${(active.takeawaysEn || [])
                .map((enT, i) => {
                  const zhT = active.takeaways && active.takeaways[i];
                  return `
                    <li>
                      ${
                        showEn
                          ? `
                          <div class="takeaway-en-row">
                            <span class="takeaway-en-main">${escapeHTML(enT)}</span>
                            <button type="button" class="speak-btn speak-btn-sm" data-speak-text="${escapeHTML(enT)}" data-speak-label="Takeaway ${i + 1}" title="Listen Takeaway" aria-label="Listen Takeaway">
                              ${speakSVG()}
                            </button>
                          </div>
                        `
                          : ""
                      }
                      ${showZh && zhT ? `<div class="takeaway-zh-half">${escapeHTML(zhT)}</div>` : ""}
                    </li>
                  `;
                })
                .join("")}
            </ul>
          </div>

          ${
            active.sources && active.sources.length
              ? `<div class="blog-sources">
                  <span class="blog-sources-label">Verified Sources <small>查證來源</small>:</span>
                  ${active.sources
                    .map(
                      (s) =>
                        `<a class="source-chip" href="${escapeHTML(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(s.title)} ↗</a>`
                    )
                    .join("")}
                </div>`
              : ""
          }
        </section>

        <!-- Modules 03 & 04: Grammar Spotlight + Inductive Sentence Patterns -->
        <div class="blog-two-col">
          <section class="blog-module">
            <div class="blog-module-header">
              <span class="module-badge">
                <span class="module-num">03</span>
                <span class="module-titles">
                  <span class="module-title-en">Grammar Spotlight</span>
                  <span class="module-title-zh">情境文法彩蛋</span>
                </span>
              </span>
              <span class="tag-pill">${escapeHTML(active.grammar.badgeEn || active.grammar.badge)}</span>
            </div>
            <div class="grammar-focus-row">
              <div class="grammar-focus-pill">${escapeHTML(active.grammar.focusEn || active.grammar.focus)}</div>
              <button type="button" class="speak-btn speak-btn-sm" data-speak-text="${escapeHTML((active.grammar.focusEn || "").replace(/\+.*/, ""))}" data-speak-label="Grammar Focus" title="Listen Grammar Phrase" aria-label="Listen Grammar Phrase">
                ${speakSVG()}
              </button>
            </div>
            <div class="grammar-focus-zh-half">${escapeHTML(active.grammar.focus)}</div>
            <p class="grammar-desc-en">${escapeHTML(active.grammar.whyWhenEn || "")}</p>
            <p class="grammar-desc-zh-half">${escapeHTML(active.grammar.whyWhen || "")}</p>
            <div class="grammar-tip">
              <div class="grammar-tip-en">💡 ${escapeHTML(active.grammar.tipEn || "")}</div>
              <div class="grammar-tip-zh-half">${escapeHTML(active.grammar.tip || "")}</div>
            </div>
          </section>

          <section class="blog-module">
            <div class="blog-module-header">
              <span class="module-badge">
                <span class="module-num">04</span>
                <span class="module-titles">
                  <span class="module-title-en">Useful Sentence Patterns</span>
                  <span class="module-title-zh">實用句型庫 · 先例句後公式</span>
                </span>
              </span>
            </div>
            <div class="example-list">
              ${(active.patterns.examples || [])
                .map(
                  (ex, idx) => `
                  <div class="example-card">
                    <div class="example-top">
                      <div>
                        <span class="example-ctx">${escapeHTML(ex.contextEn || ex.context)} <small>${escapeHTML(ex.context)}</small></span>
                        <p class="example-en-main">${escapeHTML(ex.en)}</p>
                        <p class="example-zh-half">${escapeHTML(ex.zh)}</p>
                      </div>
                      <button type="button" class="speak-btn" data-speak-text="${escapeHTML(ex.en)}" data-speak-label="Example ${idx + 1}" title="Listen Example" aria-label="Listen Example">
                        ${speakSVG()}
                      </button>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>
            <div class="formula-box">
              <div class="formula-kicker">PATTERN FORMULA · 句型公式</div>
              <div class="formula-code-en">${escapeHTML(active.patterns.formulaEn || active.patterns.formula)}</div>
              <div class="formula-code-zh-half">${escapeHTML(active.patterns.formula)}</div>
              <div class="formula-note-en">${escapeHTML(active.patterns.formulaNoteEn || "")}</div>
              <div class="formula-note-zh-half">${escapeHTML(active.patterns.formulaNote || "")}</div>
            </div>
          </section>
        </div>

        <!-- Module 05: Classroom Discussion & Sentence Starters -->
        <section class="blog-module">
          <div class="blog-module-header">
            <span class="module-badge">
              <span class="module-num">05</span>
              <span class="module-titles">
                <span class="module-title-en">Classroom Discussion &amp; Starters</span>
                <span class="module-title-zh">課堂思辨提問與表達鷹架</span>
              </span>
            </span>
            <span class="tag-pill">Sentence Starters × 3</span>
          </div>
          <div class="discussion-en-row">
            <p class="discussion-q-en-main">${escapeHTML(active.discussion.questionEn)}</p>
            <button type="button" class="speak-btn" data-speak-text="${escapeHTML(active.discussion.questionEn)}" data-speak-label="Discussion Question" title="Listen Question" aria-label="Listen Question">
              ${speakSVG()}
            </button>
          </div>
          <p class="discussion-q-zh-half">${escapeHTML(active.discussion.questionZh)}</p>
          <div class="starters-grid">
            ${(active.discussion.starters || [])
              .map(
                (st, idx) => `
                <div class="starter-card">
                  <div>
                    <div class="starter-en-main">${escapeHTML(st.en)}</div>
                    <div class="starter-zh-half">${escapeHTML(st.zh)}</div>
                  </div>
                  <div class="starter-actions">
                    <button type="button" class="speak-btn" data-speak-text="${escapeHTML(st.en)}" data-speak-label="Starter ${idx + 1}" title="Listen Starter" aria-label="Listen Starter">
                      ${speakSVG()}
                    </button>
                    <button type="button" class="utility-btn" data-copy-text="${escapeHTML(st.en)}" title="Copy Starter">Copy <small>複製</small></button>
                  </div>
                </div>
              `
              )
              .join("")}
          </div>
        </section>
      </div>
    `;
  }

  // Rendering: Thematic English Insights (英語新知)
  function renderThematicSpotlight() {
    if (!els.thematicSection || !els.thematicTabs || !els.thematicCard || thematicSpotlights.length === 0) return;

    const showThematic = state.nav === "all" || state.nav === "english-insights";
    els.thematicSection.hidden = !showThematic;
    if (!showThematic) return;

    const active = thematicSpotlights.find((t) => t.id === state.activeThematicId) || thematicSpotlights[0];
    state.activeThematicId = active.id;

    els.thematicTabs.innerHTML = thematicSpotlights
      .map((theme) => {
        const isActive = theme.id === active.id;
        return `
          <button type="button" class="thematic-tab-btn ${isActive ? "active" : ""}" data-thematic-id="${escapeHTML(theme.id)}" role="tab" aria-selected="${isActive}">
            <span class="thematic-icon">${theme.icon}</span>
            <span class="thematic-tab-meta">
              <span class="thematic-code">${escapeHTML(theme.code)} · ${escapeHTML(theme.tagEn || theme.tag)}</span>
              <span class="thematic-tab-title-en">${escapeHTML(theme.titleEn.slice(0, 38))}${theme.titleEn.length > 38 ? "…" : ""}</span>
              <span class="thematic-tab-title-zh">${escapeHTML(theme.titleZh.slice(0, 18))}…</span>
            </span>
          </button>
        `;
      })
      .join("");

    const levelPack =
      (active.leveledEnglish && active.leveledEnglish[state.cefrLevel]) ||
      (active.leveledEnglish && active.leveledEnglish["A1-A2"]) ||
      { label: state.cefrLevel, paragraphs: [] };
    const enText = (levelPack.paragraphs || []).join(" ");

    els.thematicCard.innerHTML = `
      <div class="thematic-card-head">
        <div class="blog-ep-row">
          <span class="blog-ep-tag">${escapeHTML(active.code)}</span>
          <span class="blog-date-pill">📅 ${escapeHTML(active.date)}</span>
          <span class="cat-label">${escapeHTML(active.tagEn || active.tag)} <small>${escapeHTML(active.tag)}</small></span>
        </div>
        <div class="blog-title-primary-row">
          <h3 class="thematic-title-en-main">${active.icon} ${escapeHTML(active.titleEn)}</h3>
          <button type="button" class="speak-btn speak-btn-lg" data-speak-text="${escapeHTML(active.titleEn)}" data-speak-label="${escapeHTML(active.code)} Title" title="Listen Theme Title" aria-label="Listen Theme Title">
            ${speakSVG()}
          </button>
        </div>
        <p class="thematic-title-zh-sub">${escapeHTML(active.titleZh)}</p>
        <p class="thematic-summary-en">${escapeHTML(active.summaryEn || "")}</p>
        <p class="thematic-summary-zh-half">${escapeHTML(active.summaryZh || "")}</p>
      </div>

      <div class="thematic-cefr-block">
        <div class="cefr-panel-top">
          <span class="cefr-panel-label">English Level (CEFR) <small class="zh-mini">四級分級短文</small></span>
          ${renderCEFRTabs()}
        </div>
        ${renderTTSBar(enText, `Listen ${CEFR_SHORT[state.cefrLevel].title} Spotlight`)}
        <div class="thematic-en-passage">
          ${(levelPack.paragraphs || [])
            .map(
              (p) => `
              <div class="en-para-row">
                <p>${escapeHTML(p)}</p>
                <button type="button" class="speak-btn" data-speak-text="${escapeHTML(p)}" data-speak-label="${escapeHTML(active.code)} Passage" title="Listen Passage" aria-label="Listen Passage">
                  ${speakSVG()}
                </button>
              </div>
            `
            )
            .join("")}
        </div>
      </div>

      <div class="thematic-phrases-wrap">
        <div class="bilingual-col-label">
          <span>KEY THEMATIC EXPRESSIONS</span>
          <span class="col-sub-hint">主題必學表達 · 點擊喇叭聆聽</span>
        </div>
        <div class="phrase-grid">
          ${(active.phrases || [])
            .map(
              (ph, idx) => `
              <div class="phrase-card">
                <div class="phrase-head">
                  <div>
                    <div class="phrase-en-main">${escapeHTML(ph.en)}</div>
                    <div class="phrase-zh-half">${escapeHTML(ph.zh)}</div>
                  </div>
                  <button type="button" class="speak-btn" data-speak-text="${escapeHTML(ph.en)}" data-speak-label="Phrase ${idx + 1}" title="Listen Phrase" aria-label="Listen Phrase">
                    ${speakSVG()}
                  </button>
                </div>
                <div class="phrase-example">
                  <div class="phrase-ex-row">
                    <span class="phrase-ex-en-main">${escapeHTML(ph.exampleEn)}</span>
                    <button type="button" class="speak-btn speak-btn-sm" data-speak-text="${escapeHTML(ph.exampleEn)}" data-speak-label="Phrase Example ${idx + 1}" title="Listen Example" aria-label="Listen Example">
                      ${speakSVG()}
                    </button>
                  </div>
                  <div class="phrase-ex-zh-half">${escapeHTML(ph.exampleZh)}</div>
                </div>
              </div>
            `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function setNav(navKey) {
    state.nav = navKey;
    if (els.categoryTabs) {
      els.categoryTabs.querySelectorAll(".tab-btn").forEach((btn) => {
        const active = btn.dataset.nav === navKey;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });
    }
    renderDailyBlog();
    renderThematicSpotlight();
  }

  function renderAll() {
    renderTicker();
    renderDailyBlog();
    renderThematicSpotlight();
    updateSavedCounter();
  }

  // Event Listeners (Keep click listener synchronous for iOS Safari speechSynthesis!)
  function bindEvents() {
    if (els.themeToggle) els.themeToggle.addEventListener("click", toggleTheme);

    if (els.brandHome) {
      els.brandHome.addEventListener("click", (e) => {
        e.preventDefault();
        state.search = "";
        state.dirSearch = "";
        state.dirTheme = "all";
        if (els.searchInput) els.searchInput.value = "";
        if (els.blogDirSearch) els.blogDirSearch.value = "";
        if (els.searchClear) els.searchClear.hidden = true;
        setNav("all");
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if (els.backTopBtn) {
      els.backTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if (els.savedShortcutBtn) {
      els.savedShortcutBtn.addEventListener("click", () => {
        setNav("saved");
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if (els.jumpThematicBtn) {
      els.jumpThematicBtn.addEventListener("click", () => {
        if (state.nav === "all" && els.thematicSection) {
          els.thematicSection.scrollIntoView({ behavior: "smooth" });
        } else {
          setNav("english-insights");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    }

    if (els.searchInput) {
      els.searchInput.addEventListener("input", () => {
        state.search = els.searchInput.value;
        if (els.searchClear) els.searchClear.hidden = state.search.length === 0;
        if (state.nav === "english-insights") setNav("all");
        else renderDailyBlog();
      });
    }

    if (els.searchClear) {
      els.searchClear.addEventListener("click", () => {
        state.search = "";
        if (els.searchInput) els.searchInput.value = "";
        els.searchClear.hidden = true;
        renderDailyBlog();
        if (els.searchInput) els.searchInput.focus();
      });
    }

    if (els.blogDirSearch) {
      els.blogDirSearch.addEventListener("input", () => {
        state.dirSearch = els.blogDirSearch.value;
        renderDailyBlog();
      });
    }

    if (els.toggleDirectoryBtn) {
      els.toggleDirectoryBtn.addEventListener("click", () => {
        state.dirExpanded = !state.dirExpanded;
        renderDailyBlog();
      });
    }

    if (els.classroomModeBtn) {
      els.classroomModeBtn.addEventListener("click", () => {
        state.classroomMode = !state.classroomMode;
        if (els.dailyBlogSection) els.dailyBlogSection.classList.toggle("classroom-mode", state.classroomMode);
        if (els.thematicSection) els.thematicSection.classList.toggle("classroom-mode", state.classroomMode);
        els.classroomModeBtn.classList.toggle("active-mode", state.classroomMode);
        els.classroomModeLabel.innerHTML = state.classroomMode
          ? `Exit Projection <small>退出</small>`
          : `Classroom Mode <small>投影</small>`;
        showToast(state.classroomMode ? "Classroom Projection Mode ON · 已開啟大字投影模式" : "Standard View · 已恢復標準模式");
      });
    }

    if (els.audioBarPause) {
      els.audioBarPause.addEventListener("click", togglePauseSpeech);
    }

    if (els.audioBarStop) {
      els.audioBarStop.addEventListener("click", () => stopSpeech(false));
    }

    // Synchronous delegated click handler (preserves iOS Safari user gesture for SpeechSynthesis!)
    document.addEventListener("click", (e) => {
      const speakBtn = e.target.closest("[data-speak-text]");
      if (speakBtn) {
        e.stopPropagation();
        speakEnglish(speakBtn.dataset.speakText, speakBtn, speakBtn.dataset.speakLabel);
        return;
      }

      const stopBtn = e.target.closest("[data-stop-speech]");
      if (stopBtn) {
        e.stopPropagation();
        stopSpeech(false);
        return;
      }

      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        setNav(navBtn.dataset.nav);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const dirThemeBtn = e.target.closest("[data-dir-theme]");
      if (dirThemeBtn) {
        state.dirTheme = dirThemeBtn.dataset.dirTheme;
        renderDailyBlog();
        return;
      }

      const bookmarkBtn = e.target.closest("[data-bookmark-id]");
      if (bookmarkBtn) {
        toggleBookmark(bookmarkBtn.dataset.bookmarkId, e);
        return;
      }

      const blogPill = e.target.closest("[data-blog-id]");
      if (blogPill) {
        stopSpeech(true);
        if (state.nav === "english-insights") setNav("all");
        state.activeBlogId = blogPill.dataset.blogId;
        renderDailyBlog();
        if (blogPill.dataset.scrollBlog === "true" && els.dailyBlogCard) {
          els.dailyBlogCard.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }

      const thematicBtn = e.target.closest("[data-thematic-id]");
      if (thematicBtn) {
        stopSpeech(true);
        state.activeThematicId = thematicBtn.dataset.thematicId;
        if (state.nav !== "all" && state.nav !== "english-insights") setNav("english-insights");
        renderThematicSpotlight();
        if (thematicBtn.dataset.scrollThematic === "true" && els.thematicSection) {
          els.thematicSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }

      const cefrBtn = e.target.closest("[data-cefr-level]");
      if (cefrBtn) {
        const nextLevel = cefrBtn.dataset.cefrLevel;
        if (CEFR_LEVELS.includes(nextLevel)) {
          stopSpeech(true);
          state.cefrLevel = nextLevel;
          localStorage.setItem(STORAGE_KEYS.CEFR_LEVEL, nextLevel);
          renderDailyBlog();
          renderThematicSpotlight();
          showToast(`Level switched to ${CEFR_SHORT[nextLevel].title} · 已切換分級`);
        }
        return;
      }

      const langBtn = e.target.closest("[data-lang-mode]");
      if (langBtn) {
        const nextMode = langBtn.dataset.langMode;
        if (["bilingual", "en", "zh"].includes(nextMode)) {
          state.langMode = nextMode;
          localStorage.setItem(STORAGE_KEYS.LANG_MODE, nextMode);
          renderDailyBlog();
          showToast(nextMode === "bilingual" ? "Bilingual Mode · 中英雙語" : nextMode === "en" ? "English Only · 純英文" : "Chinese Gloss · 中文");
        }
        return;
      }

      const rateBtn = e.target.closest("[data-tts-rate]");
      if (rateBtn) {
        const nextRate = parseFloat(rateBtn.dataset.ttsRate);
        if (!isNaN(nextRate)) {
          state.ttsRate = nextRate;
          localStorage.setItem(STORAGE_KEYS.TTS_RATE, String(nextRate));
          renderDailyBlog();
          renderThematicSpotlight();
          showToast(`Speed: ${nextRate}x · 語速已調整`);
        }
        return;
      }

      const copyBtn = e.target.closest("[data-copy-text]");
      if (copyBtn) {
        e.stopPropagation();
        const txt = copyBtn.dataset.copyText || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(
            () => showToast("Copied! · 已複製"),
            () => showToast("Copy failed · 請手動選取複製")
          );
        }
      }
    });

    // Keyboard shortcut: "/" focuses search
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        if (els.searchInput) els.searchInput.focus();
      }
    });
  }

  // Init
  initTheme();
  updateClock();
  setInterval(updateClock, 30000);
  renderAll();
  bindEvents();
})();
