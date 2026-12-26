// All cases run in the browser. Each selection starts a new, isolated run.
const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const t = (ru, en) => (root.lang === "ru" ? ru : en);
const model = (name, value) => [name, String(value)];
const scenarios = {
  approval: {
    label: ["Агент", "Agent"],
    title: ["Кто разрешил запись?", "Who approved the edit?"],
    intro: [
      "Агент предлагает изменить отдел. Выбери решение и посмотри, сколько раз вызван исполнитель. Каждый выбор начинает новый опыт в памяти браузера.",
      "An agent proposes a team change. Choose a decision and watch the counter. Every choice starts a fresh in-memory run.",
    ],
    choices: [
      ["Отказать", "Deny"],
      ["Разрешить", "Approve"],
      ["Без ответа", "No decision"],
    ],
    evaluate(i) {
      let team = "Support",
        calls = 0;
      const state = Lab.approval(["deny", "allow", "wait"][i], (next) => {
        calls++;
        team = next;
      });
      const rows = [
        model(t("Предложение", "Proposal"), "Support → Platform"),
        model(t("Вызовов записи", "Write calls"), calls),
        model(t("Итоговый отдел", "Final team"), team),
      ];
      return [
        rows,
        {
          denied: t(
            "Отказ. Исполнитель не запускался, запись не изменилась.",
            "Denied. The writer was never called and the record stayed unchanged.",
          ),
          saved: t(
            "Явное разрешение. Изменена только учебная запись в памяти.",
            "Approved. Only the in-memory example changed.",
          ),
          pending: t(
            "Молчание не означает согласия. Агент ждёт решения.",
            "Silence is not approval. The agent waits for a decision.",
          ),
        }[state],
      ];
    },
  },
  triage: {
    label: ["Заявка", "Support"],
    title: ["Хватит ли данных?", "Enough to reply?"],
    intro: [
      "«После обновления CLI не видит проект». Сравни, что можно предложить пользователю с логом и без него. Это пример на правилах, без вызова модели.",
      "“The CLI can’t find my project after an update.” Compare the evidence with and without a log. This is a rule-based example, not a live model.",
    ],
    choices: [
      ["Только заявка", "Ticket only"],
      ["Есть лог", "With log"],
      ["Другая версия", "Mismatch"],
    ],
    evaluate(i) {
      const evidence = { log: i !== 0, client: [null, 2, 3][i], guide: 2 };
      return [
        [
          model("CLI", evidence.client || "?"),
          model(t("Лог", "Log"), i ? "project not found" : t("Нет", "Missing")),
          model(t("Инструкция", "Guide"), "CLI 2"),
        ],
        {
          ask: t(
            "Сначала запросить версию клиента и текст ошибки без личных данных.",
            "Ask for the client version and an error message with personal data removed.",
          ),
          draft: t(
            "Черновик для проверки инженером: откройте терминал в корне проекта и повторите команду.",
            "Draft for review: open the terminal in the project root and retry the command.",
          ),
          escalate: t(
            "Инструкция для другой версии. Нужна проверка инженера до отправки совета.",
            "The guide covers a different version. Ask an engineer to check before making a recommendation.",
          ),
        }[Lab.triage(evidence)],
      ];
    },
  },
  demo: {
    label: ["Синхронизация", "Directory"],
    title: ["Что изменится?", "What will change?"],
    intro: [
      "Одна запись должна совпадать в двух справочниках. Проверь оба перед записью. В последнем примере второму не хватает обязательного поля.",
      "One record should match across two directories. Preview both before writing. The last example has a missing field in the second directory.",
    ],
    choices: [
      ["Два отличия", "Two changes"],
      ["Повтор", "Retry"],
      ["Совпадают", "In sync"],
      ["Ошибка", "Invalid"],
    ],
    evaluate(i) {
      const next = { id: "017", team: "Platform", title: "Engineer" };
      const a = i === 0 || i === 3 ? { ...next, team: "Support" } : next;
      const b = { ...next, title: ["Analyst", "Analyst", "Engineer", ""][i] };
      const result = Lab.directory([a, b], next);
      const rows = [
        model(t("Цель", "Desired"), next.team + " / " + next.title),
        model("A", a.team + " / " + a.title),
        model("B", b.team + " / " + (b.title || t("пусто", "blank"))),
      ];
      if (result.state === "invalid")
        return [
          rows,
          t(
            "В B нет должности. Весь план остановлен, включая A.",
            "B has no job title. No plan is emitted for either directory.",
          ),
        ];
      if (result.state === "same")
        return [rows, t("Обе записи совпадают. Изменений нет.", "Both records match. No changes.")];
      return [
        rows,
        result.changes
          .map(
            (c) =>
              (c.index ? "B" : "A") +
              " · " +
              (c.field === "team" ? t("отдел", "team") : t("должность", "job title")) +
              ": " +
              c.from +
              " → " +
              c.to,
          )
          .join("\n"),
      ];
    },
  },
  restart: {
    label: ["Облако", "Cloud"],
    title: ["Запускать ВМ?", "Restart the VM?"],
    intro: [
      "Виртуальная машина остановлена. Для решения нужны расписание и причина. Повтор события проверяется только внутри одного учебного запуска.",
      "The VM is stopped. Check the schedule and the reason before acting. Duplicate detection only covers one simulated run.",
    ],
    choices: [
      ["Прерывание", "Interrupted"],
      ["Вне графика", "Off hours"],
      ["Повтор", "Duplicate"],
      ["Неясно", "Unknown"],
    ],
    evaluate(i) {
      const event = { id: "evt-1", wantRunning: i !== 1, reason: i === 3 ? "unknown" : "preempted" };
      const handled = new Set();
      let calls = 0;
      const request = () => {
        calls++;
      };
      if (i === 2) Lab.vm(event, handled, request);
      const state = Lab.vm(event, handled, request);
      return [
        [
          model(t("По расписанию", "Desired state"), event.wantRunning ? "ON" : "OFF"),
          model(t("Событий", "Events received"), i === 2 ? 2 : 1),
          model(t("Запросов запуска", "Start requests"), calls),
        ],
        {
          scheduledStop: t(
            "По расписанию ВМ должна быть выключена. Прерывание не отменяет это решение.",
            "The schedule says off. An interruption does not override that decision.",
          ),
          start: t(
            "Запросить запуск. Фактический старт нужно проверить отдельно.",
            "Request a start. Verify separately that the VM actually starts.",
          ),
          alreadySeen: t(
            "Два одинаковых события, один запрос. Второй вызов пропущен.",
            "Two identical events, one request. Skip the duplicate.",
          ),
          inspect: t(
            "Причина неизвестна. Уточнить её, не запускать ВМ автоматически.",
            "The reason is unknown. Investigate instead of starting the VM automatically.",
          ),
        }[state],
      ];
    },
  },
  guest: {
    label: ["Стенд", "Home lab"],
    title: ["ВМ или LXC?", "VM or LXC?"],
    intro: [
      "Так я выбираю среду в своей лаборатории. Это упрощённая модель, а не универсальное правило. Измени требования к одному сервису.",
      "A simplified model for my lab, not a universal rule. Change the requirements for a single service.",
    ],
    choices: [
      ["Сервис Linux", "Linux service"],
      ["Своё ядро", "Own kernel"],
      ["Другая ОС", "Other OS"],
    ],
    evaluate(i) {
      const req = { linux: i !== 2, kernel: i === 1, trustHost: true };
      return [
        [
          model(t("Гостевая ОС", "Guest OS"), req.linux ? "Linux" : "Windows"),
          model(t("Общее ядро подходит", "Shared kernel OK"), i ? t("Нет", "No") : t("Да", "Yes")),
        ],
        Lab.guest(req) === "lxc"
          ? t(
              "Выбираю LXC: сервис может использовать ядро Linux хоста. Настройку выполнит роль Ansible.",
              "I’d choose LXC: the service can share the host Linux kernel. An Ansible role handles configuration.",
            )
          : req.linux
            ? t(
                "Выбираю ВМ. Так можно загрузить своё ядро Linux, не меняя ядро хоста.",
                "I’d choose a VM so I can boot a different Linux kernel without changing the host.",
              )
            : t(
                "Выбираю ВМ. Windows не может использовать общее ядро Linux в контейнере LXC.",
                "I’d choose a VM. Windows cannot share the Linux kernel of an LXC host.",
              ),
      ];
    },
  },
  sample: {
    label: ["Метрики", "Metrics"],
    title: ["Ноль или нет данных?", "Zero or missing?"],
    intro: [
      "Датчик сообщает размер очереди. Сравни пустую очередь с отсутствием свежего измерения: они требуют разных действий.",
      "A check reports queue length. An empty queue and a missing measurement call for different actions.",
    ],
    choices: [
      ["Пусто", "Empty"],
      ["Есть задачи", "Pending"],
      ["Нет замера", "No sample"],
    ],
    evaluate(i) {
      const value = [0, 8, null][i];
      return [
        [model(t("Последний замер", "Latest sample"), value ?? t("Отсутствует", "Missing"))],
        {
          empty: t(
            "Есть свежий замер: в очереди нет задач.",
            "A current measurement confirms there are no queued jobs.",
          ),
          queued: t(
            "В очереди восемь задач. Сравни со скоростью обработки и возрастом старшей задачи.",
            "Eight jobs are waiting. Check throughput and the age of the oldest job.",
          ),
          missing: t(
            "Состояние очереди неизвестно. Проверь сборщик и доставку метрик, не подставляй ноль.",
            "Queue state is unknown. Check the collector and delivery path instead of substituting zero.",
          ),
        }[Lab.measurement(value)],
      ];
    },
  },
};

