(() => {
  const STORAGE_KEY = "csharp_backend_hub_state_v1";
  const DATA = window.STUDY_DATA;

  const ICONS = {
    copy: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    chevron: `<svg class="disclosure-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    arrowRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
    arrowLeft: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`
  };

  const defaultState = {
    completedLessons: {},
    quizAnswers: {},
    checklist: {},
    notes: {},
    currentView: "roadmap",
    currentLessonId: null
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      return { ...structuredClone(defaultState), ...JSON.parse(raw) };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  const allLessons = [];
  for (const mod of DATA.modules) {
    mod.lessons.forEach((lesson, idx) => {
      allLessons.push({
        mod,
        lesson,
        code: `${String(mod.order).padStart(2, "0")}.${idx + 1}`
      });
    });
  }

  function findLesson(id) {
    return allLessons.find((x) => x.lesson.id === id) || null;
  }

  function getNextIncompleteLesson() {
    return allLessons.find((x) => !state.completedLessons[x.lesson.id]) || allLessons[0];
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 1900);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Скопировано");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Скопировано");
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInline(str) {
    return escapeHtml(str)
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function highlightCode(code, lang) {
    let html = escapeHtml(code);
    const placeholders = [];
    const stash = (cls, match) => {
      const idx = placeholders.length;
      placeholders.push(`<span class="${cls}">${match}</span>`);
      return `@@TOK${idx}@@`;
    };

    if (lang === "sql") {
      html = html.replace(/--[^\n]*/g, (m) => stash("tok-com", m));
    } else if (lang === "bash" || lang === "yaml" || lang === "dockerfile") {
      html = html.replace(/(^|\s)(#[^\n]*)/gm, (_, p1, p2) => p1 + stash("tok-com", p2));
    } else {
      html = html.replace(/\/\/[^\n]*/g, (m) => stash("tok-com", m));
    }

    html = html.replace(/(&quot;[^&]*?&quot;|'[^']*?')/g, (m) => stash("tok-str", m));

    const kwMap = {
      csharp: /\b(public|private|protected|readonly|static|class|record|interface|void|return|var|new|if|else|foreach|in|for|while|async|await|throw|try|catch|using|null|is|true|false|decimal|string|int|bool|Task|List|Dictionary|Guid|DateTime|IReadOnlyList|DbSet|DbContext)\b/g,
      sql: /\b(SELECT|FROM|JOIN|ON|WHERE|GROUP BY|ORDER BY|DESC|ASC|AS|SUM|COUNT|CREATE|TABLE|INDEX|PRIMARY KEY|DEFAULT|NOT NULL|CHECK|INTERVAL|NOW|BEGIN|COMMIT|ROLLBACK|UUID|NUMERIC|TEXT|TIMESTAMPTZ)\b/g,
      dockerfile: /\b(FROM|AS|WORKDIR|COPY|RUN|EXPOSE|ENTRYPOINT|ENV|CMD)\b/g,
      yaml: /^(\s*[a-zA-Z0-9_-]+)(?=:)/gm,
      bash: /\b(dotnet|git|docker|ssh|curl|grep|chmod|mkdir|cd|ls|cat|less|ps|ss|kill|env|nano|echo)\b/g
    };

    if (kwMap[lang]) {
      html = html.replace(kwMap[lang], (m) => stash("tok-kw", m));
    }

    return html.replace(/@@TOK(\d+)@@/g, (_, idx) => placeholders[Number(idx)]);
  }

  function renderCodeBlock(code, lang = "csharp") {
    const id = "code-" + Math.random().toString(36).slice(2, 9);
    return `
      <div class="code-block">
        <div class="code-bar">
          <span>${escapeHtml(lang)}</span>
          <button type="button" class="copy-code-btn" data-copy-target="${id}">
            ${ICONS.copy}
            <span>Копировать</span>
          </button>
        </div>
        <pre id="${id}"><code>${highlightCode(code, lang)}</code></pre>
      </div>
    `;
  }

  // Theme toggle (2-state meta color-scheme)
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const sysDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function toggleTheme() {
    let stored = null;
    try { stored = localStorage.getItem("color-scheme"); } catch {}
    const sys = sysDarkQuery.matches ? "dark" : "light";
    const rendered = stored || sys;
    const target = rendered === "dark" ? "light" : "dark";

    try {
      if (target === sys) {
        localStorage.removeItem("color-scheme");
        metaScheme.content = "light dark";
      } else {
        localStorage.setItem("color-scheme", target);
        metaScheme.content = target;
      }
    } catch {
      metaScheme.content = target;
    }
  }

  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") {
      metaScheme.content = e.newValue ?? "light dark";
    }
  });

  // Mobile sidebar
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  const closeSidebar = () => {
    sidebar.classList.remove("open");
    backdrop.classList.remove("open");
  };
  const openSidebar = () => {
    sidebar.classList.add("open");
    backdrop.classList.add("open");
  };

  function renderSidebar() {
    const total = allLessons.length;
    const done = Object.values(state.completedLessons).filter(Boolean).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    document.getElementById("sidebarProgressText").textContent = `${done} / ${total}`;
    document.getElementById("sidebarProgressFill").style.width = `${pct}%`;

    document.getElementById("navRoadmap").classList.toggle("active", state.currentView === "roadmap");
    document.getElementById("navCheatsheet").classList.toggle("active", state.currentView === "cheatsheet");

    const openModId =
      state.currentView === "lesson"
        ? findLesson(state.currentLessonId)?.mod.id
        : DATA.modules[0].id;

    document.getElementById("sidebarModules").innerHTML = DATA.modules
      .map((mod) => {
        const modDone = mod.lessons.filter((l) => state.completedLessons[l.id]).length;
        const isOpen = mod.id === openModId;
        const listHtml = mod.lessons
          .map((l) => {
            const isDone = !!state.completedLessons[l.id];
            const isActive = state.currentView === "lesson" && state.currentLessonId === l.id;
            return `
              <button type="button" class="lesson-nav-btn ${isDone ? "done" : ""} ${isActive ? "active" : ""}" data-lesson-id="${l.id}">
                <span class="status-dot" aria-hidden="true"></span>
                <span>${escapeHtml(l.title)}</span>
              </button>
            `;
          })
          .join("");

        return `
          <details class="mod-group" ${isOpen ? "open" : ""}>
            <summary>
              <span class="mod-num">${String(mod.order).padStart(2, "0")}</span>
              <span class="mod-name">${escapeHtml(mod.title)}</span>
              <span class="mod-frac">${modDone}/${mod.lessons.length}</span>
            </summary>
            <div class="mod-list">${listHtml}</div>
          </details>
        `;
      })
      .join("");
  }

  function renderRoadmap() {
    const nextItem = getNextIncompleteLesson();
    const total = allLessons.length;
    const done = Object.values(state.completedLessons).filter(Boolean).length;

    document.getElementById("breadcrumb").innerHTML = "<strong>Программа курса</strong>";

    const syllabusHtml = DATA.modules
      .map((mod) => {
        const modDone = mod.lessons.filter((l) => state.completedLessons[l.id]).length;
        const lessonsHtml = mod.lessons
          .map((l, idx) => {
            const isDone = !!state.completedLessons[l.id];
            const code = `${String(mod.order).padStart(2, "0")}.${idx + 1}`;
            return `
              <button type="button" class="syllabus-lesson-item ${isDone ? "done" : ""}" data-lesson-id="${l.id}">
                <span class="syllabus-lesson-left">
                  <span class="syllabus-lesson-code">${code}</span>
                  <span class="syllabus-lesson-title">${escapeHtml(l.title)}</span>
                </span>
                <span class="syllabus-lesson-right">
                  <span>${escapeHtml(l.duration)}</span>
                  ${isDone ? `<span class="check-mark" aria-label="Пройдено">${ICONS.check}</span>` : ""}
                </span>
              </button>
            `;
          })
          .join("");

        return `
          <section class="syllabus-row">
            <div class="syllabus-index">${String(mod.order).padStart(2, "0")}</div>
            <div>
              <div class="syllabus-head">
                <h2>${escapeHtml(mod.title)}</h2>
                <span class="syllabus-meta">${modDone} / ${mod.lessons.length}</span>
              </div>
              <p class="syllabus-desc">${escapeHtml(mod.summary)}</p>
              <div class="syllabus-lessons">${lessonsHtml}</div>
            </div>
          </section>
        `;
      })
      .join("");

    document.getElementById("mainContent").innerHTML = `
      <header class="page-header">
        <h1>C# Backend: от языка до деплоя</h1>
        <p class="page-lead">
          Последовательный справочник и практикум без лишнего шума. Читай теорию, проверяй понимание тестами, а код пиши руками в VS Code.
        </p>
        <div class="header-actions">
          <button type="button" class="btn btn-primary" data-lesson-id="${nextItem.lesson.id}">
            <span>${done === 0 ? `Начать ${nextItem.code} — ${escapeHtml(nextItem.lesson.title)}` : done === total ? "Повторить курс" : `Продолжить ${nextItem.code} — ${escapeHtml(nextItem.lesson.title)}`}</span>
            ${ICONS.arrowRight}
          </button>
          <button type="button" class="btn" id="heroCheatsheetBtn">Шпаргалка команд</button>
        </div>
      </header>

      <div>${syllabusHtml}</div>

      <footer class="utility-footer">
        <span>Прогресс и заметки сохраняются локально в браузере.</span>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn btn-sm" id="exportBtn">Экспорт JSON</button>
          <button type="button" class="btn btn-sm btn-ghost" id="resetBtn">Сбросить прогресс</button>
        </div>
      </footer>
    `;
  }

  function renderLesson(lessonId) {
    const found = findLesson(lessonId);
    if (!found) {
      state.currentView = "roadmap";
      render();
      return;
    }

    const { mod, lesson, code } = found;
    const idx = allLessons.findIndex((x) => x.lesson.id === lesson.id);
    const prev = idx > 0 ? allLessons[idx - 1] : null;
    const next = idx < allLessons.length - 1 ? allLessons[idx + 1] : null;
    const isDone = !!state.completedLessons[lesson.id];

    document.getElementById("breadcrumb").innerHTML =
      `${String(mod.order).padStart(2, "0")}. ${escapeHtml(mod.title)} / <strong>${escapeHtml(lesson.title)}</strong>`;

    const theoryHtml = lesson.theory
      .map((block) => `
        <div class="theory-block">
          <h3>${escapeHtml(block.heading)}</h3>
          <p class="prose">${formatInline(block.text)}</p>
          ${block.code ? renderCodeBlock(block.code, block.codeLang || "csharp") : ""}
        </div>
      `)
      .join("");

    const quizHtml = lesson.quiz
      .map((q, qIdx) => {
        const key = `${lesson.id}:${q.id}`;
        const picked = state.quizAnswers[key];
        const hasPicked = picked !== undefined;
        const isCorrect = picked === q.correct;

        const optsHtml = q.options
          .map((opt, oIdx) => {
            let cls = "";
            if (hasPicked) {
              if (oIdx === q.correct) cls = "correct";
              else if (oIdx === picked) cls = "wrong";
            }
            return `
              <button type="button" class="quiz-opt ${cls}" data-quiz-key="${key}" data-opt-index="${oIdx}">
                <span class="quiz-letter">${String.fromCharCode(65 + oIdx)}</span>
                <span>${formatInline(opt)}</span>
              </button>
            `;
          })
          .join("");

        return `
          <div class="quiz-block">
            <p class="quiz-question">${qIdx + 1}. ${formatInline(q.question)}</p>
            <div class="quiz-options">${optsHtml}</div>
            ${
              hasPicked
                ? `<div class="quiz-feedback ${isCorrect ? "ok" : "err"}">
                     <strong>${isCorrect ? "Верно." : "Неверно."}</strong> ${formatInline(q.explanation)}
                   </div>`
                : ""
            }
          </div>
        `;
      })
      .join("");

    const p = lesson.practice;
    const checklistHtml = p.checklist
      .map((item, i) => {
        const key = `${lesson.id}:chk:${i}`;
        const checked = !!state.checklist[key];
        return `
          <li>
            <label class="${checked ? "checked" : ""}">
              <input type="checkbox" data-check-key="${key}" ${checked ? "checked" : ""}>
              <span>${formatInline(item)}</span>
            </label>
          </li>
        `;
      })
      .join("");

    const noteVal = state.notes[lesson.id] || "";
    const solLang = lesson.theory.find((t) => t.codeLang)?.codeLang || "csharp";

    document.getElementById("mainContent").innerHTML = `
      <article>
        <header class="lesson-top">
          <div class="lesson-kicker">
            <span>Урок ${code}</span>
            <span class="sep">/</span>
            <span>${escapeHtml(mod.badge)}</span>
            <span class="sep">/</span>
            <span>${escapeHtml(lesson.duration)}</span>
            ${isDone ? `<span class="sep">/</span><span style="color:var(--ok)">Пройден</span>` : ""}
          </div>
          <h1>${escapeHtml(lesson.title)}</h1>
          <div class="lesson-goal">${formatInline(lesson.goal)}</div>
        </header>

        <section class="lesson-section">
          <h2 class="section-heading"><span class="sec-num">01</span> Теория</h2>
          ${theoryHtml}
        </section>

        <section class="lesson-section">
          <h2 class="section-heading"><span class="sec-num">02</span> Проверка понимания</h2>
          ${quizHtml}
        </section>

        <section class="lesson-section">
          <h2 class="section-heading"><span class="sec-num">03</span> Практика в VS Code</h2>
          <p class="practice-title">${escapeHtml(p.title)}</p>
          <p class="prose">${formatInline(p.description)}</p>
          <ul class="checklist">${checklistHtml}</ul>

          <details class="disclosure">
            <summary>${ICONS.chevron}<span>Подсказка</span></summary>
            <div class="disclosure-body">${formatInline(p.hint)}</div>
          </details>

          <details class="disclosure">
            <summary>${ICONS.chevron}<span>Эталонное решение</span></summary>
            <div class="disclosure-body">${renderCodeBlock(p.solution, solLang)}</div>
          </details>
        </section>

        <section class="lesson-section">
          <h2 class="section-heading"><span class="sec-num">04</span> Заметки</h2>
          <textarea class="notes-area" id="lessonNotes" data-lesson-id="${lesson.id}" placeholder="Выпиши сюда ключевые мысли, ошибки или вопросы к разбору...">${escapeHtml(noteVal)}</textarea>
        </section>

        <footer class="lesson-nav-footer">
          <div>
            ${
              prev
                ? `<button type="button" class="btn btn-ghost" data-lesson-id="${prev.lesson.id}">
                     ${ICONS.arrowLeft}
                     <span>${prev.code} ${escapeHtml(prev.lesson.title)}</span>
                   </button>`
                : ""
            }
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn" id="toggleDoneBtn" data-lesson-id="${lesson.id}">
              ${isDone ? "Снять отметку" : `${ICONS.check} <span>Отметить пройденным</span>`}
            </button>
            ${
              next
                ? `<button type="button" class="btn btn-primary" data-lesson-id="${next.lesson.id}">
                     <span>${next.code} ${escapeHtml(next.lesson.title)}</span>
                     ${ICONS.arrowRight}
                   </button>`
                : ""
            }
          </div>
        </footer>
      </article>
    `;
  }

  function renderCheatsheet(query = "") {
    document.getElementById("breadcrumb").innerHTML = "<strong>Шпаргалка команд</strong>";
    const q = query.trim().toLowerCase();

    const groupsHtml = DATA.cheatsheet
      .map((grp) => {
        const filtered = grp.items.filter(
          (item) =>
            !q ||
            item.cmd.toLowerCase().includes(q) ||
            item.desc.toLowerCase().includes(q) ||
            grp.category.toLowerCase().includes(q)
        );
        if (!filtered.length) return "";

        const rows = filtered
          .map(
            (item) => `
              <div class="cheat-row">
                <div>
                  <div class="cheat-cmd">${escapeHtml(item.cmd)}</div>
                  <div class="cheat-desc">${escapeHtml(item.desc)}</div>
                </div>
                <button type="button" class="btn btn-sm" data-copy-raw="${escapeHtml(item.cmd)}">
                  ${ICONS.copy}
                  <span>Копировать</span>
                </button>
              </div>
            `
          )
          .join("");

        return `
          <section class="cheat-section">
            <h2>${escapeHtml(grp.category)}</h2>
            <div>${rows}</div>
          </section>
        `;
      })
      .join("");

    const existingInput = document.getElementById("cheatSearch");
    if (existingInput && state.currentView === "cheatsheet") {
      document.getElementById("cheatResults").innerHTML =
        groupsHtml || `<p style="color:var(--text-muted)">По запросу «${escapeHtml(query)}» ничего не найдено.</p>`;
      return;
    }

    document.getElementById("mainContent").innerHTML = `
      <header class="page-header" style="margin-bottom:24px">
        <h1>Шпаргалка команд</h1>
        <p class="page-lead" style="margin-bottom:0">
          Ежедневные команды .NET CLI, Git, Docker и Linux с быстрым поиском и копированием.
        </p>
      </header>
      <input type="search" class="search-input" id="cheatSearch" placeholder="Фильтр по команде или описанию (ef, docker, grep, switch)..." value="${escapeHtml(query)}">
      <div id="cheatResults">${groupsHtml}</div>
    `;
  }

  function render() {
    renderSidebar();
    if (state.currentView === "lesson" && state.currentLessonId) {
      renderLesson(state.currentLessonId);
    } else if (state.currentView === "cheatsheet") {
      renderCheatsheet();
    } else {
      renderRoadmap();
    }
  }

  function navigateToLesson(lessonId) {
    state.currentView = "lesson";
    state.currentLessonId = lessonId;
    saveState();
    closeSidebar();
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  document.addEventListener("click", (e) => {
    const lessonBtn = e.target.closest("[data-lesson-id]");
    if (lessonBtn && lessonBtn.id !== "toggleDoneBtn" && lessonBtn.tagName !== "TEXTAREA") {
      navigateToLesson(lessonBtn.dataset.lessonId);
      return;
    }

    if (e.target.closest("#brandBtn") || e.target.closest("#navRoadmap")) {
      state.currentView = "roadmap";
      saveState();
      closeSidebar();
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    if (e.target.closest("#navCheatsheet") || e.target.closest("#heroCheatsheetBtn")) {
      state.currentView = "cheatsheet";
      saveState();
      closeSidebar();
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    if (e.target.closest("#themeToggle")) {
      toggleTheme();
      return;
    }

    if (e.target.closest("#openSidebarBtn")) {
      openSidebar();
      return;
    }

    if (e.target.closest("#closeSidebarBtn") || e.target.closest("#sidebarBackdrop")) {
      closeSidebar();
      return;
    }

    const quizBtn = e.target.closest(".quiz-opt");
    if (quizBtn) {
      state.quizAnswers[quizBtn.dataset.quizKey] = Number(quizBtn.dataset.optIndex);
      saveState();
      renderLesson(state.currentLessonId);
      return;
    }

    const doneBtn = e.target.closest("#toggleDoneBtn");
    if (doneBtn) {
      const id = doneBtn.dataset.lessonId;
      state.completedLessons[id] = !state.completedLessons[id];
      saveState();
      showToast(state.completedLessons[id] ? "Урок отмечен пройденным" : "Отметка снята");
      render();
      return;
    }

    const copyBtn = e.target.closest("[data-copy-target]");
    if (copyBtn) {
      const el = document.getElementById(copyBtn.dataset.copyTarget);
      if (el) copyText(el.innerText);
      return;
    }

    const copyRawBtn = e.target.closest("[data-copy-raw]");
    if (copyRawBtn) {
      copyText(copyRawBtn.dataset.copyRaw);
      return;
    }

    if (e.target.closest("#exportBtn")) {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "csharp-backend-hub-progress.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Прогресс сохранён в JSON");
      return;
    }

    if (e.target.closest("#resetBtn")) {
      if (confirm("Сбросить весь прогресс, ответы на тесты и заметки?")) {
        state = structuredClone(defaultState);
        saveState();
        render();
        showToast("Прогресс сброшен");
      }
      return;
    }
  });

  document.addEventListener("change", (e) => {
    const chk = e.target.closest("[data-check-key]");
    if (chk) {
      state.checklist[chk.dataset.checkKey] = chk.checked;
      saveState();
      chk.closest("label")?.classList.toggle("checked", chk.checked);
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "lessonNotes") {
      state.notes[e.target.dataset.lessonId] = e.target.value;
      saveState();
    }
    if (e.target.id === "cheatSearch") {
      renderCheatsheet(e.target.value);
    }
  });

  render();
})();
