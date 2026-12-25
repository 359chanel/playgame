"use strict";
const [blocks, terms] = course,
  $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog");
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i),
  all = range(1, 100);
const ids = (b) => range(b ? +blocks[b - 1][0] + 1 : 1, +blocks[b][0]),
  block = (n) => blocks.findIndex((a) => n <= a[0]);
const shuffle = (items) => {
  let a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const key = "tq-1",
  initial = {
    lang: 0,
    seen: [],
    wins: [],
    errors: [],
    marks: [],
    sessions: {},
    pos: {},
    best: 0,
  };
let S = initial,
  storageOK = true;
try {
  S = JSON.parse(localStorage.getItem(key)) || initial;
} catch {
  storageOK = false;
}
let L = S.lang,
  view = "home",
  b = 0,
  n = 1,
  fast = false,
  run = "",
  expanded = false,
  hide = false,
  round = null;
const t = (ru, en) => (L ? en : ru),
  name = (i) => blocks[i][1 + L],
  question = (i) => lessons[i - 1][L],
  add = (a, x) => {
    if (!a.includes(x)) a.push(x);
  };
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(S));
  } catch {
    storageOK = false;
  }
}
const paths = {
  rocket:
    "M4 13Q8 3 21 3Q21 15 11 19ZM7 9H3L1 14L5 13M15 17V21L10 23L11 19M5 17L2 21M14 9a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0",
  book: "M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21",
  flag: "M5 22V3Q10 1 14 4Q17 6 21 3V14Q17 17 13 14Q10 12 5 14",
  dict: "M5 3H20V21H6Q3 21 3 18V6Q3 3 5 3M3 18Q3 15 6 15H20M8 12L11 6L14 12M9 10H13",
  mark: "M5 21V4Q5 2 7 2H17Q19 2 19 4V21L12 16Z",
  star: "M12 2L15.3 8.5L22.5 9.5L17 14.5L18.6 22L12 18.5L5.4 22L7 14.5L1.5 9.5L9 8.5Z",
  bolt: "M14 2L3 14H11L10 22L21 10H13Z",
  right: "M4 12H20M14 6L20 12L14 18",
  search: "M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22",
  sound: "M3 10V14M7.5 6V18M12 2V22M16.5 7V17M21 10V14",
  chat: "M4 3H20Q22 3 22 5V15Q22 17 20 17H10L4 22V17Q2 17 2 15V5Q2 3 4 3M7 9H17M7 13H14",
  pen: "M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10",
  ear: "M2 14V12A10 10 0 0 1 22 12V14M2 13H7V21H4Q2 21 2 19ZM22 13H17V21H20Q22 21 22 19Z",
  grid: "M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z",
  check: "M4 12L10 18L21 6",
};
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>';
const btn = (a, s, c = "btn") =>
  '<button class="' + c + '" data-a="' + a + '">' + s + "</button>";
const bar = (x, y) =>
  '<progress value="' +
  x +
  '" max="' +
  y +
  '" aria-label="' +
  x +
  " / " +
  y +
  '"></progress>';
const how = (x, y) => x + " / " + y;
const nav = (a, s, i, on) => btn(a, icon(i) + s, on ? "active" : "");
const xp = () => S.seen.length * 5 + S.wins.length * 10;
function header() {
  document.documentElement.lang = t("ru", "en");
  $("header").innerHTML =
    '<div class="top">' +
    btn("home", icon("rocket") + "Teach<span>Quest</span>", "logo") +
    '<nav class="nav">' +
    nav(
      "home",
      t("Курс", "Course"),
      "grid",
      view === "home" || view === "learn",
    ) +
    nav(
      "marathon",
      t("Марафон", "Marathon"),
      "flag",
      view === "marathon" || (view === "quiz" && run === "M"),
    ) +
    nav("dict", t("Словарь", "Glossary"), "dict", false) +
    nav("review", t("Повторить", "Review"), "mark", view === "review") +
    '</nav><div class="buttons"><span class="stat">' +
    icon("star") +
    xp() +
    ' XP</span><div class="tabs">' +
    btn("ru", "RU", !L ? "active" : "") +
    btn("en", "EN", L ? "active" : "") +
    "</div></div></div>";
}
function back() {
  return btn("home", "← " + t("К курсу", "Course"), "back");
}
const title = (s) =>
  '<div class="head">' + back() + '<b class="tag">' + s + "</b></div>";
