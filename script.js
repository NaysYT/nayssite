/* =========================================================
   NAYSSMP — script.js
   ========================================================= */

/* ---------------------------------------------------------
   НАСТРОЙКИ — меняй здесь
   --------------------------------------------------------- */
const CONFIG = {
  ip: 'nayssmp.abrdns.com',

  // Куда ведёт кнопка «Перейти к оплате»
  payUrl: 'https://t.me/nayssmp',

  // Регулярка для проверки никнейма Minecraft
  nickRegex: /^[A-Za-z0-9_]{3,16}$/,
};

/* ---------------------------------------------------------
   Анимированные частицы в шапке
   --------------------------------------------------------- */
(function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const COLORS = ['168,85,247', '34,211,238', '251,191,36', '236,72,153'];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let width = 0;
  let height = 0;
  let particles = [];
  let rafId = null;

  function makeParticle() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.2 + 0.7,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -(Math.random() * 0.45 + 0.1),
      a: Math.random() * 0.45 + 0.15,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
      pulse: Math.random() * Math.PI * 2,
    };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(rect.width, 1);
    height = Math.max(rect.height, 1);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.round(Math.min(52, Math.max(20, width / 24)));
    particles = Array.from({ length: count }, makeParticle);
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      p.x += p.vx;
      p.y += p.vy;
      p.pulse += 0.02;

      if (p.y < -30) {
        p.y = height + 30;
        p.x = Math.random() * width;
      }
      if (p.x < -30) p.x = width + 30;
      if (p.x > width + 30) p.x = -30;

      const alpha = p.a * (0.55 + 0.45 * Math.sin(p.pulse));
      const radius = p.r * 5;

      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
      grad.addColorStop(0, `rgba(${p.c},${alpha})`);
      grad.addColorStop(1, `rgba(${p.c},0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (rafId === null) tick();
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.addEventListener('resize', resize);

  // Пауза, когда вкладка неактивна
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  // Уважаем настройки пользователя
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  resize();
  start();
})();

/* ---------------------------------------------------------
   Плавное появление блоков при скролле
   --------------------------------------------------------- */
(function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
  );

  elements.forEach((el, index) => {
    el.style.setProperty('--d', `${(index % 4) * 90}ms`);
    observer.observe(el);
  });
})();

/* ---------------------------------------------------------
   Эффект навбара при скролле
   --------------------------------------------------------- */
(function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 30);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------------------------------------------------------
   Мобильное меню (бургер)
   --------------------------------------------------------- */
(function initBurger() {
  const burger = document.getElementById('burger');
  const links = document.getElementById('navLinks');
  if (!burger || !links) return;

  const close = () => {
    burger.classList.remove('is-active');
    links.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  };

  burger.addEventListener('click', () => {
    const isOpen = links.classList.toggle('is-open');
    burger.classList.toggle('is-active', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  });

  links.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', close);
  });

  document.addEventListener('click', (e) => {
    if (!links.classList.contains('is-open')) return;
    if (!links.contains(e.target) && !burger.contains(e.target)) close();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 860) close();
  });
})();

/* ---------------------------------------------------------
   Копирование в буфер обмена (с fallback)
   --------------------------------------------------------- */
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {
    /* переходим к fallback */
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (err) {
    return false;
  }
}

/* ---------------------------------------------------------
   Toast-уведомления
   --------------------------------------------------------- */
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(message, type = '') {
  if (!toastEl) return;

  toastEl.textContent = message;
  toastEl.className = 'toast' + (type ? ` toast--${type}` : '') + ' is-visible';

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2600);
}

/* ---------------------------------------------------------
   Кнопки копирования IP
   --------------------------------------------------------- */
document.querySelectorAll('[data-copy-ip]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const ok = await copyText(CONFIG.ip);
    showToast(
      ok ? `IP скопирован: ${CONFIG.ip}` : 'Не удалось скопировать IP',
      ok ? '' : 'error'
    );
  });
});

/* ---------------------------------------------------------
   Модальное окно покупки
   --------------------------------------------------------- */
const modal = document.getElementById('modal');
const modalDialog = modal ? modal.querySelector('.modal__dialog') : null;
const modalRank = document.getElementById('modalRank');
const modalPrice = document.getElementById('modalPrice');
const nickInput = document.getElementById('nickInput');
const nickError = document.getElementById('nickError');
const cmdText = document.getElementById('cmdText');
const copyCmdBtn = document.getElementById('copyCmd');
const payBtn = document.getElementById('payBtn');

const current = {
  id: null,
  name: '',
  price: 0,
};

function formatPrice(value) {
  if (!value || value <= 0) return 'Бесплатно';
  return `${value.toLocaleString('ru-RU')} ₽`;
}

function buildCommand() {
  const nick = nickInput ? nickInput.value.trim() : '';
  const valid = CONFIG.nickRegex.test(nick);
  const displayNick = valid ? nick : '<ник>';
  return {
    valid,
    nick,
    command: `/ndon give ${displayNick} ${current.id}`,
  };
}

function updateCommandPreview() {
  if (!cmdText || !current.id) return;
  const { command } = buildCommand();
  cmdText.textContent = command;
}

function setNickError(message) {
  if (!nickError || !nickInput) return;
  nickError.textContent = message;
  nickInput.classList.toggle('is-invalid', Boolean(message));
}

function openModal(card) {
  if (!modal || !card) return;

  current.id = card.dataset.id;
  current.name = card.dataset.name || card.dataset.id;
  current.price = Number(card.dataset.price || 0);

  // Акцентный цвет берём из CSS-переменной карточки
  const accent =
    getComputedStyle(card).getPropertyValue('--accent').trim() || '#a855f7';
  if (modalDialog) modalDialog.style.setProperty('--accent', accent);

  if (modalRank) modalRank.textContent = current.name;
  if (modalPrice) modalPrice.textContent = formatPrice(current.price);

  if (nickInput) nickInput.value = '';
  setNickError('');
  updateCommandPreview();

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  setTimeout(() => {
    if (nickInput) nickInput.focus({ preventScroll: true });
  }, 220);
}

function closeModal() {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// Кнопки «Купить» на карточках
document.querySelectorAll('[data-buy]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.card');
    openModal(card);
  });
});

// Закрытие модалки
if (modal) {
  modal.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}

// Живое обновление команды
if (nickInput) {
  nickInput.addEventListener('input', () => {
    setNickError('');
    updateCommandPreview();
  });

  nickInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      copyCmdBtn?.click();
    }
  });
}

// Копирование команды
if (copyCmdBtn) {
  copyCmdBtn.addEventListener('click', async () => {
    const { valid, nick, command } = buildCommand();

    if (!valid) {
      setNickError('Введи корректный ник: 3–16 символов (A–Z, 0–9, _)');
      nickInput?.focus();
      return;
    }

    const ok = await copyText(`/ndon give ${nick} ${current.id}`);
    showToast(
      ok ? 'Команда скопирована!' : 'Не удалось скопировать команду',
      ok ? '' : 'error'
    );
  });
}

// Переход к оплате
if (payBtn) {
  payBtn.addEventListener('click', async () => {
    const { valid, nick } = buildCommand();

    if (!valid) {
      setNickError('Введи корректный ник: 3–16 символов (A–Z, 0–9, _)');
      nickInput?.focus();
      return;
    }

    await copyText(`/ndon give ${nick} ${current.id}`);
    showToast('Команда скопирована. Переходим к оплате…');

    setTimeout(() => {
      window.open(CONFIG.payUrl, '_blank', 'noopener,noreferrer');
    }, 750);
  });
}

/* ---------------------------------------------------------
   Фильтрация каталога
   --------------------------------------------------------- */
(function initFilter() {
  const buttons = document.querySelectorAll('.filter__btn');
  const cards = document.querySelectorAll('.card[data-category]');
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      const category = btn.dataset.filter;

      cards.forEach((card) => {
        const show = category === 'all' || card.dataset.category === category;
        card.classList.toggle('is-hidden', !show);

        if (show) {
          // Перезапускаем анимацию появления
          card.classList.remove('is-visible');
          void card.offsetWidth;
          card.classList.add('is-visible');
        }
      });
    });
  });
})();

/* ---------------------------------------------------------
   Год в подвале
   --------------------------------------------------------- */
(function initYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();