const first = document.body.dataset.start;
const pane = $("#bench");
const selected = {};
let active = first;
const txt = (pair) => t(...pair);
function el(tag, content) {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
}
function renderCase() {
  const item = scenarios[active],
    choice = selected[active] ?? 0;
  const [rows, msg] = item.evaluate(choice);
  $("#inputs").replaceChildren(
    ...rows.map(([label, value]) => {
      const row = document.createElement("div");
      row.append(el("dt", label), el("dd", value));
      return row;
    }),
  );
  $("#verdict").textContent = msg;
  $$("#options button").forEach((b, j) => b.setAttribute("aria-pressed", String(choice === j)));
}
function render() {
  const item = scenarios[active];
  $("#task").textContent = txt(item.title);
  $("#question").textContent = txt(item.intro);
  $$("#tabs a").forEach((a) => {
    const id = a.hash.slice(1);
    a.textContent = txt(scenarios[id].label);
    if (id === active) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
  $("#options").replaceChildren(
    ...item.choices.map((v, i) => {
      const b = el("button", txt(v));
      b.onclick = () => {
        selected[active] = i;
        renderCase();
      };
      return b;
    }),
  );
  renderCase();
}
function navigate() {
  const id = location.hash.slice(1);
  if (Object.hasOwn(scenarios, id)) {
    active = id;
    render();
    pane.scrollIntoView({ block: "start" });
  } else {
    const section = document.getElementById(id);
    if (section?.tagName === "DETAILS") {
      section.open = true;
      section.scrollIntoView({ block: "start" });
    }
  }
}
$("#language").onclick = () => {
  root.lang = root.lang === "en" ? "ru" : "en";
  try {
    localStorage.setItem("portfolio-lang", root.lang);
  } catch {}
  render();
};
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (
    a?.hash === location.hash &&
    (Object.hasOwn(scenarios, a.hash.slice(1)) ||
      document.getElementById(a.hash.slice(1))?.tagName === "DETAILS")
  ) {
    e.preventDefault();
    navigate();
  }
});
window.addEventListener("hashchange", navigate);
render();
if (location.hash) document.fonts.ready.then(navigate);
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((items) =>
    items.forEach((item) => {
      if (item.isIntersecting) {
        item.target.classList.add("reveal");
        io.unobserve(item.target);
      }
    }),
  );
  $$("h2,details,.runner").forEach((e) => io.observe(e));
}
