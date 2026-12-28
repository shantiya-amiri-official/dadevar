(() => {
  const d = document, ASIDE = 'aside.marketwatchnew-instrument-panel', K = '.marketwatchnew-instrument-';
  const el = (tag, cls, text, parent) => {
    const e = d.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  const load = (k, def) => { try { return localStorage.getItem(k) || def; } catch (e) { return def; } };
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let on = load('namad-khana', 'on') === 'on', dark = load('dy-theme', 'light') === 'dark';
  let units = load('dy-num', 'units') === 'units', last = '';
  const hide = el('style', null, `${ASIDE}[data-nk]>:not(#nk-host){display:none!important}`);
  d.head.appendChild(hide);
  const host = el('div'); host.id = 'nk-host';
  const root = host.attachShadow({ mode: 'open' });
  el('style', null, `
    *{box-sizing:border-box}
    :host{all:initial;display:block;width:100%;min-width:0;line-height:1.4;direction:rtl;text-align:right;font-family:Vazirmatn,Tahoma,sans-serif;
      --bg:#fff;--alt:#f4f6f9;--fg:#101828;--mute:#4b5567;--line:#dde3ec;--head:#102a56;--up:#05703a;--down:#b42318;
      --buy:#ecf8f1;--buybar:#b4e3c6;--sell:#fdf0ef;--sellbar:#f7c3bf;color:var(--fg)}
    :host([data-dark]){--bg:#121a2a;--alt:#1a2437;--fg:#f2f5fa;--mute:#aab6ca;--line:#2c3950;--head:#0a1324;--up:#4ade80;--down:#ff8a80;
      --buy:#132a24;--buybar:#1f5a40;--sell:#2d1b22;--sellbar:#6b2c33}
    .bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px;margin-bottom:8px;background:var(--head);border-radius:8px;color:#fff}
    .bar b{margin-left:auto;font-size:15px}
    button{font:bold 12px Tahoma;cursor:pointer;border:1px solid #6b82ad;background:transparent;color:#fff;border-radius:6px;padding:5px 9px}
    button:focus-visible{outline:2px solid #fbbf24}
    .card{background:var(--bg);border:1px solid var(--line);border-radius:8px;overflow:hidden;margin-bottom:12px}
    h2{margin:0;padding:10px 14px;font-size:17px;border-bottom:3px solid var(--head);background:var(--alt)}
    .hero,.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:1px;background:var(--line);border-bottom:1px solid var(--line)}
    .tile{background:var(--bg);padding:7px 14px;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px}
    .tile{min-width:0}
    .grid{display:flex;flex-wrap:wrap}
    .grid .tile{flex:1 1 130px}
    .grid .tile.wide{flex-basis:100%}
    .grid .tile:last-child:nth-child(odd),.tile.wide{grid-column:1/-1}
    .lab{font-size:13px;color:var(--mute);width:100%}
    .val{display:inline-flex;direction:rtl;align-items:baseline;gap:4px;font-size:18px;font-weight:700;flex-wrap:wrap;max-width:100%}
    .num{white-space:nowrap}
    .num{direction:ltr;unicode-bidi:isolate;font-variant-numeric:tabular-nums}
    .unit{font-size:12px;font-weight:400;color:var(--mute)}
    td .unit{display:block;line-height:1.2}
    .scroll{overflow-x:auto}
    .hero .lab+.val{font-size:clamp(22px,8cqi,28px);width:100%}
    .up{color:var(--up)}.down{color:var(--down)}
    table{width:100%;table-layout:fixed;border-collapse:collapse;font-variant-numeric:tabular-nums}
    th,td{padding:6px 3px;text-align:center;overflow-wrap:anywhere;font-size:clamp(12px,4.2cqi,14px);border-bottom:1px solid var(--line)}
    th{background:var(--alt);font-size:12px;color:var(--mute)}
    caption{padding:5px;font-weight:700;font-size:13px}
    .buy caption{color:var(--up);background:var(--buy)}.sell caption{color:var(--down);background:var(--sell)}
    .hero,.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
    .grid .tile,.grid .tile.wide{grid-column:auto}
    .grid .tile:last-child:nth-child(odd){grid-column:1/-1}
    .tile{padding:4px 10px;align-content:start}
    .tile.wide .val{font-size:clamp(12px,4.6cqi,17px)}
    .book{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px;background:var(--line)}
    .book table{background:var(--bg)}
    .book th,.book td{padding:5px 1px;font-size:clamp(11px,3.8cqi,14px);overflow-wrap:normal}
    .book small{display:block;font-size:10px;color:var(--mute)}
    .book small .unit{display:inline;font-size:10px}
    .book td .unit{font-size:10px}
    .wrap{container-type:inline-size}
    :host([data-float]){position:fixed;z-index:2147483000;overflow:auto;background:var(--bg);border:2px solid var(--head);border-radius:8px;box-shadow:8px 0 28px #0006}
  `, root);
  const wrap = el('div', 'wrap', null, root);
  const bar = el('div', 'bar', null, wrap);
  el('b', null, 'داده‌ور', bar);
  const numBtn = el('button', null, '', bar), themeBtn = el('button', null, '', bar), toggle = el('button', null, '', bar);
  const list = el('div', null, null, wrap);

  // اندازه‌ی متن و پهنای پنل؛ پهنای صفر یعنی همان پهنای سایت
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  let zoom = clamp(Number(load('dy-zoom', '100')) || 100, 80, 160);
  let width = clamp(Number(load('dy-width', '0')) || 0, 0, 900);
  const sizes = el('div', null, null, bar);
  sizes.style.cssText = 'display:none;flex-wrap:wrap;gap:6px;width:100%;border-top:1px solid #ffffff33;padding-top:8px';
  const button = (text, action) => {
    const b = el('button', null, text, sizes);
    b.onclick = () => { action(); save('dy-zoom', String(zoom)); save('dy-width', String(width)); update(); };
  };
  sizes.append(numBtn, themeBtn);
  let open = false;
  const icon = (text, action) => { const b = el('button', null, text, bar); b.onclick = action; bar.insertBefore(b, sizes); return b; };
  const settingsBtn = icon('تنظیمات', () => { open = !open; update(); });
  icon('راهنما', () => guide(true));
  bar.insertBefore(toggle, sizes);
  button('متن −', () => { zoom = clamp(zoom - 10, 80, 160); });
  button('متن +', () => { zoom = clamp(zoom + 10, 80, 160); });
  button('پنل −', () => { width = width - 80; if (width <= (host.parentNode?.clientWidth || 0)) width = 0; width = clamp(width, 0, 900); });
  button('پنل +', () => { width = clamp(Math.max(width, host.parentNode?.clientWidth || 0) + 80, 0, 900); });
  button('اندازه‌ی اولیه', () => { zoom = 100; width = 0; });

  // پنل پهن‌تر روی جدول قرار می‌گیرد و چیدمان سایت دست نمی‌خورد
  function layout() {
    const aside = host.parentNode;
    if (!aside || !host.isConnected) return;
    wrap.style.zoom = zoom / 100;
    settingsBtn.hidden = !on;
    settingsBtn.setAttribute('aria-expanded', String(on && open));
    sizes.style.display = on && open ? 'flex' : 'none';
    const r = aside.getBoundingClientRect();
    // متن درشت‌تر جای بیشتری می‌خواهد، پس پنل خودش پهن‌تر می‌شود
    const target = Math.max(width, r.width, 3 * zoom);
    const float = on && target > r.width + 1;
    host.toggleAttribute('data-float', float);
    if (!float) { host.style.cssText = ''; return; }
    const left = Math.max(0, r.left), top = Math.max(0, r.top);
    host.style.left = left + 'px';
    host.style.top = top + 'px';
    host.style.width = Math.min(target, innerWidth - left - 8) + 'px';
    host.style.height = Math.max(200, innerHeight - top - 8) + 'px';
  }
  addEventListener('resize', layout);
  addEventListener('scroll', layout, true);
  toggle.onclick = () => { on = !on; save('namad-khana', on ? 'on' : 'off'); update(); };
  themeBtn.onclick = () => { dark = !dark; save('dy-theme', dark ? 'dark' : 'light'); update(); };
  numBtn.onclick = () => { units = !units; save('dy-num', units ? 'units' : 'full'); last = ''; update(); };

  // عدد سایت (مثل 86.533 M) را به مقدار واقعی تبدیل می‌کند
  const parse = t => {
    const m = t.trim().match(/^([\d,]+(?:\.\d+)?)\s*([KMB])?$/);
    return m ? Number(m[1].replace(/,/g, '')) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2]] || 1) : null;
  };
  const fmt = (n, d = 2) => n.toLocaleString('en-US', { maximumFractionDigits: d });
  function split(t) {
    const n = parse(t);
    if (n === null) return [t || '—', ''];
    if (units)
      for (const [size, name] of [[1e12, 'هزار میلیارد'], [1e9, 'میلیارد'], [1e6, 'میلیون']])
        if (n >= size * 0.999995) return [fmt(n / size), name];
    return [fmt(Math.round(n), 0), ''];
  }
  function put(parent, num, unit, title) {
    el('bdi', 'num', num, parent).dir = 'ltr';
    if (unit) el('span', 'unit', unit, parent);
    if (title) parent.title = title;
  }
  function amount(parent, t) {
    const [num, unit] = split(t), n = parse(t);
    put(parent, num, unit, unit ? fmt(Math.round(n), 0) : '');
  }

  function draw(sections) {
    list.textContent = '';
    for (const s of sections) {
      const card = el('div', 'card', null, list);
      el('h2', null, s.querySelector(K + 'title')?.textContent || 'اطلاعات نماد', card);
      const hero = el('div', 'hero', null, card), grid = el('div', 'grid', null, card);
      for (const r of s.querySelectorAll(K + 'prices>div')) {
        const tile = el('div', 'tile', null, r.matches(K + 'price-change') ? hero : grid);
        let fresh = true;
        for (const c of r.children) {
          // هر برچسب دوم (مثل «اولین») خانه‌ی جدا می‌گیرد
          const target = c.tagName === 'SPAN' && !fresh ? el('div', 'tile', null, grid) : (grid.lastChild && !fresh && !r.matches(K + 'price-change') ? grid.lastChild : tile);
          fresh = false;
          const cls = c.tagName === 'SPAN' ? 'lab' : 'val' + (c.classList.contains('is-positive') ? ' up' : c.classList.contains('is-negative') ? ' down' : '');
          const text = c.textContent.trim() || '—';
          if (c.tagName === 'SPAN') el('span', cls, text, target);
          else put(el('span', cls, null, target), text);
        }
      }
      for (const r of s.querySelectorAll(K + 'stats>div')) {
        let tile, label = '';
        for (const c of r.children) {
          const text = c.textContent.trim();
          if (c.tagName === 'SPAN') { label = text; tile = el('div', 'tile', null, grid); el('span', 'lab', text, tile); }
          else if (tile) {
            const v = el('span', 'val', null, tile);
            if (/EPS|P\/E/.test(label)) put(v, text || '—'); else amount(v, text);
          }
        }
      }
      const rows = [...s.querySelectorAll(K + 'order-row')].map(r => [...r.children].map(c => c.textContent.trim()));
      if (!rows.length) continue;
      const max = Math.max(1, ...rows.flatMap(r => [parse(r[1] || '') || 0, parse(r[4] || '') || 0]));
      // ترتیب ستون‌ها در سایت: خرید = تعداد، حجم، قیمت / فروش = قیمت، حجم، تعداد
      const book = el('div', 'book', null, card);
      for (const [side, title, count, vol, price] of [['buy', 'خرید', 0, 1, 2], ['sell', 'فروش', 5, 4, 3]]) {
        const table = el('table', side, null, book);
        el('caption', null, title, table);
        const head = el('tr', null, null, table);
        ['حجم / تعداد', 'قیمت'].forEach(t => el('th', null, t, head));
        for (const r of rows) {
          const tr = el('tr', null, null, table);
          const volume = el('td', null, null, tr), cost = el('td', null, null, tr);
          amount(el('div', null, null, volume), r[vol] || '');
          const orders = el('small', null, null, volume);
          amount(el('span', null, null, orders), r[count] || '');
          const pct = (parse(r[vol] || '') || 0) / max * 100;
          volume.style.background = `linear-gradient(to left, var(--${side}bar) ${pct}%, var(--${side}) ${pct}%)`;
          put(cost, r[price] || '—');
          cost.style.cssText = `background:var(--${side});font-weight:bold;color:var(--${side === 'buy' ? 'up' : 'down'})`;
        }
      }
    }
    // عدد بلند یک ردیف کامل می‌گیرد تا بریده نشود
    for (const tile of list.querySelectorAll('.grid .tile'))
      if ([...tile.querySelectorAll('.num')].map(n => n.textContent).join(' ').length > 13) tile.classList.add('wide');
  }

  const badge = el('div', null, 'داده‌ور فعال است. روی یک نماد کلیک کنید.', d.body);
  badge.dir = 'rtl';
  badge.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483647;background:#102a56;color:#fff;font:13px Tahoma,sans-serif;padding:8px 14px;border-radius:8px';

  const started = Date.now();
  let dialog = null;
  function guide(force) {
    if (dialog || (!force && load('dv-guide', '0') === '1')) return;
    const before = d.activeElement;
    dialog = el('div', null, null, d.body);
    const r = dialog.attachShadow({ mode: 'open' });
    el('style', null, `
      *{box-sizing:border-box}
      .back{position:fixed;inset:0;z-index:2147483647;background:#0b1526c7;display:flex;padding:16px;overflow:auto;direction:rtl;font:14px/1.9 Vazirmatn,Tahoma,sans-serif}
      .box{margin:auto;width:100%;max-width:480px;background:#fff;color:#101828;border-radius:16px;overflow:hidden}
      .scene{direction:ltr;position:relative;height:220px;background:#102a56;overflow:hidden}
      .win{position:absolute;inset:22px;background:#eef2f8;border-radius:10px;overflow:hidden}
      .row{position:absolute;right:12px;left:45%;height:18px;border-radius:4px;background:#cbd5e6}
      .side{position:absolute;left:10px;top:10px;bottom:10px;width:36%;border-radius:8px;background:#fff;padding:10px;box-shadow:0 3px 12px #0003}
      .side i{display:block;height:14px;margin-bottom:10px;border-radius:4px;background:#cbd5e6}
      .side i:first-child{background:#102a56}.side i:nth-child(3){background:#86d3a5}.side i:nth-child(4){background:#f3aaa4}
      .s0 .side{animation:in 3s ease infinite}
      .s0 .row.pick{animation:pick 3s infinite}
      .hand{position:absolute;width:22px;height:22px;border-radius:50%;background:#fbbf24;border:3px solid #fff;box-shadow:0 2px 8px #0006;animation:tap 3s ease infinite}
      .s1 .side{animation:theme 3s infinite}
      .chip{position:absolute;right:20px;bottom:18px;padding:6px 14px;border-radius:8px;background:#102a56;color:#fff;font-weight:700;direction:rtl}
      .chip.b{animation:blink 3s infinite}
      .s2 .side{animation:grow 3s ease infinite}
      .s3 .side{animation:swap 3s infinite}
      @keyframes in{0%,30%{transform:translateX(-130%)}50%,100%{transform:none}}
      @keyframes pick{0%,25%{background:#cbd5e6}30%,100%{background:#fbbf24}}
      @keyframes tap{0%{right:12%;top:85%}25%,35%{right:25%;top:45%;transform:scale(1)}30%{right:25%;top:45%;transform:scale(.6)}100%{right:12%;top:85%}}
      @keyframes theme{0%,45%{background:#fff}55%,95%{background:#121a2a}}
      @keyframes blink{0%,45%{opacity:0}55%,100%{opacity:1}}
      @keyframes grow{0%,20%{width:36%}55%,80%{width:66%}100%{width:36%}}
      @keyframes swap{0%,45%{filter:none}55%,95%{filter:grayscale(1) sepia(.5)}}
      .text{padding:14px 22px 0;min-height:120px}
      h2{margin:0 0 4px;font-size:18px}p{margin:0;color:#3d475a}
      .dots{display:flex;gap:6px;justify-content:center;padding:6px}
      .dots span{width:8px;height:8px;border-radius:8px;background:#cbd5e6;transition:width .25s}
      .dots span.on{width:24px;background:#102a56}
      .nav{display:flex;gap:8px;padding:8px 22px 18px}
      button{flex:1;padding:9px;border:1px solid #102a56;border-radius:8px;background:#fff;color:#102a56;font:bold 14px Tahoma;cursor:pointer}
      button.main{background:#102a56;color:#fff}button:disabled{opacity:.35;cursor:default}
      button:focus-visible{outline:3px solid #fbbf24}
      @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
    `, r);
    const box = el('div', 'box', null, el('div', 'back', null, r));
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'راهنمای داده‌ور');
    const scene = el('div', 'scene', null, box), text = el('div', 'text', null, box);
    text.setAttribute('aria-live', 'polite');
    const dots = el('div', 'dots', null, box), nav = el('div', 'nav', null, box);
    const slides = [
      ['به داده‌ور خوش آمدید', 'در جدول معاملات روی یک نماد کلیک کنید تا پنل خوانای آن کنار جدول باز شود.'],
      ['نما را مال خودتان کنید', 'در «تنظیمات» تم روشن یا تیره و عدد کامل یا با واحد را انتخاب کنید.'],
      ['اندازه‌ی دلخواه', 'با دکمه‌های «متن» و «پنل» نوشته‌ها را درشت و پنل را پهن کنید. پنل پهن روی بخشی از جدول می‌نشیند.'],
      ['همیشه قابل مقایسه', '«نمای سایت» پنل اصلی را نشان می‌دهد. داده‌ور غیررسمی است، توصیه‌ی خرید و فروش نمی‌دهد و مرجع عددها خود سایت است.']
    ];
    let step = 0;
    const close = () => {
      save('dv-guide', '1');
      d.removeEventListener('keydown', onKey, true);
      dialog.remove(); dialog = null;
      before?.focus?.();
    };
    const button = (label, cls, action) => { const b = el('button', cls, label, nav); b.onclick = action; return b; };
    const prev = button('قبلی', '', () => show(step - 1));
    const next = button('بعدی', 'main', () => (step === slides.length - 1 ? close() : show(step + 1)));
    const skip = button('رد کردن', '', close);
    function show(n) {
      step = n;
      scene.textContent = '';
      scene.className = 'scene s' + n;
      const win = el('div', 'win', null, scene);
      for (let i = 0; i < 6; i++) el('div', i === 2 ? 'row pick' : 'row', null, win).style.top = 14 + i * 27 + 'px';
      const side = el('div', 'side', null, win);
      for (let i = 0; i < 6; i++) el('i', null, null, side);
      if (n === 0) el('div', 'hand', null, win);
      if (n === 1) { el('div', 'chip', '103,860,000,000', win); el('div', 'chip b', '103.86 میلیارد', win); }
      if (n === 3) el('div', 'chip b', 'نمای سایت', win);
      text.textContent = '';
      el('h2', null, slides[n][0], text);
      el('p', null, slides[n][1], text);
      dots.textContent = '';
      slides.forEach((_, i) => el('span', i === n ? 'on' : '', null, dots));
      prev.disabled = n === 0;
      next.textContent = n === slides.length - 1 ? 'شروع' : 'بعدی';
      skip.hidden = n === slides.length - 1;
    }
    // کلیدهای صفحه‌کلید داخل راهنما می‌مانند
    const onKey = e => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        e.preventDefault();
        const list = [prev, next, skip].filter(b => !b.disabled && !b.hidden);
        const at = list.indexOf(r.activeElement);
        list[(at + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus();
      }
    };
    d.addEventListener('keydown', onKey, true);
    show(0);
    next.focus();
  }
  guide(false);

  function update() {
    const aside = d.querySelector(ASIDE);
    // نشانه‌ی اجرا شدن افزونه، تا وقتی پنل نماد باز نیست
    badge.hidden = !!aside || Date.now() - started > 8000;
    if (!aside) { last = ''; return; }
    if (host.parentNode !== aside) aside.prepend(host);
    toggle.textContent = on ? 'نمای سایت' : 'نمای داده‌ور';
    numBtn.textContent = units ? 'عدد کامل' : 'عدد با واحد';
    themeBtn.textContent = dark ? 'روشن' : 'تیره';
    host.toggleAttribute('data-dark', dark);
    numBtn.hidden = themeBtn.hidden = !on;
    list.hidden = !on;
    layout();
    const sections = [...aside.querySelectorAll(K + 'details')];
    if (!on || !sections.length) { aside.removeAttribute('data-nk'); return; }
    const key = sections.map(s => s.innerHTML).join(String.fromCharCode(0));
    try {
      if (key !== last) { draw(sections); last = key; }
      aside.setAttribute('data-nk', '');
    } catch (error) {
      // اگر ساختار سایت عوض شده باشد، نمای اصلی سایت دیده می‌شود
      console.error('داده‌ور:', error);
      aside.removeAttribute('data-nk');
     
    }
  }
  update();
  setInterval(update, 1000);
})();
