const progressKey = "snow-signal-v2-progress";
const cluesKey = "snow-signal-v2-clues";
const pages = ["index.html", "cabin.html", "tree.html"];
const puzzles = {
  1: {
    1: {
      cipher: "GUR YVTUG VF ORUVAQ",
      hint: "Сокрыто за тринадцатью ртами."
    },
    2: {
      cipher: "GUR QBBE",
      hint: "Те же тринадцать ртов. Сложи оба фрагмента; в поле можно ввести всё послание целиком."
    }
  },
  2: {
    1: {
      cipher: "TkVYVA==",
      hint: "Шестьдесят четыре знака сплелись в одну запись. Верни им прежний вид, чтобы прочесть первое слово."
    },
    2: {
      cipher: "GIVV",
      hint: "Алфавит смотрит в зеркало: начало встречает конец. Это имя следующей сцены. Замени cabin.html в адресе на полученное слово и добавь .html."
    }
  },
  3: {
    1: {
      cipher: "LKEV",
      hint: "Ключ спрятан в другом фрагменте. Пусть его буквы зададут шаги назад."
    },
    2: {
      cipher: "GIVV",
      hint: "Алфавит складывается пополам: первая буква встречает последнюю, вторая — предпоследнюю."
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
  const answer = form.elements.answer.value.trim().toLocaleUpperCase("en-US").replace(/[^A-Z]/g, "");

  if (discoveries[stage - 1].length < 2) {
    status.textContent = "На картинке остались неоткрытые фрагменты.";
    return;
  }

  const expected = stage === 1 ? ["DOOR", "THELIGHTISBEHINDTHEDOOR"] : ["STAR"];
  if (!expected.includes(answer)) {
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
