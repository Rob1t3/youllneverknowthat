const progressKey = "snow-signal-v2-progress";
const cluesKey = "snow-signal-v2-clues";
const pages = ["index.html", "cabin.html", "tree.html"];
const puzzles = {
  1: {
    1: {
      cipher: "GUR YVTUG VF ORUVAQ",
      hint: "ROT13: замени каждую букву на букву ровно через 13 позиций в алфавите. Это первая часть сообщения."
    },
    2: {
      cipher: "GUR QBBE",
      hint: "Тот же шифр ROT13. Это вторая часть сообщения; введи последнее слово."
    }
  },
  2: {
    1: {
      cipher: "TkVYVA==",
      hint: "Base64. Расшифруй строку, чтобы получить первое слово инструкции."
    },
    2: {
      cipher: "GIVV",
      hint: "Атбаш: замени каждую букву её зеркальной парой в алфавите (A ↔ Z, B ↔ Y и так далее). Это имя следующей страницы. Замени cabin.html в адресной строке на полученное слово и добавь .html."
    }
  },
  3: {
    1: {
      cipher: "LKEV",
      hint: "Виженер. Чтобы расшифровать, вычти буквы ключа из букв шифра (A = 0, по кругу алфавита). Ключ находится во втором фрагменте."
    },
    2: {
      cipher: "GIVV",
      hint: "Атбаш: замени буквы их зеркальными парами (A ↔ Z). Это ключ к первому фрагменту."
    }
  }
};

const stage = Number(document.body.dataset.stage);
const panel = document.querySelector(".clue-panel");
const status = document.querySelector(".status");
let progress = 0;
let discoveries = [[], [], []];

try {
  progress = Number(localStorage.getItem(progressKey));
  progress = Number.isFinite(progress) ? Math.max(0, Math.min(3, Math.floor(progress))) : 0;
  const saved = JSON.parse(localStorage.getItem(cluesKey) || "[[],[],[]]");
  if (Array.isArray(saved) && saved.length === 3 && saved.every(Array.isArray)) {
    discoveries = saved.map((stageClues) => stageClues.filter((clue) => clue === 1 || clue === 2));
  }
} catch {
  status.textContent = "Не удалось прочитать сохранённый прогресс.";
}

if (stage > progress + 1) {
  window.location.replace(pages[progress]);
}

function saveProgress() {
  try {
    localStorage.setItem(progressKey, String(progress));
    localStorage.setItem(cluesKey, JSON.stringify(discoveries));
    return true;
  } catch {
    status.textContent = "Не удалось сохранить прогресс. Разреши хранение данных для сайта.";
    return false;
  }
}

function showClue(clueNumber) {
  const puzzle = puzzles[stage][clueNumber];
  panel.querySelector(".clue-number").textContent = `ФРАГМЕНТ ${clueNumber} / 2`;
  panel.querySelector(".clue-cipher").textContent = puzzle.cipher;
  panel.querySelector(".clue-hint").textContent = puzzle.hint;
  panel.hidden = false;
}

for (const hotspot of document.querySelectorAll(".hotspot")) {
  const clueNumber = Number(hotspot.dataset.clue);
  hotspot.addEventListener("click", () => {
    showClue(clueNumber);
    if (!discoveries[stage - 1].includes(clueNumber)) {
      discoveries[stage - 1].push(clueNumber);
      if (stage === 2 && discoveries[1].length === 2) {
        progress = Math.max(progress, 2);
      }
      saveProgress();
    }
  });
}

panel?.querySelector(".close-clue").addEventListener("click", () => {
  panel.hidden = true;
});

const form = document.querySelector(".answer-form");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const answer = form.elements.answer.value.trim().toLocaleUpperCase("en-US");

  if (discoveries[stage - 1].length < 2) {
    status.textContent = "На картинке остались неоткрытые фрагменты.";
    return;
  }

  const expected = stage === 1 ? "DOOR" : "STAR";
  if (answer !== expected) {
    status.textContent = "Не подходит.";
    form.elements.answer.focus();
    return;
  }

  progress = Math.max(progress, stage);
  if (!saveProgress()) return;

  if (stage === 3) {
    status.textContent = "Письмо прочитано.";
    form.elements.answer.value = "";
    form.elements.answer.placeholder = "письмо прочитано";
    form.elements.answer.disabled = true;
    return;
  }

  window.location.assign(pages[stage]);
});
