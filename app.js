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
const xp = () =>
  S.seen.length * 5 +
  S.wins.length * 10 +
  5 * (S.linkStars[0].length + S.linkStars[1].length);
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
    btn("linkMenu", icon("grid") + linkLabel(), "chip") +
    btn("find", icon("search") + t("Найти вопрос", "Find question"), "jump") +
    "</div>" +
    '</div><div class="grid">' +
    list +
    '</div><div class="head">' +
    btn(
      "pairs",
      icon("star") + t("Термины и определения", "Terms and definitions"),
      "btn light",
    ) +
    btn(
      "review",
      t("Повторить сложные вопросы", "Review difficult questions"),
      "btn light",
    ) +
    "</div><footer>" +
    t(
      "За карточку +5 XP, за новую пару +5 XP, за первое верное решение +10 XP. Прогресс хранится в этом браузере.",
      "Earn 5 XP per card or new pair and 10 XP per first correct solution. Progress stays in this browser.",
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
    linkBtn(b) +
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
    linkBtn(b) +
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

const brief = [
  [
    "Система правил изменения и сочетания слов для передачи смысла.",
    "The system for changing and combining words to express meaning.",
  ],
  [
    "Строение слова или конструкции, например am/is/are + глагол с -ing.",
    "The structure of a word or pattern, such as am/is/are + verb-ing.",
  ],
  [
    "Значение конструкции в контексте, например договорённость на завтра.",
    "What a structure expresses in context, such as a future arrangement.",
  ],
  [
    "Дать контекст, разобрать значение, форму и произношение, перейти к самостоятельной речи.",
    "Set a context, teach meaning, form and pronunciation, then move to independent use.",
  ],
  [
    "Словарный состав языка, включая отдельные слова и целые выражения.",
    "The vocabulary of a language, including words and chunks.",
  ],
  [
    "Прямое и переносное значение, а также коннотации — дополнительные ассоциации.",
    "Literal and figurative meanings plus connotations, the extra associations.",
  ],
  [
    "Привычное сочетание, постоянный состав и небуквальный смысл целой фразы соответственно.",
    "A typical pairing, fixed wording and a non-literal meaning of the whole phrase, respectively.",
  ],
  [
    "Сходство слов разных языков, совпадение звучания или формы, а также различия между вариантами языка.",
    "Cross-language lookalikes, shared sounds or forms, and differences between language varieties.",
  ],
  [
    "Изучать слово в сочетаниях, отрабатывать произношение и написание, возвращаться к нему по памяти.",
    "Teach words in combinations, practise sound and spelling, then retrieve them later.",
  ],
  [
    "Наука о звуковой системе языка, фонемах, ударении, ритме и интонации.",
    "The study of a language’s sound system, phonemes, stress, rhythm and intonation.",
  ],
  [
    "Звуки связываются, уподобляются соседним или выпадают. Бывают слабые формы слов.",
    "Sounds link, become more alike or disappear. Some words have weak forms.",
  ],
  [
    "Движение высоты голоса, передающее отношение и намерение.",
    "Pitch movements that convey attitude and intention.",
  ],
  [
    "Сначала научить слышать различие звуков, затем произносить их в понятной речи.",
    "Train learners to hear a sound contrast and then produce it in intelligible speech.",
  ],
  [
    "Коммуникативная цель реплики, например приглашение или просьба.",
    "The communicative purpose of an utterance, such as inviting or requesting.",
  ],
  [
    "Конкретное выражение для реализации намерения, например Sorry для извинения.",
    "An actual phrase that conveys a purpose, such as Sorry for apologising.",
  ],
  [
    "Соответствие языка ситуации, цели и отношениям между людьми.",
    "How well language fits the situation, purpose and relationship.",
  ],
  [
    "Сравнить способы выразить одно намерение и разыграть его с разными собеседниками.",
    "Compare ways to express one purpose and role-play it with different listeners.",
  ],
  [
    "Читатель воспринимает письменное сообщение и активно восстанавливает его смысл.",
    "The reader receives a written message and actively constructs meaning.",
  ],
  [
    "Связная речь в контексте. Важны логика идей и языковые связи.",
    "Language in use, including the logic of ideas and the links between them.",
  ],
  [
    "Читать ради общего смысла, отдельных фактов или деталей, делать выводы по контексту.",
    "Skim, scan, read for detail and infer from context.",
  ],
  [
    "Например, письмо, реклама, рассказ или рецепт. У каждого своя цель и структура.",
    "Examples include an email, advert, story and recipe. Each has a purpose and structure.",
  ],
  [
    "Прогноз по заголовку, чтение ради сути и деталей, обсуждение текста.",
    "Predict from a title, read for gist and detail, then discuss the text.",
  ],
  [
    "Создание письменного сообщения для определённого читателя и с конкретной целью.",
    "Producing a written message for a particular reader and purpose.",
  ],
  [
    "Орфография, пунктуация, выбор слов, грамматика, организация абзацев и стиль.",
    "Spelling, punctuation, word choice, grammar, paragraphing and style.",
  ],
  [
    "Собрать идеи, составить план, написать черновик, отредактировать и вычитать.",
    "Brainstorm, plan, draft, revise, edit and proofread.",
  ],
  [
    "Определить адресата, разобрать образец, дать отзыв на черновик и время на правку.",
    "Set an audience, analyse a model, give draft feedback and allow time for revision.",
  ],
  [
    "Восприятие и понимание звучащей речи с опорой на контекст и знания.",
    "Receiving and interpreting spoken language using context and prior knowledge.",
  ],
  [
    "Паузы и повторы в разговоре, планирование и пунктуация в тексте.",
    "Hesitations and repetition in conversation, planning and punctuation in text.",
  ],
  [
    "Уловить тему и факты на слух, предугадать продолжение, распознать отношение по тону.",
    "Listen for gist and facts, predict what comes next and infer attitude from tone.",
  ],
  [
    "Перед записью дать цель, затем слушать ради сути и деталей и обсудить услышанное.",
    "Set a task before playing the recording, listen for gist and details, then discuss.",
  ],
  [
    "Устное выражение мыслей с помощью слов, грамматики, звуков и интонации.",
    "Producing an oral message using words, grammar, sounds and intonation.",
  ],
  [
    "По очереди брать слово, уточнять, проявлять интерес и исправлять себя.",
    "Take turns, clarify, show interest and repair speech.",
  ],
  [
    "Плавность речи, соблюдение норм и соответствие ситуации — три разных критерия.",
    "Flow of speech, correct language and suitability for the situation are distinct criteria.",
  ],
  [
    "Дать цель разговора и время на подготовку, организовать пары, позже обсудить ошибки.",
    "Set a reason to speak, allow preparation, use pairs and give delayed feedback.",
  ],
  [
    "Показывают, что ученик уже понял и над чем ещё нужно работать.",
    "They reveal what a learner understands and what still needs work.",
  ],
  [
    "Перенос из первого языка, сверхобобщение, нехватка знаний, спешка или усталость.",
    "First-language transfer, overgeneralisation, gaps, time pressure or fatigue.",
  ],
  [
    "Отличить оговорку от пробела, дать шанс исправиться и учесть цель задания.",
    "Distinguish a slip from a gap, invite self-repair and consider the task aim.",
  ],
  [
    "Система представлений о том, как устроен язык и как его осваивают.",
    "A set of beliefs about language and how people learn it.",
  ],
  [
    "Перевод, аудиолингвальный и коммуникативный подходы, обучение через задачи и движения.",
    "Grammar-translation, audio-lingual and communicative methods, tasks and physical response.",
  ],
  [
    "Осознанное сочетание методов под конкретные цели и потребности.",
    "A purposeful blend of methods for particular needs and aims.",
  ],
  [
    "Одни приёмы знакомят с новым языковым материалом, другие готовят класс к теме.",
    "Some techniques introduce new language, others prepare the class for the topic.",
  ],
  [
    "Предметы, картинки, диалог, прямое объяснение или самостоятельный вывод правила.",
    "Objects, visuals, dialogue, direct explanation or guided rule discovery.",
  ],
  [
    "Разминка, ввод в тему, игра на знакомство.",
    "A warmer, a lead-in or an icebreaker.",
  ],
  [
    "Тренировка отрабатывает навык, а коммуникативная задача ведёт к конкретному результату.",
    "Practice develops a skill, while a communicative task leads to an outcome.",
  ],
  [
    "От точного образца через подсказки к самостоятельному выбору языка.",
    "From a fixed model through prompts to independent language choice.",
  ],
  [
    "Вид задаёт цель проверки, а задание — действие ученика, например интервью или эссе.",
    "A type describes the assessment purpose, a task is what learners do, such as an interview or essay.",
  ],
  [
    "Для распределения по уровням, измерения прогресса и подтверждения достижений по критериям.",
    "To place learners, measure progress and certify achievement using planned criteria.",
  ],
  [
    "Чтобы в ходе обычной работы заметить трудности и сразу изменить обучение.",
    "To notice difficulties during everyday work and adapt teaching immediately.",
  ],
  [
    "Выполнение задачи, беглость, точность, словарь, взаимодействие или организация текста.",
    "Task achievement, fluency, accuracy, vocabulary, interaction or text organisation.",
  ],
  [
    "Валидность, надёжность, справедливость, практичность и полезный отзыв.",
    "Validity, reliability, fairness, practicality and useful feedback.",
  ],
  [
    "Сопоставить программу и потребности с текущими умениями, сформулировать наблюдаемый результат.",
    "Compare the syllabus and needs with current abilities and set an observable outcome.",
  ],
  [
    "Главный результат ученика, поддерживающий навык и улучшение работы самого учителя.",
    "The learner outcome, a supporting skill and an improvement in the teacher’s own practice.",
  ],
  [
    "Документ, определяющий содержание курса и часто порядок его изучения.",
    "A document outlining course content and often its sequence.",
  ],
  [
    "Найти в плане сведения о классе, целях, этапах, времени, действиях и проверке.",
    "Identify class details, aims, stages, timing, actions and checks in the plan.",
  ],
  [
    "Цели и ход работы нужны всегда. Отдельный тест, новый материал и домашнее задание зависят от урока.",
    "Aims and procedures are essential. A separate test, new material and homework depend on the lesson.",
  ],
  [
    "Строить урок от результата, в серии связывать занятия и возвращаться к пройденному.",
    "Plan backwards from an outcome and connect lessons by recycling earlier work.",
  ],
  [
    "Связать этапы, подобрать темп, предвидеть трудности и оставить время на обратную связь.",
    "Link stages, set the pace, anticipate difficulties and allow feedback time.",
  ],
  [
    "Подобрать действие под проверяемое умение, например диалог для проверки просьбы.",
    "Match the performance to the target skill, such as a dialogue to assess requests.",
  ],
  [
    "Проверить понятность инструкции, единство шкалы, время и отсутствие лишних требований.",
    "Check instructions, consistent scoring, timing and unnecessary demands on other skills.",
  ],
  [
    "Уточнить вопрос, выбрать словарь, справочник или корпус и найти подходящий пример.",
    "Define the query, choose a dictionary, reference or corpus, then find a suitable example.",
  ],
  [
    "Для проверки языковых фактов, подготовки объяснений и самостоятельности учеников.",
    "To verify language facts, prepare explanations and promote learner independence.",
  ],
  [
    "Проверить надёжность источника, актуальность, пометы и нужное значение в контексте.",
    "Check source reliability, currency, usage labels and the relevant sense in context.",
  ],
  [
    "Сопоставить учебник с программой, изменить порядок, заменить или пропустить упражнения.",
    "Compare the coursebook with the syllabus, adapt the order, replace or omit exercises.",
  ],
  [
    "Подходит ли материал по возрасту и уровню? Всем ли понятна задача? Хватит ли ресурсов?",
    "Does it suit the age and level? Is the task clear to everyone? Are resources sufficient?",
  ],
  [
    "Отбирать точные, доступные всем и посильно сложные материалы, проверять их пользу после урока.",
    "Select accurate, inclusive, suitably challenging materials and evaluate them after use.",
  ],
  [
    "Выявить пробел в учебнике, подобрать дополнение, адаптировать и проверить результат.",
    "Identify a coursebook gap, choose a supplement, adapt it and check the outcome.",
  ],
  [
    "Чтобы добавить практику, разнообразие, поддержку, усложнение или живую речь.",
    "To add practice, variety, support, challenge or authentic language.",
  ],
  [
    "Видео даёт контекст, но бывает быстрым. Игры вовлекают, но требуют времени.",
    "Video gives context but can be fast. Games engage learners but take time.",
  ],
  [
    "Соотнести дополнение с этапом урока, уровнем и временем, продумать оборудование и запасной вариант.",
    "Fit the supplement to the stage, level and time, and plan equipment and a backup.",
  ],
  [
    "Выбрать инструмент по функции — доску для схемы, предмет для показа, аудио для произношения.",
    "Choose a tool for its function, such as a board for patterns, an object to demonstrate or audio to model speech.",
  ],
  [
    "Введение, отработка, развитие речевых умений, повторение или проверка прогресса.",
    "Presentation, practice, skills development, revision or checking progress.",
  ],
  [
    "Объяснить и показать задание, проверить инструкцию, дать время, наблюдать и обсудить итог.",
    "Explain and model the task, check instructions, set time, monitor and give feedback.",
  ],
  [
    "Подбирать лексику, тон и темп учительской речи под задачу и уровень класса.",
    "Adapt teacher vocabulary, tone and speed to the purpose and class level.",
  ],
  [
    "«Работайте в парах» организует, «Как это называется?» помогает вспомнить слово.",
    "“Work in pairs” organises learners. “What do we call this?” elicits a word.",
  ],
  [
    "Говорить доступно, оставлять время подумать и проверять смысл конкретными вопросами.",
    "Use accessible teacher talk, allow thinking time and check meaning with specific questions.",
  ],
  [
    "По словам, тону и ситуации на уроке определить, чего хочет ученик.",
    "Use wording, tone and the lesson context to identify the learner’s intention.",
  ],
  [
    "В начале уточняют задание, в парах предлагают идеи, в конце сообщают результат.",
    "Clarify the task at the start, suggest ideas in pairs and report at the end.",
  ],
  [
    "Одна форма может выражать разные намерения, например сообщение или косвенную просьбу.",
    "One form can serve different purposes, such as a statement or an indirect request.",
  ],
  [
    "Определить область ошибки, её повторяемость и влияние на понимание.",
    "Identify the language area, recurrence and impact on communication.",
  ],
  [
    "Грамматические, лексические, произносительные, орфографические и стилистические.",
    "Grammar, vocabulary, pronunciation, spelling and register mistakes.",
  ],
  [
    "Разделить описание ошибки и гипотезу о причине, проверить возможность самокоррекции.",
    "Separate the observed problem from a suspected cause and check for self-repair.",
  ],
  [
    "Дать сигнал, паузу, подсказку или образец и предложить попробовать ещё раз.",
    "Signal, pause, cue or model the form, then invite another attempt.",
  ],
  [
    "При тренировке подсказать сразу, при свободной речи позже, на письме использовать коды.",
    "Prompt immediately in accuracy work, delay during fluency, use codes in writing.",
  ],
  [
    "Желание учиться и готовность продолжать прикладывать усилия.",
    "The desire to learn and willingness to sustain effort.",
  ],
  [
    "Интерес, награда, практическая цель или стремление войти в языковое сообщество.",
    "Interest, a reward, a practical goal or a wish to join a language community.",
  ],
  [
    "Контакт с живым языком и краткое внимание к форме во время общения.",
    "Encountering language in use and briefly noticing a form during communication.",
  ],
  [
    "Первый язык обычно усваивается с детства, дополнительный можно осваивать и через объяснения.",
    "A first language usually develops from childhood. Another language can also involve explicit instruction.",
  ],
  [
    "Возраст, мотивация, опыт, уверенность, языковой фон и предпочтения ученика.",
    "Learner age, motivation, experience, confidence, language background and preferences.",
  ],
  [
    "Цель помогает заниматься регулярно, опыт влияет на уверенность, возраст — на выбор способов учёбы.",
    "Goals support persistence, experience shapes confidence and age influences learning strategies.",
  ],
  [
    "Личные и учебные потребности, а также задачи будущего использования языка.",
    "Personal and learning needs plus future uses of the language.",
  ],
  [
    "Застенчивому ученику — репетиция в паре, будущему сотруднику отеля — сценка с гостем.",
    "Pair rehearsal for a shy learner and a guest check-in for future hotel staff.",
  ],
  [
    "Спросить о целях, сопоставить с наблюдениями, определить приоритеты и пересматривать их.",
    "Ask about goals, compare with observation, prioritise and reassess over time.",
  ],
  [
    "Разные способы поддержки учеников в зависимости от этапа и цели урока.",
    "Different ways of supporting learners according to lesson stage and aim.",
  ],
  [
    "Организатор, образец, наблюдатель, помощник, консультант и эксперт.",
    "Organiser, model, monitor, prompter, resource and assessor.",
  ],
  [
    "Выбор между индивидуальной, парной, групповой и общей работой.",
    "Choosing individual, pair, group or whole-class work.",
  ],
  [
    "Цель, размер класса, уровень, уверенность, отношения и рассадку.",
    "Aim, class size, ability, confidence, relationships and seating.",
  ],
  [
    "Менять партнёров, распределять роли и следить за участием каждого.",
    "Rotate partners, assign roles and monitor everyone’s contribution.",
  ],
  [
    "Информация о том, что получилось и что ещё можно улучшить.",
    "Information about what went well and what can improve.",
  ],
  [
    "Связать отзыв с целью, назвать сильную сторону и дать время применить совет.",
    "Link comments to the aim, name a strength and allow time to act.",
  ],
  [
    "«Твоя позиция ясна. Добавь один пример в поддержку своего мнения».",
    "“Your opinion is clear. Add an example to support it.”",
  ],
];
S.linkGames ||= {};
S.linkMode ||= 0;
S.linkStars ||= [[], []];
let gameKey = "";
function linkLabel() {
  return t("Создай пару", "Make a pair");
}
function linkBtn(i) {
  return btn("linkUnit:" + i, icon("grid") + linkLabel(), "chip");
}
function linkSelector() {
  const m = S.linkMode;
  const select = (index, label) =>
    btn("linkFormat:" + index, label, m === index ? "active" : "");
  const unit = (k) => {
    const list = k === 20 ? all : ids(k);
    const g = S.linkGames[m + "-" + k];
    const count = g ? g.matched.length : 0;
    const completed = count === list.length;
    return (
      '<button class="item unit-link" data-a="linkStart:' +
      k +
      '"><span><b>' +
      (k === 20
        ? t("Все 100 вопросов", "All 100 questions")
        : k + 1 + ". " + name(k)) +
      "</b><br><small>" +
      (k === 20
        ? t("Вперемешку", "Shuffled")
        : "№ " + list[0] + "–" + list.at(-1)) +
      " · " +
      (completed
        ? t("Пройти заново", "Play again")
        : count
          ? t("Продолжить", "Resume")
          : t("Начать", "Start")) +
      '</small></span><span class="chip">' +
      (completed ? "✓ " : "") +
      how(count, list.length) +
      icon("right") +
      "</span></button>"
    );
  };
  return (
    title(t("Игра на память", "Memory game")) +
    "<h2>" +
    linkLabel() +
    '</h2><div class="tabs formats">' +
    select(0, t("Вопрос и ответ", "Question & answer")) +
    select(1, t("Ситуация и решение", "Scenario & solution")) +
    '</div><p class="sub">' +
    t(
      "Выбери тему или все вопросы. Выбирай по карточке из каждого столбца.",
      "Choose a unit or all questions. Pick one card in each column.",
    ) +
    '</p><div class="card linklist">' +
    unit(20) +
    blocks.map((_, k) => unit(k)).join("") +
    "</div>" +
    btn(
      "pairs",
      t("Термины и определения", "Terms and definitions"),
      "btn light",
    )
  );
}
function createLinkGame(k, force = false) {
  gameKey = S.linkMode + "-" + k;
  const prev = S.linkGames[gameKey];
  if (force || !prev || prev.matched.length === prev.total) {
    const numbers = shuffle(k === 20 ? all : ids(k)),
      total = numbers.length;
    const rounds = [];
    while (numbers.length) {
      const size = Math.ceil(numbers.length / Math.ceil(numbers.length / 4));
      const left = numbers.splice(0, size);
      let right = shuffle(left);
      if (right.every((v, i) => left[i] === v)) right.push(right.shift());
      rounds.push({ left, right });
    }
    S.linkGames[gameKey] = {
      k,
      total,
      rounds,
      idx: 0,
      matched: [],
      mistakes: [],
      active: null,
      bad: null,
    };
  }
  view = "links";
  render();
}
function chooseLink(side, num) {
  const g = S.linkGames[gameKey],
    r = g.rounds[g.idx];
  if (!r[side].includes(num) || g.matched.includes(num)) return;
  const prev = g.active;
  g.bad = null;
  if (!prev || prev.side === side) {
    g.active = prev?.num === num ? null : { side, num };
  } else if (prev.num === num) {
    g.matched.push(num);
    g.active = null;
    if (!S.linkStars[S.linkMode].includes(num)) {
      add(S.linkStars[S.linkMode], num);
      reward(5);
    }
    if (g.matched.length === g.total) celebrate();
  } else {
    g.bad = { side, num };
    add(g.mistakes, side === "left" ? num : prev.num);
  }
  render(false);
  if (r.left.every((v) => g.matched.includes(v)))
    $(".roundEnd").scrollIntoView({ block: "nearest" });
}
function links() {
  const g = S.linkGames[gameKey],
    r = g.rounds[g.idx],
    m = S.linkMode;
  const done = r.left.every((v) => g.matched.includes(v)),
    finished = g.matched.length === g.total;
  const cell = (side, j) => {
    const left = side === "left",
      matched = g.matched.includes(j),
      selected = g.active?.side === side && g.active.num === j,
      wrong = g.bad?.side === side && g.bad.num === j;
    const q = question(j);
    const value = left ? q[m ? 2 : 0] : m ? q[3] : brief[j - 1][L];
    return (
      '<button class="connect ' +
      (matched ? "green" : selected ? "sel" : wrong ? "red" : "") +
      '" data-a="pair' +
      side +
      ":" +
      j +
      '" ' +
      (matched ? "disabled" : "") +
      ' aria-pressed="' +
      selected +
      '">' +
      (matched ? "✓ " : wrong ? "× " : "") +
      (left ? "<b>№ " + j + " </b>" : "") +
      value +
      "</button>"
    );
  };
  const info = done
    ? t("Раунд пройден!", "Round complete!")
    : g.bad
      ? t("Не совпало. Попробуй ещё раз.", "Not a match. Try again.")
      : g.active
        ? g.active.side === "left"
          ? t("Выбери справа", "Pick on the right")
          : t("Выбери слева", "Pick on the left")
        : t("Выбери две связанные карточки", "Match two related cards");
  const details = r.left
    .map((j) => {
      const q = question(j);
      return (
        "<details><summary>№ " +
        j +
        " · " +
        q[0] +
        "</summary><p>" +
        q[1] +
        "</p>" +
        demo(q) +
        badge(j) +
        "</details>"
      );
    })
    .join("");
  const summary = done
    ? '<section class="roundEnd card"><div class="tag">' +
      (finished ? t("Все пары собраны!", "All pairs matched!") : info) +
      "</div><h3>" +
      t("С первой попытки", "First try") +
      " · " +
      (g.matched.length -
        g.mistakes.filter((j) => g.matched.includes(j)).length) +
      " / " +
      g.matched.length +
      '</h3><div class="buttons">' +
      (finished
        ? (g.k < 19
            ? btn("linkStart:" + (g.k + 1), t("Следующая тема", "Next topic"))
            : "") +
          btn("linkStart:" + g.k, t("Ещё раз", "Play again"), "btn light") +
          btn("linkMenu", t("Все темы", "All units"), "btn light")
        : btn("linkNext", t("Следующий раунд", "Next round") + icon("right"))) +
      (finished && g.mistakes.length
        ? btn(
            "linkRetry",
            t("Тест по ошибкам", "Quiz mistakes") + " · " + g.mistakes.length,
            "btn light",
          )
        : "") +
      '</div><p class="sub">' +
      t(
        "Открой вопрос для полного разбора.",
        "Open a question for the full explanation.",
      ) +
      "</p>" +
      details +
      "</section>"
    : "";
  return (
    '<div class="row">' +
    btn("linkMenu", "← " + linkLabel(), "back") +
    '<b class="tag">' +
    (m
      ? t("Ситуация и решение", "Scenario & solution")
      : t("Вопрос и ответ", "Question & answer")) +
    '</b></div><div class="head"><h2>' +
    (g.k === 20 ? t("Все вопросы", "All questions") : name(g.k)) +
    "</h2><b>" +
    how(g.matched.length, g.total) +
    "</b></div>" +
    bar(g.matched.length, g.total) +
    '<div class="row pairStatus"><b>' +
    t("Раунд ", "Round ") +
    how(g.idx + 1, g.rounds.length) +
    '</b><span role="status" class="' +
    (g.bad ? "warning" : "") +
    '">' +
    info +
    '</span></div><div class="linkboard">' +
    r.left.map((j, i) => cell("left", j) + cell("right", r.right[i])).join("") +
    "</div>" +
    summary +
    '<div class="head">' +
    btn("linkMenu", t("Сменить тему", "Switch topic"), "chip") +
    (g.k < 20
      ? btn("block:" + g.k, t("Изучить тему", "Study unit"), "chip")
      : "") +
    "</div>"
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
        icon("star") + t("Термины и определения", "Terms and definitions"),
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
    links,
    linkSelector,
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
    case "linkMenu":
      view = "linkSelector";
      break;
    case "linkFormat":
      S.linkMode = i;
      return render(false);
    case "linkStart":
      return createLinkGame(i);
    case "linkUnit":
      S.linkMode = 0;
      return createLinkGame(i);
    case "pairleft":
      return chooseLink("left", i);
    case "pairright":
      return chooseLink("right", i);
    case "linkNext": {
      const g = S.linkGames[gameKey];
      if (g.idx < g.rounds.length - 1) g.idx++;
      break;
    }
    case "linkRetry":
      return start("R" + Date.now(), S.linkGames[gameKey].mistakes);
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
