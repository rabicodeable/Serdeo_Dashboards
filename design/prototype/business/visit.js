/* Business dashboard: from the technician's visit to the customer's payment.
   Arrive, start, upload photos, mark as done, owner checks, payment link, paid. */
(() => {
  'use strict';
  const { S, esc, pick, t, T, time, bdi, initials, act, inp, icon, btn, link, chip, head, card, note, empty, form, drawer, toast, go, render } = X;
  const { D, NOW, by, C, V, M, totals, balance, starter, w, log, audit, cash, st, screens, jobInv, isToday } = B;
  const MAX = 10, KIND = { before: ['Before', 'قبل'], after: ['After', 'بعد'] };
  const after = j => j.photos.filter(p => p.kind === 'after');

  // ---------- Photos ----------
  /** Drawn sample pictures, so the demo works without anyone's real photos. */
  const line = (d, c, n) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n}" stroke-linecap="round"/>`;
  const sink = ok => {
    const grid = [40, 80, 120, 160].map(y => `M0 ${y}H320`).concat([40, 80, 120, 160, 200, 240, 280].map(x => `M${x} 0V190`)).join('');
    const pipe = 'M160 44V120a26 26 0 0 0 52 0V104H330', shine = 'M154 44V120a32 32 0 0 0 60 14';
    return `<rect width="320" height="190" fill="#dbe3e6"/>${line(grid, '#c3ced3', 1)}<rect y="190" width="320" height="50" fill="#a98b6d"/><path d="M70 0h180l-22 44H92z" fill="#f7f9fa" stroke="#b3c0c6" stroke-width="2"/>`
      + (ok ? line(pipe, '#9fb0b8', 25) + line(pipe, '#eef2f4', 21) + line(shine, '#fff', 4) + line('M150 70h20M150 100h20M240 95v18', '#0d9488', 7)
        : line(pipe, '#8d6a4c', 22) + line(shine, '#b58a63', 4) + line('M150 92l20 9M206 130l12 11', '#4a3322', 5) + '<path d="M186 156q-9 15 0 19 9-4 0-19M200 174q-7 12 0 15 7-3 0-15" fill="#3f8fb8"/><ellipse cx="186" cy="212" rx="72" ry="12" fill="#6fb3d4"/>');
  };
  const cooler = ok => `<rect width="320" height="240" fill="${ok ? '#dfe8ec' : '#d5d6d0'}"/><rect x="50" y="60" width="220" height="92" rx="12" fill="${ok ? '#fff' : '#d9d4c5'}" stroke="#9aa7ad" stroke-width="2"/>${[0, 1, 2, 3, 4].map(i => line(`M68 ${82 + i * 11}H252`, ok ? '#cfdade' : '#857b62', ok ? 3 : 6)).join('')}`
    + (ok ? [90, 160, 230].map(x => line(`M${x} 166q-12 14 0 28t0 28`, '#60a5c8', 5)).join('') : line('M120 152l-4 26M190 152l3 34', '#8a7f63', 5) + '<ellipse cx="160" cy="216" rx="70" ry="8" fill="#b9b39f"/>');
  const pic = p => p.src ? `<img src="${p.src}" alt="${T(KIND[p.kind])}">` : `<svg viewBox="${p.v ? '90 50 180 135' : '0 0 320 240'}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${T(KIND[p.kind])}">${(p.art === 'hvac' ? cooler : sink)(p.kind === 'after')}</svg>`;

  const view = (j, k) => {
    const step = d => { k = (k + d + j.photos.length) % j.photos.length; render(); }, one = j.photos.length < 2;
    drawer([`Photos, ${j.num}`, `الصور، ${j.num}`], () => {
      const p = j.photos[k];
      return `<div class="big">${pic(p)}</div><div class="row between"><span class="row">${chip(KIND[p.kind], p.kind === 'after' ? 'green' : '')}<span class="muted small">${j.tech ? esc(M(j.tech).name) + t(', ', '، ') : ''}<bdi>${time(p.at)}</bdi></span></span><span class="muted small">${bdi(`${k + 1} / ${j.photos.length}`)}</span></div>`;
    }, () => btn(['Previous', 'السابقة'], () => step(-1), { off: one }) + btn(['Next', 'التالية'], () => step(1), { off: one }));
  };
  const gallery = (j, kind, edit) => `<div class="shots">${j.photos.map((p, k) => p.kind !== kind ? '' : `<div><button type="button" class="shot" aria-label="${t('Open photo', 'فتح الصورة')} ${k + 1}" ${act(() => view(j, k))}>${pic(p)}</button>${edit ? `<button type="button" class="del" aria-label="${t('Remove photo', 'حذف الصورة')} ${k + 1}" ${act(w(() => { j.photos.splice(k, 1); render(); }, isToday(j)))}>${icon('x')}</button>` : ''}</div>`).join('')}</div>`;

  /** Phone photos are large, so they are made smaller before they are kept. */
  const shrink = file => new Promise((ok, no) => {
    const r = new FileReader(), i = new Image(); r.onerror = i.onerror = no; r.onload = () => { i.src = r.result; };
    i.onload = () => { const k = Math.min(1, 1000 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .8)); };
    r.readAsDataURL(file);
  });
  const FULL = [`A job can have up to ${MAX} photos.`, `الحد الأقصى ${MAX} صور لكل مهمة.`];
  const upload = (j, kind, files) => w(async () => {
    let bad = 0, full = false;
    for (const f of files) {
      if (j.photos.length >= MAX) { full = true; break; }
      if (!f.type.startsWith('image/') || f.size > 15e6) { bad++; continue; }
      try { const src = await shrink(f); j.photos.push({ kind, src, at: NOW }); } catch { bad++; }
    }
    j.err = ''; toast(full ? FULL : bad ? ['Some files were not added. Use photos under 15 MB.', 'لم تتم إضافة بعض الملفات. استخدم صورًا أقل من 15 ميغابايت.'] : ['Photos added', 'تمت إضافة الصور']);
  }, isToday(j))();
  const sample = (j, kind) => w(() => {
    if (j.photos.length >= MAX) return toast(FULL);
    j.photos.push({ kind, art: V(j.svc).cat, v: j.photos.filter(p => p.kind === kind).length % 2, at: NOW }); j.err = ''; render();
  }, isToday(j));
  const adder = (j, kind) => `<div class="row" style="gap:8px"><label class="btn sm file">${icon('plus')}${t('Add photos', 'إضافة صور')}<input id="up-${kind}" class="sr" type="file" accept="image/*" multiple ${inp((v, el) => { if (el.files.length) upload(j, kind, [...el.files]); })}></label>${btn(['Use a sample', 'صورة تجريبية'], sample(j, kind), { cls: 'sm' })}</div>`;

  // ---------- Messages to the customer ----------
  const iso = v => `\u2066${v}\u2069`; // keeps "$" on the correct side inside Arabic text
  const CH = { wa: ['WhatsApp', 'واتساب'], own: ['My own WhatsApp', 'واتساب الخاص بي'], email: ['Email', 'البريد الإلكتروني'] };
  const waOn = () => D.wa.state === 'on' && !starter();
  const channels = c => [waOn() ? 'wa' : 'own', c.email && 'email'].filter(Boolean).map(k => [k, CH[k]]);
  /** Adds a message to the job and, for WhatsApp, to the customer's chat in the inbox. */
  const tell = (cust, j, en, ar, o = {}) => {
    const ch = o.ch || (waOn() ? 'wa' : ''), txt = C(cust).lang === 'ar' ? ar : en; if (!ch) return;
    if (j) (j.msgs ??= []).push({ ...o, txt, ch, at: NOW });
    if (ch !== 'wa' || !waOn()) return;
    let x = D.threads.find(z => z.cust === cust && z.ch === 'wa');
    if (!x) D.threads.push(x = { id: B.nid(), cust, ch: 'wa', mode: 'ai', left: 0, unread: 0, msgs: [], job: j?.id });
    x.msgs.push({ from: 'me', txt, pics: o.pics, at: `${Math.floor(NOW / 60)}:${NOW % 60}` });
  };
  /** Sends the payment link for an issued invoice. Only the payment provider can mark it as paid. */
  const deliver = (i, ch, pics) => {
    if (!balance(i) || D.stripe === 'off') return;
    const c = C(i.cust), j = i.job && by('jobs', i.job), first = c.name.split(' ')[0], amt = cash(balance(i)), k = ch || channels(c)[0][0], url = `https://pay.serdeo.example/i/${i.num.toLowerCase()}`;
    const en = `Hi ${first}, ${j ? `the work is finished: ${V(j.svc).name[0]}` : `your invoice ${i.num} is ready`}. Total to pay: ${amt}. Pay safely here: ${url}`;
    const ar = `مرحبًا ${first}، ${j ? `انتهى العمل: ${V(j.svc).name[1]}` : `فاتورتك ${i.num} جاهزة`}. المبلغ المطلوب: ${iso(amt)}. ادفع بأمان من هنا: ${url}`;
    tell(i.cust, j, en, ar, { ch: k, link: i.id, pics: pics && j ? after(j) : null }); i.sent = { ch: k, at: NOW };
    if (j) log(j, `Payment link sent: ${CH[k][0]}`, `أُرسل رابط الدفع: ${CH[k][1]}`);
    if (k !== 'own') return;
    const txt = c.lang === 'ar' ? ar : en;
    setTimeout(() => drawer(['Send from your WhatsApp', 'إرسال من واتساب الخاص بك'], () => `<p>${t('Your WhatsApp number is not connected to Serdeo, so please send this message yourself.', 'رقم واتساب غير مرتبط بـ Serdeo، لذلك يرجى إرسال هذه الرسالة بنفسك.')}</p><textarea id="own" class="in-t" dir="auto" style="min-height:130px" readonly>${esc(txt)}</textarea>`, () => btn(['Copy message', 'نسخ الرسالة'], () => B.copy(txt)) + `<a class="btn pri" style="text-decoration:none" href="https://wa.me/${c.phone.replace(/\D/g, '')}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">${t('Open WhatsApp', 'فتح واتساب')}</a>`));
  };
  const chField = c => ({ k: 'ch', label: ['Send by', 'الإرسال عبر'], type: 'select', req: true, full: true, opts: channels(c), check: () => D.stripe === 'off' && ['Card payments are off, so the customer could not pay. Connect Stripe first, or record a cash payment on the invoice.', 'الدفع بالبطاقة متوقف ولن يتمكن العميل من الدفع. اربط Stripe أولًا أو سجّل دفعة نقدية على الفاتورة.'] });
  const resend = w(i => form({
    title: ['Send the payment link', 'إرسال رابط الدفع'], body: [`${C(i.cust).name} will be asked to pay ${cash(balance(i))}.`, `سيُطلب من ${C(i.cust).name} دفع ${cash(balance(i))}.`], ok: ['Send link', 'إرسال الرابط'], fields: [chField(C(i.cust))],
    submit: v => { deliver(i, v.ch); toast(v.ch === 'own' ? ['Your message is ready', 'رسالتك جاهزة'] : ['Payment link sent', 'تم إرسال رابط الدفع']); }
  }));

  // ---------- Owner: check the photos, then release the payment link ----------
  const approve = j => {
    if (j.status !== 'review') return;
    j.status = 'completed'; j.back = ''; log(j, 'Work approved by the owner', 'وافق المالك على العمل'); audit(`Work approved on ${j.num}`, `تمت الموافقة على العمل في ${j.num}`);
  };
  const release = w(j => {
    const old = jobInv(j);
    if (old?.state === 'issued') { approve(j); B.settle(old); return balance(old) ? resend(old) : toast(['Approved. This invoice is already paid.', 'تمت الموافقة. هذه الفاتورة مدفوعة بالفعل.']); }
    const x = old || B.draftFor({ cust: j.cust, job: j.id }), m = totals(x), dep = old ? B.paid(old) : x.credit, due = Math.max(0, m.total - dep), c = C(j.cust);
    if (!m.total) return B.editPrice(j, ['Add a price first', 'أضف السعر أولًا'], () => setTimeout(() => release(j)));
    const row = (l, v, cls = '') => `<div class="row between ${cls}"><span>${l}</span><span class="num">${bdi(cash(v))}</span></div>`;
    form({
      title: ['Approve and send the payment link', 'الموافقة وإرسال رابط الدفع'], ok: ['Approve and send', 'موافقة وإرسال'],
      body: due ? [`${c.name} gets the invoice and a link to pay.`, `ستصل الفاتورة ورابط الدفع إلى ${c.name}.`] : ['The deposit covers the full amount, so no payment link is needed.', 'العربون يغطي المبلغ كاملًا، لذلك لا حاجة إلى رابط دفع.'],
      fields: due ? [chField(c), ...(after(j).length ? [{ k: 'pics', label: ['Include the photos of the finished work', 'إرفاق صور العمل المنتهي'], type: 'check', val: true }] : [])] : [],
      after: () => `<div class="card pad stack tight">${x.items.map(i => row(esc(i.name) + (+i.qty > 1 ? ` × ${i.qty}` : ''), i.qty * i.price)).join('')}${m.disc ? row(t('Discount', 'الخصم'), -m.disc) : ''}${row(t('Tax', 'الضريبة'), m.tax)}${dep ? row(t('Deposit already paid', 'العربون المدفوع'), -dep) : ''}${row(t('Customer pays', 'يدفع العميل'), due, 'strong')}</div><p class="small muted">${t('The invoice cannot be edited after you send it.', 'لا يمكن تعديل الفاتورة بعد إرسالها.')}</p>`,
      submit: v => {
        if (!['review', 'completed'].includes(j.status) || jobInv(j)?.state === 'issued') return;
        const i = B.saveDraft(x); approve(j); B.issueNow(i); deliver(i, v.ch, v.pics);
        toast(!due ? ['Approved. Nothing left to pay.', 'تمت الموافقة. لا يوجد مبلغ متبقٍ.'] : v.ch === 'own' ? ['Approved. Now send the message.', 'تمت الموافقة. أرسل الرسالة الآن.'] : ['Approved. Payment link sent.', 'تمت الموافقة وإرسال رابط الدفع.']);
      }
    });
  });
  const sendBack = w(j => form({
    title: ['Ask the technician for changes', 'طلب تعديلات من الفني'], body: ["The job opens again on the technician's phone. The customer is not told.", 'تُفتح المهمة مجددًا على هاتف الفني. لن يتم إشعار العميل.'], ok: ['Send back', 'إعادة للفني'],
    fields: [{ k: 'why', label: ['What is missing?', 'ما الناقص؟'], type: 'textarea', req: true }],
    submit: v => { j.status = 'progress'; j.visit = 'working'; j.back = v.why; log(j, `Sent back to the technician: ${v.why}`, `أُعيدت إلى الفني: ${v.why}`); toast(['Sent back to the technician', 'أُعيدت إلى الفني']); }
  }));
  const reviewBtns = j => btn(['Ask for changes', 'طلب تعديلات'], () => sendBack(j)) + btn(['Approve and send payment link', 'الموافقة وإرسال رابط الدفع'], () => release(j), { cls: 'pri' });

  // ---------- Progress, from assigned to paid ----------
  const STEPS = [['Assigned', 'تم التعيين'], ['On the way', 'في الطريق'], ['Arrived', 'وصل'], ['Working', 'يعمل الآن'], ['Check photos', 'مراجعة الصور'], ['Link sent', 'أُرسل الرابط'], ['Paid', 'مدفوعة']];
  const stage = j => { const i = jobInv(j), out = i?.state === 'issued'; return j.status === 'closed' || (out && !balance(i)) ? 6 : j.status === 'completed' ? (out ? 5 : 4) : j.status === 'review' ? 4 : { onway: 1, arrived: 2, working: 3 }[j.visit] || 0; };
  const track = j => { const at = stage(j); return `<ol class="track">${STEPS.map((s, k) => `<li class="${k <= at ? 'on' : ''}" ${k === at ? 'aria-current="step"' : ''}><span>${T(s)}</span></li>`).join('')}</ol><p class="track-s"><span class="strong">${T(STEPS[at])}</span> <span class="muted small">${t(`step ${at + 1} of 7`, `الخطوة ${at + 1} من 7`)}</span></p>`; };
  const photoCard = (j, inFlow) => {
    const i = jobInv(j), wait = i?.state === 'issued' && balance(i), name = M(j.tech)?.name, over = ['review', 'completed', 'closed'].includes(j.status);
    if (!inFlow && !j.photos.length && !j.techNote && !wait && !['review', 'progress'].includes(j.status)) return '';
    const group = k => `<div class="stack tight"><h3>${T(KIND[k])}</h3>${j.photos.some(p => p.kind === k) ? gallery(j, k) : `<span class="muted">${k === 'after' && over ? t('Finished without photos.', 'انتهت بدون صور.') : t('No photos yet.', 'لا توجد صور بعد.')}</span>`}</div>`;
    return card(['Photos of the work', 'صور العمل'], `<div class="stack">${j.status === 'review' ? note([`${name || 'The technician'} finished the job. Check the photos before the customer is asked to pay.`, `أنهى ${name || 'الفني'} المهمة. راجع الصور قبل أن يُطلب من العميل الدفع.`], 'warn') : ''}${j.back ? note([`You asked for changes: ${j.back}`, `طلبت تعديلات: ${j.back}`]) : ''}${group('before')}${group('after')}${j.techNote ? `<div class="stack tight"><h3>${t('Note from the technician', 'ملاحظة الفني')}</h3><p dir="auto">${esc(j.techNote)}</p></div>` : ''}${wait ? note(i.sent ? [`Payment link sent: ${CH[i.sent.ch][0]}. Waiting for ${cash(balance(i))}.`, `أُرسل رابط الدفع: ${CH[i.sent.ch][1]}. بانتظار ${cash(balance(i))}.`] : [`Waiting for ${cash(balance(i))}.`, `بانتظار ${cash(balance(i))}.`], '', btn(i.sent ? ['Send again', 'إرسال مجددًا'] : ['Send payment link', 'إرسال رابط الدفع'], () => resend(i), { cls: 'sm' })) : ''}${inFlow && j.status === 'review' ? `<div class="row">${reviewBtns(j)}</div>` : ''}</div>`);
  };

  // ---------- Demo: the technician's phone, the owner and the customer side by side ----------
  const phone = (title, sub, body, foot, cls) => `<section class="phone ${cls}" aria-label="${T(title)}"><div class="bar"><span class="avatar">${esc(initials(pick(title)))}</span><div><div class="strong">${T(title)}</div><div class="small">${T(sub)}</div></div></div><div class="scr" data-keep="${cls}">${body}</div>${foot ? `<div class="ft">${foot}</div>` : ''}</section>`;
  const optional = `<span class="muted small" style="font-weight:400">${'{o}'}</span>`, opt = () => optional.replace('{o}', t('(optional)', '(اختياري)'));
  const NEXT = { assigned: ['accepted', ['Accept job', 'قبول المهمة']], accepted: ['onway', ['I am on the way', 'أنا في الطريق']], onway: ['arrived', ['I have arrived', 'وصلت']], arrived: ['working', ['Start work', 'بدء العمل']] };
  const techPhone = j => {
    const c = C(j.cust), m = M(j.tech), v = j.visit, ok = isToday(j), open = ['scheduled', 'progress'].includes(j.status), next = NEXT[v];
    if (!m || !v || ['awaiting', 'hold', 'cancelled'].includes(j.status)) return phone(m?.name || ['Technician', 'الفني'], ['Technician app preview', 'معاينة تطبيق الفني'], empty(['No job on this phone', 'لا توجد مهمة على هذا الهاتف'], m ? ['This job is on hold or cancelled.', 'هذه المهمة معلّقة أو ملغاة.'] : ['Assign a technician first.', 'عيّن فنيًا أولًا.'], j.status === 'confirmed' ? btn(['Assign technician', 'تعيين فني'], () => B.assign(j), { cls: 'sm pri' }) : ''), '', 'tech');
    const done = w(() => {
      j.err = !after(j).length ? ['Add at least 1 photo of the finished work.', 'أضف صورة واحدة على الأقل للعمل المنتهي.'] : j.checks.some(x => !x.on) ? ['Finish the checklist first.', 'أكمل قائمة التحقق أولًا.'] : '';
      if (j.err) render(); else B.finish(j, '', m.name);
    }, ok);
    const before = open && ['arrived', 'working'].includes(v) ? `<div class="stack tight"><h3>${t('Photos before work', 'صور قبل العمل')} ${opt()}</h3>${gallery(j, 'before', true)}${adder(j, 'before')}</div>` : '';
    const work = open && v === 'working' ? `<div class="stack tight"><h3>${t('Checklist', 'قائمة التحقق')}</h3>${j.checks.map((x, k) => `<label class="check"><input id="tk${k}" type="checkbox" ${x.on ? 'checked' : ''} ${inp(w(() => { x.on = !x.on; j.err = ''; render(); }, ok))}><span>${T(x.l)}</span></label>`).join('')}</div>
      <div class="stack tight"><h3>${t('Photos of the finished work', 'صور العمل المنتهي')}</h3>${gallery(j, 'after', true)}${adder(j, 'after')}</div>
      <label class="field"><span>${t('Note for the office', 'ملاحظة للمكتب')} ${opt()}</span><textarea id="tn" class="in-t" dir="auto" style="min-height:64px" ${inp(w(x => { j.techNote = x; }, ok))}>${esc(j.techNote || '')}</textarea></label>` : '';
    const body = `<div class="stack" style="gap:16px"><div><div class="strong" style="font-size:17px">${T(V(j.svc).name)}</div><div class="small muted">${esc(j.num)}${t(', ', '، ')}${B.when(j)}</div></div>
      ${j.back && open ? note([`The office asked: ${j.back}`, `طلب المكتب: ${j.back}`], 'warn') : ''}
      <div class="stack tight"><span class="strong">${esc(c.name)}</span><span>${bdi(j.address)}</span>${open ? `<span class="row" style="gap:8px"><a class="btn sm" style="text-decoration:none" target="_blank" rel="noopener" href="https://maps.google.com/?q=${encodeURIComponent(j.address)}">${icon('pin')}${t('Directions', 'الاتجاهات')}</a><a class="btn sm" style="text-decoration:none" href="tel:${c.phone.replace(/\s/g, '')}">${icon('phone')}${t('Call', 'اتصال')}</a></span>` : ''}</div>
      ${j.notes ? `<div><h3>${t('Instructions', 'التعليمات')}</h3><p dir="auto">${esc(j.notes)}</p></div>` : ''}${before}${work}
      ${j.status === 'review' ? note(['Sent to the office. You can go to your next job.', 'تم الإرسال إلى المكتب. يمكنك الانتقال إلى مهمتك التالية.'], 'ok') : open ? '' : note(['The office approved this job.', 'وافق المكتب على هذه المهمة.'], 'ok')}</div>`;
    return phone(m.name, ['Technician app preview', 'معاينة تطبيق الفني'], body, !open ? '' : `${j.err ? `<div class="err" role="alert">${T(j.err)}</div>` : ''}${next ? btn(next[1], w(() => B.advance(j, next[0], m.name), ok), { cls: 'pri' }) : btn(['Mark as done', 'تحديد كمنتهية'], done, { cls: 'pri' })}${['assigned', 'accepted'].includes(v) ? btn(['I cannot do this job', 'لا أستطيع تنفيذ المهمة'], () => B.decline(j)) : ''}`, 'tech');
  };
  const custPhone = j => {
    const i = jobInv(j), pay = x => x.link && i?.id === x.link && balance(i) > 0;
    const bubble = x => `<div class="bub">${x.pics?.length ? shots(x.pics) : ''}<div dir="auto">${esc(x.txt)}</div>${pay(x) ? `<div style="margin-top:8px">${btn([`Pay ${cash(balance(i))}`, `ادفع ${cash(balance(i))}`], () => { S.ui.pub = null; S.ui.pubTo = { inv: i.id, job: j.id }; go('public', ['inv', i.id]); }, { cls: 'pri sm' })}</div>` : ''}<div class="small at">${x.ch === 'email' ? `${T(CH.email)}${t(', ', '، ')}` : ''}<bdi>${time(x.at)}</bdi></div></div>`;
    return phone(D.biz.name, [`What ${C(j.cust).name} sees`, `ما يراه ${C(j.cust).name}`], j.msgs?.length ? `<div class="stack" style="gap:10px">${j.msgs.map(bubble).join('')}</div>` : empty(['No messages yet', 'لا توجد رسائل بعد'], ['The customer gets a message when the technician is on the way.', 'تصل رسالة للعميل عندما يكون الفني في الطريق.']), '', 'wa');
  };
  const shots = l => `<div class="shots two">${l.slice(0, 4).map(p => `<div class="shot">${pic(p)}</div>`).join('')}</div>`;
  screens.flow = id => {
    const j = by('jobs', id); if (!j) return B.missing('jobs'); const i = jobInv(j);
    return head([`${j.num}, from arrival to payment`, `${j.num}، من الوصول إلى الدفع`], ['Demo: use each side to see how the job moves', 'عرض تجريبي: استخدم كل جانب لترى كيف تتقدم المهمة'], '', () => go('job', j.id)) + `<section class="card pad">${track(j)}</section>`
      + `<div class="flow"><div><h2>${t('1. Technician', '1. الفني')}</h2>${techPhone(j)}</div><div class="own"><h2>${t('2. You, the owner', '2. أنت، المالك')}</h2><div class="stack">${photoCard(j, true)}${card(['Job', 'المهمة'], X.dl([[['Status', 'الحالة'], st('job', j.status)], [['Customer', 'العميل'], esc(C(j.cust).name)], [['Price before tax', 'السعر قبل الضريبة'], j.price ? bdi(cash(j.price)) : t('Not set', 'غير محدد')], i && [['Invoice', 'الفاتورة'], `${link(i.num || ['Draft', 'مسودة'], () => go('invoice', i.id))} ${st('inv', B.invStatus(i))}`]]))}</div></div><div><h2>${t('3. Customer', '3. العميل')}</h2>${custPhone(j)}</div></div>`;
  };

  Object.assign(B, { tell, deliver, iso, resend, release, reviewBtns, track, photoCard, shots, after });
})();
