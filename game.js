const progressKey = "snow-signal-progress";
const pages = ["index.html", "cabin.html", "tree.html"];
const stage = Number(document.body.dataset.stage);
const warning = document.querySelector(".storage-warning");
let progress = 0;
let storageAvailable = true;

try {
  const savedProgress = Number(localStorage.getItem(progressKey));
  progress = Number.isFinite(savedProgress)
    ? Math.max(0, Math.min(3, Math.floor(savedProgress)))
    : 0;
} catch {
  storageAvailable = false;
  warning.hidden = false;
}

if (stage > progress + 1) {
  window.location.replace(pages[progress]);
}

for (const link of document.querySelectorAll("[data-stage-link]")) {
  const targetStage = Number(link.dataset.stageLink);
  if (targetStage > progress + 1) {
    link.classList.add("locked");
    link.setAttribute("aria-disabled", "true");
    link.addEventListener("click", (event) => event.preventDefault());
  } else {
    link.classList.remove("locked");
    link.removeAttribute("aria-disabled");
  }
}

for (const form of document.querySelectorAll(".answer-form")) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = form.elements.answer;
    const feedback = form.querySelector(".feedback");
    const answer = input.value.trim().toLocaleUpperCase("en-US");

    if (answer !== form.dataset.answer) {
      feedback.textContent = "Пока не подходит. Проверь подсказку и попробуй ещё раз.";
      feedback.classList.remove("success");
      input.focus();
      return;
    }

    if (!storageAvailable) {
      feedback.textContent = "Не удалось сохранить прогресс. Разреши хранение данных сайта и обнови страницу.";
      return;
    }

    feedback.classList.add("success");
    feedback.textContent = "Верно!";
    const solvedStage = Number(document.body.dataset.stage);
    try {
      localStorage.setItem(progressKey, String(Math.max(progress, solvedStage)));
    } catch {
      storageAvailable = false;
      warning.hidden = false;
      feedback.classList.remove("success");
      feedback.textContent = "Не удалось сохранить прогресс. Разреши хранение данных сайта и попробуй ещё раз.";
      return;
    }

    if (form.dataset.finish === "true") {
      form.hidden = true;
      form.nextElementSibling.hidden = false;
      return;
    }

    window.location.assign(pages[solvedStage]);
  });
}
