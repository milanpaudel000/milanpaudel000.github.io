/* Milan Paudel portfolio: menu, active link, hero drawing, contact form.
   Plain JavaScript, no libraries. */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Header and menu ---------- */
  const header = $('.site-header');
  const nav = $('#site-nav');
  const menuButton = $('.menu-button');
  const menuLabel = $('.menu-label');

  const markScrolled = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', markScrolled, { passive: true });
  markScrolled();

  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuLabel.textContent = open ? 'Close' : 'Menu';
  }
  const menuIsOpen = () => nav.classList.contains('open');

  menuButton.addEventListener('click', () => setMenu(!menuIsOpen()));
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (event) => {
    if (menuIsOpen() && !header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuIsOpen()) { setMenu(false); menuButton.focus(); }
  });
  matchMedia('(min-width: 54.01rem)').addEventListener('change', () => setMenu(false));

  /* ---------- Highlight the section being read ---------- */
  const links = new Map($$('a', nav).map((link) => [link.hash.slice(1), link]));
  const sectionWatcher = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      links.forEach((link, id) => {
        if (id === target.id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-40% 0px -59% 0px' });
  $$('main > section').forEach((section) => sectionWatcher.observe(section));

  /* ---------- Play each drawing once, when it is first seen ---------- */
  const revealWatcher = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('in');
      revealWatcher.unobserve(target);
    }
  }, { threshold: 0.2 });
  $$('[data-settle], [data-draw]').forEach((item) => revealWatcher.observe(item));

  /* ---------- Hero: cartons stacked like a price chart ----------
     Each column is a stack of cartons. The bright cartons at the top mark the
     move from open to close, so the shelf also reads as a candlestick chart.
     The data is made up for the drawing. It is not a trading result. */
  const canvas = $('#stacks');
  const paint = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const colour = (name) => css.getPropertyValue(name).trim();
  const colours = {
    low: colour('--raised'), lowTape: colour('--line'),
    up: colour('--kraft'), upTape: colour('--kraft-shade'),
    down: colour('--steel'), downTape: colour('--line'),
    wick: colour('--steel'), line: colour('--ink'),
  };

  // A fixed shape between 0 and 1: rises, falls, recovers, goes sideways.
  const price = (t) => 0.52 + 0.26 * Math.sin(t * 7.2 - 0.6) + 0.15 * Math.sin(t * 17 + 1.1)
    + 0.1 * Math.sin(t * 43 + 0.4) + 0.07 * Math.sin(t * 71);

  let columns = [];
  let size = {};

  function layout() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return false;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    paint.setTransform(ratio, 0, 0, ratio, 0, 0);

    const small = width < 704;
    const box = small ? { w: 21, h: 12, gap: 2, aisle: 6 } : { w: 32, h: 17, gap: 3, aisle: 10 };
    const pitch = box.w + box.aisle;
    const count = Math.ceil(width / pitch) + 1;
    const rows = Math.floor((height - 14) / (box.h + box.gap));
    const level = (value) => Math.max(1, Math.min(rows, Math.round(value * rows)));

    columns = Array.from({ length: count }, (_, i) => {
      const open = level(price(i / 38));
      let close = level(price((i + 1) / 38));
      if (close === open) close = open + (i % 2 ? 1 : -1);
      const bottom = Math.max(1, Math.min(open, close));
      const top = Math.max(open, close);
      return { x: i * pitch - box.aisle / 2, bottom, top, rising: close > open, close };
    });
    columns.forEach((column, i) => {
      const recent = columns.slice(Math.max(0, i - 4), i + 1);
      column.average = recent.reduce((sum, c) => sum + c.close, 0) / recent.length;
    });
    size = { width, height, box };
    return true;
  }

  function draw(time) {
    const { width, height, box } = size;
    const step = box.h + box.gap;
    paint.clearRect(0, 0, width, height);

    columns.forEach((column, i) => {
      const start = i * 16;
      for (let row = 0; row < column.top; row++) {
        const progress = Math.min(1, Math.max(0, (time - start - row * 38) / 320));
        if (progress <= 0) continue;
        const eased = 1 - (1 - progress) ** 3;
        const y = height - (row + 1) * step + box.gap - (1 - eased) * 36;
        const lit = row >= column.bottom;
        const kind = !lit ? 'low' : column.rising ? 'up' : 'down';
        paint.globalAlpha = eased;
        paint.fillStyle = colours[kind];
        paint.fillRect(column.x, y, box.w, box.h);
        paint.fillStyle = colours[`${kind}Tape`];
        paint.fillRect(column.x + box.w / 2 - 3, y, 6, Math.round(box.h / 3));
      }
    });

    // Moving average line, drawn left to right once the cartons have landed.
    const reach = Math.min(1, Math.max(0, (time - 700) / 1300)) * width;
    if (reach > 0) {
      paint.save();
      paint.beginPath();
      paint.rect(0, 0, reach, height);
      paint.clip();
      paint.globalAlpha = 1;
      paint.strokeStyle = colours.line;
      paint.lineWidth = box.w > 24 ? 3 : 2.25;
      paint.lineJoin = 'round';
      const points = columns.map((c) => [c.x + box.w / 2, height - c.average * step]);
      paint.beginPath();
      paint.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length - 1; i++) {
        const [x, y] = points[i];
        paint.quadraticCurveTo(x, y, (x + points[i + 1][0]) / 2, (y + points[i + 1][1]) / 2);
      }
      paint.stroke();
      paint.restore();
    }
    paint.globalAlpha = 1;
  }

  const finished = 1e6;
  let playing = 0;
  function play() {
    let began = null;
    const last = 2100 + columns.length * 16;
    const frame = (now) => {
      began ??= now;
      const time = now - began;
      draw(time);
      playing = time < last ? requestAnimationFrame(frame) : 0;
    };
    playing = requestAnimationFrame(frame);
  }

  let firstDraw = true;
  new ResizeObserver(() => {
    if (!layout()) return;
    if (firstDraw && !calm.matches) { firstDraw = false; play(); return; }
    firstDraw = false;
    if (playing) { cancelAnimationFrame(playing); playing = 0; }
    draw(finished);
  }).observe(canvas);

  /* ---------- Contact form ----------
     The form checks what was typed. It only sends a message when
     data-endpoint on the <form> holds a form service address (see README).
     Until then it prepares the message for the visitor's own email or WhatsApp. */
  const form = $('#contact-form');
  const note = $('#form-note');
  const status = $('#form-status');
  const sendButton = $('button[type="submit"]', form);
  const endpoint = form.dataset.endpoint.trim();

  form.noValidate = true;
  sendButton.disabled = false;
  note.hidden = Boolean(endpoint);
  if (endpoint) sendButton.textContent = 'Send message';

  const rules = {
    name: (value) => (value.length < 2 ? 'Enter your name.' : ''),
    email: (value) => {
      if (!value) return 'Enter your email address.';
      return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value) ? '' : 'Enter a full email address, like name@example.com.';
    },
    message: (value) => {
      if (!value) return 'Write a message.';
      return value.length < 10 ? 'Write at least 10 characters.' : '';
    },
  };
  const fields = Object.keys(rules).map((id) => $(`#${id}`, form));

  function check(field) {
    const problem = rules[field.id](field.value.trim());
    $(`#${field.id}-error`).textContent = problem;
    if (problem) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !problem;
  }
  function say(kind, text) {
    status.dataset.kind = kind;
    status.textContent = text;
  }

  function offerPreparedMessage() {
    const [name, email, message] = fields.map((field) => field.value.trim());
    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    say('info', 'Your message is ready, but it has not been sent. Choose how to send it:');
    const row = document.createElement('p');
    row.className = 'send-options';
    for (const [label, href] of [
      ['Open in email', `mailto:${form.dataset.email}?subject=${subject}&body=${body}`],
      ['Open in WhatsApp', `https://wa.me/${form.dataset.whatsapp}?text=${body}`],
    ]) {
      const link = document.createElement('a');
      link.className = 'button';
      link.href = href;
      link.textContent = label;
      if (href.startsWith('https')) { link.target = '_blank'; link.rel = 'noopener'; }
      row.append(link);
    }
    status.append(row);
  }

  fields.forEach((field) => {
    field.addEventListener('blur', () => { if (field.value.trim()) check(field); });
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) check(field);
      if (status.textContent) say('', '');
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const wrong = fields.filter((field) => !check(field));
    if (wrong.length) {
      say('error', wrong.length === 1 ? 'Please fix the field marked above.' : `Please fix the ${wrong.length} fields marked above.`);
      wrong[0].focus();
      return;
    }
    if (!endpoint) {
      offerPreparedMessage();
      return;
    }
    sendButton.disabled = true;
    say('info', 'Sending your message.');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      if (!response.ok) throw new Error(`Form service answered ${response.status}`);
      form.reset();
      say('ok', 'Message sent. Thank you, I will reply by email.');
    } catch (error) {
      console.error(error);
      say('error', 'The message was not sent. Check your connection and try again, or use the contact links.');
    } finally {
      sendButton.disabled = false;
    }
  });

  /* ---------- Footer year ---------- */
  $('#year').textContent = new Date().getFullYear();
})();
