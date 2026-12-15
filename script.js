// ===== Блокировка средств разработчика =====
document.addEventListener("keydown", (событие) => {
  const заблокировано =
    событие.key === "F12" ||
    (событие.ctrlKey && событие.shiftKey && ["I", "J", "C", "i", "j", "c"].includes(событие.key)) ||
    (событие.ctrlKey && ["U", "u", "S", "s"].includes(событие.key));

  if (заблокировано) {
    событие.preventDefault();
    return false;
  }
});

document.addEventListener("contextmenu", (событие) => {
  событие.preventDefault();
  return false;
});

// ===== Вступление: созвездия, орбиты, вспышка =====
const интро = document.getElementById("интро");

// Заголовок по буквам: СИММЕТ · РИЯ
(function построитьЗаголовок() {
  const заголовок = document.getElementById("интро-заголовок");
  const части = [["С", "И", "М", "М", "Е", "Т"], null, ["Р", "И", "Я"]];
  let задержка = 350;
  части.forEach((часть) => {
    if (часть === null) {
      const разделитель = document.createElement("span");
      разделитель.className = "черта";
      заголовок.appendChild(разделитель);
      return;
    }
    часть.forEach((буква) => {
      const элемент = document.createElement("span");
      элемент.className = "буква";
      элемент.textContent = буква;
      элемент.style.animationDelay = задержка + "ms";
      задержка += 110;
      заголовок.appendChild(элемент);
    });
  });
})();

// Лёгкий 3D-наклон заголовка за курсором
const интроЗаголовок = document.getElementById("интро-заголовок");
интро.addEventListener("mousemove", (событие) => {
  if (интро.classList.contains("скрыто")) return;
  const х = (событие.clientX / window.innerWidth - 0.5) * 2;
  const у = (событие.clientY / window.innerHeight - 0.5) * 2;
  интроЗаголовок.style.transform = "rotateY(" + х * 6 + "deg) rotateX(" + у * -4 + "deg)";
});

// ===== Живые созвездия: вступление + фон всего сайта =====
const небо = document.getElementById("небо");
const перо = небо.getContext("2d");
const фонСцена = document.getElementById("фон-сцена");
const пероФон = фонСцена.getContext("2d");

function создатьТочки(канвас, плотность, максимум) {
  const список = [];
  const количество = Math.min(максимум, Math.floor(канвас.width * канвас.height / плотность));
  for (let i = 0; i < количество; i++) {
    список.push({
      x: Math.random() * канвас.width,
      y: Math.random() * канвас.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      радиус: Math.random() * 1.8 + 0.6
    });
  }
  return список;
}

function шагСозвездий(контекст, канвас, точки) {
  for (const точка of точки) {
    точка.x += точка.vx;
    точка.y += точка.vy;
    if (точка.x < 0 || точка.x > канвас.width) точка.vx *= -1;
    if (точка.y < 0 || точка.y > канвас.height) точка.vy *= -1;
  }

  for (let i = 0; i < точки.length; i++) {
    for (let j = i + 1; j < точки.length; j++) {
      const dx = точки[i].x - точки[j].x;
      const dy = точки[i].y - точки[j].y;
      const длина = Math.sqrt(dx * dx + dy * dy);
      if (длина < 130) {
        const прозрачность = (1 - длина / 130) * 0.28;
        контекст.strokeStyle = "rgba(255, 217, 100, " + прозрачность + ")";
        контекст.lineWidth = 1;
        контекст.beginPath();
        контекст.moveTo(точки[i].x, точки[i].y);
        контекст.lineTo(точки[j].x, точки[j].y);
        контекст.stroke();
      }
    }
  }

  for (const точка of точки) {
    контекст.beginPath();
    контекст.arc(точка.x, точка.y, точка.радиус, 0, Math.PI * 2);
    контекст.fillStyle = "rgba(255, 236, 180, 0.8)";
    контекст.fill();
  }
}

// Небо вступления — рисует, только пока сцена видна
let точкиИнтро = [];

function подогнатьНебо() {
  небо.width = интро.clientWidth;
  небо.height = интро.clientHeight;
  точкиИнтро = создатьТочки(небо, 16000, 90);
}
подогнатьНебо();
window.addEventListener("resize", подогнатьНебо);

