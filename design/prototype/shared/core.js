/* Serdeo prototype: shared runtime and components.
   Each dashboard calls X.start({...}). Every label is an [English, Arabic] pair. */
(() => {
  'use strict';
  const S = { lang: 'en', route: '', id: null, ui: {}, drawer: null, modal: null, pop: null, toast: '', nav: false };
  let app, handlers = [], inputs = [], toastTimer, lastFocus = null;

  // ---------- Text and formats ----------
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ONE = /(^|[^\d.,$-])1 (active customers|unpaid|jobs|invoices|quotations|customers|payments|visits|rows|leads|bookings|campaigns|credits|businesses|days|hours|users|accounts|tickets|events|subscribers|lead follow-ups|completed jobs|open jobs|upcoming jobs)\b/g;
  const one = s => s.replace(ONE, (m, a, w) => `${a}1 ${w === 'businesses' ? 'business' : w.replace(/s$/, '')}`);
  const pick = v => { const s = Array.isArray(v) ? v[S.lang === 'ar' ? 1 : 0] : v; return S.lang === 'en' && typeof s === 'string' ? one(s) : s; };
  const t = (en, ar) => esc(pick([en, ar]));
  const T = v => esc(pick(v));
  const locale = () => S.lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
  const num = n => Number(n).toLocaleString('en-US');
  const decimals = c => ['KWD', 'BHD', 'OMR'].includes(c) ? 3 : 2;
  /** Amounts are integer minor units, as in the real product. */
  const money = (minor, cur = 'USD', short) => {
    const d = decimals(cur), v = minor / 10 ** d;
    const s = Math.abs(v).toLocaleString('en-US', short && Number.isInteger(v) ? {} : { minimumFractionDigits: d, maximumFractionDigits: d });
    const sym = { USD: '$', GBP: '£', CAD: 'CA$', AUD: 'A$' }[cur];
    const out = (v < 0 ? '-' : '') + (sym ? sym + s : cur + ' ' + s);
    return S.lang === 'ar' ? `\u2066${out}\u2069` : out; // keeps the sign on the correct side inside Arabic text
  };
  const TODAY = '2026-12-11';
  const asDate = d => new Date(d.length > 10 ? d : d + 'T12:00:00');
  const date = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => d ? asDate(d).toLocaleDateString(locale(), o) : '';
  const addDays = (d, n) => { const x = asDate(d.slice(0, 10)); x.setDate(x.getDate() + n); return [x.getFullYear(), String(x.getMonth() + 1).padStart(2, '0'), String(x.getDate()).padStart(2, '0')].join('-'); };
  const diffDays = (a, b) => Math.round((asDate(a.slice(0, 10)) - asDate(b.slice(0, 10))) / 864e5);
  const time = m => { const h = Math.floor(m / 60), x = String(m % 60).padStart(2, '0'); return (h % 12 || 12) + ':' + x + ' ' + (S.lang === 'ar' ? (h < 12 ? 'ص' : 'م') : (h < 12 ? 'AM' : 'PM')); };
  const bdi = s => `<bdi>${esc(s)}</bdi>`;
  const initials = n => pick(n).split(/\s+/).slice(0, 2).map(w => w[0]).join(S.lang === 'ar' ? '‌' : '').toUpperCase();

  // ---------- Events: closures registered on each render ----------
  const act = fn => `data-a="${handlers.push(fn) - 1}"`;
  const inp = (fn, live) => `data-i="${inputs.push({ fn, live }) - 1}"`;

  // ---------- Icons ----------
  const P = {
    home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7M18 14.5a7 7 0 0 1 4 6.5',
    lead: 'M3 4h18l-7 9v7l-4-2v-5z', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', job: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16', tag: 'M3 12V4h8l10 10-8 8zM7.5 8v.1', quote: 'M6 3h9l4 4v14H6zM9 12h7M9 16h5', bill: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6',
    card: 'M3 6h18v12H3zM3 10h18M7 15h3', chat: 'M4 5h16v11H9l-5 4z', spark: 'M12 3l2 6 6 3-6 3-2 6-2-6-6-3 6-3z', horn: 'M4 10v4h3l9 5V5l-9 5zM19 9a4 4 0 0 1 0 6', chart: 'M4 20V10M10 20V4M16 20v-7M21 20H3', team: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',
    gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', bell: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0', find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16.2 16.2L21 21', x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', menu: 'M4 6h16M4 12h16M4 18h16', more: 'M12 5v.1M12 12v.1M12 19v.1',
    ok: 'M5 12l5 5L20 7', warn: 'M12 4L2.5 20h19zM12 10v4M12 17v.1', next: 'M9 5l7 7-7 7', prev: 'M15 5l-7 7 7 7', up: 'M12 20V5M5 12l7-7 7 7', down: 'M12 4v15M5 12l7 7 7-7', biz: 'M4 21V5l8-2v18M12 9h8v12M2 21h20M8 8v.1M8 12v.1M8 16v.1M16 13v.1M16 17v.1', sync: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
    plug: 'M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3', pulse: 'M3 12h4l3-7 4 14 3-7h4', help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17v.1', pin: 'M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', send: 'M4 12l16-8-6 16-3-7z', phone: 'M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', copy: 'M8 8h12v12H8zM16 8V4H4v12h4', star: 'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3 7.6 14 3 9.6l6.3-.8z'
  };
  const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

  // ---------- Components ----------
  const btn = (label, fn, o = {}) => `<button type="button" class="btn ${o.cls || ''}" ${o.off ? 'disabled' : ''} ${o.title ? `title="${T(o.title)}"` : ''} ${act(fn)}>${o.icon ? icon(o.icon, o.flip ? 'flip' : '') : ''}${T(label)}</button>`;
  const link = (label, fn) => `<button type="button" class="link" ${act(fn)}>${T(label)}</button>`;
  const chip = (label, tone = '') => `<span class="chip ${tone}">${T(label)}</span>`;
  const menu = (items, label = ['More actions', 'إجراءات أخرى']) => `<button type="button" class="iconbtn plain" aria-haspopup="menu" aria-label="${T(label)}" ${act((e, el) => openPop(el, items))}>${icon('more')}</button>`;
  const toggle = (on, fn, label, off) => `<button type="button" class="switch" role="switch" aria-checked="${!!on}" aria-label="${T(label)}" ${off ? 'disabled' : ''} ${act(fn)}></button>`;
  const seg = (opts, val, fn) => `<div class="seg">${opts.map(([k, l]) => `<button type="button" aria-pressed="${k === val}" ${act(() => fn(k))}>${T(l)}</button>`).join('')}</div>`;
  const tabs = (opts, val, fn) => `<div class="tabs" role="tablist">${opts.map(([k, l]) => `<button type="button" role="tab" aria-selected="${k === val}" ${act(() => fn(k))}>${T(l)}</button>`).join('')}</div>`;
  const head = (title, sub, actions = '', back) => `<div class="row between"><div class="row">${back ? `<button type="button" class="iconbtn" aria-label="${t('Back', 'رجوع')}" ${act(back)}>${icon('prev', 'flip')}</button>` : ''}<div><h1 tabindex="-1">${T(title)}</h1>${sub ? `<p class="muted">${T(sub)}</p>` : ''}</div></div><div class="row">${actions}</div></div>`;
  const card = (title, body, o = {}) => `<section class="card ${o.cls || ''}">${title ? `<div class="head"><div><h2>${T(title)}</h2>${o.sub ? `<p class="muted small">${T(o.sub)}</p>` : ''}</div>${o.end ? `<div class="row">${o.end}</div>` : ''}</div>` : ''}${o.flush ? body : `<div class="pad" ${title ? 'style="padding-top:2px"' : ''}>${body}</div>`}</section>`;
  const note = (text, tone = '', end = '') => `<div class="note ${tone}">${icon(tone === 'ok' ? 'ok' : tone ? 'warn' : 'help')}<div class="grow">${T(text)}</div>${end}</div>`;
  const empty = (title, text, end = '') => `<div class="empty"><b>${T(title)}</b><span>${T(text)}</span>${end}</div>`;
  const dl = rows => `<dl class="dl">${rows.filter(Boolean).map(([k, v]) => `<dt>${T(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const kpi = k => {
    const inner = `<span class="l">${T(k.label)}</span><span class="v">${bdi(k.value)}</span><span class="d">${k.delta ? `<span class="${(k.delta[0] === '+') === (k.good !== false) ? 'up' : 'down'}">${bdi(k.delta)}</span> ${t('vs previous period', 'مقارنة بالفترة السابقة')}` : T(k.note || '')}</span>`;
    return k.go ? `<button type="button" class="kpi" ${act(k.go)}>${inner}</button>` : `<div class="kpi">${inner}</div>`;
  };
  const kpis = list => `<div class="kpis">${list.map(kpi).join('')}</div>`;
  const meter = (v, max, label) => { const p = Math.min(100, max ? v / max * 100 : 0); return `<div class="meter ${p >= 100 ? 'red' : p >= 80 ? 'warn' : ''}" role="meter" aria-label="${T(label)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${v}"><i style="width:${p}%"></i></div>`; };
  const table = (cols, rows, o = {}) => `<div class="tw"><table class="stk"><thead><tr>${cols.map(c => `<th scope="col" class="${c.n ? 'n' : ''}" ${o.sort && o.sort.k === c.k ? `aria-sort="${o.sort.d > 0 ? 'ascending' : 'descending'}"` : ''}>${c.sort && o.onSort ? `<button type="button" class="sort" ${act(() => o.onSort(c.k))}>${T(c.label)}${o.sort.k === c.k ? (o.sort.d > 0 ? ' ↑' : ' ↓') : ''}</button>` : T(c.label)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr ${o.go ? `class="go" ${act(() => o.go(r))}` : ''}>${cols.map((c, i) => i ? `<td class="${c.n ? 'n' : ''}" data-l="${T(c.label)}"><div>${c.cell(r)}</div></td>` : `<th scope="row">${o.go ? `<button type="button" class="link" style="color:inherit" ${act(() => o.go(r))}>${c.cell(r)}</button>` : c.cell(r)}</th>`).join('')}</tr>`).join('')}</tbody>${o.foot || ''}</table></div>`;

  /** Searchable, filterable, sortable, paged list. Its state survives page changes. */
  const list = (id, o) => {
    const u = S.ui[id] ??= { q: '', f: {}, page: 0, sort: o.sort || { k: '', d: 1 } }, size = o.size || 10;
    const set = x => { Object.assign(u, { page: 0 }, x); render(); };
    const q = u.q.trim().toLowerCase();
    let rows = o.rows.filter(r => (!q || o.text(r).toLowerCase().includes(q)) && (o.filters || []).every(f => f.always || u.f[f.k] ? f.test(r, u.f[f.k] || '') : true));
    const c = o.cols.find(c => c.k === u.sort.k && c.sort);
    if (c) rows = [...rows].sort((a, b) => { const x = c.sort(a), y = c.sort(b); return (x > y ? 1 : x < y ? -1 : 0) * u.sort.d; });
    const pages = Math.max(1, Math.ceil(rows.length / size)), pg = Math.min(u.page, pages - 1), on = u.q || Object.values(u.f).some(Boolean);
    return `<section class="card"><div class="tools"><label class="find" style="flex:1 1 220px;max-width:360px"><span class="sr">${t('Search', 'بحث')}</span>${icon('find')}<input id="q-${id}" class="in-t" type="search" value="${esc(u.q)}" placeholder="${T(o.hint || ['Search', 'بحث'])}" ${inp(v => set({ q: v }), true)}></label>${(o.filters || []).map(f => `<label><span class="sr">${T(f.label)}</span><select id="f-${id}-${f.k}" class="in-t" style="width:auto" ${inp(v => set({ f: { ...u.f, [f.k]: v } }), true)}><option value="">${T(f.label)}</option>${f.opts.map(([k, l]) => `<option value="${esc(k)}" ${u.f[f.k] === String(k) ? 'selected' : ''}>${T(l)}</option>`).join('')}</select></label>`).join('')}${on ? link(['Clear', 'مسح'], () => set({ q: '', f: {} })) : ''}</div>${rows.length ? table(o.cols, rows.slice(pg * size, pg * size + size), { go: o.go, sort: u.sort, onSort: k => set({ sort: { k, d: u.sort.k === k ? -u.sort.d : 1 } }) }) : on ? empty(['No results', 'لا توجد نتائج'], ['Try a different search or clear the filters.', 'جرّب بحثًا آخر أو امسح التصفية.']) : empty(o.empty?.[0] || ['Nothing here yet', 'لا يوجد شيء بعد'], o.empty?.[1] || '', o.empty?.[2] || '')}${rows.length ? `<div class="pager"><span class="small">${bdi(`${pg * size + 1}-${Math.min(rows.length, pg * size + size)}`)} ${t('of', 'من')} ${num(rows.length)}</span><div class="row"><button type="button" class="btn sm" ${pg ? '' : 'disabled'} ${act(() => set({ page: pg - 1 }))}>${t('Previous', 'السابق')}</button><button type="button" class="btn sm" ${pg < pages - 1 ? '' : 'disabled'} ${act(() => set({ page: pg + 1 }))}>${t('Next', 'التالي')}</button></div></div>` : ''}</section>`;
  };

  // ---------- Charts ----------
  const nice = m => { const p = 10 ** Math.floor(Math.log10(m || 1)), x = m / p; return (x <= 1 ? 1 : x <= 2 ? 2 : x <= 4 ? 4 : x <= 5 ? 5 : x <= 8 ? 8 : 10) * p; };
  const noData = () => empty(['No data for this period', 'لا توجد بيانات لهذه الفترة'], ['Numbers appear here as you use Serdeo.', 'تظهر الأرقام هنا مع استخدامك لـ Serdeo.']);
  const trend = (pts, o = {}) => {
    if (!pts.some(p => p.v)) return noData();
    const max = nice(Math.max(1, ...pts.map(p => p.v))), n = pts.length, f = o.fmt || num, ax = o.axis || f, Y = v => 100 - v / max * 100, step = Math.ceil(n / 7);
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${((i + .5) / n * 100).toFixed(2)} ${Y(p.v).toFixed(2)}`).join('');
    return `<div class="plot"><div class="area">${[0, 1, 2, 3, 4].map(k => `<div class="g" style="top:${100 - k * 25}%"><span>${esc(ax(max * k / 4))}</span></div>`).join('')}${o.bars ? '' : `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${line}L${(n - .5) / n * 100} 100L${.5 / n * 100} 100Z" fill="#0d9488" fill-opacity=".1"/><path d="${line}" fill="none" stroke="#0d9488" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`}<div class="hits">${pts.map((p, i) => `<button type="button" class="hit" aria-label="${T(p.l)}: ${esc(f(p.v))}">${o.bars ? `<i class="col" style="height:calc((100% - 28px) * ${p.v / max})"></i>` : `<i class="mk" style="top:calc((100% - 28px) * ${Y(p.v) / 100})"></i>`}<span class="tip" style="top:calc((100% - 28px) * ${Y(p.v) / 100})">${T(p.l)}: ${bdi(f(p.v))}</span>${(n - 1 - i) % step ? '' : T(p.s || p.l)}</button>`).join('')}</div></div></div>`;
  };
  const COLORS = ['#0d9488', '#d97706', '#4f46e5', '#7b8b94'];
  const donut = (parts, unit, f = num) => {
    if (!parts.some(p => p.v)) return noData();
    const sum = parts.reduce((a, p) => a + p.v, 0) || 1; let acc = 0;
    return `<div class="stack"><div class="donut"><svg viewBox="0 0 42 42" aria-hidden="true">${parts.map((p, i) => { const w = p.v / sum * 100, s = `<circle cx="21" cy="21" r="15.915" fill="none" stroke="${COLORS[i]}" stroke-width="5.5" stroke-dasharray="${Math.max(0, w - 1)} ${101 - w}" stroke-dashoffset="${-acc}"/>`; acc += w; return s; }).join('')}</svg><div><b>${f(sum)}</b><span class="small muted">${T(unit)}</span></div></div><ul>${parts.map((p, i) => `<li class="row" style="padding:7px 0;border-top:1px solid var(--line)"><span class="sw" style="background:${COLORS[i]}"></span><span class="strong grow">${T(p.l)}</span><span class="num">${f(p.v)}</span><span class="muted num" style="width:48px;text-align:end">${Math.round(p.v / sum * 100)}%</span></li>`).join('')}</ul></div>`;
  };
  const bars = (rows, f = num) => { const m = Math.max(1, ...rows.map(r => r.v)); return `<div class="bars">${rows.map(r => `<span>${T(r.l)}</span><i style="width:${r.v / m * 100}%"></i><span class="num strong">${bdi(f(r.v))}</span>`).join('')}</div>`; };

  // ---------- Forms, dialogs, messages ----------
  /** fields: {k,label,type,opts,req,val,hint,full,check(value,values),show(values),live} */
  const form = o => { lastFocus = document.activeElement?.id; S.pop = null; S.modal = { ...o, values: Object.fromEntries(o.fields.map(f => [f.k, f.val ?? (f.type === 'check' ? false : f.type === 'select' && f.req ? f.opts[0]?.[0] ?? '' : '')])), errors: {} }; render(); focusIn('.modal'); };
  const confirm = o => form({ title: o.title, body: o.body, ok: o.ok, danger: o.danger, fields: o.reason ? [{ k: 'reason', label: ['Reason', 'السبب'], req: true, full: true, hint: ['Saved in the audit log.', 'يُحفظ في سجل التدقيق.'] }] : [], submit: v => o.run(v.reason) });
  const fieldHtml = (f, m) => {
    const v = m.values[f.k], e = m.errors[f.k], id = 'm-' + f.k, common = `id="${id}" ${e ? `aria-invalid="true" aria-describedby="${id}-e"` : ''} ${f.off ? 'disabled' : ''}`;
    const on = inp((x, el) => { m.values[f.k] = f.type === 'check' ? el.checked : x; if (f.live) render(); }, true);
    if (f.type === 'check') return `<div class="full"><label class="check"><input type="checkbox" ${common} ${v ? 'checked' : ''} ${on}><span>${T(f.label)}${f.hint ? `<br><span class="small muted">${T(f.hint)}</span>` : ''}</span></label>${e ? `<div class="err" id="${id}-e">${T(e)}</div>` : ''}</div>`;
    const ctl = f.type === 'select' ? `<select class="in-t" ${common} ${on}>${f.req ? '' : `<option value="">${t('None', 'بدون')}</option>`}${f.opts.map(([k, l]) => `<option value="${esc(k)}" ${String(v) === String(k) ? 'selected' : ''}>${T(l)}</option>`).join('')}</select>`
      : f.type === 'textarea' ? `<textarea class="in-t" ${common} ${on}>${esc(v)}</textarea>`
      : `<input class="in-t" type="${f.type === 'number' ? 'text' : f.type || 'text'}" ${f.type === 'number' ? 'inputmode="decimal"' : ''} ${['tel', 'email', 'number'].includes(f.type) ? 'dir="ltr"' : ''} value="${esc(v)}" placeholder="${T(f.ph || '')}" ${common} ${on}>`;
    return `<div class="field ${f.full || f.type === 'textarea' ? 'full' : ''}"><label for="${id}">${T(f.label)}${f.req ? '' : ` <span class="muted small" style="font-weight:400">${t('(optional)', '(اختياري)')}</span>`}</label>${ctl}${e ? `<div class="err" id="${id}-e">${T(e)}</div>` : f.hint ? `<div class="small muted">${T(f.hint)}</div>` : ''}</div>`;
  };
  const submitModal = () => {
    const m = S.modal; if (!m) return; m.errors = {};
    for (const f of m.fields) {
      if (f.show && !f.show(m.values)) continue;
      const v = typeof m.values[f.k] === 'string' ? (m.values[f.k] = m.values[f.k].trim()) : m.values[f.k];
      if (f.req && (v === '' || v === false || v == null)) m.errors[f.k] = ['This is required.', 'هذا الحقل مطلوب.'];
      else if (v && f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) m.errors[f.k] = ['Enter a valid email address.', 'أدخل بريدًا إلكترونيًا صحيحًا.'];
      else if (v && f.type === 'tel' && !/^\+?[\d\s()-]{8,18}$/.test(v)) m.errors[f.k] = ['Enter a valid phone number with country code.', 'أدخل رقم هاتف صحيحًا مع رمز الدولة.'];
      else if (v !== '' && f.type === 'number' && (!/^\d+(\.\d+)?$/.test(v) || (f.min != null && +v < f.min) || (f.max != null && +v > f.max))) m.errors[f.k] = f.max != null ? [`Enter a number from ${f.min || 0} to ${f.max}.`, `أدخل رقمًا من ${f.min || 0} إلى ${f.max}.`] : [`Enter a number of ${f.min || 0} or more.`, `أدخل رقمًا لا يقل عن ${f.min || 0}.`];
      else if (f.check) { const e = f.check(v, m.values); if (e) m.errors[f.k] = e; }
    }
    const bad = m.fields.find(f => m.errors[f.k]);
    if (bad) { render(); document.getElementById('m-' + bad.k)?.focus(); return; }
    S.modal = null; const keep = m.submit(m.values); if (keep === false) S.modal = m; render(); if (!S.modal && lastFocus) document.getElementById(lastFocus)?.focus();
  };
  const drawer = (title, body, foot) => { S.pop = null; S.drawer = title ? { title, body, foot } : null; render(); if (title) focusIn('.drawer'); };
  const toast = m => { S.toast = pick(m); clearTimeout(toastTimer); toastTimer = setTimeout(() => { S.toast = ''; document.querySelector('.toast')?.remove(); }, 3600); render(); };
  const openPop = (el, items) => { const r = el.getBoundingClientRect(), rtl = S.lang === 'ar', h = items.length * 38 + 12; S.pop = { items: items.filter(Boolean), top: r.bottom + h > innerHeight ? Math.max(8, r.top - h) : r.bottom + 4, side: rtl ? `left:${Math.max(8, r.left)}px` : `right:${Math.max(8, innerWidth - r.right)}px` }; render(); document.querySelector('.pop button')?.focus(); };
  const focusIn = sel => requestAnimationFrame(() => { const d = document.querySelector(sel); (d?.querySelector('.ob input, .ob select, .ob textarea') || d)?.focus(); });

  // ---------- Shell ----------
  const go = (route, id = null) => { Object.assign(S, { route, id, drawer: null, modal: null, pop: null, nav: false }); render(); const p = document.querySelector('.page'); if (p) p.scrollTop = 0; document.querySelector('.page h1')?.focus({ preventScroll: true }); };
  const setLang = l => { S.lang = l; try { localStorage.setItem('serdeo-lang', l); } catch {} render(); };
  const shell = () => {
    const full = app.full?.(); if (full) return full;
    return `<div class="shell"><aside class="side ${S.nav ? 'open' : ''}"><div class="brand"><b>Serdeo</b><span>${T(app.label)}</span></div><nav aria-label="${t('Main menu', 'القائمة الرئيسية')}">${app.nav().map(n => `<button type="button" class="nav" ${n.k === (app.current?.() || S.route) ? 'aria-current="page"' : ''} ${act(() => go(n.k))}>${icon(n.icon)}<span>${T(n.label)}</span>${n.count ? `<span class="count">${n.count}</span>` : ''}${n.lock ? `<span style="margin-inline-start:auto">${icon('lock')}</span>` : ''}</button>`).join('')}</nav>${app.side?.() || ''}</aside>
    <div class="main">${app.banner?.() || ''}<header class="top"><button type="button" class="iconbtn burger" aria-label="${t('Open menu', 'فتح القائمة')}" ${act(() => { S.nav = true; render(); })}>${icon('menu')}</button>${app.search ? `<div class="find">${icon('find')}<input id="gq" class="in-t" type="search" autocomplete="off" aria-label="${T(app.search.hint)}" placeholder="${T(app.search.hint)}" value="${esc(S.ui.gq || '')}" ${inp(v => { S.ui.gq = v; render(); }, true)}>${searchResults()}</div>` : ''}<div class="end">${app.top?.() || ''}<button type="button" class="btn" ${act(() => setLang(S.lang === 'ar' ? 'en' : 'ar'))}>${S.lang === 'ar' ? 'English' : 'العربية'}</button>${app.bell ? bell() : ''}${app.user?.() || ''}</div></header><main class="page"><div class="in">${(app.screens[S.route] || app.screens[app.home])(S.id)}</div></main></div></div>`;
  };
  const searchResults = () => {
    const q = (S.ui.gq || '').trim().toLowerCase(); if (q.length < 2) return '';
    const r = app.search.run(q).slice(0, 8), end = () => { S.ui.gq = ''; };
    return `<div class="pop" style="position:absolute;top:48px;inset-inline:0;max-width:none">${r.length ? r.map(x => `<button type="button" ${act(() => { end(); x.go(); })}><span class="grow"><span class="strong">${T(x.label)}</span><br><span class="small muted">${T(x.note)}</span></span></button>`).join('') : `<div class="muted" style="padding:10px">${t('No results', 'لا توجد نتائج')}</div>`}</div>`;
  };
  const bell = () => { const b = app.bell(), n = b.filter(x => !x.read).length; return `<button type="button" class="iconbtn" aria-label="${t('Notifications', 'الإشعارات')}${n ? ` (${n})` : ''}" ${act(() => drawer(['Notifications', 'الإشعارات'], () => { const l = app.bell(); return l.length ? `<div class="list" style="margin:-20px -22px">${l.map(x => `<button type="button" class="item" ${act(() => { x.read = true; x.go ? x.go() : render(); })}><span class="sw" style="border-radius:50%;width:8px;height:8px;background:${x.read ? 'transparent' : 'var(--teal-mark)'}"></span><span class="grow"><span class="strong">${T(x.title)}</span><br><span class="small muted">${T(x.note)}</span></span></button>`).join('')}</div>` : empty(['No notifications', 'لا توجد إشعارات'], ''); }, () => btn(['Mark all as read', 'تحديد الكل كمقروء'], () => { app.bell().forEach(x => { x.read = true; }); render(); })))}>${icon('bell')}${n ? `<span class="dot">${n}</span>` : ''}</button>`; };
  const overlays = () => {
    const closeBtn = fn => `<button type="button" class="iconbtn plain" aria-label="${t('Close', 'إغلاق')}" ${act(fn)}>${icon('x')}</button>`, d = S.drawer, m = S.modal;
    return (d ? `<div class="veil" data-veil="drawer"><section class="drawer" role="dialog" aria-modal="true" aria-label="${T(d.title)}" tabindex="-1"><div class="oh"><h2>${T(d.title)}</h2>${closeBtn(() => drawer())}</div><div class="ob">${d.body()}</div>${d.foot ? `<div class="of">${d.foot()}</div>` : ''}</section></div>` : '')
      + (m ? `<div class="veil mid"><form class="modal ${m.lg ? 'lg' : ''}" role="dialog" aria-modal="true" aria-label="${T(m.title)}" tabindex="-1" novalidate><div class="oh"><h2>${T(m.title)}</h2>${closeBtn(() => { S.modal = null; render(); })}</div><div class="ob">${m.body ? `<p>${T(typeof m.body === 'function' ? m.body(m.values) : m.body)}</p>` : ''}${m.fields.length ? `<div class="fgrid">${m.fields.filter(f => !f.show || f.show(m.values)).map(f => fieldHtml(f, m)).join('')}</div>` : ''}${m.after ? m.after(m.values) : ''}</div><div class="of">${btn(['Cancel', 'إلغاء'], () => { S.modal = null; render(); })}<button type="submit" class="btn ${m.danger ? 'solid-danger' : 'pri'}">${T(m.ok || ['Save', 'حفظ'])}</button></div></form></div>` : '')
      + (S.pop ? `<div class="pop" role="menu" style="top:${S.pop.top}px;${S.pop.side}">${S.pop.items.map(i => `<button type="button" role="menuitem" class="${i.bad ? 'bad' : ''}" ${i.off ? 'disabled' : ''} ${act(() => { S.pop = null; render(); i.run(); })}>${T(i.label)}</button>`).join('')}</div>` : '')
      + (S.toast ? `<div class="toast"><div role="status">${esc(S.toast)}</div></div>` : '');
  };
  function render() {
    const root = document.getElementById('app'), a = document.activeElement, id = a?.id, caret = id && 'selectionStart' in a ? [a.selectionStart, a.selectionEnd] : null;
    const scroll = [...document.querySelectorAll('.page,.side,.ob,[data-keep]')].map(e => [e.dataset.keep || e.className.split(' ')[0], e.scrollTop, e.scrollLeft]);
    handlers = []; inputs = [];
    document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    root.innerHTML = shell() + overlays();
    for (const [k, y, x] of scroll) { const e = root.querySelector(`[data-keep="${k}"]`) || root.querySelector('.' + k); if (e) { e.scrollTop = y; e.scrollLeft = x; } }
    if (id) { const e = document.getElementById(id); if (e && e !== document.activeElement) { e.focus({ preventScroll: true }); if (caret && caret[0] != null) try { e.setSelectionRange(...caret); } catch {} } }
  }
  const start = o => {
    app = o; S.route = o.home; try { S.lang = localStorage.getItem('serdeo-lang') === 'ar' ? 'ar' : 'en'; } catch {}
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-a]');
      if (S.pop && !e.target.closest('.pop')) { S.pop = null; if (!el) return render(); }
      if (S.nav && !e.target.closest('.side') && !el) { S.nav = false; return render(); }
      if (e.target.dataset?.veil) return drawer();
      if (el && !el.disabled) handlers[el.dataset.a]?.(e, el);
    });
    const onInput = e => { const el = e.target.closest('[data-i]'); if (!el || e.isComposing) return; inputs[el.dataset.i]?.fn(el.value, el); };
    document.addEventListener('input', e => { if (e.target.tagName !== 'SELECT' && e.target.type !== 'checkbox') onInput(e); });
    document.addEventListener('change', e => { if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') onInput(e); });
    document.addEventListener('submit', e => { e.preventDefault(); if (e.target.classList.contains('modal')) submitModal(); else app.onSubmit?.(e); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { if (S.pop) S.pop = null; else if (S.modal) S.modal = null; else if (S.drawer) S.drawer = null; else if (S.nav) S.nav = false; else if (S.ui.gq) S.ui.gq = ''; else return; render(); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { const g = document.getElementById('gq'); if (g) { e.preventDefault(); g.focus(); } }
      const d = e.key === 'Tab' && (document.querySelector('.modal') || document.querySelector('.drawer'));
      if (d) { const f = [...d.querySelectorAll('button:not(:disabled),input:not(:disabled),select,textarea')]; if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } }
    });
    render();
  };

  window.X = { S, esc, pick, t, T, num, money, decimals, TODAY, date, addDays, diffDays, time, bdi, initials, act, inp, icon, btn, link, chip, menu, toggle, seg, tabs, head, card, note, empty, dl, kpi, kpis, meter, table, list, trend, donut, bars, form, confirm, drawer, toast, go, setLang, render, start };
})();
