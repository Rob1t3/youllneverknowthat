const progressKey = "snow-signal-v3-progress";
const cluesKey = "snow-signal-v3-clues";
const pages = ["index.html", "cabin.html", "tree.html"];
const FINAL_REDIRECT_URL = "https://drive.google.com/drive/folders/14kFkS6mNQUpWtnFlXexjukLfTnz1xS5P"; // <<< ВСТАВЬТЕ СЮДА ССЫЛКУ ПОСЛЕ ПОСЛЕДНЕГО ЭТАПА
const puzzles = {
  1: {
    1: {
      cipher: "GUR",
      hint: "Сокрыто за тринадцатью ртами."
    },
    2: {
      cipher: "YVTUG",
      hint: "Свет тоже прячется за тринадцатью ртами."
    },
    3: {
      cipher: "VF",
      hint: "Два знака. Между светом и тем, что за ним."
    },
    4: {
      cipher: "ORUVAQ",
      hint: "Ещё одно слово из-за тринадцати ртов."
    },
    5: {
      cipher: "GUR QBBE",
      hint: "Последний осколок фразы. Собери все части по порядку и введи целиком."
    }
  },
  2: {
    1: {
      cipher: "TkVYVA==",
      hint: "Шестьдесят четыре знака сплелись в одну запись. Верни им прежний вид, чтобы прочесть первое слово."
    },
    2: {
      cipher: "SDJH",
      hint: "Три шага вперёд по алфавиту спрятали второе слово."
    },
    3: {
      cipher: "01001001 01010011",
      hint: "Восемь лампочек на букву. Переведи двоичную запись в текст."
    },
    4: {
      cipher: "GIVV",
      hint: "Алфавит смотрит в зеркало: начало встречает конец. Это имя следующей сцены."
    },
    5: {
      cipher: ".UGZY",
      hint: "Поверни буквы на половину алфавита; точка останется на месте. Приставь этот фрагмент к имени страницы и введи всю фразу."
    }
  },
  3: {
    1: {
      cipher: "GSV",
      hint: "Алфавит складывается пополам: первая буква встречает последнюю, вторая — предпоследнюю."
    },
    2: {
      cipher: "QU5TV0VS",
      hint: "Шестьдесят четыре знака. Разверни эту запись, чтобы увидеть искомое слово."
    },
    3: {
      cipher: "LV",
      hint: "Три шага назад — и появится связка между словами."
    },
    4: {
      cipher: "VWDU",
      hint: "Три шага назад — и появится то, что ищут на ёлке."
    },
    5: {
      cipher: "01000101 01001110 01010100 01000101 01010010",
      hint: "Пять букв, записанных восемью лампочками каждая."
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
    discoveries = saved.map((stageClues) => stageClues.filter((clue) => Number.isInteger(clue) && clue >= 1 && clue <= 5));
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
  panel.querySelector(".clue-number").textContent = `ФРАГМЕНТ ${clueNumber} / 5`;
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
      if (stage === 2 && discoveries[1].length === 5) {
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

  if (discoveries[stage - 1].length < 5) {
    status.textContent = "На картинке остались неоткрытые фрагменты.";
    return;
  }

  const expected = {
    1: "THELIGHTISBEHINDTHEDOOR",
    2: "NEXTPAGEISTREEHTML",
    3: "STAR"
  }[stage];
  if (answer !== expected) {
    status.textContent = "Не подходит.";
    form.elements.answer.focus();
    return;
  }

  progress = Math.max(progress, stage);
  if (!saveProgress()) return;

  if (stage === 3) {
    if (!FINAL_REDIRECT_URL.trim()) {
      status.textContent = "Код принят. Добавьте ссылку в game.js, чтобы завершить переход.";
      return;
    }

    status.textContent = "Письмо прочитано.";
    window.location.assign(FINAL_REDIRECT_URL);
    return;
  }

  window.location.assign(pages[stage]);
});