const pal = [
  ["#6b4bdd", "#eee9ff"],
  ["#117d73", "#d7f7ed"],
  ["#c45b29", "#ffeadc"],
  ["#3864cc", "#e2edff"],
  ["#bf4782", "#fce4f2"],
];
function home() {
  const count = S.seen.length;
  const list = blocks
    .map((a, i) => {
      let set = ids(i),
        x = set.filter((j) => S.seen.includes(j)).length,
        y = set.filter((j) => S.wins.includes(j)).length;
      let graphic = [
        "",
        "book",
        "sound",
        "chat",
        "book",
        "pen",
        "ear",
        "chat",
        "",
        "grid",
        "rocket",
        "",
        "pen",
        "dict",
        "book",
        "chat",
        "check",
        "",
        "grid",
        "star",
      ][i];
      return (
        '<button data-a="block:' +
        i +
        '" class="tile" style="--t:' +
        pal[i % 5][0] +
        ";--bg:" +
        pal[i % 5][1] +
        '"><div class="tileTop"><span class="badge">' +
        (graphic ? icon(graphic) : a[3]) +
        '</span><span class="tag">' +
        (y === set.length ? "✓ " : "") +
        t("Блок ", "Unit ") +
        String(i + 1).padStart(2, "0") +
        "</span></div><h3>" +
        name(i) +
        '</h3><div class="row"><span class="meta">№ ' +
        set[0] +
        "–" +
        a[0] +
        "　·　" +
        set.length +
        " " +
        t("мин", "min") +
        "</span>" +
        icon("right") +
        "</div>" +
        bar(x, set.length) +
        "</button>"
      );
    })
    .join("");
  return (
    '<section class="hero"><img src="orbit.svg" alt=""><b class="kicker">' +
    icon("star") +
    t("Методика английского языка", "Teaching English") +
    "</b><h1>" +
    t("Зачёт на отлично", "Ace your exam") +
    "</h1><p>" +
    t(
      "20 блоков · 100 вопросов · Два языка",
      "20 units · 100 questions · Two languages",
    ) +
    '</p><div class="buttons">' +
    btn(
      "start",
      t(
        S.last ? "Продолжить курс" : "Начать курс",
        S.last ? "Resume course" : "Start course",
      ) + icon("right"),
      "btn sun",
    ) +
    btn(
      "express",
      icon("bolt") + t("Экспресс · 60–90 мин", "Express · 60–90 min"),
      "btn glass",
    ) +
    "</div></section>" +
    '<div class="strip"><div class="grow"><div class="row"><b>' +
    t("Изучено", "Studied") +
    "</b><span>" +
    how(count, 100) +
    "</span></div>" +
    bar(count, 100) +
    '</div><div class="grow" style="--t:#22b78f"><div class="row"><b>' +
    t("Решено верно", "Solved") +
    "</b><span>" +
    how(S.wins.length, 100) +
    "</span></div>" +
    bar(S.wins.length, 100) +
    "</div>" +
    btn(
      "marathon",
      icon("flag") + t("Марафон вопросов", "Question marathon"),
      "btn light",
    ) +
    "</div>" +
    '<div class="head"><h2>' +
    t("Блоки курса", "Course units") +
    "</h2>" +
    '<div class="buttons">' +
    btn("find", icon("search") + t("Найти вопрос", "Find question"), "jump") +
    "</div>" +
    '</div><div class="grid">' +
    list +
    '</div><div class="head">' +
    btn(
      "pairs",
      icon("star") + t("Игра «Найди пару»", "Play Match the pairs"),
      "btn light",
    ) +
    btn(
      "review",
      t("Повторить сложные вопросы", "Review difficult questions"),
      "btn light",
    ) +
    "</div><footer>" +
    t(
      "За карточку +5 XP, за первое верное решение +10 XP. Прогресс хранится в этом браузере.",
      "Earn 5 XP per card and 10 XP per first correct solution. Progress stays in this browser.",
    ) +
    "</footer>"
  );
}
function learn(j, f = false) {
  fast = f;
  n = j;
  b = block(n);
  view = "learn";
  expanded = false;
  hide = false;
  if (fast) S.quick = n;
  else {
    S.last = n;
    S.pos[b] = n;
  }
  render();
}
function badge(j) {
  return btn(
    "mark:" + j,
    icon("mark") +
      (S.marks.includes(j) ? t("Сохранено", "Saved") : t("На повтор", "Save")),
    S.marks.includes(j) ? "chip mark" : "chip",
  );
}
const related = (i) =>
  terms
    .map((v, k) =>
      v[0].split(",").includes(String(i + 1))
        ? btn("term:" + k, v[1 + L], "chip")
        : "",
    )
    .join("");