function рисоватьНебо() {
  if (!интро.classList.contains("скрыто")) {
    перо.clearRect(0, 0, небо.width, небо.height);
    шагСозвездий(перо, небо, точкиИнтро);
  }
  requestAnimationFrame(рисоватьНебо);
}

// Фон всего сайта — оживает, когда вступление скрывается
let точкиФона = [];
let фонГотов = false;

function подогнатьФон() {
  фонСцена.width = window.innerWidth;
  фонСцена.height = window.innerHeight;
  точкиФона = создатьТочки(фонСцена, 22000, 110);
}
подогнатьФон();
window.addEventListener("resize", подогнатьФон);

function рисоватьФон() {
  if (!интро.classList.contains("скрыто")) {
    requestAnimationFrame(рисоватьФон);
    return;
  }
  if (!фонГотов) {
    фонГотов = true;
    подогнатьФон();
  }
  пероФон.clearRect(0, 0, фонСцена.width, фонСцена.height);
  шагСозвездий(пероФон, фонСцена, точкиФона);
  requestAnimationFrame(рисоватьФон);
}

рисоватьНебо();
рисоватьФон();

// ===== Локальные созвездия: полка и открытые книги =====
function создатьЛокальнуюСцену(канвас, плотность, максимум) {
  const перо = канвас.getContext("2d");
  const сцена = { канвас, перо, точки: [] };

  function подогнать() {
    const рамки = канвас.parentElement.getBoundingClientRect();
    канвас.width = Math.max(1, Math.round(рамки.width));
    канвас.height = Math.max(1, Math.round(рамки.height));
    сцена.точки = создатьТочки(канвас, плотность, максимум);
  }
  подогнать();
  сцена.подогнать = подогнать;
  return сцена;
}

const локальныеСцены = [];

// Сцена полки: активна, когда секция видна на экране
const канвасПолки = document.getElementById("сцена-полки");
if (канвасПолки) {
  const сцена = создатьЛокальнуюСцену(канвасПолки, 14000, 60);
  let полкаНаЭкране = false;
  new IntersectionObserver((записи) => {
    полкаНаЭкране = записи[0].isIntersecting;
  }, { threshold: 0.05 }).observe(канвасПолки.parentElement);

  локальныеСцены.push({
    сцена,
    активна: () => полкаНаЭкране && интро.classList.contains("скрыто")
  });
}

// Сцена каждой книги: активна, пока книга открыта
document.querySelectorAll(".страница").forEach((страница) => {
  const канвас = страница.querySelector(".сцена-книги");
  if (!канвас) return;
  const сцена = создатьЛокальнуюСцену(канвас, 16000, 70);

  локальныеСцены.push({
    сцена,
    активна: () => {
      if (страница.hidden) return false;
      // Канва может стать нулевой, пока страница была скрыта — подгоняем
      const рамки = канвас.parentElement.getBoundingClientRect();
      if (Math.abs(канвас.width - Math.round(рамки.width)) > 2) сцена.подогнать();
      return true;
    }
  });
});

// При изменении размера окна пересчитываем все локальные сцены
window.addEventListener("resize", () => {
  локальныеСцены.forEach((запись) => запись.сцена.подогнать());
});

function рисоватьЛокально() {
  for (const запись of локальныеСцены) {
    if (!запись.активна()) continue;
    const { канвас, перо, точки } = запись.сцена;
    перо.clearRect(0, 0, канвас.width, канвас.height);
    шагСозвездий(перо, канвас, точки);
  }
  requestAnimationFrame(рисоватьЛокально);
}
рисоватьЛокально();

// Взрыв частиц при клике
function взорватьЧастицы(x, y) {
  const цвета = ["#ffd964", "#4fd1c5", "#fff6d8"];
  for (let i = 0; i < 40; i++) {
    const частица = document.createElement("span");
    частица.className = "искра";
    частица.style.left = x + "px";
    частица.style.top = y + "px";
    частица.style.background = цвета[Math.floor(Math.random() * цвета.length)];
    частица.style.boxShadow = "0 0 10px " + частица.style.background;
    document.body.appendChild(частица);

    const угол = Math.random() * Math.PI * 2;
    const сила = Math.random() * 160 + 50;
    const dx = Math.cos(угол) * сила;
    const dy = Math.sin(угол) * сила;
    const вращение = (Math.random() - 0.5) * 720;

    частица.animate([
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: "translate(" + dx + "px, " + (dy + 100) + "px) rotate(" + вращение + "deg) scale(0)", opacity: 0 }
    ], {
      duration: 900 + Math.random() * 600,
      easing: "cubic-bezier(0.2, 0.7, 0.4, 1)"
    }).onfinish = () => частица.remove();
  }
}

