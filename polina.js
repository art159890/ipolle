// ===== ПАРОЛЬ =====
const PASSWORD = 'математика2026';

// ===== КОД ОТ ПОЧТЫ =====
const SECRET_CODE = 'симметрия2037';

// ===== КУДА ПЕРЕКИДЫВАТЬ ПОСЛЕ КОДА (сайт симметрии в той же папке) =====
const SYMMETRY_URL = 'symmetriya.html';

const lock = document.getElementById('lock');
const input = document.getElementById('pass');
const btn = document.getElementById('enter');
const error = document.getElementById('error');
const site = document.getElementById('site');

// ===== Плашка с кодом =====
const overlay = document.getElementById('codeOverlay');
const codeInput = document.getElementById('codeInput');
const codeSubmit = document.getElementById('codeSubmit');
const codeError = document.getElementById('codeError');

let входВыполнен = false; // плашка не откроется, пока не введён пароль

function openCode() {
  if (!входВыполнен) return;
  overlay.style.display = 'flex';
  codeInput.value = '';
  codeError.textContent = '';
  setTimeout(() => codeInput.focus(), 50);
}
function closeCode() {
  overlay.style.display = 'none';
}

function tryOpen() {
  if (input.value === PASSWORD) {
    lock.classList.add('opened');
    site.classList.remove('hidden');
    входВыполнен = true;
    startSite();
  } else {
    error.textContent = 'Не то слово. Попробуй ещё раз';
    input.value = '';
  }
}

btn.addEventListener('click', tryOpen);
input.addEventListener('keydown', e => { if (e.key === 'Enter') tryOpen(); });

// Плашка открывается ТОЛЬКО по клику на кнопку «Почта»
document.getElementById('mailWay').addEventListener('click', openCode);
document.getElementById('codeClose').addEventListener('click', closeCode);
overlay.addEventListener('click', e => { if (e.target === overlay) closeCode(); });

function checkCode() {
  if (codeInput.value.trim().toLowerCase() === SECRET_CODE.toLowerCase()) {
    window.location.href = SYMMETRY_URL;
  } else {
    codeError.textContent = 'Не тот код. Попробуй ещё';
    codeInput.value = '';
  }
}
codeSubmit.addEventListener('click', checkCode);
codeInput.addEventListener('keydown', e => { if (e.key === 'Enter') checkCode(); });

// ===== Всё, что включается после входа =====
function startSite() {

  // Появление блоков при скролле
  const observer = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) en.target.classList.add('show');
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // Анимация знаков числа π
  const счётчикПи = document.getElementById('piDigits');
  if (счётчикПи) {
    const ПИ_ТЕКСТ = '3,141592653589793';
    let знаков = 1;
    const таймер = setInterval(() => {
      знаков++;
      счётчикПи.textContent = ПИ_ТЕКСТ.slice(0, знаков);
      if (знаков >= ПИ_ТЕКСТ.length) clearInterval(таймер);
    }, 200);
  }

  // Искры, летящие вверх
  function burst(x, count) {
    for (let i = 0; i < count; i++) {
      const h = document.createElement('div');
      h.className = 'float-heart';
      h.textContent = '✦';
      h.style.left = (x + Math.random() * 160 - 80) + 'px';
      h.style.animationDuration = (3 + Math.random() * 3) + 's';
      h.style.fontSize = (10 + Math.random() * 14) + 'px';
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 7000);
    }
  }
  setInterval(() => burst(Math.random() * window.innerWidth, 1), 800);

  // Клик по большому π — залп искр
  const symbol = document.querySelector('.big-heart');
  symbol.addEventListener('click', () => {
    burst(symbol.getBoundingClientRect().left, 22);
  });

  // Шпаргалки: клик — переворот
  document.querySelectorAll('.note').forEach(n => {
    n.addEventListener('click', () => {
      n.classList.toggle('flipped');
      if (n.classList.contains('flipped')) {
        burst(n.getBoundingClientRect().left + 75, 6);
      }
    });
  });

  // Открытие исследовательской работы
  document.getElementById('openLetter').addEventListener('click', () => {
    document.getElementById('envelopeClosed').classList.add('hidden');
    const paper = document.getElementById('letterOpen');
    paper.classList.remove('hidden');
    paper.classList.add('reveal', 'show');
    burst(paper.getBoundingClientRect().left, 26);
  });
}

// ===== Защита: запрет правой кнопки мыши, F12 и горячих клавиш DevTools =====

document.addEventListener('contextmenu', событие => {
  событие.preventDefault();
  return false;
});

document.addEventListener('keydown', событие => {

  if (событие.key === 'F12') {
    событие.preventDefault();
    return false;
  }

  // Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C
  if (событие.ctrlKey && событие.shiftKey &&
      (событие.key === 'I' || событие.key === 'J' || событие.key === 'C' ||
       событие.code === 'KeyI' || событие.code === 'KeyJ' || событие.code === 'KeyC')) {
    событие.preventDefault();
    return false;
  }

  // Ctrl+U — просмотр исходного кода
  if (событие.ctrlKey && (событие.key === 'u' || событие.key === 'U' || событие.code === 'KeyU')) {
    событие.preventDefault();
    return false;
  }
});