function words(i) {
  return (
    '<div class="buttons" style="margin-top:16px">' + related(i) + "</div>"
  );
}
function demo(q) {
  return (
    '<div class="note"><b>' +
    t("Разберём пример", "Worked example") +
    "</b><p>" +
    q[2] +
    "</p><p><strong>" +
    q[3] +
    "</strong></p><p>" +
    q[6] +
    "</p></div>"
  );
}
const testBtn = (i) =>
  btn(
    "test:" + i,
    (S.sessions["B" + i]
      ? t("Продолжить тест", "Resume quiz")
      : t("Тест блока", "Unit quiz")) +
      " · " +
      ids(i).length,
    "btn light",
  );
function lesson() {
  let set = ids(b),
    q = question(n),
    end = n === +blocks[b][0];
  return (
    title(
      (fast ? t("Экспресс", "Express") : t("Блок", "Unit")) +
        " " +
        (b + 1) +
        " / 20",
    ) +
    '<div class="row"><h2>' +
    name(b) +
    "</h2>" +
    btn(
      "switch",
      fast ? t("Полный режим", "Full mode") : t("Экспресс", "Express"),
      "chip",
    ) +
    '</div><div class="dots">' +
    set
      .map((i) =>
        btn("num:" + i, i, i === n ? "here" : S.seen.includes(i) ? "seen" : ""),
      )
      .join("") +
    "</div>" +
    '<div class="card"><div class="row"><b class="tag">' +
    t("Вопрос № ", "Question ") +
    n +
    (S.seen.includes(n) ? " ✓" : "") +
    "</b>" +
    badge(n) +
    "</div><h2>" +
    q[0] +
    "</h2>" +
    (hide
      ? '<div class="note">' +
        t(
          "Вспомни определение и приведи свой пример. Затем сверь ответ.",
          "Recall the definition and give your own example. Then check your answer.",
        ) +
        "</div>"
      : "<p>" + q[1] + "</p>") +
    btn(
      "recall",
      hide
        ? t("Сверить ответ", "Reveal answer")
        : t("Скрыть и вспомнить", "Hide and recall"),
      "link",
    ) +
    (hide
      ? ""
      : (fast
          ? "<details><summary>" +
            t("Пример и разбор", "Example and explanation") +
            "</summary>" +
            demo(q) +
            "</details>"
          : demo(q)) +
        words(b) +
        "<details><summary>" +
        t("Ответ на английском", "Answer in Russian") +
        "</summary><p>" +
        lessons[n - 1][1 - L][1] +
        "</p></details>") +
    "</div>" +
    '<div class="row">' +
    (n > 1 ? btn("prev", "← " + t("Назад", "Back"), "back") : "<span></span>") +
    btn(
      "next",
      (end ? t("Завершить блок", "Finish unit") : t("Запомнила", "Got it")) +
        icon("right"),
    ) +
    "</div>" +
    '<div class="head"><small>' +
    t("Нажми на термин для объяснения.", "Tap a term for its definition.") +
    "</small>" +
    (fast ? "" : testBtn(b)) +
    "</div>"
  );
}
function check() {
  const a = blocks[b],
    done = ids(b).every((i) => S.seen.includes(i));
  return (
    title(name(b)) +
    '<section class="card"><div class="tag">' +
    t("Проверь себя · без оценки", "Self-check · ungraded") +
    "</div><h2>" +
    a[4 + L] +
    "</h2><p>" +
    t(
      "Ответь вслух своими словами, затем сравни с образцом.",
      "Say it in your own words, then compare.",
    ) +
    "</p>" +
    (expanded
      ? '<div class="good"><p>' + a[6 + L] + "</p></div>"
      : '<div class="buttons" style="margin-top:22px">' +
        btn("show", t("Показать ответ", "Show answer"), "btn light") +
        "</div>") +
    '</section><div class="buttons">' +
    (fast ? "" : testBtn(b)) +
    btn(
      "advance",
      b < 19
        ? t("Следующий блок", "Next unit")
        : t("Завершить курс", "Finish course"),
    ) +
    (fast ? testBtn(b) : "") +
    (!done
      ? btn("missed", t("Пропущенные карточки", "Skipped cards"), "btn pale")
      : "") +
    btn("relearn", t("Повторить блок", "Study again"), "btn pale") +
    "</div>"
  );
}
function start(id, items) {
  run = id;
  if (!S.sessions[id])
    S.sessions[id] = {
      a: shuffle(items),
      i: 0,
      pick: -1,
      order: shuffle([3, 4, 5]),
      wrong: [],
      streak: 0,
      record: 0,
    };
  view = "quiz";
  render();
}
function reward(amount) {
  if (!amount) return;
  const tag = document.createElement("span");
  tag.className = "reward";
  tag.textContent = "★ +" + amount + " XP";
  document.body.append(tag);
  setTimeout(() => tag.remove(), 1050);
}
function celebrate() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 32; i++) {
    const c = document.createElement("i");
    c.className = "spark";
    c.style.left = Math.random() * 100 + "%";
    c.style.background = pal[i % 5][0];
    c.style.animationDelay = Math.random() * 0.5 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 2400);
  }
}
function answer(p) {
  const u = S.sessions[run];
  if (u.pick !== -1) return;
  let j = u.a[u.i];
  u.pick = p;
  if (p === 3) {
    if (!S.wins.includes(j)) reward(10);
    add(S.wins, j);
    S.errors = S.errors.filter((x) => x !== j);
    u.record = Math.max(++u.streak, u.record);
  } else {
    add(u.wrong, j);
    add(S.errors, j);
    u.streak = 0;
  }
  render(false);
  $(".feedback").scrollIntoView({ block: "nearest" });
}
const quizName = () =>
  run === "M"
    ? t("Марафон", "Marathon")
    : run.startsWith("B")
      ? name(+run.slice(1))
      : t("Повторение", "Review");