// Переход: вспышка из точки клика
document.getElementById("начать").addEventListener("click", (событие) => {
  const х = событие.clientX;
  const у = событие.clientY;

  const вспышка = document.createElement("div");
  вспышка.className = "вспышка";
  вспышка.style.setProperty("--вспышка-x", (х / window.innerWidth * 100) + "%");
  вспышка.style.setProperty("--вспышка-y", (у / window.innerHeight * 100) + "%");
  document.body.appendChild(вспышка);
  вспышка.classList.add("идёт");
  setTimeout(() => вспышка.remove(), 1000);

  взорватьЧастицы(х, у);
  setTimeout(() => интро.classList.add("скрыто"), 200);
});

// ===== Свечение карточек за курсором =====
document.querySelectorAll(".раздел").forEach((раздел) => {
  раздел.addEventListener("mousemove", (событие) => {
    const рамки = раздел.getBoundingClientRect();
    раздел.style.setProperty("--мышь-x", (событие.clientX - рамки.left) + "px");
    раздел.style.setProperty("--мышь-y", (событие.clientY - рамки.top) + "px");
  });
});

// ===== Полоса прогресса =====
const полоса = document.getElementById("полоса");
function обновитьПрогресс() {
  const весь = document.documentElement.scrollHeight - window.innerHeight;
  полоса.style.width = (window.scrollY / весь * 100) + "%";
}
window.addEventListener("scroll", обновитьПрогресс);

// ===== Появление разделов =====
const наблюдатель = new IntersectionObserver((записи) => {
  записи.forEach((запись) => {
    if (запись.isIntersecting) запись.target.classList.add("виден");
  });
}, { threshold: 0.08 });
document.querySelectorAll(".раздел, .задание").forEach((элемент) => наблюдатель.observe(элемент));

// ===== Открытие и закрытие книг =====
let открытаяСтраница = null;

function открытьКнигу(номер) {
  if (открытаяСтраница) закрытьКнигу();
  const страница = document.getElementById("страница-" + номер);
  страница.hidden = false;
  страница.classList.add("открыта");
  document.body.style.overflow = "hidden";
  страница.scrollTop = 0;
  открытаяСтраница = страница;
}

function закрытьКнигу() {
  if (!открытаяСтраница) return;
  открытаяСтраница.hidden = true;
  открытаяСтраница.classList.remove("открыта");
  document.body.style.overflow = "";
  открытаяСтраница = null;
}

document.querySelectorAll(".книга").forEach((книга) => {
  книга.addEventListener("click", () => открытьКнигу(книга.dataset.страница));
  книга.addEventListener("keydown", (событие) => {
    if (событие.key === "Enter" || событие.key === " ") {
      событие.preventDefault();
      открытьКнигу(книга.dataset.страница);
    }
  });
});

document.querySelectorAll(".закрыть").forEach((кнопка) => {
  кнопка.addEventListener("click", закрытьКнигу);
});

document.querySelectorAll(".вернуться").forEach((кнопка) => {
  кнопка.addEventListener("click", закрытьКнигу);
});

document.querySelectorAll(".следующая").forEach((кнопка) => {
  кнопка.addEventListener("click", () => {
    открытьКнигу(кнопка.dataset.страница);
  });
});

document.addEventListener("keydown", (событие) => {
  if (событие.key === "Escape") закрытьКнигу();
});

// ===== Конфетти =====
function конфетти(x, y) {
  const цвета = ["#ffd964", "#4fd1c5", "#48bb78", "#fff6d8"];
  for (let i = 0; i < 22; i++) {
    const частица = document.createElement("span");
    частица.className = "искра";
    частица.style.left = x + "px";
    частица.style.top = y + "px";
    частица.style.background = цвета[Math.floor(Math.random() * цвета.length)];
    частица.style.boxShadow = "0 0 8px " + частица.style.background;
    частица.style.width = "5px";
    частица.style.height = "5px";
    document.body.appendChild(частица);

    const угол = Math.random() * Math.PI * 2;
    const сила = Math.random() * 110 + 30;
    const dx = Math.cos(угол) * сила;
    const dy = Math.sin(угол) * сила - 60;

    частица.animate([
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: "translate(" + dx + "px, " + (dy + 120) + "px) rotate(" + (Math.random() * 540 - 270) + "deg) scale(0.3)", opacity: 0 }
    ], {
      duration: 900 + Math.random() * 400,
      easing: "cubic-bezier(0.2, 0.7, 0.4, 1)"
    }).onfinish = () => частица.remove();
  }
}

