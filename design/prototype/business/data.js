/* Business dashboard: sample data and business rules. All people and figures are invented. */
(() => {
  'use strict';
  const { S, TODAY, addDays, diffDays, toast, form, confirm, render, pick, asTime, time, date, money } = X;
  const day = n => addDays(TODAY, n), NOW = 680; // the demo clock is fixed at 11:20 AM
  const svc = (id, en, ar, cat, dur, type, price, skill, o = {}) => ({ id, name: [en, ar], cat, dur, type, price, skill, buffer: 15, online: true, active: true, ...o });

  const D = {
    mode: 'pro', // pro | starter | pastdue | readonly : changes plan and access in the preview menu
    biz: { name: 'BlueFlow Plumbing & Air', owner: 'Sam Carter', email: 'sam@blueflow.example', phone: '+1 512 555 0100', city: 'Austin', country: ['United States', 'الولايات المتحدة'], cur: 'USD', tz: 'America/Chicago', tax: 8.25, taxNo: '74-5550199', slug: 'blueflow', auto: true, lead: 2, ahead: 60, cancelH: 24, terms: 14, valid: 14, prefix: { job: 'J-', quote: 'Q-', inv: 'INV-' }, color: '#0f766e', hours: { 0: null, 1: [480, 1080], 2: [480, 1080], 3: [480, 1080], 4: [480, 1080], 5: [480, 1080], 6: [540, 840] }, holidays: [{ d: '2026-12-25', n: ['Christmas Day', 'يوم عيد الميلاد'] }, { d: '2027-01-01', n: ["New Year's Day", 'رأس السنة'] }], areas: ['78701', '78702', '78703', '78704', '78745', '78751', '78757'] },
    skills: { plumbing: ['Plumbing', 'سباكة'], hvac: ['Heating and cooling', 'تدفئة وتكييف'], electrical: ['Electrical', 'كهرباء'] },
    services: [
      svc(1, 'Leak repair', 'إصلاح تسرب', 'plumbing', 60, 'fixed', 14900, 'plumbing'), svc(2, 'Drain cleaning', 'تنظيف المجاري', 'plumbing', 90, 'fixed', 18900, 'plumbing'),
      svc(3, 'Water heater installation', 'تركيب سخان ماء', 'plumbing', 240, 'quote', 0, 'plumbing'), svc(4, 'AC maintenance', 'صيانة المكيف', 'hvac', 90, 'fixed', 12900, 'hvac'),
      svc(5, 'AC installation', 'تركيب مكيف', 'hvac', 360, 'quote', 0, 'hvac', { online: false }), svc(6, 'Emergency callout', 'زيارة طارئة', 'plumbing', 60, 'from', 24900, 'plumbing')
    ],
    team: [
      { id: 1, name: 'Ali Hassan', phone: '+1 512 555 0111', skills: ['plumbing'], hours: [480, 1020], days: [1, 2, 3, 4, 5], off: [], color: '#0d9488', active: true },
      { id: 2, name: 'Maria Lopez', phone: '+1 512 555 0112', skills: ['hvac'], hours: [480, 1020], days: [1, 2, 3, 4, 5], off: [], color: '#4f46e5', active: true },
      { id: 3, name: 'James Reed', phone: '+1 512 555 0113', skills: ['plumbing', 'electrical'], hours: [540, 1080], days: [1, 2, 3, 4, 5, 6], off: [], color: '#b45309', active: true },
      { id: 4, name: 'Priya Shah', phone: '+1 512 555 0114', skills: ['hvac', 'plumbing'], hours: [480, 1020], days: [1, 2, 3, 4, 5], off: [day(0)], color: '#9d4b7c', active: true }
    ],
    customers: [], leads: [], jobs: [], quotes: [], invoices: [], activity: [], notes: [], audit: [], seq: { job: 588, quote: 1052, inv: 1106, id: 1000 }
  };
  const cust = (id, name, phone, city, o = {}) => D.customers.push({ id, name, phone: '+1 512 555 ' + phone, email: name.toLowerCase().replace(/[^a-z]+/g, '.') + '@mail.example', city, address: '', tags: [], source: 'widget', consent: { email: true, wa: true }, created: day(-200), lang: 'en', notes: [], archived: false, ...o });
  cust(1, 'Olivia Bennett', '0121', 'Austin', { address: '1204 Willow Creek Dr, 78745', tags: ['vip'], created: day(-420) });
  cust(2, 'Marcus Hill', '0122', 'Austin', { address: '88 Barton Springs Rd, 78704', source: 'whatsapp' });
  cust(3, 'Layla Haddad', '0123', 'Round Rock', { address: '510 Mays St, 78664', lang: 'ar', source: 'ai' });
  cust(4, 'Greenway Offices LLC', '0124', 'Austin', { address: '700 Lavaca St, 78701', tags: ['commercial'], source: 'manual', created: day(-510) });
  cust(5, 'Daniel Kim', '0125', 'Austin', { address: '3307 Speedway, 78751', consent: { email: true, wa: false } });
  cust(6, 'Sophie Turner', '0126', 'Cedar Park', { address: '41 Cypress Ln, 78613', source: 'page' });
  cust(7, 'Robert Nguyen', '0127', 'Austin', { address: '915 E 6th St, 78702', consent: { email: false, wa: false } });
  cust(8, 'Harper Dental Clinic', '0128', 'Austin', { address: '2400 Burnet Rd, 78757', tags: ['commercial'], source: 'manual' });
  cust(9, 'Emma Walsh', '0129', 'Austin', { address: '620 Oltorf St, 78704', created: day(-30) });
  cust(10, 'Carlos Rivera', '0130', 'Pflugerville', { address: '17 Pecan St, 78660', source: 'import' });
  cust(11, 'Grace Miller', '0131', 'Austin', { address: '5012 Duval St, 78751', created: day(-12), source: 'page' });
  cust(12, 'Noah Patel', '0132', 'Austin', { address: '2211 S Lamar Blvd, 78704', created: day(-3) });
  cust(13, 'Ruth Adler', '0133', 'Austin', { address: '904 Koenig Ln, 78751', created: day(-380), source: 'import' });
  cust(14, 'Tom Becker', '0134', 'Austin', { address: '1500 W 38th St, 78731', created: day(-300), archived: true });

  const ph = (kind, art, v, at) => ({ kind, art, v, at });
  // Jobs: [number, customer, service, day offset, start, technician, status, extra]
  [[560, 13, 4, -118, 600, 2, 'closed'], [564, 1, 4, -92, 540, 2, 'closed'], [569, 10, 2, -64, 600, 1, 'closed'], [571, 5, 1, -40, 660, 3, 'closed'], [573, 4, 4, -28, 540, 2, 'closed', { rec: 'monthly', series: 1 }], [575, 8, 2, -15, 780, 1, 'completed'], [576, 6, 4, -9, 600, 4, 'closed'], [577, 2, 1, -4, 540, 1, 'completed', { photos: [ph('after', 'plumbing', 1, 598)] }], [578, 9, 6, -2, 900, 3, 'closed', { price: 31500, prio: 'urgent', photos: [ph('before', 'plumbing', 0, 905), ph('after', 'plumbing', 0, 962)] }],
    [579, 1, 1, 0, 540, 1, 'review', { visit: 'done', photos: [ph('before', 'plumbing', 0, 548), ph('before', 'plumbing', 1, 549), ph('after', 'plumbing', 0, 601), ph('after', 'plumbing', 1, 602)], techNote: 'Replaced the cracked trap and two washers. Ran the water for 10 minutes, no leaks.' }], [580, 4, 4, 0, 600, 2, 'progress', { visit: 'working', rec: 'monthly', series: 1, photos: [ph('before', 'hvac', 0, 606)] }], [581, 2, 2, 0, 720, 1, 'scheduled', { visit: 'accepted' }], [582, 12, 1, 0, 840, 3, 'scheduled', { visit: 'assigned' }], [583, 11, 4, 0, 840, 2, 'scheduled', { visit: 'assigned' }], [584, 3, 6, 0, 960, null, 'confirmed', { prio: 'urgent', source: 'ai' }],
    [585, 6, 1, 1, 600, 3, 'scheduled', { visit: 'assigned' }], [586, 9, 2, 3, 600, null, 'awaiting', { source: 'widget' }], [587, 8, 4, 4, 540, 2, 'scheduled', { visit: 'accepted' }], [588, 4, 4, 28, 600, 2, 'scheduled', { visit: 'assigned', rec: 'monthly', series: 1 }]
  ].forEach(([n, c, s, d, start, tech, status, o = {}]) => {
    const v = D.services.find(x => x.id === s), cu = D.customers.find(x => x.id === c);
    D.jobs.push({ id: n, num: 'J-0' + n, cust: c, svc: s, date: day(d), start, dur: v.dur, tech, status, visit: null, price: v.price, prio: 'normal', notes: '', address: cu.address, source: 'manual', checks: [['Protect the floor and furniture', 'حماية الأرضية والأثاث'], ['Test the repair', 'اختبار الإصلاح'], ['Clean the work area', 'تنظيف مكان العمل']].map(l => ({ l, on: ['review', 'completed', 'closed'].includes(status) })), photos: [], log: [{ t: ['Job created', 'تم إنشاء المهمة'], at: day(Math.min(0, d) - 2) }], ...o });
  });
  Object.assign(D.jobs.find(j => j.id === 579), { msgs: [{ ch: 'wa', at: 522, txt: 'Ali Hassan from BlueFlow Plumbing & Air is on the way to you.' }], log: [['Work done (Ali Hassan)', 'انتهى العمل (Ali Hassan)'], ['Working (Ali Hassan)', 'يعمل الآن (Ali Hassan)'], ['Arrived (Ali Hassan)', 'وصل (Ali Hassan)'], ['On the way (Ali Hassan)', 'في الطريق (Ali Hassan)']].map(x => ({ t: x, at: TODAY })).concat({ t: ['Job created', 'تم إنشاء المهمة'], at: day(-2) }) });
  D.jobs.find(j => j.id === 581).notes = 'Gate code 4471. Please call on arrival.';

  const lead = (id, name, phone, s, status, age, source, o = {}) => D.leads.push({ id, name, phone: '+1 512 555 ' + phone, email: '', svc: s, status, created: day(-age), source, note: '', follow: '', lost: '', ...o });
  lead(1, 'Hannah Cole', '0141', 5, 'new', 0, 'ai', { note: 'Two-storey house, about 2,100 sq ft. Wants a price this week.' }); lead(2, 'Peter Novak', '0142', 3, 'new', 0, 'website'); lead(3, 'Yusuf Rahman', '0143', 2, 'new', 1, 'whatsapp');
  lead(4, 'Amelia Stone', '0144', 5, 'contacted', 3, 'widget', { follow: day(0), note: 'Asked to call back after 2 PM.' }); lead(5, 'Lakeside Cafe', '0145', 2, 'contacted', 4, 'phone', { follow: day(2) }); lead(6, 'Victor Lane', '0146', 3, 'qualified', 6, 'page', { follow: day(-1) });
  lead(7, 'Nora Fields', '0147', 5, 'quoted', 8, 'widget'); lead(8, 'Ben Archer', '0148', 1, 'won', 14, 'whatsapp'); lead(9, 'Iris Chen', '0149', 3, 'lost', 20, 'page', { lost: 'price' });

  const it = (name, qty, price, o = {}) => ({ name, qty, price, disc: 0, opt: false, on: true, ...o });
  const quote = (n, who, age, status, items, o = {}) => D.quotes.push({ id: n, num: 'Q-' + n, ...who, created: day(-age), valid: day(14 - age), status, items, disc: 0, dep: 0, depPaid: false, rev: 1, note: '', ...o });
  quote(1045, { cust: 4 }, 30, 'approved', [it('AC maintenance plan, 12 visits', 12, 11900)], { signed: 'D. Greenway' });
  quote(1046, { cust: 13 }, 24, 'expired', [it('Water heater, 50 gallon', 1, 98000), it('Installation', 1, 45000)]);
  quote(1048, { lead: 7 }, 6, 'viewed', [it('Split AC unit, 3 ton', 1, 289000), it('Installation and testing', 1, 95000), it('Smart thermostat', 1, 18900, { opt: true, on: false })], { dep: 30 });
  quote(1049, { cust: 5 }, 5, 'sent', [it('Bathroom pipe replacement', 1, 64000), it('Wall repair', 1, 12000)]);
  quote(1050, { cust: 8 }, 3, 'changes', [it('Second AC unit, 2 ton', 1, 215000), it('Installation', 1, 80000)], { msg: 'Can you quote without the wall bracket?' });
  quote(1051, { cust: 2 }, 2, 'approved', [it('Water heater, 40 gallon', 1, 86000), it('Installation', 1, 42000)], { dep: 25, signed: 'Marcus Hill' });
  quote(1052, { cust: 9 }, 0, 'draft', [it('Kitchen drain replacement', 1, 38000)]);

  const inv = (n, c, j, age, items, pays = [], o = {}) => D.invoices.push({ id: n, num: 'INV-' + n, cust: c, job: j, items, issued: day(-age), due: day(14 - age), state: 'issued', disc: 0, pays, ...o });
  const pay = (amt, method, age) => ({ amt, method, date: day(-age), ref: method === 'card' ? 'Stripe' : '', status: 'ok' });
  inv(1095, 13, 560, 118, [it('AC maintenance', 1, 12900)], [pay(13964, 'card', 116)]); inv(1096, 1, 564, 92, [it('AC maintenance', 1, 12900)], [pay(13964, 'card', 91)]); inv(1097, 10, 569, 63, [it('Drain cleaning', 1, 18900)], [pay(20459, 'cash', 63)]);
  inv(1098, 5, 571, 40, [it('Leak repair', 1, 14900)], [pay(16129, 'card', 38)]); inv(1099, 4, 573, 28, [it('AC maintenance', 1, 12900)], [pay(13964, 'bank', 20)]); inv(1100, 8, 575, 15, [it('Drain cleaning', 1, 18900), it('Extra pipe section', 2, 4500)], []);
  inv(1101, 6, 576, 9, [it('AC maintenance', 1, 12900)], [pay(13964, 'card', 8)]); inv(1102, 7, null, 22, [it('Faucet replacement', 1, 21000)], [pay(10000, 'card', 18)]); inv(1103, 2, 577, 4, [it('Leak repair', 1, 14900)], []);
  inv(1104, 12, null, 3, [it('Inspection', 1, 8900)], [], { state: 'void', why: 'Wrong customer' }); inv(1105, 9, 578, 2, [it('Emergency callout', 1, 31500)], [pay(34099, 'card', 1)]);
  inv(1106, 11, null, 1, [it('AC filter replacement', 2, 4900)], []);
  D.invoices.push({ id: 900, num: '', cust: 8, job: null, items: [it('AC filter replacement', 3, 4900)], issued: '', due: '', state: 'draft', disc: 0, pays: [] });

  // 90 days of revenue (cents) and bookings. Weekends are quieter.
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  D.series = Array.from({ length: 90 }, (_, i) => { const d = day(i - 89), wd = new Date(d + 'T12:00').getDay(), k = wd === 0 ? 0 : wd === 6 ? .5 : 1; return { d, rev: Math.round((52000 + i * 420 + rnd() * 46000) * k / 100) * 100, book: Math.round((3 + i / 45 + rnd() * 3) * k) }; });

  D.activity = [
    { ic: 'card', t: ['Emma Walsh paid INV-1105', 'دفعت Emma Walsh الفاتورة INV-1105'], at: ['25 min ago', 'قبل 25 دقيقة'], go: ['invoice', 1105] }, { ic: 'spark', t: ['AI booked an emergency visit for Layla Haddad', 'حجز المساعد زيارة طارئة لـ Layla Haddad'], at: ['48 min ago', 'قبل 48 دقيقة'], go: ['job', 584] },
    { ic: 'job', t: ['Ali Hassan finished J-0579. Check the photos.', 'أنهى Ali Hassan المهمة J-0579. راجع الصور.'], at: ['1 hour ago', 'قبل ساعة'], go: ['job', 579] }, { ic: 'lead', t: ['New lead: Hannah Cole', 'عميل محتمل جديد: Hannah Cole'], at: ['2 hours ago', 'قبل ساعتين'], go: ['leads'] }, { ic: 'quote', t: ['Nora Fields viewed Q-1048', 'شاهدت Nora Fields العرض Q-1048'], at: ['Yesterday', 'أمس'], go: ['quote', 1048] }
  ];
  D.notes = [
    { title: ['Photos are ready to check', 'الصور جاهزة للمراجعة'], note: ['J-0579, Olivia Bennett', 'J-0579، Olivia Bennett'], go: ['job', 579] },
    { title: ['Booking waiting for approval', 'حجز بانتظار الموافقة'], note: ['Emma Walsh, drain cleaning', 'Emma Walsh، تنظيف المجاري'], go: ['job', 586] }, { title: ['AI needs your help', 'المساعد يحتاج مساعدتك'], note: ['A customer asked for a discount', 'طلب عميل خصمًا'], go: ['inbox', 2] }, { title: ['Harper Dental Clinic asked for changes', 'طلبت Harper Dental Clinic تعديلات'], note: ['Quotation Q-1050', 'عرض السعر Q-1050'], go: ['quote', 1050] }
  ];

  // ---------- Lookups ----------
  const by = (k, id) => D[k].find(x => x.id === id), C = id => by('customers', id), V = id => by('services', id), M = id => by('team', id);
  const who = x => x.cust ? C(x.cust) : by('leads', x.lead);

  // ---------- Money: half-up per line, then summed ----------
  const totals = x => {
    const lines = x.items.filter(i => !i.opt || i.on), sub = lines.reduce((a, i) => a + i.qty * i.price, 0), k = 1 - (x.disc || 0) / 100;
    let net = 0, tax = 0; for (const i of lines) { const n = Math.round(i.qty * i.price * k); net += n; tax += Math.round(n * D.biz.tax / 100); }
    return { sub, disc: sub - net, net, tax, total: net + tax };
  };
  const paid = i => i.pays.reduce((a, p) => a + (p.status === 'ok' ? p.amt : 0), 0), refunded = i => i.pays.reduce((a, p) => a + (p.refund || 0), 0);
  const balance = i => i.state !== 'issued' ? 0 : Math.max(0, totals(i).total - paid(i));
  const invStatus = i => i.state !== 'issued' ? i.state : refunded(i) ? 'refunded' : !balance(i) ? 'paid' : diffDays(i.due, TODAY) < 0 ? 'overdue' : paid(i) ? 'partial' : 'unpaid';
  const deposit = q => Math.round(totals(q).total * q.dep / 100);

  // ---------- Availability: the only place that decides if a time works ----------
  const busy = j => !['cancelled', 'awaiting'].includes(j.status) || (j.status === 'awaiting' && j.tech);
  const conflicts = (tech, sv, d, start, dur, skip) => {
    const m = M(tech), s = V(sv), wd = new Date(d + 'T12:00').getDay(), out = []; if (!m) return out;
    const h = D.biz.hours[wd], hol = D.biz.holidays.find(x => x.d === d);
    if (hol) out.push(['The business is closed for a holiday', 'الشركة مغلقة بسبب عطلة']);
    if (!h || start < h[0] || start + dur > h[1]) out.push(['Outside business hours', 'خارج ساعات عمل الشركة']);
    if (!m.active) out.push([`${m.name} is deactivated`, `${m.name} غير مفعّل`]);
    if (!m.days.includes(wd) || m.off.includes(d)) out.push([`${m.name} has the day off`, `${m.name} في إجازة`]); else if (start < m.hours[0] || start + dur > m.hours[1]) out.push([`Outside ${m.name}'s working hours`, `خارج ساعات عمل ${m.name}`]);
    if (s && !m.skills.includes(s.skill)) out.push([`${m.name} does not have the skill: ${D.skills[s.skill][0]}`, `${m.name} لا يملك المهارة: ${D.skills[s.skill][1]}`]);
    const hit = D.jobs.find(j => j.id !== skip && j.tech === tech && j.date === d && busy(j) && start < j.start + j.dur + (V(j.svc)?.buffer || 0) && j.start < start + dur + (s?.buffer || 0));
    if (hit) out.push([`Overlaps ${hit.num} at ${time(hit.start)}`, `يتعارض مع ${hit.num} الساعة ${time(hit.start)}`]);
    return out;
  };
  /** `online` applies the minimum notice customers and the AI must respect. The owner can book sooner. */
  const slots = (sv, d, tech, skip, online) => {
    const s = V(sv), out = []; if (!s || diffDays(d, TODAY) < 0) return out;
    for (let m = 480; m <= 1080; m += 30) { if (diffDays(d, TODAY) * 1440 + m < NOW + (online ? D.biz.lead * 60 : 10)) continue; const free = D.team.filter(x => (!tech || x.id === +tech) && !conflicts(x.id, sv, d, m, s.dur, skip).length); if (free.length) out.push({ m, free }); }
    return out;
  };

  // ---------- Access and records ----------
  const readonly = () => ['readonly', 'suspended'].includes(D.mode), starter = () => D.mode === 'starter';
  /** Wraps an action so a read-only account cannot change anything. `today` marks the allowed exceptions. */
  const w = (fn, ok) => (...a) => { if (readonly() && !ok?.()) return toast(['Your account is read-only. Choose a plan to make changes.', 'حسابك للقراءة فقط. اختر باقة لإجراء التغييرات.']); return fn(...a); };
  const feed = (ic, t, go) => D.activity.unshift({ ic, t, at: ['Just now', 'الآن'], go });
  const log = (j, en, ar) => j.log.unshift({ t: [en, ar], at: TODAY, now: true });
  const audit = (en, ar) => D.audit.unshift({ t: [en, ar], who: D.biz.owner, at: TODAY });
  const nid = () => ++D.seq.id;
  const opts = (rows, l) => rows.map(r => [String(r.id), l(r)]);
  const cents = v => Math.round(parseFloat(v || 0) * 100), units = v => v ? String(v / 100) : '';
  const cash = (v, s) => money(v, D.biz.cur, s);

  const ST = {
    job: { awaiting: ['Awaiting approval', 'بانتظار الموافقة', 'amber'], confirmed: ['Needs technician', 'بحاجة إلى فني', 'amber'], scheduled: ['Scheduled', 'مجدولة', 'blue'], progress: ['In progress', 'قيد التنفيذ', 'violet'], review: ['Check photos', 'راجع الصور', 'amber'], completed: ['Completed', 'مكتملة', 'green'], closed: ['Closed', 'مغلقة', ''], hold: ['On hold', 'معلّقة', 'amber'], cancelled: ['Cancelled', 'ملغاة', 'red'] },
    visit: { assigned: ['Assigned', 'تم التعيين'], accepted: ['Accepted', 'تم القبول'], onway: ['On the way', 'في الطريق'], arrived: ['Arrived', 'وصل'], working: ['Working', 'يعمل الآن'], done: ['Done', 'انتهى'] },
    inv: { draft: ['Draft', 'مسودة', ''], unpaid: ['Unpaid', 'غير مدفوعة', 'blue'], partial: ['Partially paid', 'مدفوعة جزئيًا', 'amber'], paid: ['Paid', 'مدفوعة', 'green'], overdue: ['Overdue', 'متأخرة', 'red'], refunded: ['Refunded', 'مستردة', 'violet'], void: ['Void', 'ملغاة', ''] },
    quote: { draft: ['Draft', 'مسودة', ''], sent: ['Sent', 'مُرسل', 'blue'], viewed: ['Viewed', 'تمت المشاهدة', 'violet'], changes: ['Changes requested', 'طُلبت تعديلات', 'amber'], approved: ['Approved', 'مقبول', 'green'], declined: ['Declined', 'مرفوض', 'red'], expired: ['Expired', 'منتهي', ''] },
    lead: { new: ['New', 'جديد', 'blue'], contacted: ['Contacted', 'تم التواصل', 'violet'], qualified: ['Qualified', 'مؤهل', 'violet'], quoted: ['Quoted', 'أُرسل عرض', 'amber'], won: ['Won', 'تم الفوز', 'green'], lost: ['Lost', 'خسارة', 'red'] },
    source: { widget: ['Booking widget', 'أداة الحجز'], page: ['Booking page', 'صفحة الحجز'], website: ['Website AI chat', 'محادثة الموقع'], whatsapp: ['WhatsApp', 'واتساب'], ai: ['AI assistant', 'المساعد الذكي'], manual: ['Added by hand', 'إضافة يدوية'], phone: ['Phone', 'هاتف'], import: ['Import', 'استيراد'] },
    method: { card: ['Card', 'بطاقة'], cash: ['Cash', 'نقدًا'], bank: ['Bank transfer', 'تحويل بنكي'], cheque: ['Cheque', 'شيك'] },
    lost: { price: ['Price too high', 'السعر مرتفع'], rival: ['Chose a competitor', 'اختار منافسًا'], silent: ['No reply', 'لم يرد'], area: ['Outside our area', 'خارج منطقتنا'], other: ['Other', 'أخرى'] },
    prio: { low: ['Low', 'منخفضة'], normal: ['Normal', 'عادية'], high: ['High', 'عالية'], urgent: ['Emergency', 'طارئة'] }
  };
  const st = (k, v) => X.chip(ST[k][v], ST[k][v][2]);
  const entries = (k, only) => Object.entries(ST[k]).filter(([x]) => !only || only.includes(x)).map(([x, l]) => [x, [l[0], l[1]]]);

  window.B = { D, NOW, day, by, C, V, M, who, it, totals, paid, refunded, balance, invStatus, deposit, conflicts, slots, readonly, starter, w, feed, log, audit, nid, opts, cents, units, cash, ST, st, entries, screens: {} };
})();