function quiz() {
  let u = S.sessions[run],
    j = u.a[u.i],
    q = question(j),
    show = u.pick !== -1,
    ok = u.pick === 3;
  return (
    title(quizName()) +
    '<div class="row"><b>' +
    how(u.i + 1, u.a.length) +
    '</b><span class="stat">' +
    icon("bolt") +
    t("Серия ", "Streak ") +
    u.streak +
    "</span></div>" +
    bar(u.i + Number(show), u.a.length) +
    '<section class="card"><div class="row"><div class="tag">' +
    t("Вопрос № ", "Question ") +
    j +
    "</div>" +
    badge(j) +
    "</div><h2>" +
    q[0] +
    '</h2><p style="margin-bottom:20px">' +
    q[2] +
    '</p><div class="opts">' +
    u.order
      .map(
        (v, i) =>
          '<button data-a="pick:' +
          v +
          '" class="opt ' +
          (show ? (v === 3 ? "good" : v === u.pick ? "bad" : "") : "") +
          '" ' +
          (show ? "disabled" : "") +
          "><b>" +
          (show && v === 3 ? "✓" : show && v === u.pick ? "×" : "ABC"[i]) +
          "</b>" +
          q[v] +
          "</button>",
      )
      .join("") +
    "</div>" +
    (show
      ? '<div aria-live="polite" class="feedback ' +
        (ok ? "good" : "bad") +
        '"><b>' +
        (ok ? t("Верно!", "Correct!") : t("Разберём ошибку", "Let’s review")) +
        "</b><p>" +
        q[6] +
        "</p></div><details><summary>" +
        t("Полный ответ на зачёте", "Full exam answer") +
        "</summary><p>" +
        q[1] +
        "</p></details>" +
        words(block(j)) +
        '<div class="buttons" style="margin-top:18px">' +
        btn(
          "forward",
          u.i + 1 === u.a.length
            ? t("Результаты", "Results")
            : t("Следующий вопрос", "Next question"),
        ) +
        "</div>"
      : "") +
    "</section>" +
    btn("home", t("Сохранить и выйти", "Save and exit"), "back")
  );
}
function forward() {
  let u = S.sessions[run];
  if (u.pick < 0) return;
  if (++u.i === u.a.length) {
    S.result = { ...u, id: run };
    delete S.sessions[run];
    if (run === "M") S.best = Math.max(S.best, 100 - u.wrong.length);
    view = "result";
    celebrate();
  } else {
    u.order = shuffle([3, 4, 5]);
    u.pick = -1;
  }
  render();
}
function result() {
  let u = S.result,
    k = u.wrong.length;
  return (
    title(quizName()) +
    '<div class="card center"><h2>' +
    (k
      ? t("Раунд завершён", "Round complete")
      : t("Без ошибок!", "Perfect run!")) +
    '</h2><div class="big">' +
    how(u.a.length - k, u.a.length) +
    "</div><p>" +
    t("Лучшая серия", "Best streak") +
    " · " +
    u.record +
    '</p><div class="buttons" style="margin-top:24px">' +
    (k
      ? btn("retry", t("Разобрать ошибки", "Retry mistakes") + " · " + k)
      : "") +
    (run.startsWith("B") && +run.slice(1) < 19
      ? btn("after:" + run.slice(1), t("Следующий блок", "Next unit"))
      : "") +
    btn("again", t("Ещё раз", "Play again"), "btn light") +
    back() +
    "</div></div>" +
    u.wrong
      .map(
        (i) =>
          "<details><summary>" +
          i +
          ". " +
          question(i)[0] +
          "</summary><p>" +
          question(i)[1] +
          "</p>" +
          demo(question(i)) +
          "</details>",
      )
      .join("")
  );
}
function marathon() {
  const u = S.sessions.M;
  return (
    title(t("Марафон вопросов", "Question marathon")) +
    '<div class="hero"><img src="orbit.svg" alt=""><div class="kicker">' +
    icon("star") +
    t("Рекорд ", "Best ") +
    S.best +
    " / 100</div><h1>" +
    t("Марафон", "Marathon") +
    "</h1><p>" +
    t("100 вопросов в случайном порядке", "100 questions in random order") +
    '</p><div class="buttons">' +
    btn(
      "goM",
      u
        ? t("Продолжить", "Resume") + " · " + (u.i + 1) + "/100"
        : t("Начать марафон", "Start marathon"),
      "btn sun",
    ) +
    '</div></div><div class="card"><h3>' +
    t("Как играть", "How to play") +
    '</h3><p style="margin-top:12px">' +
    t(
      "Сначала попробуй устно ответить на вопрос зачёта. Затем реши ситуацию и прочитай объяснение. В конце можно повторить ошибки. Таймера нет, перерыв не сбросит результат.",
      "First answer the exam question aloud. Solve the scenario and read the explanation. Retry mistakes at the end. There is no timer, and breaks keep your place.",
    ) +
    "</p></div>"
  );
}
function review() {
  let a = [...new Set([...S.errors, ...S.marks])];
  return (
    title(t("Повторение", "Review")) +
    "<h2>" +
    t("Ошибки и закладки", "Mistakes and bookmarks") +
    '</h2><div class="card"><p>' +
    t(
      "Ошибки исчезают после верного ответа. Закладки можно снять вручную.",
      "Mistakes clear after a correct answer. You can remove bookmarks yourself.",
    ) +
    '</p><div class="buttons" style="margin-top:20px">' +
    (a.length
      ? btn("practice", t("Тренировка", "Practise") + " · " + a.length)
      : "") +
    btn(
      "focus",
      t("Сложные темы · 4, 6, 11, 17", "Focus · 4, 6, 11, 17"),
      "btn light",
    ) +
    "</div></div>" +
    a
      .map(
        (i) =>
          '<div class="row item"><div class="grow">' +
          btn("open:" + i, i + ". " + question(i)[0], "link") +
          "</div>" +
          (S.errors.includes(i)
            ? '<span class="tag">' + t("Ошибка", "Mistake") + "</span>"
            : "") +
          badge(i) +
          "</div>",
      )
      .join("")
  );
}