// ===== Демонстрация: столбики мелодии и ракохода (книга 2) =====
const высотыВерх = [30, 55, 80, 55];
const высотыНиз = [55, 80, 55, 30];
let демоИдёт = false;

document.getElementById("запустить-демо").addEventListener("click", () => {
  if (демоИдёт) return;
  демоИдёт = true;
  const столбикиВерх = document.getElementById("столбики-1").querySelectorAll("span");
  const столбикиНиз = document.getElementById("столбики-2").querySelectorAll("span");
  столбикиВерх.forEach((с) => с.style.height = "6px");
  столбикиНиз.forEach((с) => с.style.height = "6px");

  let шаг = 0;
  const таймер = setInterval(() => {
    столбикиВерх[шаг].style.height = высотыВерх[шаг] + "%";
    столбикиНиз[шаг].style.height = высотыНиз[шаг] + "%";
    шаг++;
    if (шаг >= 4) {
      clearInterval(таймер);
      setTimeout(() => { демоИдёт = false; }, 600);
    }
  }, 500);
});

// ===== Демонстрация: перевернуть цепочку чисел (книга 3, ракоход) =====
const цепочка1 = document.getElementById("цепочка-1");
document.getElementById("перевернуть-цепочку").addEventListener("click", () => {
  цепочка1.classList.toggle("перевёрнута");
  const числа = цепочка1.querySelectorAll("span");
  числа.forEach((число, номер) => {
    setTimeout(() => число.classList.toggle("играет"), номер * 180);
  });
});

// ===== Демонстрация: горка и её переворот (книга 4, обращение) =====
const цепочка2 = document.getElementById("цепочка-2");
let перевёрнуты = false;
document.getElementById("отразить-цепочку").addEventListener("click", () => {
  const стрелки = цепочка2.querySelectorAll("span");
  стрелки.forEach((стрелка) => стрелка.classList.add("играет"));
  setTimeout(() => {
    const обычные = ["↗", "↗", "↘"];
    const обращённые = ["↘", "↘", "↗"];
    стрелки.forEach((стрелка, номер) => {
      стрелка.textContent = перевёрнуты ? обычные[номер] : обращённые[номер];
    });
    перевёрнуты = !перевёрнуты;
    стрелки.forEach((стрелка) => стрелка.classList.remove("играет"));
  }, 500);
});

// ===== Задания =====
let решено = 0;
const счётчик = document.getElementById("счётчик-заданий");

document.querySelectorAll(".задание").forEach((задание) => {
  const верныйИндекс = parseInt(задание.dataset.correct, 10);
  const кнопки = задание.querySelectorAll("button");
  const подсказка = задание.querySelector(".подсказка");
  let готово = false;

  кнопки.forEach((кнопка, номер) => {
    кнопка.addEventListener("click", () => {
      if (готово) return;
      if (номер === верныйИндекс) {
        кнопка.classList.add("верно");
        готово = true;
        решено++;
        счётчик.textContent = "Решено заданий: " + решено + " из 7";
        const рамки = кнопка.getBoundingClientRect();
        конфетти(рамки.left + рамки.width / 2, рамки.top);
      } else {
        кнопка.classList.add("неверно");
        подсказка.classList.add("показана");
        setTimeout(() => кнопка.classList.remove("неверно"), 500);
      }
    });
  });
});

