/* Serdeo UI kit: the shared components. Pages only put these together.
   Events, languages and icons come from the runtime the dashboards already use (shared/core.js). */
(() => {
  'use strict';
  const { S, esc, pick, t, T, act, inp, icon, bdi, initials, render } = X;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // ---------- Buttons ----------
  const btn = (label, fn, o = {}) => `<button type="button" ${o.id ? `id="${o.id}"` : ''} class="btn ${o.cls || ''}" ${o.off ? 'disabled' : ''} ${act(fn || (() => {}))}>${o.icon ? icon(o.icon, o.flip ? 'flip' : '') : ''}${T(label)}${o.end ? icon(o.end) : ''}</button>`;
  /** An icon without words always has a name for screen readers and a tooltip. */
  const iconBtn = (name, label, fn, o = {}) => `<button type="button" class="btn sq ${o.cls || 'quiet'}" aria-label="${T(label)}" data-tip="${T(label)}" ${o.off ? 'disabled' : ''} ${act(fn)}>${icon(name, o.flip ? 'flip' : '')}</button>`;
  const menuBtn = (items, label = ['More actions', 'إجراءات أخرى']) => X.menu(items, label).replace('iconbtn plain', 'btn quiet sq');
  const busy = async (el, ms = 1100) => { el.classList.add('load'); el.disabled = true; el.setAttribute('aria-busy', 'true'); await wait(ms); el.classList.remove('load'); el.disabled = false; el.removeAttribute('aria-busy'); };

  // ---------- Inputs ----------
  const search = (id, value, set, o = {}) => `<label class="find"><span class="sr">${T(o.label || ['Search', 'بحث'])}</span>${o.busy ? '<span class="spin"></span>' : icon('find')}<input id="${id}" class="in-t" type="search" autocomplete="off" placeholder="${T(o.hint || ['Search', 'بحث'])}" value="${esc(value)}" ${inp(set, true)}>${value ? `<button type="button" class="clr" aria-label="${t('Clear search', 'مسح البحث')}" ${act(() => { set(''); document.getElementById(id)?.focus(); })}>${icon('x')}</button>` : o.key ? `<kbd>${o.key}</kbd>` : ''}</label>`;
  const field = (id, label, control, o = {}) => `<div class="field"><label for="${id}">${T(label)}${o.opt ? ` <span class="muted" style="font-weight:400">${t('(optional)', '(اختياري)')}</span>` : ''}</label>${control(`id="${id}" ${o.err ? 'aria-invalid="true"' : ''} ${o.err || o.hint ? `aria-describedby="${id}-d"` : ''}`)}${o.err ? `<div class="err" id="${id}-d" role="alert">${icon('warn')}${T(o.err)}</div>` : o.hint ? `<div class="hint" id="${id}-d">${T(o.hint)}</div>` : ''}</div>`;
  const toggle = (id, on, label, fn) => `<button type="button" id="${id}" class="sw" role="switch" aria-checked="${!!on}" aria-label="${T(label)}" ${act(fn)}></button>`;
  const seg = (rows, val, set) => `<div class="seg">${rows.map(([k, l]) => `<button type="button" aria-pressed="${k === val}" ${act(() => set(k))}>${T(l)}</button>`).join('')}</div>`;
  const tabs = (rows, val, set) => `<div class="tabs" role="tablist">${rows.map(([k, l, n]) => `<button type="button" role="tab" id="tab-${k}" aria-selected="${k === val}" ${act(() => set(k))}>${T(l)}${n == null ? '' : `<span class="cnt">${n}</span>`}</button>`).join('')}</div>`;

  /** Filter pill. Dashed when off. When on it shows its value and can be cleared without opening it. */
  const pill = (id, label, rows, val, set) => {
    const open = S.ui.open === id, names = rows.filter(r => val.includes(r.k)).map(r => pick(r.l)), q = S.ui.oq || '';
    const shown = rows.filter(r => pick(r.l).toLowerCase().includes(q.toLowerCase()));
    return `<div class="pick" data-pick><button type="button" id="p-${id}" class="pill ${val.length ? 'on' : ''}" aria-expanded="${open}" aria-haspopup="dialog" ${act(() => { S.ui.open = open ? '' : id; S.ui.oq = ''; render(); document.getElementById(open ? 'p-' + id : 'oq')?.focus(); })}>${val.length ? `<span class="clip">${T(label)}: <b>${esc(names[0])}${names.length > 1 ? ` +${names.length - 1}` : ''}</b></span>` : `${icon('plus')}${T(label)}`}</button>${val.length ? `<button type="button" class="px" aria-label="${t('Clear filter', 'مسح التصفية')} ${T(label)}" ${act(() => set([]))}>${icon('x')}</button>` : ''}
      ${open ? `<div class="drop" role="dialog" aria-label="${T(label)}"><div>${search('oq', q, v => { S.ui.oq = v; render(); })}</div><div>${shown.map(r => `<label class="ck"><input type="checkbox" id="o-${id}-${r.k}" ${val.includes(r.k) ? 'checked' : ''} ${inp(() => set(val.includes(r.k) ? val.filter(x => x !== r.k) : [...val, r.k]))}><span class="grow">${T(r.l)}</span><span class="muted num">${r.n}</span></label>`).join('') || `<p class="muted" style="padding:8px">${t('No match', 'لا توجد نتيجة')}</p>`}</div></div>` : ''}</div>`;
  };
  document.addEventListener('click', e => { if (S.ui.open && !e.target.closest('[data-pick]')) { S.ui.open = ''; render(); } });

  // ---------- Display ----------
  const status = (label, tone = '') => `<span class="st ${tone}">${T(label)}</span>`;
  const avatar = name => `<span class="av ${['', 'b', 'c'][name.length % 3]}" aria-hidden="true">${esc(initials(name))}</span>`;
  const person = (name, sub) => `<span class="row" style="flex-wrap:nowrap;gap:10px">${avatar(name)}<span><span class="med clip" style="display:block">${esc(name)}</span>${sub ? `<span class="small muted clip" style="display:block">${sub}</span>` : ''}</span></span>`;
  const card = (title, body, end = '') => `<section class="card"><div class="ch"><h2>${T(title)}</h2>${end}</div><div class="cb">${body}</div></section>`;
  const details = rows => `<dl class="dl">${rows.map(([k, v]) => `<dt>${T(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const spark = (pts, up) => { const m = Math.max(...pts), n = Math.min(...pts), xy = pts.map((p, i) => `${i / (pts.length - 1) * 70 + 1},${26 - (p - n) / (m - n || 1) * 23}`).join(' '); return `<svg class="sp" viewBox="0 0 72 28" aria-hidden="true"><polyline points="${xy}" fill="none" stroke="${up ? '#0f766e' : '#b42318'}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`; };
  const stat = (label, value, change, good, pts, fn) => `<button type="button" class="card stat" ${act(fn)}><span class="muted">${T(label)}</span><span class="row between" style="flex-wrap:nowrap"><span class="v">${bdi(value)}</span>${spark(pts, good)}</span><span class="small muted"><span class="${good ? 'up' : 'down'}">${bdi(change)}</span> ${t('vs last month', 'مقارنة بالشهر الماضي')}</span></button>`;
  const banner = (text, tone = '', end = '') => `<div class="banner ${tone}" role="status">${icon(tone ? 'warn' : 'help')}<span class="grow">${T(text)}</span>${end}</div>`;

  // ---------- Loading and empty: every list, table and card uses these ----------
  const sk = (w, h = 12, cls = '') => `<span class="sk ${cls}" style="width:${typeof w === 'number' ? w + 'px' : w};height:${h}px"></span>`;
  const loading = html => `<div aria-busy="true"><span class="sr" role="status">${t('Loading', 'جارٍ التحميل')}</span>${html}</div>`;
  const empty = (name, tone, title, text, actions = '') => `<div class="empty"><span class="orb ${tone}">${icon(name)}</span><h2>${T(title)}</h2><p>${T(text)}</p>${actions ? `<div class="row">${actions}</div>` : ''}</div>`;

  // ---------- Toasts: short results that need no answer. With an action they stay until closed. ----------
  const box = document.getElementById('toasts');
  const toast = (type, title, text, action) => {
    const n = document.createElement('div'), paint = (k, a, b, c) => {
      n.className = 'toast ' + k; n.setAttribute('role', k === 'bad' ? 'alert' : 'status');
      n.innerHTML = `${k === 'wait' ? '<span class="spin"></span>' : icon(k === 'ok' ? 'ok' : k === 'bad' ? 'warn' : 'help')}<div class="grow"><div class="med">${T(a)}</div>${b ? `<div class="small muted">${T(b)}</div>` : ''}${c ? `<button type="button" class="link small" data-do style="margin-top:4px">${T(c[0])}</button>` : ''}</div>${k === 'wait' ? '' : `<button type="button" class="x" aria-label="${t('Close', 'إغلاق')}">${icon('x')}</button>`}`;
      n.querySelector('.x')?.addEventListener('click', () => n.remove()); n.querySelector('[data-do]')?.addEventListener('click', () => { n.remove(); c[1](); });
      if (k !== 'wait' && k !== 'bad' && !c) setTimeout(() => n.remove(), 5000);
    };
    paint(type, title, text, action); box.prepend(n); while (box.children.length > 3) box.lastChild.remove();
    return paint;
  };

  // ---------- Dialog: names the thing and the result. `run` may take time; the button shows it. ----------
  const dialog = o => {
    const d = document.createElement('dialog'), from = document.activeElement?.id; d.setAttribute('aria-labelledby', 'dt');
    d.innerHTML = `<form method="dialog" style="display:contents" novalidate><div class="db"><div class="dh">${o.icon ? `<span class="orb ${o.danger ? 'red' : ''}">${icon(o.icon)}</span>` : ''}<div class="grow"><h2 id="dt">${T(o.title)}</h2>${o.text ? `<p>${T(o.text)}</p>` : ''}</div></div>${o.body || ''}${o.reason ? `<div class="field"><label for="d-why">${t('Reason', 'السبب')}</label><textarea id="d-why" class="in-t" aria-describedby="d-e"></textarea><div class="err" id="d-e" role="alert" hidden>${icon('warn')}${t('Write a short reason.', 'اكتب سببًا قصيرًا.')}</div></div>` : ''}${o.typed ? `<div class="field"><label for="d-t">${t('Type', 'اكتب')} <b dir="ltr">${esc(o.typed)}</b> ${t('to confirm', 'للتأكيد')}</label><input id="d-t" class="in-t" dir="ltr" autocomplete="off"></div>` : ''}</div><div class="df"><button type="button" class="btn" data-no>${T(o.no || ['Cancel', 'إلغاء'])}</button>${o.ok ? `<button type="submit" class="btn ${o.danger ? 'danger' : 'pri'}" ${o.typed ? 'disabled' : ''}>${T(o.ok)}</button>` : ''}</div></form>`;
    document.body.append(d); const ok = d.querySelector('[type=submit]'), no = d.querySelector('[data-no]'); let working = false;
    const shut = () => { if (working) return; d.close(); d.remove(); if (from) document.getElementById(from)?.focus(); };
    no.onclick = shut; d.oncancel = e => { e.preventDefault(); shut(); }; d.onclick = e => { if (e.target === d && !o.danger) shut(); };
    d.querySelector('#d-t')?.addEventListener('input', e => { ok.disabled = e.target.value.trim() !== o.typed; });
    d.querySelector('form').onsubmit = async e => {
      e.preventDefault(); if (working || !ok) return; const why = d.querySelector('#d-why');
      if (why && !why.value.trim()) { why.setAttribute('aria-invalid', 'true'); d.querySelector('#d-e').hidden = false; return why.focus(); }
      working = true; no.disabled = true; await busy(ok, 1000); working = false; shut(); o.run?.(why?.value.trim());
    };
    d.showModal(); (d.querySelector('textarea,input') || (o.danger ? no : ok || no)).focus(); return shut;
  };

  /** Ctrl K: one place to go anywhere or do anything. */
  const command = rows => {
    if (document.querySelector('dialog')) return; const d = document.createElement('dialog'); d.className = 'cmd'; d.setAttribute('aria-label', pick(['Search and commands', 'البحث والأوامر'])); let q = '', at = 0, hit = rows;
    d.innerHTML = `<div class="find"><span class="ic" hidden></span><input class="in-t" style="padding-inline:18px" type="search" aria-label="${t('Search', 'بحث')}" placeholder="${t('Find a page or an action', 'ابحث عن صفحة أو إجراء')}"></div><ul></ul>`;
    const go = r => { d.close(); d.remove(); r?.run(); }, draw = () => { hit = rows.filter(r => pick(r.l).toLowerCase().includes(q)); at = Math.min(at, Math.max(0, hit.length - 1)); d.querySelector('ul').innerHTML = hit.map((r, i) => `<li><button type="button" data-k="${i}" aria-selected="${i === at}">${icon(r.ic)}${T(r.l)}</button></li>`).join('') || `<li class="muted" style="padding:14px">${t('Nothing found', 'لم يتم العثور على شيء')}</li>`; };
    d.addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); at = 0; draw(); }); d.oncancel = () => d.remove();
    d.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(hit[at]); } if (/Arrow(Up|Down)/.test(e.key)) { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + hit.length) % (hit.length || 1); draw(); } });
    d.onclick = e => { const b = e.target.closest('[data-k]'); if (b) go(hit[+b.dataset.k]); else if (e.target === d) go(); }; draw(); document.body.append(d); d.showModal(); d.querySelector('input').focus();
  };

  window.K = { wait, btn, iconBtn, menuBtn, busy, search, field, toggle, seg, tabs, pill, status, avatar, person, card, details, stat, banner, sk, loading, empty, toast, dialog, command };
})();
