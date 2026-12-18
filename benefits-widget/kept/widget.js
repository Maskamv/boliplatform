// Workplace benefits: each claim, its next deadline, and a tick when it is claimed.
// Edit this list to match your own benefits. every: "month", "quarter" or "year". day: the last day to claim (0 = last day of the month). month: for "year" only.
const BENEFITS = [
  { id: "medical", name: "Medical claim", short: "Medical", every: "month", day: 25 },
  { id: "phone", name: "Phone bill", short: "Phone", every: "month", day: 20 },
  { id: "transport", name: "Transport", short: "Transport", every: "month", day: 25 },
  { id: "wellness", name: "Wellness", short: "Wellness", every: "quarter", day: 0 },
  { id: "optical", name: "Optical claim", short: "Optical", every: "year", month: 12, day: 31 },
  { id: "ticket", name: "Leave ticket", short: "Ticket", every: "year", month: 3, day: 31 },
  { id: "school", name: "School fees", short: "School", every: "year", month: 8, day: 31 },
];
const CYCLE = { month: "Monthly", quarter: "Quarterly", year: "Yearly" };

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const pin = (...kids) => ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading" }, kids);
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const S = system({ ground: { light: "#930660", dark: "#61073F" }, well: { light: "#79014E", dark: "#49022E" }, ink: { light: "#FFFFFF", dark: "#FFFFFF" }, gray: { light: "#FFFFFFC7", dark: "#FFFFFFB8" }, accent: { light: "#FED2A0", dark: "#FED2A0" }, muted: { light: "#FFFFFFBF", dark: "#FFFFFF9E" } });
const { t, hero, root, well, ink, gray, accent, muted } = S;
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

// Dates, from parts.js, as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// The next last day to claim, today included
const deadline = (b, today) => {
  const months = b.every === "month" ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : b.every === "quarter" ? [3, 6, 9, 12] : [b.month], year = partsOf(today).year;
  for (let y = year; y <= year + 1; y++) for (const m of months) { const dim = daysInMonth(y, m), day = dayAt(y, m, b.day === 0 ? dim : Math.min(b.day, dim)); if (day >= today) return day; }
  return today;
};
const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const itemsOf = ctx => { const today = todayOf(ctx), claimed = ctx.state.claimed ?? {};
  return BENEFITS.map(b => { const due = deadline(b, today); return { ...b, due, wait: due - today, done: claimed[b.id] === due }; })
    .sort((a, b) => (a.due - b.due) || a.name.localeCompare(b.name)); };
const dueText = r => (r.done ? "Claimed" : r.wait === 0 ? "Due today" : r.wait === 1 ? "Due tomorrow" : "Due in " + r.wait + " days");
const inShort = r => (r.wait === 0 ? "today" : r.wait === 1 ? "tomorrow" : "in " + r.wait + " days");

// Parts
const tileOf = (ctx, r, font = 15) => font === 13
  ? t(sayDay(r.due, ctx.locale, { month: "short", day: "numeric" }), 13, "bold", { color: r.done ? muted : accent, background: well, cornerRadius: 8, width: 72, height: 32, minScale: 0.7 })
  : VStack({ spacing: 6, width: 46, height: 46, background: well, cornerRadius: 10 },
  t(sayDay(r.due, ctx.locale, { month: "short" }), 15, "semibold", { color: r.done ? muted : accent, minScale: 0.7 }),
  t(String(partsOf(r.due).n), 15, "bold", { color: r.done ? muted : ink }));
const tick = r => Button({ action: "claim", args: { id: r.id } },
  Icon(r.done ? "check-circle" : "circle", { font: 20, ...(r.done ? { style: "fill" } : {}), color: r.done ? accent : ink, width: 32, height: 32, label: (r.done ? "Claimed, " : "Not claimed, ") + r.name }));
const lines = (r, font, first, second) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" },
  t(r.name, font, "semibold", { color: r.done ? muted : ink }),
  t(second, font, "regular", { color: r.done ? muted : first ? accent : gray }));
const row = (ctx, r, h, font, first, cycle = true) => HStack({ spacing: 12, height: h, maxWidth: "infinity" }, tileOf(ctx, r, font),
  lines(r, font, first, cycle ? CYCLE[r.every] + " · " + (r.done ? "claimed" : inShort(r)) : dueText(r)), tick(r));
// The next 30 days as a line, a dot on each last day to claim
const strip = (ctx, list, w) => { const d = 12, span = 30, place = n => d / 2 + (w - d) * n / span, soon = list.filter(r => r.wait <= span);
  let last = -99; const labels = [...soon].sort((a, b) => a.wait - b.wait).filter(r => { const x = place(r.wait); if (x - last < 24) return false; last = x; return true; });
  return VStack({ align: "leading", spacing: 6, height: 58 }, t("Next 30 days", 15, "regular", { color: gray }),
    ZStack({ width: w, height: d + 22, label: "Claim deadlines in the next 30 days" }, pin(
      Capsule({ fill: "#FFFFFF33", width: w, height: 4, offset: { y: d / 2 - 2 } }),
      soon.map(r => Circle({ fill: r.done ? muted : accent, width: d, height: d, offset: { x: place(r.wait) - d / 2 } })),
      labels.map(r => Text(String(partsOf(r.due).n), { font: 13, weight: "semibold", color: gray, width: 24, offset: { x: Math.min(w - 24, Math.max(0, place(r.wait) - 12)), y: d + 6 } }))))); };

