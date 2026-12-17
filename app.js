// MERIDIAN · 經緯日報 — Interactive Newsroom Controller
(function () {
  "use strict";

  const STORAGE_KEYS = {
    THEME: "meridian_theme",
    SAVED: "meridian_saved_ids",
    CUSTOM: "meridian_custom_articles",
    FONT_SIZE: "meridian_reader_font",
    SUBSCRIBED: "meridian_subscribed_email"
  };

  const CATEGORY_NAMES = {
    all: "全部焦點",
    tech: "科技 AI",
    finance: "國際財經",
    world: "世界政經",
    science: "氣候科學",
    space: "太空趨勢",
    saved: "已收藏文章"
  };

  const state = {
    category: "all",
    search: "",
    savedIds: new Set(loadJSON(STORAGE_KEYS.SAVED, [])),
    customArticles: loadJSON(STORAGE_KEYS.CUSTOM, []),
    activeArticleId: null,
    activeBlogId: (window.MERIDIAN_BLOG_POSTS && window.MERIDIAN_BLOG_POSTS[0]?.id) || null,
    classroomMode: false,
    fontSize: localStorage.getItem(STORAGE_KEYS.FONT_SIZE) || "md"
  };

  const data = window.MERIDIAN_DATA;
  const blogPosts = window.MERIDIAN_BLOG_POSTS || [];

  // DOM References
  const els = {
    editionIssue: document.getElementById("edition-issue"),
    editionDate: document.getElementById("edition-date"),
    editionWeather: document.getElementById("edition-weather"),
    editionLocation: document.getElementById("edition-location"),
    liveClock: document.getElementById("live-clock"),
    savedCount: document.getElementById("saved-count"),
    themeToggle: document.getElementById("theme-toggle"),
    tickerTrack: document.getElementById("ticker-track"),
    categoryTabs: document.getElementById("category-tabs"),
    searchInput: document.getElementById("search-input"),
    searchClear: document.getElementById("search-clear"),
    heroSection: document.getElementById("hero-section"),
    dailyBlogSection: document.getElementById("daily-blog-section"),
    episodeBar: document.getElementById("episode-bar"),
    dailyBlogCard: document.getElementById("daily-blog-card"),
    classroomModeBtn: document.getElementById("classroom-mode-btn"),
    classroomModeLabel: document.getElementById("classroom-mode-label"),
    metricsSection: document.getElementById("metrics-section"),
    visualSection: document.getElementById("visual-picks-section"),
    leadStory: document.getElementById("lead-story"),
    briefingList: document.getElementById("briefing-list"),
    metricsStrip: document.getElementById("metrics-strip"),
    visualGrid: document.getElementById("visual-grid"),
    feedKicker: document.getElementById("feed-kicker"),
    feedHeading: document.getElementById("feed-heading"),
    resultMeta: document.getElementById("result-meta"),
    articlesGrid: document.getElementById("articles-grid"),
    emptyState: document.getElementById("empty-state"),
    emptyTitle: document.getElementById("empty-title"),
    emptyDesc: document.getElementById("empty-desc"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    newsletterForm: document.getElementById("newsletter-form"),
    newsletterEmail: document.getElementById("newsletter-email"),
    readerModal: document.getElementById("reader-modal"),
    readerProgressBar: document.getElementById("reader-progress-bar"),
    readerArticle: document.getElementById("reader-article"),
    readerCategory: document.getElementById("reader-category"),
    readerReadtime: document.getElementById("reader-readtime"),
    readerTag: document.getElementById("reader-tag"),
    readerTitle: document.getElementById("reader-title"),
    readerSubtitle: document.getElementById("reader-subtitle"),
    readerAuthor: document.getElementById("reader-author"),
    readerAuthorRole: document.getElementById("reader-author-role"),
    readerTime: document.getElementById("reader-time"),
    readerFigure: document.getElementById("reader-figure"),
    readerImage: document.getElementById("reader-image"),
    readerCaption: document.getElementById("reader-caption"),
    readerTakeaways: document.getElementById("reader-takeaways"),
    readerTakeawaysList: document.getElementById("reader-takeaways-list"),
    readerQuote: document.getElementById("reader-quote"),
    readerBody: document.getElementById("reader-body"),
    readerCustomActions: document.getElementById("reader-custom-actions"),
    deleteCustomBtn: document.getElementById("delete-custom-btn"),
    relatedGrid: document.getElementById("related-grid"),
    readerBookmarkBtn: document.getElementById("reader-bookmark-btn"),
    readerBookmarkText: document.getElementById("reader-bookmark-text"),
    readerShareBtn: document.getElementById("reader-share-btn"),
    readerCloseBtn: document.getElementById("reader-close-btn"),
    composerModal: document.getElementById("composer-modal"),
    composerForm: document.getElementById("composer-form"),
    composerCloseBtn: document.getElementById("composer-close-btn"),
    composerCancelBtn: document.getElementById("composer-cancel-btn"),
    openComposerBtn: document.getElementById("open-composer-btn"),
    footerComposerBtn: document.getElementById("footer-composer-btn"),
    savedShortcutBtn: document.getElementById("saved-shortcut-btn"),
    footerSavedBtn: document.getElementById("footer-saved-btn"),
    brandHome: document.getElementById("brand-home"),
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

  function getAllArticles() {
    return [...state.customArticles, ...data.articles];
  }

  function getArticleById(id) {
    return getAllArticles().find((a) => a.id === id) || null;
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("visible");
    }, 2600);
  }

  function bookmarkSVG() {
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`;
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
    showToast(next === "dark" ? "已切換至夜間深色模式" : "已切換至晨間紙感模式");
  }

  // Live Clock
  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    els.liveClock.textContent = `${hh}:${mm}`;
  }

  // Bookmarks
  function updateSavedCounter() {
    els.savedCount.textContent = state.savedIds.size;
  }

  function toggleBookmark(articleId, event) {
    if (event) event.stopPropagation();
    if (state.savedIds.has(articleId)) {
      state.savedIds.delete(articleId);
      showToast("已從收藏清單移除");
    } else {
      state.savedIds.add(articleId);
      showToast("已加入收藏清單");
    }
    localStorage.setItem(STORAGE_KEYS.SAVED, JSON.stringify([...state.savedIds]));
    updateSavedCounter();
    renderAll();
    if (state.activeArticleId === articleId) {
      syncReaderBookmarkBtn(articleId);
    }
  }

  function syncReaderBookmarkBtn(articleId) {
    const isSaved = state.savedIds.has(articleId);
    els.readerBookmarkBtn.classList.toggle("saved", isSaved);
    els.readerBookmarkText.textContent = isSaved ? "已收藏" : "收藏";
  }

  // Rendering: Edition & Ticker
  function renderHeaderMeta() {
    els.editionIssue.textContent = data.edition.issue;
    els.editionDate.textContent = data.edition.dateText;
    els.editionWeather.textContent = data.edition.weather;
    els.editionLocation.textContent = data.edition.location;
  }

  function renderTicker() {
    const items = [
      ...state.customArticles.map((a) => ({ id: a.id, label: `【自訂快訊】${a.title}` })),
      ...data.ticker
    ];
    const html = items
      .map(
        (item) =>
          `<button type="button" class="ticker-item" data-article-id="${escapeHTML(item.id)}">${escapeHTML(item.label)}</button>`
      )
      .join("");
    // Duplicate for seamless marquee loop
    els.tickerTrack.innerHTML = html + html;
  }

  function speakSVG() {
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  }

  function speakEnglish(text) {
    if (!("speechSynthesis" in window)) {
      showToast("此瀏覽器不支援語音朗讀");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
    showToast("正在朗讀英文例句…");
  }

  // Rendering: Daily 16:00 Bilingual English Blog (6 Modules)
  function renderDailyBlog() {
    if (!els.dailyBlogSection || !els.dailyBlogCard || blogPosts.length === 0) return;

    const active = blogPosts.find((p) => p.id === state.activeBlogId) || blogPosts[0];
    state.activeBlogId = active.id;

    // Episode Archive Switcher
    els.episodeBar.innerHTML = blogPosts
      .map((post) => {
        const isActive = post.id === active.id;
        return `
          <button type="button" class="episode-pill ${isActive ? "active" : ""}" data-blog-id="${escapeHTML(post.id)}">
            <span class="ep-code">${escapeHTML(post.episode)}</span>
            <span>${escapeHTML(post.date)}</span>
            <span>·</span>
            <span>${escapeHTML(post.titleZh.slice(0, 16))}${post.titleZh.length > 16 ? "…" : ""}</span>
          </button>
        `;
      })
      .join("");

    // Render full 6-module card
    els.dailyBlogCard.innerHTML = `
      <div class="blog-hero-header">
        <div class="blog-cover-wrap">
          <img src="${escapeHTML(active.coverImage)}" alt="${escapeHTML(active.titleZh)}" />
        </div>
        <div class="blog-hero-meta">
          <div class="blog-ep-row">
            <span class="blog-ep-tag">${escapeHTML(active.episode)}</span>
            <span class="cat-label">${escapeHTML(active.category)}</span>
            <span>·</span>
            <span>${escapeHTML(active.date)} ${escapeHTML(active.publishTime || "16:00")} 更新</span>
          </div>
          <h3 class="blog-title-zh">${escapeHTML(active.titleZh)}</h3>
          <div class="blog-title-en-row">
            <p class="blog-title-en">${escapeHTML(active.titleEn)}</p>
            <button type="button" class="speak-btn" data-speak-text="${escapeHTML(active.titleEn)}" title="朗讀英文標題" aria-label="朗讀英文標題">
              ${speakSVG()}
            </button>
          </div>
        </div>
      </div>

      <div class="blog-modules-body">
        <!-- Module 2: Story & Life Insights -->
        <section class="blog-module">
          <div class="blog-module-header">
            <span class="module-badge"><span class="module-num">02</span> 故事與生活啟發</span>
            <span class="tag-pill">內容為王 · 事實查核</span>
          </div>
          <div class="blog-story-text">
            ${(active.storyParagraphs || []).map((p) => `<p>${escapeHTML(p)}</p>`).join("")}
          </div>
          ${
            active.followUp
              ? `<div class="blog-followup-box"><strong>📌 後續追蹤：</strong>${escapeHTML(active.followUp)}</div>`
              : ""
          }
          <div class="blog-takeaways">
            <h4>✨ 給國中師生的生活與學習小啟發</h4>
            <ul>
              ${(active.takeaways || []).map((t) => `<li>${escapeHTML(t)}</li>`).join("")}
            </ul>
          </div>
          ${
            active.sources && active.sources.length
              ? `<div class="blog-sources">
                  <span class="blog-sources-label">查證來源：</span>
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

        <!-- Modules 3 & 4: Contextual Grammar Gem + Inductive Sentence Patterns -->
        <div class="blog-two-col">
          <section class="blog-module">
            <div class="blog-module-header">
              <span class="module-badge"><span class="module-num">03</span> 情境文法彩蛋</span>
              <span class="tag-pill">${escapeHTML(active.grammar.badge)}</span>
            </div>
            <div class="grammar-focus-pill">${escapeHTML(active.grammar.focus)}</div>
            <p class="grammar-desc">${escapeHTML(active.grammar.whyWhen)}</p>
            <div class="grammar-tip">💡 ${escapeHTML(active.grammar.tip)}</div>
          </section>

          <section class="blog-module">
            <div class="blog-module-header">
              <span class="module-badge"><span class="module-num">04</span> 實用句型庫（歸納式教學）</span>
              <span class="tag-pill">先例句 ➔ 後公式</span>
            </div>
            <div class="example-list">
              ${(active.patterns.examples || [])
                .map(
                  (ex) => `
                  <div class="example-card">
                    <div class="example-top">
                      <div>
                        <span class="example-ctx">${escapeHTML(ex.context)}</span>
                        <p class="example-en">${escapeHTML(ex.en)}</p>
                        <p class="example-zh">${escapeHTML(ex.zh)}</p>
                      </div>
                      <button type="button" class="speak-btn" data-speak-text="${escapeHTML(ex.en)}" title="朗讀英文例句" aria-label="朗讀英文例句">
                        ${speakSVG()}
                      </button>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>
            <div class="formula-box">
              <div class="formula-kicker">句型結構公式 PATTERN FORMULA</div>
              <div class="formula-code">${escapeHTML(active.patterns.formula)}</div>
              <div class="formula-note">${escapeHTML(active.patterns.formulaNote)}</div>
            </div>
          </section>
        </div>

        <!-- Module 6: Classroom Discussion & Sentence Starters -->
        <section class="blog-module">
          <div class="blog-module-header">
            <span class="module-badge"><span class="module-num">06</span> 課堂／思辨提問 &amp; 表達鷹架</span>
            <span class="tag-pill">Sentence Starters × 3</span>
          </div>
          <p class="discussion-q-zh">${escapeHTML(active.discussion.questionZh)}</p>
          <p class="discussion-q-en">${escapeHTML(active.discussion.questionEn)}</p>
          <div class="starters-grid">
            ${(active.discussion.starters || [])
              .map(
                (st) => `
                <div class="starter-card">
                  <div>
                    <div class="starter-en">${escapeHTML(st.en)}</div>
                    <div class="starter-zh">${escapeHTML(st.zh)}</div>
                  </div>
                  <div class="starter-actions">
                    <button type="button" class="speak-btn" data-speak-text="${escapeHTML(st.en)}" title="朗讀英文開頭句" aria-label="朗讀英文開頭句">
                      ${speakSVG()}
                    </button>
                    <button type="button" class="utility-btn" data-copy-text="${escapeHTML(st.en)}" title="複製句型開頭">複製</button>
                  </div>
                </div>
              `
              )
              .join("")}
          </div>
        </section>

        <!-- Module 5: Blog Cover Concept & AI Image Prompt -->
        <section class="blog-module">
          <div class="blog-module-header">
            <span class="module-badge"><span class="module-num">05</span> Blog 封面與配圖建議（16:9）</span>
            <button type="button" class="utility-btn" data-copy-text="${escapeHTML(active.visualAdvice.prompt)}">複製英文生圖 Prompt</button>
          </div>
          <p class="grammar-desc" style="margin-bottom:0">${escapeHTML(active.visualAdvice.concept)}</p>
          <div class="prompt-box">${escapeHTML(active.visualAdvice.prompt)}</div>
        </section>
      </div>
    `;
  }

  // Rendering: Front-Page Hero
  function renderHero() {
    const all = getAllArticles();
    const lead = all.find((a) => a.featured) || all[0];
    if (!lead) return;

    const isSaved = state.savedIds.has(lead.id);
    els.leadStory.dataset.articleId = lead.id;
    els.leadStory.innerHTML = `
      <div class="lead-media">
        <img src="${escapeHTML(lead.image)}" alt="${escapeHTML(lead.title)}" />
        <span class="lead-badge">${escapeHTML(lead.tag || "頭條專題")}</span>
      </div>
      <div class="lead-body">
        <div class="meta-row">
          <span class="cat-label">${escapeHTML(lead.categoryLabel)}</span>
          <span>·</span>
          <span>${escapeHTML(lead.timeAgo)}</span>
          <span>·</span>
          <span>預計閱讀 ${lead.readTime} 分鐘</span>
        </div>
        <h1 class="lead-title">${escapeHTML(lead.title)}</h1>
        <p class="lead-deck">${escapeHTML(lead.subtitle)}</p>
        <div class="lead-footer">
          <div class="author-inline">文／<strong>${escapeHTML(lead.author)}</strong> · ${escapeHTML(lead.authorRole || "編輯部")}</div>
          <div class="lead-actions">
            <span class="read-cta">閱讀全文 &rarr;</span>
            <button type="button" class="bookmark-icon-btn ${isSaved ? "saved" : ""}" data-bookmark-id="${escapeHTML(lead.id)}" aria-label="收藏頭條新聞" title="收藏文章">
              ${bookmarkSVG()}
            </button>
          </div>
        </div>
      </div>
    `;

    // Briefing Column (4 concise top picks excluding lead)
    const briefingItems = all.filter((a) => a.id !== lead.id && !a.visualPick).slice(0, 4);
    els.briefingList.innerHTML = briefingItems
      .map((item, idx) => {
        const num = String(idx + 1).padStart(2, "0");
        return `
          <li class="briefing-item" data-article-id="${escapeHTML(item.id)}" tabindex="0" role="button">
            <span class="briefing-num">${num}</span>
            <div>
              <span class="cat-label">${escapeHTML(item.categoryLabel)}</span>
              <h3 class="briefing-title">${escapeHTML(item.title)}</h3>
              <div class="briefing-meta">${escapeHTML(item.author)} · ${escapeHTML(item.timeAgo)} · ${item.readTime} 分鐘</div>
            </div>
          </li>
        `;
      })
      .join("");
  }

  // Rendering: Metrics Strip
  function renderMetrics() {
    els.metricsStrip.innerHTML = data.metrics
      .map(
        (m) => `
        <button type="button" class="metric-card" data-article-id="${escapeHTML(m.articleId)}">
          <span class="metric-value">${escapeHTML(m.value)}</span>
          <span class="metric-label">${escapeHTML(m.label)}</span>
          <span class="metric-sub">${escapeHTML(m.sub)}</span>
        </button>
      `
      )
      .join("");
  }

  // Rendering: Visual Picks
  function renderVisualPicks() {
    const picks = data.articles.filter((a) => a.visualPick);
    els.visualGrid.innerHTML = picks
      .map((article) => {
        const isSaved = state.savedIds.has(article.id);
        return `
          <article class="visual-card" data-article-id="${escapeHTML(article.id)}" tabindex="0">
            <div class="visual-card-media">
              <img src="${escapeHTML(article.image)}" alt="${escapeHTML(article.title)}" loading="lazy" />
            </div>
            <div class="visual-card-body">
              <div class="meta-row">
                <span class="cat-label">${escapeHTML(article.categoryLabel)}</span>
                <span>·</span>
                <span class="tag-pill">${escapeHTML(article.tag)}</span>
              </div>
              <h3 class="card-title">${escapeHTML(article.title)}</h3>
              <p class="card-excerpt">${escapeHTML(article.subtitle)}</p>
              <div class="card-footer">
                <span>${escapeHTML(article.author)} · ${article.readTime} 分鐘閱讀</span>
                <button type="button" class="bookmark-icon-btn ${isSaved ? "saved" : ""}" data-bookmark-id="${escapeHTML(article.id)}" aria-label="收藏文章" title="收藏文章">
                  ${bookmarkSVG()}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Rendering: Main Articles Feed
  function renderFeed() {
    const isFrontPageMode = state.category === "all" && state.search.trim() === "";
    if (els.dailyBlogSection) els.dailyBlogSection.hidden = !isFrontPageMode;
    els.heroSection.hidden = !isFrontPageMode;
    els.metricsSection.hidden = !isFrontPageMode;
    els.visualSection.hidden = !isFrontPageMode;

    const query = state.search.trim().toLowerCase();
    let list = getAllArticles();

    if (state.category === "saved") {
      list = list.filter((a) => state.savedIds.has(a.id));
    } else if (state.category !== "all") {
      list = list.filter((a) => a.category === state.category);
    }

    if (query) {
      list = list.filter((a) => {
        const haystack = [
          a.title,
          a.subtitle,
          a.author,
          a.categoryLabel,
          a.tag || "",
          ...(a.content || [])
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      });
    }

    // Update feed section titles
    if (query) {
      els.feedKicker.textContent = "SEARCH RESULTS";
      els.feedHeading.textContent = `「${state.search.trim()}」的搜尋結果`;
    } else if (state.category === "saved") {
      els.feedKicker.textContent = "READING LIST";
      els.feedHeading.textContent = "已收藏文章";
    } else if (state.category !== "all") {
      els.feedKicker.textContent = "CATEGORY ARCHIVE";
      els.feedHeading.textContent = CATEGORY_NAMES[state.category] || "分類新聞";
    } else {
      els.feedKicker.textContent = "ALL DISPATCHES";
      els.feedHeading.textContent = "完整報導總覽";
    }

    els.resultMeta.textContent = `共 ${list.length} 篇報導`;

    if (list.length === 0) {
      els.articlesGrid.innerHTML = "";
      els.emptyState.hidden = false;
      if (state.category === "saved" && !query) {
        els.emptyTitle.textContent = "你的收藏清單目前是空的";
        els.emptyDesc.textContent = "點擊任一新聞卡片上的書籤圖示，即可將感興趣的深度報導儲存於此。";
      } else {
        els.emptyTitle.textContent = "找不到符合條件的新聞";
        els.emptyDesc.textContent = "試試看更換搜尋關鍵字或切換回全部焦點。";
      }
      return;
    }

    els.emptyState.hidden = true;
    els.articlesGrid.innerHTML = list
      .map((article) => {
        const isSaved = state.savedIds.has(article.id);
        const showThumb = !isFrontPageMode && article.image;
        return `
          <article class="article-card" data-article-id="${escapeHTML(article.id)}" tabindex="0">
            ${
              showThumb
                ? `<div class="article-card-thumb"><img src="${escapeHTML(article.image)}" alt="${escapeHTML(article.title)}" loading="lazy" /></div>`
                : ""
            }
            <div class="meta-row">
              <span class="cat-label">${escapeHTML(article.categoryLabel)}</span>
              ${
                article.isCustom
                  ? `<span class="tag-pill custom-pill">自訂快訊</span>`
                  : article.tag
                  ? `<span class="tag-pill">${escapeHTML(article.tag)}</span>`
                  : ""
              }
              <span>${escapeHTML(article.timeAgo)}</span>
            </div>
            <h3 class="card-title">${escapeHTML(article.title)}</h3>
            <p class="card-excerpt">${escapeHTML(article.subtitle)}</p>
            <div class="card-footer">
              <span>${escapeHTML(article.author)} · ${article.readTime} 分鐘閱讀</span>
              <button type="button" class="bookmark-icon-btn ${isSaved ? "saved" : ""}" data-bookmark-id="${escapeHTML(article.id)}" aria-label="收藏文章" title="收藏文章">
                ${bookmarkSVG()}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderAll() {
    renderTicker();
    renderDailyBlog();
    renderHero();
    renderMetrics();
    renderVisualPicks();
    renderFeed();
    updateSavedCounter();
  }

  // Category Switching
  function setCategory(cat) {
    state.category = cat;
    els.categoryTabs.querySelectorAll(".tab-btn").forEach((btn) => {
      const active = btn.dataset.category === cat;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    renderFeed();
  }

  // Article Reader Modal
  function openReader(articleId) {
    const article = getArticleById(articleId);
    if (!article) return;

    state.activeArticleId = articleId;
    els.readerCategory.textContent = article.categoryLabel;
    els.readerReadtime.textContent = `· 預計閱讀 ${article.readTime} 分鐘`;
    els.readerTag.textContent = article.isCustom ? "自訂即時快訊" : article.tag || "深度報導";
    els.readerTitle.textContent = article.title;
    els.readerSubtitle.textContent = article.subtitle;
    els.readerAuthor.textContent = article.author;
    els.readerAuthorRole.textContent = article.authorRole || "經緯編輯部";
    els.readerTime.textContent = `${article.date} · ${article.timeAgo}`;

    if (article.image) {
      els.readerFigure.hidden = false;
      els.readerImage.src = article.image;
      els.readerImage.alt = article.title;
      els.readerCaption.textContent = article.imageCaption || "";
    } else {
      els.readerFigure.hidden = true;
    }

    if (article.takeaways && article.takeaways.length > 0) {
      els.readerTakeaways.hidden = false;
      els.readerTakeawaysList.innerHTML = article.takeaways
        .map((t) => `<li>${escapeHTML(t)}</li>`)
        .join("");
    } else {
      els.readerTakeaways.hidden = true;
    }

    if (article.quote) {
      els.readerQuote.hidden = false;
      els.readerQuote.textContent = article.quote;
    } else {
      els.readerQuote.hidden = true;
    }

    els.readerBody.innerHTML = (article.content || [])
      .map((p) => `<p>${escapeHTML(p)}</p>`)
      .join("");

    els.readerCustomActions.hidden = !article.isCustom;
    syncReaderBookmarkBtn(articleId);
    applyFontSize(state.fontSize);

    // Related articles
    const related = getAllArticles()
      .filter((a) => a.id !== articleId)
      .sort((a, b) => (a.category === article.category ? -1 : 1) - (b.category === article.category ? -1 : 1))
      .slice(0, 2);

    els.relatedGrid.innerHTML = related
      .map(
        (rel) => `
        <button type="button" class="related-card" data-article-id="${escapeHTML(rel.id)}">
          <span class="cat-label">${escapeHTML(rel.categoryLabel)}</span>
          <h4>${escapeHTML(rel.title)}</h4>
        </button>
      `
      )
      .join("");

    els.readerModal.hidden = false;
    els.readerModal.scrollTop = 0;
    els.readerProgressBar.style.width = "0%";
    document.body.classList.add("modal-open");
    history.replaceState(null, "", `#article=${encodeURIComponent(articleId)}`);
  }

  function closeReader() {
    els.readerModal.hidden = true;
    state.activeArticleId = null;
    if (els.composerModal.hidden) {
      document.body.classList.remove("modal-open");
    }
    if (location.hash.startsWith("#article=")) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }

  function updateReaderProgress() {
    const el = els.readerModal;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      els.readerProgressBar.style.width = "100%";
      return;
    }
    const pct = Math.min(100, Math.max(0, (el.scrollTop / maxScroll) * 100));
    els.readerProgressBar.style.width = `${pct}%`;
  }

  function applyFontSize(size) {
    state.fontSize = size;
    localStorage.setItem(STORAGE_KEYS.FONT_SIZE, size);
    els.readerArticle.setAttribute("data-font-size", size);
    document.querySelectorAll(".font-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.size === size);
    });
  }

  // Composer Modal
  function openComposer() {
    els.composerModal.hidden = false;
    document.body.classList.add("modal-open");
    document.getElementById("compose-title").focus();
  }

  function closeComposer() {
    els.composerModal.hidden = true;
    if (els.readerModal.hidden) {
      document.body.classList.remove("modal-open");
    }
  }

  function handleComposeSubmit(e) {
    e.preventDefault();
    const category = document.getElementById("compose-category").value;
    const author = document.getElementById("compose-author").value.trim() || "特約編輯";
    const title = document.getElementById("compose-title").value.trim();
    const subtitle = document.getElementById("compose-subtitle").value.trim();
    const rawBody = document.getElementById("compose-body").value.trim();

    if (!title || !subtitle || !rawBody) {
      showToast("請完整填寫標題、導言與內文");
      return;
    }

    const paragraphs = rawBody
      .split(/\n\s*\n|\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const today = new Date().toISOString().slice(0, 10);
    const wordCount = paragraphs.join("").length;
    const readTime = Math.max(1, Math.ceil(wordCount / 320));

    const newArticle = {
      id: `custom-${Date.now()}`,
      isCustom: true,
      featured: false,
      visualPick: false,
      category,
      categoryLabel: CATEGORY_NAMES[category] || "最新快訊",
      tag: "自訂快訊",
      title,
      subtitle,
      image: "",
      author,
      authorRole: "駐站特約作者",
      date: today,
      timeAgo: "剛剛發布",
      readTime,
      content: paragraphs
    };

    state.customArticles.unshift(newArticle);
    localStorage.setItem(STORAGE_KEYS.CUSTOM, JSON.stringify(state.customArticles));
    els.composerForm.reset();
    closeComposer();
    renderAll();
    showToast("快訊已發布！已顯示於首頁與即時跑馬燈");
  }

  function deleteActiveCustomArticle() {
    if (!state.activeArticleId) return;
    state.customArticles = state.customArticles.filter((a) => a.id !== state.activeArticleId);
    state.savedIds.delete(state.activeArticleId);
    localStorage.setItem(STORAGE_KEYS.CUSTOM, JSON.stringify(state.customArticles));
    localStorage.setItem(STORAGE_KEYS.SAVED, JSON.stringify([...state.savedIds]));
    closeReader();
    renderAll();
    showToast("已刪除自訂快訊");
  }

  // Event Listeners
  function bindEvents() {
    els.themeToggle.addEventListener("click", toggleTheme);

    els.categoryTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (btn) setCategory(btn.dataset.category);
    });

    // Footer category shortcuts
    document.querySelectorAll(".footer-cat-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        setCategory(btn.dataset.category);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    els.brandHome.addEventListener("click", (e) => {
      e.preventDefault();
      state.search = "";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      setCategory("all");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    els.backTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Search
    els.searchInput.addEventListener("input", () => {
      state.search = els.searchInput.value;
      els.searchClear.hidden = state.search.length === 0;
      renderFeed();
    });

    els.searchClear.addEventListener("click", () => {
      state.search = "";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      renderFeed();
      els.searchInput.focus();
    });

    els.resetFiltersBtn.addEventListener("click", () => {
      state.search = "";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      setCategory("all");
    });

    // Saved shortcut buttons
    const openSaved = () => {
      setCategory("saved");
      document.querySelector(".feed-section").scrollIntoView({ behavior: "smooth" });
    };
    els.savedShortcutBtn.addEventListener("click", openSaved);
    els.footerSavedBtn.addEventListener("click", openSaved);

    // Classroom projection mode toggle
    if (els.classroomModeBtn) {
      els.classroomModeBtn.addEventListener("click", () => {
        state.classroomMode = !state.classroomMode;
        els.dailyBlogSection.classList.toggle("classroom-mode", state.classroomMode);
        els.classroomModeBtn.classList.toggle("active-mode", state.classroomMode);
        els.classroomModeLabel.textContent = state.classroomMode ? "退出投影模式" : "課堂投影模式";
        showToast(state.classroomMode ? "已開啟課堂投影大字模式" : "已恢復標準瀏覽模式");
      });
    }

    // Delegated click for blog switcher, speech, copy, articles & bookmarks
    document.addEventListener("click", async (e) => {
      const blogPill = e.target.closest("[data-blog-id]");
      if (blogPill) {
        state.activeBlogId = blogPill.dataset.blogId;
        renderDailyBlog();
        return;
      }

      const speakBtn = e.target.closest("[data-speak-text]");
      if (speakBtn) {
        e.stopPropagation();
        speakEnglish(speakBtn.dataset.speakText);
        return;
      }

      const copyBtn = e.target.closest("[data-copy-text]");
      if (copyBtn) {
        e.stopPropagation();
        try {
          await navigator.clipboard.writeText(copyBtn.dataset.copyText);
          showToast("已複製到剪貼簿！");
        } catch {
          showToast("複製失敗，請手動選取文字");
        }
        return;
      }

      const bookmarkBtn = e.target.closest("[data-bookmark-id]");
      if (bookmarkBtn) {
        toggleBookmark(bookmarkBtn.dataset.bookmarkId, e);
        return;
      }

      const articleTrigger = e.target.closest("[data-article-id]");
      if (articleTrigger) {
        openReader(articleTrigger.dataset.articleId);
      }
    });

    // Keyboard activation for clickable cards
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        els.searchInput.focus();
        return;
      }
      if (e.key === "Escape") {
        if (!els.readerModal.hidden) closeReader();
        else if (!els.composerModal.hidden) closeComposer();
        return;
      }
      if ((e.key === "Enter" || e.key === " ") && document.activeElement?.dataset?.articleId) {
        e.preventDefault();
        openReader(document.activeElement.dataset.articleId);
      }
    });

    // Reader Modal controls
    els.readerModal.addEventListener("scroll", updateReaderProgress);
    els.readerCloseBtn.addEventListener("click", closeReader);
    els.readerModal.addEventListener("click", (e) => {
      if (e.target === els.readerModal) closeReader();
    });

    els.readerBookmarkBtn.addEventListener("click", () => {
      if (state.activeArticleId) toggleBookmark(state.activeArticleId);
    });

    els.readerShareBtn.addEventListener("click", async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        showToast("已複製文章連結至剪貼簿");
      } catch {
        showToast("已準備好分享連結");
      }
    });

    els.deleteCustomBtn.addEventListener("click", deleteActiveCustomArticle);

    document.querySelectorAll(".font-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyFontSize(btn.dataset.size));
    });

    // Composer Modal controls
    els.openComposerBtn.addEventListener("click", openComposer);
    els.footerComposerBtn.addEventListener("click", openComposer);
    els.composerCloseBtn.addEventListener("click", closeComposer);
    els.composerCancelBtn.addEventListener("click", closeComposer);
    els.composerModal.addEventListener("click", (e) => {
      if (e.target === els.composerModal) closeComposer();
    });
    els.composerForm.addEventListener("submit", handleComposeSubmit);

    // Newsletter Form
    els.newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = els.newsletterEmail.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!valid) {
        showToast("請輸入有效的電子信箱格式");
        els.newsletterEmail.focus();
        return;
      }
      localStorage.setItem(STORAGE_KEYS.SUBSCRIBED, email);
      els.newsletterEmail.value = "";
      showToast(`訂閱成功！明日清晨將寄送晨報至 ${email}`);
    });
  }

  // Deep-link support
  function checkInitialHash() {
    const match = location.hash.match(/^#article=(.+)$/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      if (getArticleById(id)) {
        openReader(id);
      }
    }
  }

  // Init
  initTheme();
  renderHeaderMeta();
  updateClock();
  setInterval(updateClock, 30000);
  renderAll();
  bindEvents();
  checkInitialHash();
})();