function newRound() {
  let cards = shuffle(terms.map((_, k) => k)).slice(0, 4);
  round = {
    left: cards,
    right: shuffle(cards),
    done: [],
    sel: null,
    miss: null,
  };
  view = "match";
  render();
}
function match() {
  let r = round;
  const cell = (i, side) =>
    btn(
      side + ":" + i,
      (r.done.includes(i) ? "✓ " : "") +
        terms[i][(side === "left" ? 1 : 3) + L],
      "pair " +
        (r.done.includes(i)
          ? "green"
          : side === "left" && r.sel === i
            ? "sel"
            : side === "right" && r.miss === i
              ? "red"
              : ""),
    );
  return (
    title(t("Мини-игра", "Mini-game")) +
    "<h2>" +
    t("Найди пару", "Match the pairs") +
    '</h2><div class="head"><p>' +
    t(
      "Выбери термин слева, затем его значение справа.",
      "Choose a term on the left, then its definition on the right.",
    ) +
    "</p><b>" +
    r.done.length +
    " / 4</b></div>" +
    (r.done.length === 4
      ? '<section class="card center"><h2>' +
        t("Все пары собраны!", "All pairs matched!") +
        '</h2><div class="buttons">' +
        btn("pairs", t("Ещё раунд", "Another round")) +
        btn("dict", t("Словарь", "Glossary"), "btn light") +
        "</div></section>"
      : '<div class="tag" aria-live="polite">' +
        (r.miss !== null
          ? t("Попробуй другую пару", "Try another match")
          : r.sel !== null
            ? t("Выбери значение", "Choose a definition")
            : t("Выбери термин", "Choose a term")) +
        "</div>") +
    '<div class="pairs">' +
    r.left.map((i, k) => cell(i, "left") + cell(r.right[k], "right")).join("") +
    "</div>"
  );
}
function popup(kind, i) {
  dialog.innerHTML =
    '<div class="row"><h3>' +
    (kind === "find"
      ? t("Все вопросы", "All questions")
      : t("Словарь", "Glossary")) +
    "</h3>" +
    btn("close", "✕", "chip") +
    "</div>";
  if (kind === "term") {
    let a = terms[i];
    dialog.innerHTML +=
      '<div class="item"><b>' +
      a[1 + L] +
      " / " +
      a[2 - L] +
      "</b><p>" +
      a[3 + L] +
      "</p></div>" +
      btn("dict", t("Весь словарь", "Full glossary"), "link");
  } else {
    if (kind === "dict")
      dialog.innerHTML += btn(
        "pairs",
        icon("star") + t("Игра «Найди пару»", "Play Match the pairs"),
        "chip",
      );
    dialog.innerHTML +=
      '<input type="search" aria-label="Search" placeholder="' +
      (kind === "dict"
        ? t("Термин на русском или английском", "Search in either language")
        : t("Номер или текст вопроса", "Number or question")) +
      '"><div id="found"></div>';
    const fill = () => {
      const s = $("input").value.trim().toLowerCase();
      $("#found").innerHTML =
        (kind === "dict"
          ? terms
              .filter((a) => a.slice(1).join(" ").toLowerCase().includes(s))
              .map(
                (a) =>
                  '<div class="item"><b>' +
                  a[1 + L] +
                  " / " +
                  a[2 - L] +
                  "</b><p>" +
                  a[3 + L] +
                  "</p></div>",
              )
          : all
              .filter((j) =>
                /^\d+$/.test(s)
                  ? j === +s
                  : lessons[j - 1].some((v) => v[0].toLowerCase().includes(s)),
              )
              .map((j) => btn("open:" + j, j + ". " + question(j)[0], "item"))
        ).join("") || "<p>" + t("Ничего не найдено", "No results") + "</p>";
    };
    $("input").oninput = fill;
    fill();
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function render(top = true) {
  save();
  header();
  let content = {
    home,
    learn: lesson,
    check,
    quiz,
    result,
    marathon,
    review,
    match,
    finish,
  }[view]();
  if (view === "home") {
    let link = Object.keys(S.sessions)
      .reverse()
      .map((k) =>
        btn(
          "resume:" + k,
          (k === "M"
            ? t("Марафон", "Marathon")
            : k[0] === "B"
              ? name(+k.slice(1))
              : t("Повторение", "Review")) +
            " · " +
            (S.sessions[k].i + 1) +
            "/" +
            S.sessions[k].a.length,
          "chip",
        ),
      )
      .join("");
    if (link)
      content = content.replace(
        '<div class="head">',
        '<div class="buttons"><b>' +
          t("Продолжить тест", "Resume quiz") +
          "</b>" +
          link +
          '</div><div class="head">',
      );
  }
  main.innerHTML =
    (storageOK
      ? ""
      : "<p>" +
        t(
          "Сохранение недоступно. Не закрывай вкладку.",
          "Storage unavailable. Keep this tab open.",
        ) +
        "</p>") +
    (view === "home" ? content : '<div class="wrap">' + content + "</div>");
  if (top) window.scrollTo(0, 0);
}
document.addEventListener("click", (e) => {
  let item = e.target.closest("[data-a]");
  if (!item) return;
  let [a, val] = item.dataset.a.split(":"),
    i = Number(val);
  if (["find", "dict", "term"].includes(a)) return popup(a, i);
  if (dialog.open) dialog.close();
  switch (a) {
    case "close":
      return;
    case "pairs":
      return newRound();
    case "left":
      if (!round.done.includes(i)) {
        round.sel = i;
        round.miss = null;
      }
      return render(false);
    case "right":
      if (round.sel === null || round.done.includes(i)) return;
      if (round.sel === i) {
        round.done.push(i);
        if (round.done.length === 4) celebrate();
        round.sel = null;
        round.miss = null;
      } else round.miss = i;
      return render(round.done.length === 4);
    case "en":
    case "ru": {
      let wasOpen = [...main.querySelectorAll("details")].map((x) => x.open);
      L = S.lang = +(a === "en");
      render(false);
      main
        .querySelectorAll("details")
        .forEach((x, i) => (x.open = !!wasOpen[i]));
      return;
    }
    case "marathon":
    case "home":
    case "review":
      view = a;
      break;
    case "mark":
      if (S.marks.includes(i)) S.marks = S.marks.filter((x) => x !== i);
      else S.marks.push(i);
      save();
      if (view === "review") render(false);
      else item.outerHTML = badge(i);
      return;
    case "block":
      return learn(S.pos[i] || ids(i)[0]);
    case "start":
      return learn(S.last || 1);
    case "express":
      return learn(S.quick || 1, true);
    case "switch":
      return learn(n, !fast);
    case "open":
      return learn(i);
    case "num":
      return learn(i, fast);
    case "prev":
      return learn(n - 1, fast);
    case "next":
      if (!S.seen.includes(n)) reward(5);
      add(S.seen, n);
      if (n < +blocks[b][0]) return learn(n + 1, fast);
      if (fast) S.quick = (n % 100) + 1;
      else S.last = (n % 100) + 1;
      S.pos[b] = ids(b)[0];
      expanded = false;
      view = "check";
      break;
    case "recall":
      hide = !hide;
      return render(false);
    case "show":
      expanded = true;
      return render(false);
    case "advance":
      if (n < 100) return learn(n + 1, fast);
      view = "finish";
      break;
    case "relearn":
      return learn(ids(b)[0], fast);
    case "missed":
      return learn(
        ids(b).find((j) => !S.seen.includes(j)),
        fast,
      );
    case "goM":
      return start("M", all);
    case "test":
      return start("B" + i, ids(i));
    case "pick":
      return answer(i);
    case "forward":
      return forward();
    case "resume":
      return start(val, []);
    case "focus":
      return start("F", [4, 6, 11, 17]);
    case "practice":
      return start("R" + Date.now(), [...new Set([...S.errors, ...S.marks])]);
    case "after":
      return learn(ids(i + 1)[0]);
    case "again":
      return start(run, S.result.a);
    case "retry":
      return start("R" + Date.now(), S.result.wrong);
  }
  render();
});
render();

function finish() {
  return (
    title(t("Финиш", "Finish")) +
    '<div class="card center"><div class="big">★ ' +
    S.seen.length +
    " / 100</div><h2>" +
    t("Карточек изучено", "Cards studied") +
    "</h2><p>" +
    t(
      "Закрой конспект и объясни трудные темы вслух. Попробуй вспомнить по одному примеру.",
      "Close your notes and explain difficult topics aloud. Try to recall one example for each.",
    ) +
    '</p><div class="buttons" style="margin-top:20px">' +
    (S.seen.length < 100
      ? btn(
          "open:" + all.find((i) => !S.seen.includes(i)),
          t("К пропущенным", "Skipped cards"),
        )
      : "") +
    btn("marathon", t("Марафон", "Marathon")) +
    btn("review", t("Повторить", "Review"), "btn light") +
    "</div></div>"
  );
}