widget = {
  layout: 2,
  initialState: { claimed: {}, log: [] },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { return itemsOf(ctx).some(r => !r.done && r.wait <= 1); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, list = itemsOf(ctx), open = list.filter(r => !r.done).length, firstOpen = list.find(r => !r.done);
    const col = { ...root, align: "leading", spacing: 0 }, high = { ...col, padding: { horizontal: 4, bottom: 4 } };
    const head = open === 0 ? "All claimed" : count(open, "benefit") + " to claim";
    const big = hero("Workplace benefits", open === 0 ? "All claimed" : open + " to claim");
    if (f === "small") return VStack(high, List({ id: "benefits", spacing: 0 },
      Header({ height: 32 }, t(open === 0 ? "All done" : "To claim", 17, "semibold", LEFT)),
      list.map(r => VStack({ align: "leading", spacing: 0, height: H - 68, padding: { top: 2 }, maxWidth: "infinity" },
        HStack({ spacing: 8, align: "top", maxWidth: "infinity" }, tileOf(ctx, r), Spacer({ minLength: 0 }), tick(r)),
        Spacer({ minLength: 0 }), lines(r, 15, r === firstOpen, dueText(r))))));
    if (f === "medium") return VStack(high, List({ id: "benefits", spacing: 0 },
      Header({ height: 32 }, t(head, 17, "semibold", { ...LEFT, minScale: 0.8 })),
      list.map(r => row(ctx, r, (H - 68) / 2, 13, r === firstOpen))));
    if (f === "extraWide") { const half = (W - 40 - 32) / 2;
      return HStack({ ...col, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: half, maxHeight: "infinity", frameAlign: "topLeading" }, big, Spacer({ minLength: 16 }), strip(ctx, list, half)),
        List({ id: "benefits", spacing: 0 }, list.map(r => row(ctx, r, (H - 64) / 5, 15, r === firstOpen)))); }
    if (f === "extraLarge") return VStack(col,
      VStack({ align: "leading", height: 61, padding: { bottom: 0 }, maxWidth: "infinity", frameAlign: "topLeading" }, big),
      VStack({ height: 12 }),
      List({ id: "benefits", spacing: 0 }, list.map(r => row(ctx, r, (H - 40 - 61 - 12 - 12 - 58 - 24) / 6, 15, r === firstOpen))),
      VStack({ height: 12 }), strip(ctx, list, W - 40));
    return VStack(col,
      VStack({ align: "leading", height: 61, maxWidth: "infinity", frameAlign: "topLeading" }, big),
      VStack({ height: 16 }),
      List({ id: "benefits", spacing: 0 }, list.map(r => row(ctx, r, (H - 40 - 61 - 16 - 24) / 4, 15, r === firstOpen))));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const r = itemsOf(ctx).find(x => !x.done);
      return r ? VStack({ spacing: 0 }, Text(r.short, { font: 13, lineLimit: 1, minScale: 0.6 }), Text(r.wait === 0 ? "Today" : r.wait + "d", { font: 17, weight: "bold", lineLimit: 1, minScale: 0.6 }))
        : VStack({ spacing: 2 }, Icon("check-circle", { font: 17, style: "fill", label: "All claimed" }), Text("Done", { font: 13, lineLimit: 1 })); },
    rectangular: ctx => { const r = itemsOf(ctx).find(x => !x.done);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("Benefits to claim", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(r ? r.name : "All claimed", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(r ? dueText(r) + " · " + sayDay(r.due, ctx.locale, { month: "short", day: "numeric" }) : "Nothing due", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const r = itemsOf(ctx).find(x => !x.done); return Text(r ? r.short + " · " + inShort(r) : "Benefits all claimed", { lineLimit: 1 }); },
  },
  actions: {
    async claim(ctx, args) {
      const b = BENEFITS.find(x => x.id === args?.id); if (!b) return;
      const today = todayOf(ctx), due = deadline(b, today), claimed = { ...(ctx.state.claimed ?? {}) }, log = [...(ctx.state.log ?? [])];
      if (claimed[b.id] === due) { delete claimed[b.id]; const i = log.findIndex(e => e.id === b.id && e.due === due); if (i >= 0) log.splice(i, 1); }
      else { claimed[b.id] = due; log.push({ id: b.id, due, day: today }); }
      ctx.state.claimed = claimed; ctx.state.log = log.slice(-100);
    },
  },
};