// ===== Тест =====
const вопросы = [
  {
    текст: "Что такое симметрия?",
    варианты: ["Когда две части похожи, как предмет и его отражение",
               "Когда предмет очень большой",
               "Когда у предмета много углов"],
    верный: 0,
    объяснение: "Симметрия — это зеркальное сходство двух половин, как у бабочки."
  },
  {
    текст: "Какое слово читается одинаково с начала и с конца?",
    варианты: ["стол", "шалаш", "окно"],
    верный: 1,
    объяснение: "«Шалаш» задом наперёд — снова «шалаш». Это перевёртыш."
  },
  {
    текст: "Что такое ракоход?",
    варианты: ["Мелодия с конца к началу",
               "Очень быстрая мелодия",
               "Самая высокая нота"],
    верный: 0,
    объяснение: "Ракоход — это мелодия, сыгранная наоборот, как краб пятится."
  },
  {
    текст: "Мелодия «1-3-5». Что будет её ракоходом?",
    варианты: ["1-3-5", "3-5-1", "5-3-1"],
    верный: 2,
    объяснение: "Переворачиваем цепочку: было «1-3-5», стало «5-3-1»."
  },
  {
    текст: "Что делает обращение с мелодией?",
    варианты: ["Увеличивает громкость",
               "Каждый шаг вверх меняет на шаг вниз",
               "Ускоряет темп"],
    верный: 1,
    объяснение: "В обращении каждый шаг вверх превращается в такой же шаг вниз — это переворот по высоте."
  },
  {
    текст: "Что делает канон?",
    варианты: ["Второй голос повторяет мелодию с опозданием, как эхо",
               "Играет все ноты одновременно",
               "Останавливает музыку"],
    верный: 0,
    объяснение: "Канон — это эхо: второй голос догоняет первый, повторяя мелодию чуть позже."
  },
  {
    текст: "Кто написал знаменитый крабовый канон?",
    варианты: ["Иоганн Себастьян Бах", "Вольфганг Моцарт", "Людвиг ван Бетховен"],
    верный: 0,
    объяснение: "Крабовый канон Бах написал в «Музыкальном приношении» 1747 года для короля Фридриха."
  }
];

const контейнер = document.getElementById("вопросы-теста");
let отвечено = 0, правильных = 0;

function собратьТест() {
  контейнер.innerHTML = "";
  отвечено = 0;
  правильных = 0;
  document.getElementById("итог-теста").hidden = true;

  вопросы.forEach((вопрос, номерВ) => {
    const блок = document.createElement("div");
    блок.className = "вопрос-теста";
    const заголовок = document.createElement("h4");
    заголовок.textContent = (номерВ + 1) + ". " + вопрос.текст;
    блок.appendChild(заголовок);

    const объяснение = document.createElement("p");
    объяснение.className = "объяснение";
    объяснение.textContent = вопрос.объяснение;

    let готово = false;
    вопрос.варианты.forEach((вариант, номерО) => {
      const кнопка = document.createElement("button");
      кнопка.textContent = вариант;
      кнопка.addEventListener("click", () => {
        if (готово) return;
        готово = true;

        const это_верно = номерО === вопрос.верный;

        if (это_верно) {
          правильных++;
          кнопка.classList.add("верно");
          const рамки = кнопка.getBoundingClientRect();
          конфетти(рамки.left + рамки.width / 2, рамки.top);
        } else {
          кнопка.classList.add("неверно");
          // Подсвечиваем правильный вариант, чтобы увидеть ответ
          блок.querySelectorAll("button")[вопрос.верный].classList.add("верно");
        }

        // Блокируем все кнопки этого вопроса
        блок.querySelectorAll("button").forEach((к) => { к.disabled = true; });

        объяснение.classList.add("показано");
        отвечено++;
        if (отвечено === вопросы.length) показатьИтог();
      });
      блок.appendChild(кнопка);
    });

    блок.appendChild(объяснение);
    контейнер.appendChild(блок);
  });
}

function показатьИтог() {
  const итог = document.getElementById("итог-теста");
  const текст = document.getElementById("текст-итога");
  const число = document.getElementById("кольцо-число");
  const заливка = document.getElementById("кольцо-заливка");

  let оценка = "Попробуй пройти урок ещё раз — и всё получится!";
  if (правильных === 7) оценка = "Великолепно! Ты настоящий знаток симметрии.";
  else if (правильных >= 5) оценка = "Очень хорошо! Почти всё понял.";
  else if (правильных >= 4) оценка = "Неплохо! Загляни ещё раз в книги про ракоход и зеркало.";
  текст.textContent = "Твой результат: " + правильных + " из 7. " + оценка;

  итог.hidden = false;
  число.textContent = правильных + "/7";
  if (правильных >= 5) {
    конфетти(window.innerWidth / 2, window.innerHeight / 3);
  }
  setTimeout(() => {
    заливка.style.strokeDashoffset = 327 * (1 - правильных / 7);
  }, 100);
}

document.getElementById("перезапуск").addEventListener("click", собратьТест);
собратьТест();
