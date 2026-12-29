for (const form of document.querySelectorAll(".answer-form")) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = form.elements.answer;
    const feedback = form.querySelector(".feedback");
    const answer = input.value.trim().toLocaleUpperCase("en-US");

    if (answer !== form.dataset.answer) {
      feedback.textContent = "Не сходится. Проверь порядок слоёв и попробуй ещё раз.";
      feedback.classList.remove("success");
      input.focus();
      return;
    }

    feedback.classList.add("success");
    if (form.dataset.finish === "true") {
      feedback.textContent = "Ключ принят. Архив закрыт.";
      form.hidden = true;
      form.nextElementSibling.hidden = false;
      return;
    }

    feedback.textContent = "Ключ принят. Открываю следующую сцену…";
    window.location.assign(form.dataset.next);
  });
}
