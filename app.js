/* Global Icon Kit — application logic (vanilla JS, no dependencies) */
(() => {
  "use strict";

  /* ---------- constants ---------- */
  const REPO = "https://github.com/matrixteam403-hash/global-icon-kit";
  const ZIP = "download/global-icon-kit-all-formats.zip";
  const PAGE = 60;
  const FEATURED = [
    "regular-home", "regular-search", "regular-heart", "regular-star",
    "regular-globe", "regular-camera", "regular-settings"
  ];
  const DEFAULTS = { q: "", cat: "all", v: "regular", sort: "default" };
  const TILE_KEY = "gik.tiles";
  const STAGE_KEY = "gik.stage";
  const CONV_KEY = "gik.conv";
  const PACK_KEY = "gik.pack";
  const SORT_KEY = "gik.sort";
  const SHOWN_KEY = "gik.shown";
  const TAB_KEY = "gik.tab";

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $("#app");
  /* "arrow down" -> "ArrowDown", for React component names */
  /* a digit cannot start a JS identifier: "360 view" -> "I360View" */
  const pascal = s => { const p = String(s).split(/[^a-zA-Z0-9]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(""); return !p ? "Icon" : /^\d/.test(p) ? "I" + p : p; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const n = v => Number(v).toLocaleString("en-US");
  const icon = (id, cls = "") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const variantLabel = x => (x.variant === "solid" ? "Solid" : "Regular");
  const dlName = (x, ext) => `${x.slug}-${x.variant}.${ext}`;
  const fmtBytes = b => (b >= 1048576 ? `${nf((b / 1048576).toFixed(1))} MB` : `${nf(Math.max(0.1, b / 1024).toFixed(1))} KB`);
  const absUrl = p => new URL(p, location.href.split("#")[0]).href;

  /* plain-text normalisation for search */
  const norm = s => (s || "").toString().toLowerCase()
    .replace(/[\u064A\u0649]/g, "\u06CC")  /* Arabic yeh -> Persian yeh */
    .replace(/\u0643/g, "\u06A9")          /* Arabic kaf -> Persian kaf */
    .replace(/\u0629/g, "\u0647")          /* teh marbuta -> heh */
    .replace(/[\u064B-\u065F\u0670\u200C\u200D]/g, "") /* harakat, ZWNJ */
    .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0)) /* Persian digits */
    .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[-_.]+/g, " ").replace(/\s+/g, " ").trim();

  /* edit distance (Levenshtein) with an early exit, for simple typo matching */
  function edist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let best = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  /* 1 edit for short words, 2 for longer ones */
  const nearMax = w => (w.length <= 8 ? 1 : 2);

  /* consonant "skeleton", so that "settings" also matches "sttngs"-style typos */
  function skel(s) {
    return norm(s)
      .replace(/[^a-z0-9]/g, "")
      .replace(/ch/g, "C").replace(/sh/g, "s").replace(/kh/g, "k").replace(/gh/g, "j").replace(/zh/g, "z").replace(/ph/g, "f").replace(/ck/g, "k")
      .replace(/c(?=[eiy])/g, "s").replace(/c/g, "k").replace(/C/g, "c")
      .replace(/q/g, "k").replace(/x/g, "ks")
      .replace(/[aeiouywvh]/g, "")
      .replace(/(.)\1+/g, "$1");
  }

  /* Persian names for the 46 categories of data/icons.json (keys are English slugs) */
  const CAT_FA = {
    "3d-editor": "ویرایشگر سه‌بعدی", "actions": "اکشن‌ها", "activities": "فعالیت‌ها", "animals": "حیوانات",
    "animations": "انیمیشن‌ها", "audio": "صدا", "buildings": "ساختمان‌ها", "business": "کسب‌وکار",
    "clothing": "پوشاک", "cloud": "ابر", "communication": "ارتباطات", "connectivity": "اتصال",
    "database": "داده‌ها", "design-tools": "ابزار طراحی", "development": "توسعه", "devices": "دستگاه‌ها",
    "docs": "اسناد", "editor": "ویرایشگر", "emojis": "ایموجی‌ها", "finance": "مالی",
    "food": "غذا", "gaming": "بازی", "gestures": "حرکات دست", "git": "گیت",
    "health": "سلامت", "home": "خانه", "identity": "هویت", "layout": "چیدمان",
    "maps": "نقشه‌ها", "music": "موسیقی", "nature": "طبیعت", "navigation": "ناوبری",
    "organization": "سازمان‌دهی", "other": "سایر", "photos-and-videos": "عکس و ویدیو", "science": "علوم",
    "security": "امنیت", "shapes": "شکل‌ها", "shopping": "خرید", "social": "شبکه‌های اجتماعی",
    "system": "سیستم", "tools": "ابزارها", "transport": "حمل‌ونقل", "typography": "تایپوگرافی",
    "users": "کاربران", "weather": "آب‌وهوا"
  };

  /* Persian search words mapped to the English word used in icon names and tags */
  const SYNONYMS = {
    "آیکون": "icon", "آیکن": "icon", "شکلک": "icon", "فلش": "arrow", "پیکان": "arrow", "جهت": "arrow",
    "خانه": "home", "خونه": "home", "منزل": "home", "جستجو": "search", "جست‌وجو": "search", "ذره‌بین": "search",
    "تنظیمات": "settings", "چرخ‌دنده": "settings", "کاربر": "user", "افراد": "user", "شخص": "user",
    "پروفایل": "profile", "تنها": "minus", "کاهش": "minus", "افزودن": "plus", "بیشتر": "plus",
    "بستن": "close", "حذف": "trash", "سبد": "trash", "پاک‌کردن": "trash", "ویرایش": "edit", "مداد": "edit",
    "ذخیره": "save", "دانلود": "download", "بارگیری": "download", "آپلود": "upload", "اشتراک": "share",
    "کپی": "copy", "پیوند": "link", "لینک": "link", "قلب": "heart", "دوست‌داشتن": "heart",
    "ستاره": "star", "علاقه": "star", "چک": "check", "تیک": "check", "تأیید": "check", "درست": "check",
    "ضربدر": "close", "هشدار": "warning", "اطلاع": "info", "پرسش": "help", "راهنما": "help",
    "تقویم": "calendar", "زمان": "clock", "ساعت": "clock", "تاریخ": "calendar",
    "ایمیل": "mail", "نامه": "mail", "پست": "mail", "پیام": "message", "گفتگو": "chat",
    "تلفن": "phone", "تماس": "phone", "گوشی": "phone", "موبایل": "phone", "دوربین": "camera", "عکس": "image",
    "تصویر": "image", "ویدیو": "video", "فیلم": "video", "موسیقی": "music", "صدا": "sound", "پخش": "play",
    "توقف": "pause", "ضبط": "record", "میکروفن": "mic", "میکروفون": "mic",
    "پرونده": "file", "فایل": "file", "پوشه": "folder", "سند": "document", "متن": "text",
    "قفل": "lock", "امنیت": "security", "کلید": "key", "رمز": "password", "چشم": "eye",
    "دید": "eye", "نشان": "bookmark", "بوکمارک": "bookmark", "برچسب": "tag",
    "مکان": "location", "نقشه": "map", "موقعیت": "location", "جهان": "globe", "کره": "globe",
    "وب": "globe", "مرورگر": "browser", "پنجره": "window", "مانیتور": "monitor", "نمایشگر": "display",
    "چپ": "left", "راست": "right", "بالا": "up", "پایین": "down", "قبلی": "prev", "بعدی": "next", "اول": "first", "آخر": "last",
    "رایانه": "computer", "کامپیوتر": "computer", "لپ‌تاپ": "laptop", "کیبورد": "keyboard", "صفحه‌کلید": "keyboard",
    "موس": "mouse", "چاپگر": "printer", "چاپ": "print", "باتری": "battery", "شارژ": "charging",
    "وای‌فای": "wifi", "اینترنت": "internet", "شبکه": "network", "ابر": "cloud", "سرور": "server",
    "پایگاه‌داده": "database", "داده": "data", "کد": "code", "برنامه": "code", "ترمینال": "terminal",
    "اوپن": "open", "باز": "open", "خروج": "logout", "ورود": "login", "دسترسی": "access",
    "خرید": "shopping", "سبد خرید": "cart", "کارت": "card", "پرداخت": "payment", "کیف پول": "wallet",
    "پول": "money", "قیمت": "price", "بسته": "box", "کتابخانه": "library", "کتاب": "book",
    "نور": "sun", "خورشید": "sun", "ماه": "moon", "شب": "moon", "ابر باران": "rain", "باران": "rain",
    "برف": "snow", "رعد": "thunder", "باد": "wind", "آب": "water", "آتش": "fire", "درخت": "tree",
    "گل": "flower", "حیوان": "animal", "سگ": "dog", "گربه": "cat", "خانه‌ی گیاه": "plant",
    "ماشین": "car", "خودرو": "car", "دوچرخه": "bike", "هواپیما": "airplane", "قطار": "train",
    "کشتی": "ship", "راکت": "rocket", "اتوبوس": "bus", "تاکسی": "taxi", "جاده": "road",
    "پزشک": "medical", "سلامت": "health", "دارو": "pill", "بیمارستان": "hospital", "قلب پزشکی": "heart",
    "ورزش": "sport", "بازی": "game", "کنترلر": "gamepad", "فیلم‌برداری": "video",
    "شبکه اجتماعی": "social", "پیام‌رسان": "chat", "ایموجی": "emoji", "شکل": "shape", "دایره": "circle",
    "مربع": "square", "مثلث": "triangle", "خط": "line", "نقطه": "dot", "گرید": "grid", "فهرست": "list",
    "جدول": "table", "مرتب": "sort", "فیلتر": "filter", "تنظیم": "adjust", "ابزار": "tool", "چکش": "hammer",
    "آچار": "wrench", "قفل‌باز": "unlock", "کلاود": "cloud", "کلاود آپلود": "upload"
  };

  /* ---------- i18n ---------- */
  const LANG_KEY = "gik-lang";
  let lang = document.documentElement.lang === "en" ? "en" : "fa";
  const DICT = { fa: {}, en: {} };
  const dict = (key, ...args) => {
    const d = DICT[lang] || DICT.fa;
    const v = d[key] ?? DICT.fa[key] ?? key;
    return typeof v === "function" ? v(...args) : v;
  };
  const t = dict;
  const nf = v => Number(v).toLocaleString(lang === "fa" ? "fa-IR" : "en-US");
  const hasFa = s => /[\u0600-\u06FF]/.test(s || "");
  // a broken %-escape in a shared link must not throw; null means "bad id"
  const safeDecode = s => { try { return decodeURIComponent(s); } catch { return null; } };

  /* i18n:common */
  Object.assign(DICT.fa, {
    "brand.name": "کیت آیکون", "brand.aria": "کیت آیکون جهانی — خانه", "skip": "پرش به محتوا",
    "nav.aria": "منوی اصلی", "nav.cats": "دسته‌بندی‌ها", "nav.more": "بیشتر", "nav.zip": "دانلود همهٔ آیکون‌ها (ZIP)",
    "nav.random": "یک آیکون تصادفی", "nav.about": "دربارهٔ پروژه", "nav.github": "سورس در گیت‌هاب", "nav.dl": "دانلود همه",
    "gh.aria": "سورس پروژه در گیت‌هاب", "gh.icons": "آیکون", "lang.group": "زبان", "menu.open": "باز کردن منو", "menu.close": "بستن منو",
    "drawer.links": "پیوندها", "drawer.gallery": "گالری آیکون‌ها",
    "search.label": "جستجوی آیکون", "search.ph": "جستجوی آیکون با نام…",
    "fab.top": "بازگشت به بالا", "ft.top": "بازگشت به بالا",
    "toast.copied": "کپی شد", "toast.copyFail": "کپی نشد", "toast.svgCopied": "کد SVG کپی شد"
  });
  Object.assign(DICT.en, {
    "brand.name": "Icon Kit", "brand.aria": "Global Icon Kit — home", "skip": "Skip to content",
    "nav.aria": "Main menu", "nav.cats": "Categories", "nav.more": "More", "nav.zip": "Download all icons (ZIP)",
    "nav.random": "A random icon", "nav.about": "About the project", "nav.github": "Source on GitHub", "nav.dl": "Download all",
    "gh.aria": "Project source on GitHub", "gh.icons": "icons", "lang.group": "Language", "menu.open": "Open menu", "menu.close": "Close menu",
    "drawer.links": "Links", "drawer.gallery": "Icon gallery",
    "search.label": "Search icons", "search.ph": "Search icons by name…",
    "fab.top": "Back to top", "ft.top": "Back to top",
    "toast.copied": "Copied", "toast.copyFail": "Copy failed", "toast.svgCopied": "SVG code copied"
  });

  /* i18n:home + gallery + detail */
  Object.assign(DICT.fa, {
    "doc.title": files => `کیت آیکون جهانی | ${files} آیکون متن‌باز SVG و PNG`,
    "doc.icon": name => `${name} | آیکون در کیت آیکون جهانی`,
    "doc.404": "پیدا نشد | کیت آیکون جهانی",
    "hero.kicker": "رایگان و متن‌باز · بدون ثبت‌نام · دو پک کامل",
    "hero.title": icons => `همهٔ آیکون‌های متن‌باز، <em>یک‌جا</em> — ${icons} آیکون آمادهٔ استفاده`,
    "hero.text": (files, cats) => `مجموعه‌ای رایگان با لایسنس MIT: <strong>${files} فایل</strong> در <strong>دو پک کامل</strong> — Regular و Solid — در <strong>${cats} دسته‌بندی</strong>؛ هر آیکون به شکل SVG برداری همراه PNG شفاف.`,
    "hero.browse": "مرور آیکون‌ها", "hero.zip": "دانلود همه (ZIP)", "hero.guide": "راهنمای استفاده",
    "stat.files": "فایل آیکون", "stat.icons": "آیکون یکتا", "stat.packs": "پک", "stat.cats": "دسته‌بندی", "stat.formats": "فرمت خروجی",
    "warn.title": "پیش از استفاده بخوانید",
    "warn.text": "آیکون‌ها از پروژهٔ متن‌باز Iconoir هستند و با لایسنس MIT ارائه می‌شوند. قبل از استفادهٔ تجاری، متن لایسنس را بخوانید و منبع را ذکر کنید. فایل ZIP کامل حدود ۱۶ مگابایت است و ممکن است کمی زمان ببرد.",
    "warn.chip": "لایسنس MIT · استفادهٔ آزاد با ذکر منبع",
    "guide.title": "چطور از کیت استفاده کنم؟",
    "guide.sub": "چهار قدم تا رسیدن به آیکون دلخواه.",
    "guide.1.t": "جستجو کن", "guide.1.d": "نام آیکون یا تگ را بنویس؛ نتایج همان‌طور که تایپ می‌کنی فیلتر می‌شوند. کلید / جستجو را فعال می‌کند.",
    "guide.2.t": "فیلتر کن", "guide.2.d": "با دسته‌بندی، پک (Regular/Solid) و مرتب‌سازی، فهرست را دقیق‌تر کن. فیلترها در آدرس صفحه ذخیره می‌شوند. در صفحهٔ هر آیکون با کلیدهای ← → بین آیکون‌ها جابه‌جا شو.",
    "guide.3.t": "کپی کن", "guide.3.d": "روی هر کارت، SVG یا PNG را دانلود کن، یا در صفحهٔ آیکون کد SVG و لینک‌ها را با یک کلیک کپی کن.",
    "guide.4.t": "هر اندازه بخواهی", "guide.4.d": "در صفحهٔ آیکون، SVG را در مرورگر به PNG، WebP یا JPG از ۲۵۶ تا ۴۰۹۶ پیکسل تبدیل کن.",
    "gal.title": "گالری آیکون‌ها", "gal.sub": "روی هر آیکون کلیک کن تا صفحهٔ آن با دانلود SVG و PNG باز شود.",
    "gal.random": "آیکون تصادفی", "gal.cats": "دسته‌بندی‌ها", "gal.all": "همه", "gal.pack": "پک",
    "cats.more": "همهٔ دسته‌بندی‌ها", "cats.less": "کمتر",
    "pack.regular": "Regular", "pack.solid": "Solid", "pack.all": "همه",
    "tiles.group": "پس‌زمینهٔ کاشی", "tiles.auto": "پس‌زمینهٔ خودکار برای هر آیکون", "tiles.dark": "پس‌زمینهٔ تیره", "tiles.light": "پس‌زمینهٔ روشن",
    "tiles.auto.s": "خودکار", "tiles.dark.s": "تیره", "tiles.light.s": "روشن",
    "sort.label": "مرتب‌سازی", "sort.default": "مرتب‌سازی: پیش‌فرض", "sort.az": "نام: الف تا ی (A–Z)", "sort.za": "نام: ی تا الف (Z–A)", "sort.new": "جدیدترین",
    "empty.title": "موردی پیدا نشد", "empty.pack": (pack, cat) => `در پک ${pack} آیکونی در دستهٔ ${cat} نیست.`, "empty.text": "عبارت جستجو را عوض کن یا فیلترها را پاک کن.", "empty.clear": "پاک کردن فیلترها",
    "empty.cat": (n, cat) => `در دستهٔ «${cat}» نتیجه‌ای نیست، اما ${n} آیکون در دسته‌های دیگر هست.`, "empty.catBtn": k => `جستجو در همهٔ دسته‌ها (${k})`, "empty.near": w => `منظورت «${w}» بود؟`,
    "more.show": "نمایش بیشتر", "more.count": (a, b) => `${a} از ${b} آیکون`, "more.btn": k => `نمایش ${k} آیکون بیشتر`,
    "band.title": "کل مجموعه را یک‌جا بگیر",
    "band.text": "این ZIP شامل SVG، PNG (۵۱۲ پیکسل، پس‌زمینهٔ شفاف)، فهرست CSV و لایسنس است.",
    "band.btn": "دانلود ZIP (حدود ۱۶ مگابایت)",
    "chip.search": "جستجو", "chip.rmSearch": "حذف جستجو", "chip.rmCat": "حذف فیلتر دسته‌بندی",
    "res.icons": "آیکون", "res.clear": "پاک کردن همه",
    "dl.svg": "دانلود SVG", "dl.png": "دانلود PNG", "dl.group": "دانلود آیکون",
    "sg.all": (total, q) => `نمایش همهٔ ${total} نتیجه برای «${q}»`, "sg.allCat": (total, q, cat) => `نمایش همهٔ ${total} نتیجه برای «${q}» در ${cat}`, "sg.allCats": (total, q) => `جستجو در همهٔ دسته‌ها: ${total} نتیجه برای «${q}»`, "sg.empty": "چیزی پیدا نشد. این‌ها را امتحان کن:", "sg.near": "منظورت این بود؟",
    "ft.desc": "مجموعهٔ رایگان و متن‌باز آیکون‌ها در دو پک کامل — Regular و Solid — به شکل SVG مقیاس‌پذیر و خروجی PNG شفاف؛ برای طراحان، برنامه‌نویسان و سازندگان.",
    "ft.cats": "دسته‌بندی‌های محبوب", "ft.links": "پیوندهای سریع", "ft.more": "مجموعه‌های متن‌باز دیگر",
    "ft.zip": "دانلود همهٔ آیکون‌ها (ZIP)", "ft.github": "سورس در گیت‌هاب", "ft.lic": "لایسنس MIT", "ft.src": "منبع آیکون‌ها: Iconoir",
    "ft.copy": "آیکون‌ها از پروژهٔ متن‌باز Iconoir (MIT) هستند و با ذکر منبع می‌توانید آزادانه استفاده کنید.",
    "meta.line": (files, icons, year) => `${files} فایل · ${icons} آیکون · ${year}`
  });
  Object.assign(DICT.en, {
    "doc.title": files => `Global Icon Kit | ${files} open-source icons in SVG and PNG`,
    "doc.icon": name => `${name} | Global Icon Kit`,
    "doc.404": "Not found | Global Icon Kit",
    "hero.kicker": "Free and open source · No sign-up · Two complete packs",
    "hero.title": icons => `Every open-source icon, <em>in one place</em> — ${icons} icons ready to use`,
    "hero.text": (files, cats) => `A free, MIT-licensed collection: <strong>${files} files</strong> in <strong>two complete packs</strong> — Regular and Solid — across <strong>${cats} categories</strong>, each as a vector SVG with a transparent PNG.`,
    "hero.browse": "Browse icons", "hero.zip": "Download all (ZIP)", "hero.guide": "How to use",
    "stat.files": "icon files", "stat.icons": "unique icons", "stat.packs": "packs", "stat.cats": "categories", "stat.formats": "output formats",
    "warn.title": "Read this before you use it",
    "warn.text": "The icons come from the open-source Iconoir project and are offered under the MIT license. Read the license text before commercial use, and credit the source. The full ZIP is about 16 MB, so it may take a moment.",
    "warn.chip": "MIT license · free to use with attribution",
    "guide.title": "How do I use the kit?",
    "guide.sub": "Four steps to the icon you want.",
    "guide.1.t": "Search", "guide.1.d": "Type an icon name or a tag; results filter as you type. The / key focuses the search.",
    "guide.2.t": "Filter", "guide.2.d": "Narrow the list by category, pack (Regular/Solid) and sort order. Filters are saved in the page address. On an icon page, the arrow keys move between icons.",
    "guide.3.t": "Copy", "guide.3.d": "Download SVG or PNG from any card, or copy the SVG code and links with one click on the icon page.",
    "guide.4.t": "Any size you want", "guide.4.d": "On the icon page, convert the SVG in your browser to PNG, WebP or JPG from 256 to 4096 pixels.",
    "gal.title": "Icon gallery", "gal.sub": "Click any icon to open its page with SVG and PNG downloads.",
    "cats.more": "All categories", "cats.less": "Show less",
    "gal.random": "Random icon", "gal.cats": "Categories", "gal.all": "All", "gal.pack": "Pack", "pack.all": "All",
    "tiles.group": "Tile background", "tiles.auto": "Automatic background for each icon", "tiles.dark": "Dark background", "tiles.light": "Light background",
    "tiles.auto.s": "Auto", "tiles.dark.s": "Dark", "tiles.light.s": "Light",
    "sort.label": "Sort", "sort.default": "Sort: default", "sort.az": "Name: A to Z", "sort.za": "Name: Z to A", "sort.new": "Newest",
    "empty.title": "No matches found", "empty.pack": (pack, cat) => `No ${pack} icon in the ${cat} category.`, "empty.text": "Try a different search term or clear the filters.", "empty.clear": "Clear filters",
    "empty.cat": (n, cat) => `No result in the “${cat}” category, but ${n} icons are in other categories.`, "empty.catBtn": k => `Search all categories (${k})`, "empty.near": w => `Did you mean “${w}”?`,
    "more.show": "Show more", "more.count": (a, b) => `${a} of ${b} icons`, "more.btn": k => `Show ${k} more icons`,
    "band.title": "Get the whole collection at once",
    "band.text": "The ZIP includes SVG, PNG (512px, transparent background), a CSV index and the license.",
    "band.btn": "Download ZIP (about 16 MB)",
    "chip.search": "Search", "chip.rmSearch": "Remove search", "chip.rmCat": "Remove category filter",
    "res.icons": "icons", "res.clear": "Clear all",
    "dl.svg": "Download SVG", "dl.png": "Download PNG", "dl.group": "Download icon",
    "sg.all": (total, q) => `Show all ${total} results for “${q}”`, "sg.allCat": (total, q, cat) => `Show all ${total} results for “${q}” in ${cat}`, "sg.allCats": (total, q) => `Search all categories: ${total} results for “${q}”`, "sg.empty": "Nothing found. Try one of these:", "sg.near": "Did you mean",
    "ft.desc": "A free, open-source collection of icons in two complete packs — Regular and Solid — as scalable SVG with transparent PNG exports; for designers, developers and makers.",
    "ft.cats": "Popular categories", "ft.links": "Quick links", "ft.more": "More open-source icon sets",
    "ft.zip": "Download all icons (ZIP)", "ft.github": "Source on GitHub", "ft.lic": "MIT License", "ft.src": "Icon source: Iconoir",
    "ft.copy": "Icons are from the open-source Iconoir project (MIT) and are offered for reuse with attribution appreciated.",
    "meta.line": (files, icons, year) => `${files} files · ${icons} icons · ${year}`
  });

  /* i18n:detail */
  Object.assign(DICT.fa, {
    "bc.label": "مسیر صفحه", "bc.home": "خانه", "bc.prev": "آیکون قبلی (→)", "bc.next": "آیکون بعدی (←)",
    "side.aria": "دانلودها و مشخصات", "ribbon": "رایگان", "side.svg": "دانلود SVG", "side.png": "دانلود PNG", "side.pngAria": "دانلود PNG ۵۱۲ پیکسل",
    "spec.pack": "پک", "spec.cat": "دسته‌بندی", "spec.fmt": "فرمت‌ها", "spec.dim": "ابعاد PNG", "spec.svgSize": "حجم SVG", "spec.pngSize": "حجم PNG",
    "spec.other": v => `نسخهٔ ${v}`, "spec.otherAria": v => `دیدن نسخهٔ ${v}`,
    "p.sub": (name, cat, v) => `آیکون ${name} از دستهٔ ${cat} — پک ${v}، آمادهٔ دانلود به شکل برداری مقیاس‌پذیر و تصویر شفاف.`,
    "p.format": "فرمت",
    "cv.title": name => `آیکون ${name} را در هر اندازه‌ای بگیر!`,
    "cv.text": "فرمت و اندازه را انتخاب کن — تبدیل همین‌جا در مرورگر و از فایل برداری انجام می‌شود.",
    "cv.fmt": "فرمت", "cv.size": "اندازه", "cv.btn": "دانلود", "cv.working": "در حال تبدیل…", "zip.working": "در حال ساخت ZIP…",
    "cv.png": "PNG شفاف", "cv.webp": "WebP شفاف", "cv.jpg": "JPG با پس‌زمینهٔ سفید", "cv.zip": "ZIP (SVG + PNG)", "zip.ok": "ZIP دانلود شد",
    "tab.group": "بخش‌ها", "tab.preview": "پیش‌نمایش", "tab.code": "کد و لینک‌ها", "tab.related": "آیکون‌های مرتبط",
    "stage.group": "پس‌زمینهٔ پیش‌نمایش", "stage.dark": "تیره", "stage.light": "روشن", "stage.checker": "شفاف", "stage.red": "قرمز", "stage.sizes": "پیش‌نمایش در اندازه‌های کوچک",
    "code.svgLink": "لینک SVG", "code.pngLink": "لینک PNG", "code.copy": "کپی", "code.copySvg": "کپی کد SVG", "code.open": "باز کردن فایل SVG",
    "code.note": "آیکون‌ها از پروژهٔ متن‌باز Iconoir (MIT) هستند. پیش از استفادهٔ تجاری لایسنس را بررسی کنید.",
    "rel.none": "آیکون دیگری در این دسته‌بندی نیست.", "rel.all": k => `دیدن همهٔ ${k} آیکون این دسته‌بندی`,
    "conv.ok": (f, s) => `فایل ${f} در ${s} پیکسل آماده شد`, "conv.fail": "تبدیل نشد — از دانلود مستقیم SVG یا PNG استفاده کنید",
    "nf.title": "این آیکون پیدا نشد", "nf.text": "ممکن است آدرس اشتباه باشد یا آیکون جابه‌جا شده باشد.", "nf.back": "بازگشت به گالری",
    "load.fail": "داده‌ها بارگذاری نشد", "load.failText": "اتصال را بررسی کن و دوباره تلاش کن.", "load.retry": "تلاش دوباره",
    "meta.desc": (files, cats) => `${files} آیکون متن‌باز SVG و PNG در دو پک کامل، ${cats} دسته‌بندی، با جستجو، فیلتر و دانلود رایگان.`
  });
  Object.assign(DICT.en, {
    "bc.label": "Breadcrumb", "bc.home": "Home", "bc.prev": "Previous icon (←)", "bc.next": "Next icon (→)",
    "side.aria": "Downloads and specs", "ribbon": "FREE", "side.svg": "Download SVG", "side.png": "Download PNG", "side.pngAria": "Download PNG, 512 px",
    "spec.pack": "Pack", "spec.cat": "Category", "spec.fmt": "Formats", "spec.dim": "Dimensions", "spec.svgSize": "SVG size", "spec.pngSize": "PNG size",
    "spec.other": v => `${v} version`, "spec.otherAria": v => `View the ${v} version`,
    "p.sub": (name, cat, v) => `The ${name} icon from the ${cat} category — ${v} pack, ready to download as scalable vector and transparent raster.`,
    "p.format": "Format",
    "cv.title": name => `Get the ${name} icon at any size!`,
    "cv.text": "Pick a format and size — the conversion runs right here in your browser, from the vector file.",
    "cv.fmt": "Format", "cv.size": "Size", "cv.btn": "Download", "cv.working": "Converting…", "zip.working": "Building ZIP…",
    "cv.png": "Transparent PNG", "cv.webp": "Transparent WebP", "cv.jpg": "JPG with white background", "cv.zip": "ZIP (SVG + PNG)", "zip.ok": "ZIP downloaded",
    "tab.group": "Sections", "tab.preview": "Preview", "tab.code": "Code & links", "tab.related": "Related icons",
    "stage.group": "Preview background", "stage.dark": "Dark", "stage.light": "Light", "stage.checker": "Transparent", "stage.red": "Red", "stage.sizes": "Preview at small sizes",
    "code.svgLink": "SVG link", "code.pngLink": "PNG link", "code.copy": "Copy", "code.copySvg": "Copy SVG code", "code.open": "Open SVG file",
    "code.note": "Icons come from the open-source Iconoir project (MIT). Check the license before commercial use.",
    "rel.none": "No other icons in this category.", "rel.all": k => `See all ${k} icons in this category`,
    "conv.ok": (f, s) => `${f} file at ${s}px is ready`, "conv.fail": "Conversion failed — use the direct SVG/PNG download instead",
    "nf.title": "This icon was not found", "nf.text": "The address may be wrong, or the icon may have moved.", "nf.back": "Back to the gallery",
    "load.fail": "Failed to load data", "load.failText": "Check your connection and try again.", "load.retry": "Retry",
    "meta.desc": (files, cats) => `${files} open-source SVG and PNG icons in two complete packs, ${cats} categories, with search, filters and free downloads.`
  });

  function applyI18n(root = document) {
    root.querySelectorAll("[data-i18n]").forEach(el => { el.innerHTML = t(el.dataset.i18n); });
    root.querySelectorAll("[data-i18n-attr]").forEach(el => {
      for (const pair of el.dataset.i18nAttr.split(",")) {
        const [attr, key] = pair.split("=");
        if (attr && key) el.setAttribute(attr.trim(), t(key.trim()));
      }
    });
    // the burger label follows the drawer state, not only the language
    const bg = document.getElementById("burger");
    if (bg) bg.setAttribute("aria-label", t(bg.getAttribute("aria-expanded") === "true" ? "menu.close" : "menu.open"));
  }
  const reduceMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function setLang(l, { save = true } = {}) {
    lang = l === "en" ? "en" : "fa";
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
    if (save) { try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ } }
    document.querySelectorAll(".lang-btn").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    applyI18n();
    syncMeta();
    if (!data.length) { if (view === "error") document.title = t("load.fail"); return; }
    buildMenus();
    if (view === "detail" || view === "404") {
      // route() starts at the top; on a language switch keep the reader's place.
      // It is restored after the layout settles, so the new text length cannot clamp it.
      const y = window.scrollY;
      route(false, true);
      window.scrollTo({ top: y });
      requestAnimationFrame(() => window.scrollTo({ top: y }));
      return;
    }
    const y = window.scrollY;
    home();
    window.scrollTo({ top: y });
    // a soft fade so the whole page swapping language does not flash
    if (!reduceMotion()) {
      app.classList.remove("lang-swap");
      void app.offsetWidth;
      app.classList.add("lang-swap");
    }
  }

  /* keeps the page title, description and Open Graph tags in step with the language */
  function syncMeta(extra = {}) {
    const set = (sel, val) => { const el = document.head.querySelector(sel); if (el && val != null) el.setAttribute("content", val); };
    const title = extra.title || t("doc.title", nf(stats.files || 0));
    const desc = extra.desc || t("meta.desc", nf(stats.files || 0), nf(stats.cats || 0));
    document.title = title;
    set('meta[name="description"]', desc);
    set('meta[property="og:title"]', title);
    set('meta[property="og:description"]', desc);
    set('meta[property="og:url"]', extra.url || location.origin + location.pathname);
    set('meta[property="og:locale"]', lang === "fa" ? "fa_IR" : "en_US");
    set('meta[property="og:locale:alternate"]', lang === "fa" ? "en_US" : "fa_IR");
    set('meta[name="twitter:title"]', title);
    set('meta[name="twitter:description"]', desc);
  }

  /* ---------- state ---------- */
  let data = [];
  let byId = new Map();
  let dataRank = new Map();  // position in data/icons.json, for the Newest sort
  let cats = [];            // [{ key, en, total, icons }] sorted by size
  let catOrder = new Map();
  let stats = {};
  const state = { ...DEFAULTS, shown: PAGE };
  let view = null;

  /* ---------- images: SVG first, PNG fallback, letter placeholder ---------- */
  function imgTag(x, cls = "", lazy = true) {
    return `<img class="${cls}" src="${esc(x.svg)}" data-png="${esc(x.png)}" data-letter="${esc(x.name.charAt(0))}" alt="${esc(x.name)}"${lazy ? ' loading="lazy"' : ""} decoding="async">`;
  }
  document.addEventListener("error", e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.dataset.png) return;
    if (img.dataset.fallback !== "1") { img.dataset.fallback = "1"; img.src = img.dataset.png; return; }
    img.closest(".ld")?.classList.remove("ld");
    const ph = document.createElement("div");
    ph.className = "ph"; ph.textContent = img.dataset.letter || "?";
    img.replaceWith(ph);
  }, true);
  document.addEventListener("load", e => {
    if (e.target instanceof HTMLImageElement) e.target.closest(".ld")?.classList.remove("ld");
  }, true);
  function settleImages(root = document) {
    $$(".ld img", root).forEach(img => { if (img.complete && img.naturalWidth) img.closest(".ld")?.classList.remove("ld"); });
  }
  function tileAttrs(x, extra = "") {
    return `class="${extra} ${x.variant}"`;
  }

  /* ---------- search ---------- */
  /* English words implied by the query: the full phrase first, then each word (prefixes of 3+ chars allowed) */
  function tokenSyns(q, toks) {
    // synonyms stay tied to their own word: «فلش خانه» needs an icon that
    // matches BOTH «فلش» (arrow) and «خانه» (home), not either one
    const phrase = [];
    if (SYNONYMS[q]) phrase.push(SYNONYMS[q]);
    // a multi-word query joined without spaces, e.g. «وای فای» -> «وایفای»
    const joined = toks.join("");
    for (const k of Object.keys(SYNONYMS)) if (toks.length > 1 && norm(k) === joined) phrase.push(SYNONYMS[k]);
    return toks.map(t => {
      const key = Object.keys(SYNONYMS).find(k => norm(k) === t);
      // prefix match only for a single word of 4+ letters, so «وای فای» does not
      // turn «فاي» into «فایل» and «فلش» does not match «لشگر» (norm drops «ف»)
      const pre = toks.length === 1 && t.length >= 4 && !key && Object.keys(SYNONYMS).find(k => norm(k).startsWith(t));
      const s = SYNONYMS[t] || (key && SYNONYMS[key]) || (pre && SYNONYMS[pre]);
      return [...phrase, ...(s ? [typeof s === "string" ? s : ""] : [])].filter(Boolean);
    });
  }
  function matchScore(x, q, toks, synMap = []) {
    if (!q) return 1;
    let score = 0;
    if (x._n === q) score = 100;
    else if (x._n.startsWith(q)) score = 80;
    else if (x._n.includes(q) || x._slug.includes(q)) score = 60;
    else {
      const qs = skel(q);
      if (qs.length >= 2 && x._s === qs) score = 56;
      else if (qs.length >= 2 && x._s.startsWith(qs)) score = 50;
      else if (qs.length >= 2 && x._s.includes(qs)) score = 40;
    }
    if (score) return score;
    // every word must match the name, slug, tags, category (FA or EN) or a synonym
    let typo = 0;
    for (let ti = 0; ti < toks.length; ti++) {
      const t = toks[ti], syns = synMap[ti] || [];
      const ts = skel(t);
      const ok = x._n.includes(t) || x._slug.includes(t) || x._c.includes(t) || x._cf.includes(t) || x._t.includes(t)
        || syns.some(s => x._n.includes(s) || x._t.includes(s))
        || (ts.length >= 2 && x._s.includes(ts));
      if (!ok) {
        // one wrong letter is still a match, but ranked below every exact match
        const m = nearMax(t);
        const near = t.length >= 4 && x._n.split(/[^a-z0-9\u0600-\u06FF]+/).some(w => w.length >= 3 && edist(t, w, m) <= m);
        if (!near) return 0;
        typo++;
      }
    }
    return typo ? 10 : 20;
  }
  /* the best similar word for a query with no results: a name word one or two letters away */
  function closestWord(q, pool = data) {
    const words = new Set();
    for (const x of pool) {
      if (x._n.length >= 4) words.add(x._n);
      for (const w of x._n.split(/[^a-z0-9\u0600-\u06FF]+/)) if (w.length >= 4) words.add(w);
    }
    // extra letters after a real word: «trashhxx» -> «trash»
    let prefix = "";
    for (const w of words) if (w.length >= 4 && q.startsWith(w) && w.length > prefix.length) prefix = w;
    if (prefix) return prefix;
    let best = "", bestD = 99;
    for (const w of words) {
      const d = edist(q, w, nearMax(q));
      if (d < bestD || (d === bestD && w.length < best.length)) { best = w; bestD = d; }
    }
    return bestD <= nearMax(q) ? best : "";
  }
  function search(list, q) {
    q = norm(q);
    if (!q) return list.map(x => [x, 1]);
    const toks = q.split(" ").filter(Boolean);
    const synMap = tokenSyns(q, toks);
    const out = [];
    for (const x of list) { const s = matchScore(x, q, toks, synMap); if (s) out.push([x, s]); }
    return out;
  }

  /* ---------- filtering ---------- */
  function sorter(kind, scored) {
    const byName = (a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" });
    if (kind === "az") return (a, b) => byName(a[0], b[0]) || (a[0].variant < b[0].variant ? -1 : 1);
    if (kind === "za") return (a, b) => byName(b[0], a[0]) || (a[0].variant < b[0].variant ? -1 : 1);
    // "newest": later in the data file first; the file is the catalogue order.
    // The rank map keeps each compare a map lookup, not a scan of 1,671 icons.
    if (kind === "new") return (a, b) => dataRank.get(b[0]) - dataRank.get(a[0]);
    return (a, b) =>
      (scored ? b[1] - a[1] : 0) ||
      catOrder.get(a[0].category) - catOrder.get(b[0].category) ||
      byName(a[0], b[0]) ||
      (a[0].variant < b[0].variant ? -1 : 1);
  }
  function compute() {
    const hits = search(data, state.q);
    const counts = { all: 0, regular: 0, solid: 0 };
    const perCat = new Map();
    let searchTotal = 0;
    const list = [];
    for (const h of hits) {
      const x = h[0];
      const inCat = state.cat === "all" || x.category === state.cat;
      if (inCat) { counts.all++; counts[x.variant]++; }
      if (state.v === "all" || x.variant === state.v) {
        perCat.set(x.category, (perCat.get(x.category) || 0) + 1);
        searchTotal++;
        if (inCat) list.push(h);
      }
    }
    list.sort(sorter(state.sort, !!state.q));
    return { list: list.map(h => h[0]), counts, perCat, searchTotal };
  }

  /* ---------- url <-> state ---------- */
  function buildHash(s = state) {
    const p = new URLSearchParams();
    for (const k of ["q", "cat", "v", "sort"]) if (s[k] && s[k] !== DEFAULTS[k]) p.set(k, s[k]);
    const qs = p.toString();
    return qs ? `#/?${qs}` : "#/";
  }
  function applyParams(params) {
    state.q = params.get("q") || "";
    const c = params.get("cat");
    state.cat = c && catOrder.has(c) ? c : "all";
    const v = params.get("v");
    state.v = ["all", "regular", "solid"].includes(v) ? v : DEFAULTS.v;
    const so = params.get("sort");
    state.sort = ["default", "az", "za", "new"].includes(so) ? so : "default";
    return { badCat: !!c && !catOrder.has(c), badV: !!v && !["all", "regular", "solid"].includes(v), badSort: !!so && !["default", "az", "za", "new"].includes(so) };
  }
  function syncUrl() {
    const h = buildHash();
    if (location.hash !== h && !(h === "#/" && !location.hash)) history.replaceState(null, "", h);
  }

  /* ---------- home ---------- */
  function home() {
    view = "home";
    document.title = t("doc.title", nf(stats.files)).replace(/^Home \| /, "").replace(/^خانه \| /, "");
    const art = FEATURED.map(id => byId.get(id)).filter(Boolean)
      .map(x => `<div class="art">${imgTag(x, "", false)}</div>`).join("");
    const statBox = (k, v, ic, num) => `<div class="stat">${icon(ic)}<b${num != null ? ` data-count="${num}"` : ""}>${v}</b><span>${k}</span></div>`;

    app.innerHTML = `
      <div class="wrap">
        <section class="promo" aria-labelledby="hero-t">
          <div class="promo-bg"></div>
          <div class="promo-art" aria-hidden="true">${art}</div>
          <div class="promo-body">
            <span class="kicker"><i aria-hidden="true"></i>${t("hero.kicker")}</span>
            <h1 id="hero-t" tabindex="-1">${t("hero.title", nf(stats.icons))}</h1>
            <p class="lead">${t("hero.text", nf(stats.files), nf(stats.cats))}</p>
            <div class="actions">
              <a class="btn btn-white" href="#logos" data-go="logos">${icon("grid")}${t("hero.browse")}</a>
              <a class="btn btn-glass" href="${ZIP}" download>${icon("download")}${t("hero.zip")}</a>
              <a class="btn btn-glass" href="#guide" data-go="guide">${icon("book")}${t("hero.guide")}</a>
            </div>
            <div class="hero-stats">
              ${statBox(t("stat.files"), nf(stats.files), "layers", stats.files)}
              ${statBox(t("stat.icons"), nf(stats.icons), "grid", stats.icons)}
              ${statBox(t("stat.packs"), nf(stats.packs), "vector")}
              ${statBox(t("stat.cats"), nf(stats.cats), "tag")}
              ${statBox(t("stat.formats"), "SVG · PNG", "file")}
            </div>
          </div>
        </section>

        <div class="alert" role="note">
          <span class="alert-ic">${icon("warn")}</span>
          <div>
            <strong>${t("warn.title")}</strong>
            <p>${t("warn.text")}</p>
            <span class="chip">${icon("check")}${t("warn.chip")}</span>
          </div>
        </div>

        <section class="sec guide" id="guide" aria-labelledby="guide-t">
          <div class="sec-head">
            <div>
              <h2 id="guide-t">${t("guide.title")}</h2>
              <p>${t("guide.sub")}</p>
            </div>
          </div>
          <div class="guide-grid">
            ${[["search", "guide.1"], ["tag", "guide.2"], ["copy", "guide.3"], ["download", "guide.4"]].map(([ic, k]) => `<div class="guide-card"><span>${icon(ic)}</span><h3>${t(k + ".t")}</h3><p>${t(k + ".d")}</p></div>`).join("")}
          </div>
        </section>

        <section class="sec" id="logos" aria-labelledby="g-t">
          <div class="sec-head">
            <div>
              <h2 id="g-t">${t("gal.title")}</h2>
              <p>${t("gal.sub")}</p>
            </div>
            <a class="btn btn-ghost btn-sm" href="#/random" data-random>${icon("shuffle")}${t("gal.random")}</a>
          </div>

          <div class="cats" id="cats" role="group" aria-label="${t("gal.cats")}">
            <button class="cat" type="button" data-cat="all">${t("gal.all")} <em></em></button>
            ${cats.map(c => `<button class="cat" type="button" data-cat="${esc(c.key)}">${esc(lang === "fa" ? (c.fa || c.en) : c.en)} <em></em></button>`).join("")}
          </div>
          <div class="cats-more"><button class="linkish" type="button" data-cats-toggle aria-expanded="false">${t("cats.more")}</button></div>

          <div class="tabs" role="group" aria-label="${t("gal.pack")}" data-scroller>
            <button class="tab" type="button" data-v="regular">${icon("vector")}${t("pack.regular")} <span class="n" data-n="regular"></span></button>
            <button class="tab" type="button" data-v="solid">${icon("grid")}${t("pack.solid")} <span class="n" data-n="solid"></span></button>
            <button class="tab" type="button" data-v="all">${icon("layers")}${t("pack.all")} <span class="n" data-n="all"></span></button>
            <div class="tabs-end">
              <div class="seg" role="group" aria-label="${t("tiles.group")}">
                <button type="button" data-tiles="auto" title="${t("tiles.auto")}" aria-label="${t("tiles.auto")}">${icon("auto")}<span>${t("tiles.auto.s")}</span></button>
                <button type="button" data-tiles="dark" title="${t("tiles.dark")}" aria-label="${t("tiles.dark")}">${icon("moon")}<span>${t("tiles.dark.s")}</span></button>
                <button type="button" data-tiles="light" title="${t("tiles.light")}" aria-label="${t("tiles.light")}">${icon("sun")}<span>${t("tiles.light.s")}</span></button>
              </div>
              <label class="sr-only" for="sort">${t("sort.label")}</label>
              <select class="select" id="sort">
                <option value="default">${t("sort.default")}</option>
                <option value="az">${t("sort.az")}</option>
                <option value="za">${t("sort.za")}</option>
                <option value="new">${t("sort.new")}</option>
              </select>
            </div>
          </div>

          <div class="resbar" id="resbar" aria-live="polite"></div>
          <div class="grid" id="grid"></div>
          <div class="empty hidden" id="empty" role="status">
            <span class="empty-ic" aria-hidden="true">${icon("search")}</span>
            <b>${t("empty.title")}</b>
            <p id="emptyTxt">${t("empty.text")}</p>
            <div><button class="btn btn-ghost hidden" type="button" id="emptyCatBtn" data-unset="cat" hidden></button><button class="btn btn-ghost hidden" type="button" id="emptyNearBtn" data-near hidden></button><button class="btn btn-ghost" type="button" data-clear>${t("empty.clear")}</button></div>
          </div>
          <div class="more" id="more" hidden>
            <button class="btn btn-ghost" type="button" data-more>${t("more.show")}</button>
            <div class="progress"><i id="prog"></i></div>
            <small id="moreTxt"></small>
          </div>
        </section>

        <section class="sec" id="download" aria-labelledby="d-t">
          <div class="band">
            <div class="band-txt">
              <span class="band-ic">${icon("zip")}</span>
              <div>
                <h2 id="d-t">${t("band.title")}</h2>
                <p>${t("band.text")}</p>
                <div class="chips"><span class="chip">SVG</span><span class="chip">PNG 512px</span><span class="chip">CSV</span><span class="chip">MIT</span></div>
              </div>
            </div>
            <a class="btn btn-white btn-lg" href="${ZIP}" download>${icon("download")}${t("band.btn")}</a>
          </div>
        </section>
      </div>`;
    syncControls();
    renderGrid();
    countUp();
    const row = $("#cats");
    const edge = () => row.classList.toggle("at-end", Math.abs(row.scrollLeft) + row.clientWidth >= row.scrollWidth - 4);
    row.addEventListener("scroll", edge, { passive: true });
    edge();
    revealActiveCat(false);
  }

  /* hero numbers count up once per session; skipped when motion is reduced */
  let counted = false;
  function countUp() {
    const els = $$("[data-count]");
    if (!els.length || counted || reduceMotion() || !("requestAnimationFrame" in window)) return;
    counted = true;
    els.forEach(el => {
      const target = +el.dataset.count;
      const start = performance.now();
      const dur = 900;
      const tick = now => {
        const p = Math.min(1, (now - start) / dur);
        el.textContent = nf(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = nf(0);
      requestAnimationFrame(tick);
    });
  }

  function syncControls() {
    if (view !== "home") return;
    const mark = (b, on) => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); };
    $$("#cats .cat").forEach(b => mark(b, b.dataset.cat === state.cat));
    $$(".tabs .tab[data-v]").forEach(b => mark(b, b.dataset.v === state.v));
    $$(".seg [data-tiles]").forEach(b => mark(b, b.dataset.tiles === document.body.dataset.tiles));
    const so = $("#sort"); if (so) so.value = state.sort;
    const hq = $("#hq"); if (hq && document.activeElement !== hq) hq.value = state.q;
  }

  function card(x, showVariant) {
    const cat = lang === "fa" ? (x.categoryFa || x.categoryEn) : x.categoryEn;
    return `
      <article class="card">
        <a class="card-link" href="#/icon/${encodeURIComponent(x.id)}" aria-label="${esc(x.name)} — ${esc(cat)}, ${variantLabel(x)}"></a>
        <div ${tileAttrs(x, "tile ld")}>${imgTag(x)}
          <div class="quick" role="group" aria-label="${t("dl.group")} ${esc(x.name)}">
            <a href="${esc(x.svg)}" download="${esc(dlName(x, "svg"))}" aria-label="${t("dl.svg")} ${esc(x.name)}">${icon("download")}SVG</a>
            <a href="${esc(x.png)}" download="${esc(dlName(x, "png"))}" aria-label="${t("dl.png")} ${esc(x.name)}">${icon("download")}PNG</a>
          </div>
        </div>
        <div class="card-meta">
          <div class="card-name">${esc(x.name)}</div>
          <div class="card-cat">${esc(cat)}${showVariant ? ` · <span class="v ${x.variant}">${variantLabel(x)}</span>` : ""}</div>
        </div>
      </article>`;
  }

  function renderGrid() {
    const { list, counts, perCat, searchTotal } = compute();
    const grid = $("#grid");
    if (!grid) return;
    const catObj = state.cat !== "all" ? cats.find(c => c.key === state.cat) : null;
    const part = list.slice(0, state.shown);
    grid.innerHTML = part.map((x, i) => card(x, state.v === "all").replace('class="card"', `class="card" style="--i:${i % 12}"`)).join("");
    settleImages(grid);

    $$(".tabs [data-n]").forEach(el => { el.textContent = nf(counts[el.dataset.n]); });
    $$("#cats .cat").forEach(b => {
      const k = b.dataset.cat;
      if (k === "all") return;
      // count per category for the active pack and search, not for the selected category
      b.querySelector("em").textContent = nf(perCat.get(k) || 0);
    });
    $('#cats .cat[data-cat="all"] em').textContent = nf(searchTotal);

    const catName = catObj ? (lang === "fa" ? (catObj.fa || catObj.en) : catObj.en) : "";
    const chips = [];
    if (state.q) chips.push(`<span class="fchip">${t("chip.search")}: “${esc(state.q)}” <button type="button" data-unset="q" aria-label="${t("chip.rmSearch")}">${icon("close")}</button></span>`);
    if (catName) chips.push(`<span class="fchip">${esc(catName)} <button type="button" data-unset="cat" aria-label="${t("chip.rmCat")}">${icon("close")}</button></span>`);
    const packSuffix = state.v !== "all" ? ` · ${variantLabel({ variant: state.v })}` : "";
    $("#resbar").innerHTML = `<span><b>${nf(list.length)}</b> ${t("res.icons")}${packSuffix}</span>${chips.join("")}${chips.length > 1 ? `<button class="linkish" type="button" data-clear>${t("res.clear")}</button>` : ""}`;

    // the pack can be empty for one category (e.g. a category with no solid icons)
    const packEmpty = catObj && state.v !== "all" && !list.length && searchTotal;
    $("#empty").classList.toggle("hidden", list.length > 0);
    // always reset the title: the pack message must not stay after the filters change
    $("#empty").querySelector("b").textContent = packEmpty ? t("empty.pack", variantLabel({ variant: state.v }), catName) : t("empty.title");
    // empty inside one category, but the same search has results in other categories
    const otherCat = !!catObj && !list.length && searchTotal > 0;
    const emptyCatBtn = $("#emptyCatBtn");
    $("#emptyTxt").textContent = otherCat ? t("empty.cat", nf(searchTotal), catName) : t("empty.text");
    emptyCatBtn.hidden = !otherCat;
    emptyCatBtn.classList.toggle("hidden", !otherCat);
    if (otherCat) emptyCatBtn.textContent = t("empty.catBtn", nf(searchTotal));
    // a typo with no match anywhere in the current scope: offer the nearest real word
    let nearWord = "";
    if (!list.length && !otherCat && state.q.trim()) {
      const packPool = state.v === "all" ? data : data.filter(x => x.variant === state.v);
      const nearPool = catObj ? packPool.filter(x => x.category === state.cat) : packPool;
      nearWord = closestWord(norm(state.q), nearPool);
    }
    const emptyNearBtn = $("#emptyNearBtn");
    emptyNearBtn.hidden = !nearWord;
    emptyNearBtn.classList.toggle("hidden", !nearWord);
    if (nearWord) { emptyNearBtn.dataset.near = nearWord; emptyNearBtn.textContent = t("empty.near", nearWord); }
    const more = $("#more");
    more.hidden = list.length <= state.shown;
    if (!more.hidden) {
      $("#moreTxt").textContent = t("more.count", nf(part.length), nf(list.length));
      $("#prog").style.width = `${(part.length / list.length) * 100}%`;
      more.querySelector("button").textContent = t("more.btn", nf(Math.min(PAGE, list.length - part.length)));
    }
  }

  function setFilter(patch, { scroll = false } = {}) {
    const before = { v: state.v, sort: state.sort, cat: state.cat };
    // re-clicking the active category or pack must not collapse "show more"
    const filterChanged = ["q", "cat", "v", "sort"].some(k => k in patch && patch[k] !== state[k]);
    Object.assign(state, patch, { shown: filterChanged ? PAGE : state.shown });
    try { localStorage.setItem(SHOWN_KEY, String(state.shown)); } catch { /* ignore */ }
    if ("v" in patch) { try { localStorage.setItem(PACK_KEY, state.v); } catch { /* ignore */ } }
    if ("sort" in patch) { try { localStorage.setItem(SORT_KEY, state.sort); } catch { /* ignore */ } }
    syncControls();
    renderGrid();
    syncUrl();
    // a pack, category or sort change gets a short fade; typing in search does not
    const changed = ["v", "sort", "cat"].some(k => k in patch && before[k] !== state[k]);
    const grid = $("#grid");
    if (changed && grid) { grid.classList.remove("fade"); void grid.offsetWidth; grid.classList.add("fade"); }
    const b = $("#resbar b");
    if (changed && b) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
    if (scroll) scrollToGallery();
  }
  function scrollToSection(id, smooth = true) {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - ($("#top")?.offsetHeight || 0) - 8;
    window.scrollTo({ top: Math.max(0, y), behavior: smooth ? "smooth" : "auto" });
  }
  function scrollToGallery(smooth = true) { scrollToSection("logos", smooth); }
  // on small screens only the first six category chips show: open the row and show the active one
  function revealActiveCat(scroll) {
    const chip = $("#cats .cat.on"), row = $("#cats");
    if (!chip || !row) return;
    if (!chip.offsetParent) {
      row.classList.add("open");
      const tg = $("[data-cats-toggle]");
      if (tg) { tg.setAttribute("aria-expanded", "true"); tg.textContent = dict("cats.less"); }
    }
    if (!scroll) return;
    const hdH = $("#top")?.offsetHeight || 0;
    const r = chip.getBoundingClientRect();
    if (r.top < hdH + 8 || r.bottom > innerHeight - 8) {
      window.scrollTo({ top: Math.max(0, r.top + window.scrollY - hdH - 8), behavior: "smooth" });
    }
  }

  /* ---------- detail ---------- */
  function neighbors(x) {
    // a category with a single icon in this pack (7 Solid icons) would point
    // prev and next at the icon itself, so fall back to the whole pack
    let list = data.filter(y => y.category === x.category && y.variant === x.variant);
    if (list.length < 2) list = data.filter(y => y.variant === x.variant);
    list.sort((a, b) => a.name.localeCompare(b.name, "en"));
    const i = list.findIndex(y => y.id === x.id);
    return { prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] };
  }
  function twin(x) {
    return data.find(y => y.category === x.category && y.slug === x.slug && y.variant !== x.variant);
  }

  function detail(x) {
    view = "detail";
    document.title = t("doc.icon", x.name);
    const v = variantLabel(x);
    const nb = neighbors(x);
    const other = twin(x);
    const related = data.filter(y => y.category === x.category && y.variant === x.variant && y.id !== x.id);
    const shownRelated = related.slice(0, 12);
    const svgUrl = absUrl(x.svg);
    const pngUrl = absUrl(x.png);
    let stageBg = "dark";
    try { const saved = localStorage.getItem(STAGE_KEY); if (["dark", "light", "checker", "red"].includes(saved)) stageBg = saved; } catch { /* storage blocked: keep dark */ }
    const cat = lang === "fa" ? (x.categoryFa || x.categoryEn) : x.categoryEn;
    const codes = [
      ["link", t("code.svgLink"), svgUrl],
      ["link", t("code.pngLink"), pngUrl],
      ["code", "HTML", `<img src="${svgUrl}" alt="${x.name}" width="96" height="96">`],
      ["code", "Symbol", `<svg width="96" height="96" aria-label="${x.name}"><use href="${svgUrl}#symbol"></use></svg>`],
      ["code", "React", `export const ${pascal(x.name)}Icon = (props) => (\n  <img src="${svgUrl}" alt="${x.name}" width={96} height={96} {...props} />\n);`],
      ["code", "Vue", `<template>\n  <img src="${svgUrl}" alt="${x.name}" width="96" height="96" />\n</template>`],
      ["code", "Markdown", `![${x.name}](${svgUrl})`],
      ["code", "CSS", `background-image: url("${svgUrl}");`]
    ];
    const packIcon = x.variant === "solid" ? "grid" : "vector";

    app.innerHTML = `
      <div class="wrap">
        <nav class="crumbs" aria-label="${t("bc.label")}">
          <a href="#/">${t("bc.home")}</a>${icon("chev")}
          <a href="#/?cat=${encodeURIComponent(x.category)}&v=${x.variant}">${esc(cat)}</a>${icon("chev")}
          <span aria-current="page">${esc(x.name)}</span>
          <span class="nav">
            <a class="icon-btn" href="#/icon/${encodeURIComponent(nb.prev.id)}" title="${t("bc.prev")}" aria-label="${t("bc.prev")}: ${esc(nb.prev.name)}">${icon(lang === "fa" ? "chev-r" : "chev")}</a>
            <a class="icon-btn" href="#/icon/${encodeURIComponent(nb.next.id)}" title="${t("bc.next")}" aria-label="${t("bc.next")}: ${esc(nb.next.name)}">${icon(lang === "fa" ? "chev" : "chev-r")}</a>
          </span>
        </nav>

        <div class="product">
          <aside class="side" aria-label="${t("side.aria")}">
            <div ${tileAttrs(x, "tile cover ld")}>
              ${imgTag(x, "", false)}
              <span class="ribbon">${t("ribbon")}</span>
            </div>
            <div class="side-actions">
              <a class="btn btn-block btn-lg" href="${esc(x.svg)}" download="${esc(dlName(x, "svg"))}">${icon("download")}${t("side.svg")}</a>
              <a class="btn btn-block btn-outline" href="${esc(x.png)}" download="${esc(dlName(x, "png"))}" aria-label="${t("side.pngAria")}: ${esc(x.name)}">${icon("image")}${t("side.png")}</a>
            </div>
            <dl class="specs">
              <div><dt>${t("spec.pack")}</dt><dd>${icon(packIcon)}${v}</dd></div>
              <div><dt>${t("spec.cat")}</dt><dd>${icon("tag")}<a href="#/?cat=${encodeURIComponent(x.category)}&v=${x.variant}">${esc(cat)}</a></dd></div>
              <div><dt>${t("spec.fmt")}</dt><dd>${icon("file")}<span class="ltr">SVG · PNG</span></dd></div>
              <div><dt>${t("spec.dim")}</dt><dd>${icon("ruler")}<span class="ltr">512 × 512</span></dd></div>
              ${x.svgSize ? `<div><dt>${t("spec.svgSize")}</dt><dd>${icon("vector")}<span class="ltr">${fmtBytes(x.svgSize)}</span></dd></div>` : ""}
              ${x.pngSize ? `<div><dt>${t("spec.pngSize")}</dt><dd>${icon("image")}<span class="ltr">${fmtBytes(x.pngSize)}</span></dd></div>` : ""}
              ${other ? `<div><dt>${t("spec.other", variantLabel(other))}</dt><dd><a class="mini" href="#/icon/${encodeURIComponent(other.id)}" title="${t("spec.otherAria", variantLabel(other))}" aria-label="${t("spec.otherAria", variantLabel(other))}">${imgTag(other)}</a></dd></div>` : ""}
            </dl>
          </aside>

          <div class="main">
            <header class="p-head">
              <h1 class="p-title" tabindex="-1"><span>${esc(x.name)}</span></h1>
              <p class="p-sub">${t("p.sub", esc(x.name), esc(cat), v)}</p>
              <div class="chips">
                <span class="score">${t("p.format")} <b>SVG</b></span>
                <span class="chip">PNG 512px</span>
                <span class="chip">${icon(packIcon)}${v}</span>
                <span class="chip">${icon("tag")}${esc(cat)}</span>
              </div>
            </header>

            <section class="promo promo-sm" aria-labelledby="cv-t">
              <div class="promo-bg"></div>
              <div class="promo-art" aria-hidden="true">
                <div ${tileAttrs(x, "art-one tile")}>${imgTag(x, "", false)}</div>
              </div>
              <div class="promo-body">
                <h2 id="cv-t">${t("cv.title", `<span class="ltr">${esc(x.name)}</span>`)}</h2>
                <p>${t("cv.text")}</p>
                <div class="conv">
                  <label class="sr-only" for="fmt">${t("cv.fmt")}</label>
                  <select class="select" id="fmt">
                    <option value="png">${t("cv.png")}</option>
                    <option value="webp">${t("cv.webp")}</option>
                    <option value="jpg">${t("cv.jpg")}</option>
                  </select>
                  <label class="sr-only" for="fmtSize">${t("cv.size")}</label>
                  <select class="select" id="fmtSize">
                    <option value="256">256 px</option>
                    <option value="512">512 px</option>
                    <option value="1024" selected>1024 px</option>
                    <option value="2048">2048 px</option>
                    <option value="4096">4096 px</option>
                  </select>
                  <button class="btn btn-white" id="convBtn" type="button">${icon("download")}${t("cv.btn")}</button>
                  <button class="btn btn-ghost" id="zipBtn" type="button">${icon("zip")}${t("cv.zip")}</button>
                </div>
              </div>
            </section>

            <div class="detail-tabs">
              <div class="tabs" role="tablist" aria-label="${t("tab.group")}" data-scroller>
                <button class="tab on" type="button" role="tab" id="tab-preview" aria-selected="true" aria-controls="panel-preview" tabindex="0" data-panel="preview">${icon("eye")}${t("tab.preview")}</button>
                <button class="tab" type="button" role="tab" id="tab-code" aria-selected="false" aria-controls="panel-code" tabindex="-1" data-panel="code">${icon("code")}${t("tab.code")}</button>
                <button class="tab" type="button" role="tab" id="tab-related" aria-selected="false" aria-controls="panel-related" tabindex="-1" data-panel="related">${icon("grid")}${t("tab.related")} <span class="n">${nf(related.length)}</span></button>
              </div>

              <div class="panel" id="panel-preview" data-panel="preview" role="tabpanel" aria-labelledby="tab-preview">
                <div class="stage ${stageBg}" id="stage" tabindex="-1">${imgTag(x, "", false)}</div>
                <div class="stage-bar">
                  <div class="seg" role="group" aria-label="${t("stage.group")}">
                    ${[["dark", "stage.dark"], ["light", "stage.light"], ["checker", "stage.checker"], ["red", "stage.red"]].map(([k, key]) =>
                      `<button type="button" data-stage="${k}" class="${k === stageBg ? "on" : ""}" aria-pressed="${k === stageBg}"><i class="swatch ${k}" aria-hidden="true"></i><span>${t(key)}</span></button>`).join("")}
                  </div>
                  <div class="sizes" aria-label="${t("stage.sizes")}">
                    ${[16, 24, 32, 48, 64, 128].map(s => `<figure${s > 64 ? " class=\"wide\"" : ""}><div style="width:${s}px;height:${s}px">${imgTag(x, "")}</div><figcaption>${s}px</figcaption></figure>`).join("")}
                  </div>
                </div>
              </div>

              <div class="panel" id="panel-code" data-panel="code" role="tabpanel" aria-labelledby="tab-code" hidden>
                <div class="codes">
                  ${codes.map(([ic, label, val], ci) => `
                    <div class="code-row" style="--i:${ci}">
                      <span>${icon(ic)}${label}</span>
                      <code title="${esc(val)}">${esc(val)}</code>
                      <button class="icon-btn copy" type="button" data-copy="${esc(val)}" aria-label="${t("code.copy")} ${label}">${icon("copy")}</button>
                    </div>`).join("")}
                </div>
                <div class="code-actions">
                  <button class="btn btn-ghost" type="button" id="copySvg">${icon("copy")}${t("code.copySvg")}</button>
                  <a class="btn btn-ghost" href="${esc(x.svg)}" target="_blank" rel="noopener">${icon("link")}${t("code.open")}</a>
                </div>
                <p class="note">${t("code.note")}</p>
              </div>

              <div class="panel" id="panel-related" data-panel="related" role="tabpanel" aria-labelledby="tab-related" hidden>
                ${shownRelated.length ? `<div class="grid">${shownRelated.map(y => card(y, false)).join("")}</div>` : `<div class="empty">${t("rel.none")}</div>`}
                ${related.length > shownRelated.length ? `<div class="more"><a class="btn btn-ghost" href="#/?cat=${encodeURIComponent(x.category)}&v=${x.variant}">${t("rel.all", nf(related.length + 1))}</a></div>` : ""}
              </div>
            </div>
          </div>
        </div>
      </div>`;
    settleImages(app);
    // reopen the last icon-page tab the user picked (preview, code or related)
    try { const savedTab = localStorage.getItem(TAB_KEY); if (["code", "related"].includes(savedTab)) $(`.tab[data-panel="${savedTab}"]`)?.click(); } catch { /* storage blocked: keep preview */ }

    // remember the last conversion format and size, like the preview background
    let convFmt = "png", convSize = 1024;
    try { const saved = JSON.parse(localStorage.getItem(CONV_KEY) || "null"); if (saved && ["png", "webp", "jpg"].includes(saved.fmt) && [256, 512, 1024, 2048, 4096].includes(saved.size)) { convFmt = saved.fmt; convSize = saved.size; } } catch { /* storage blocked: keep defaults */ }
    $("#fmt").value = convFmt; $("#fmtSize").value = String(convSize);
    $("#convBtn").addEventListener("click", () => { try { localStorage.setItem(CONV_KEY, JSON.stringify({ fmt: $("#fmt").value, size: +$("#fmtSize").value })); } catch { /* ignore */ } convert(x, $("#fmt").value, +$("#fmtSize").value); });
    $("#zipBtn").addEventListener("click", () => zipIcon(x, $("#zipBtn")));
    $("#copySvg").addEventListener("click", async e => {
      const btn = e.currentTarget;
      try {
        const r = await fetch(x.svg); if (!r.ok) throw new Error(r.status);
        copyText(await r.text(), null, t("toast.svgCopied"));
        const orig = btn.innerHTML;
        btn.innerHTML = icon("check") + t("toast.copied");
        setTimeout(() => { btn.innerHTML = orig; }, 1500);
      } catch { toast(t("toast.copyFail")); }
    });
  }

  function notFound() {
    view = "404";
    document.title = t("doc.404");
    app.innerHTML = `
      <div class="wrap nf">
        <b>404</b>
        <h1 tabindex="-1">${t("nf.title")}</h1>
        <p>${t("nf.text")}</p>
        <a class="btn" href="#/">${icon("grid")}${t("nf.back")}</a>
      </div>`;
  }

  /* ---------- convert (in-browser rasterising from the SVG) ---------- */
  function loadImage(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  }
  async function convert(x, fmt, size) {
    const btn = $("#convBtn");
    const orig = btn ? btn.innerHTML : "";
    if (btn) { btn.disabled = true; btn.setAttribute("aria-busy", "true"); btn.textContent = t("cv.working"); }
    try {
      const r = await fetch(x.svg); if (!r.ok) throw new Error(r.status);
      const text = await r.text();
      const doc = new DOMParser().parseFromString(text, "image/svg+xml");
      const svg = doc.documentElement;
      let vb = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
      const w0 = parseFloat(svg.getAttribute("width")), h0 = parseFloat(svg.getAttribute("height"));
      if (vb.length !== 4 || vb.some(isNaN)) vb = [0, 0, w0 || 512, h0 || 512];
      if (!svg.getAttribute("viewBox")) svg.setAttribute("viewBox", vb.join(" "));
      const ratio = vb[2] / vb[3] || 1;
      const W = ratio >= 1 ? size : Math.round(size * ratio);
      const H = ratio >= 1 ? Math.round(size / ratio) : size;
      svg.setAttribute("width", W); svg.setAttribute("height", H);
      const svgUrl = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
      let cv;
      try {
        const img = await loadImage(svgUrl);
        cv = document.createElement("canvas"); cv.width = size; cv.height = size;
        const ctx = cv.getContext("2d");
        if (fmt === "jpg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, size, size); }
        ctx.drawImage(img, (size - W) / 2, (size - H) / 2, W, H);
      } finally {
        URL.revokeObjectURL(svgUrl);
      }
      const mime = fmt === "jpg" ? "image/jpeg" : fmt === "webp" ? "image/webp" : "image/png";
      const blob = await new Promise(r => cv.toBlob(r, mime, 0.95));
      if (!blob) throw new Error("toBlob");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = `${x.slug}-${x.variant}-${size}.${fmt}`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast(t("conv.ok", fmt.toUpperCase(), nf(size)));
    } catch (e) {
      toast(t("conv.fail"));
    } finally {
      if (btn) { btn.disabled = false; btn.removeAttribute("aria-busy"); btn.innerHTML = orig; }
    }
  }

  /* ---------- one icon as a ZIP (SVG + PNG), built in the browser ---------- */
  const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc32 = u8 => { let c = 0xffffffff; for (const b of u8) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

  /* a small ZIP with stored (no compression) entries */
  function makeZip(files) {
    const enc = new TextEncoder();
    const now = new Date();
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const parts = [], central = [];
    let offset = 0;
    for (const [name, data] of files) {
      const nm = enc.encode(name), crc = crc32(data), size = data.length;
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true);
      local.setUint16(8, 0, true); local.setUint16(10, time, true); local.setUint16(12, date, true);
      local.setUint32(14, crc, true); local.setUint32(18, size, true); local.setUint32(22, size, true);
      local.setUint16(26, nm.length, true);
      const head = new Uint8Array(local.buffer);
      parts.push(head, nm, data);
      const cen = new DataView(new ArrayBuffer(46));
      cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true); cen.setUint16(8, 0x0800, true);
      cen.setUint16(10, 0, true); cen.setUint16(12, time, true); cen.setUint16(14, date, true);
      cen.setUint32(16, crc, true); cen.setUint32(20, size, true); cen.setUint32(24, size, true);
      cen.setUint16(28, nm.length, true); cen.setUint32(42, offset, true);
      central.push(new Uint8Array(cen.buffer), nm);
      offset += 30 + nm.length + size;
    }
    const cdSize = central.reduce((n, p) => n + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: "application/zip" });
  }

  async function zipIcon(x, btn) {
    const orig = btn ? btn.innerHTML : "";
    if (btn) { btn.disabled = true; btn.setAttribute("aria-busy", "true"); btn.innerHTML = `${icon("zip")}${t("zip.working")}`; }
    try {
      // a failed fetch (404) must not be zipped as if it were the icon
      const okBlob = url => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); });
      const [svg, png] = await Promise.all([okBlob(x.svg), okBlob(x.png)]);
      const files = [[`${x.slug}-${x.variant}.svg`, new Uint8Array(await svg.arrayBuffer())], [`${x.slug}-${x.variant}.png`, new Uint8Array(await png.arrayBuffer())]];
      const a = document.createElement("a");
      a.href = URL.createObjectURL(makeZip(files)); a.download = `${x.slug}-${x.variant}.zip`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast(t("zip.ok"));
    } catch { toast(t("conv.fail")); }
    finally { if (btn) { btn.disabled = false; btn.removeAttribute("aria-busy"); btn.innerHTML = orig; } }
  }

  /* ---------- clipboard + toast ---------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.innerHTML = `${icon("check")}<span>${esc(msg)}</span>`;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 2200);
  }
  async function copyText(text, btn, msg = t("toast.copied")) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0;top:0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      ta.remove();
    }
    toast(msg);
    if (btn && btn.classList.contains("copy")) {
      btn.classList.add("done"); btn.innerHTML = icon("check");
      setTimeout(() => { btn.classList.remove("done"); btn.innerHTML = icon("copy"); }, 1500);
    }
  }

  /* ---------- header: search with suggestions ---------- */
  const hq = $("#hq");
  const sugg = $("#suggest");
  let sgItems = [];
  let sgActive = -1;
  let sgT;

  /* the example chips shown when a query has no match */
  const SUGGEST_CHIPS = ["home", "arrow", "search", "heart", "user", "settings"];
  /* wrap the matching part of a name in <mark>, on the normalised text so FA/EN both work */
  function hl(text, q) {
    const n = norm(q).trim();
    if (!n) return esc(text);
    const hay = norm(text);
    const i = hay.indexOf(n);
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + `<mark>${esc(text.slice(i, i + n.length))}</mark>` + esc(text.slice(i + n.length));
  }
  function suggestions(q, pool) {
    // suggestions follow the pack and, on the gallery, the active category
    return search(pool, q).sort(sorter("default", true)).slice(0, 7).map(h => h[0]);
  }
  function showSuggest() {
    const q = hq.value.trim();
    if (!q || !data.length) { hideSuggest(); return; }
    const packPool = state.v === "all" ? data : data.filter(x => x.variant === state.v);
    const catObj = view === "home" && state.cat !== "all" ? cats.find(c => c.key === state.cat) : null;
    const scopePool = catObj ? packPool.filter(x => x.category === state.cat) : packPool;
    const total = search(scopePool, q).length;
    const allTotal = catObj ? search(packPool, q).length : total;
    sgItems = suggestions(q, scopePool);
    let more = "";
    let onlyAllCats = false;
    if (total) {
      more = `<div class="sg-all" role="option" aria-selected="false" id="sg-all" data-i="all">${icon("search")}${catObj ? t("sg.allCat", nf(total), esc(q), esc(lang === "fa" ? (catObj.fa || catObj.en) : catObj.en)) : t("sg.all", nf(total), esc(q))}</div>`;
    } else if (catObj && allTotal) {
      // nothing in the active category, but the pack has matches elsewhere
      onlyAllCats = true;
      more = `<div class="sg-all on" role="option" aria-selected="true" id="sg-all" data-allcats>${icon("search")}${t("sg.allCats", nf(allTotal), esc(q))}</div>`;
    }
    sgActive = onlyAllCats ? 0 : -1;
    sugg.innerHTML = sgItems.length
      ? sgItems.map((x, i) => `
          <div class="sg-item" role="option" aria-selected="false" id="sg-${i}" data-i="${i}">
            <span class="sg-thumb">${imgTag(x, "", false)}</span>
            <span><div class="sg-name">${hl(x.name, q)}</div><div class="sg-cat">${esc(lang === "fa" ? (x.categoryFa || x.categoryEn) : x.categoryEn)}</div></span>
          </div>`).join("") + more
      : more || `<div class="sg-empty">${t("sg.empty")}</div>
         ${(() => { const c = closestWord(norm(q)); return c ? `<button type="button" class="sg-near" data-sq="${esc(c)}">${t("sg.near")} “${esc(c)}”</button>` : ""; })()}
         <div class="sg-chips">${SUGGEST_CHIPS.map(s => `<button type="button" class="sg-chip" data-sq="${esc(s)}">${esc(s)}</button>`).join("")}</div>`;
    sugg.hidden = false;
    hq.setAttribute("aria-expanded", "true");
    if (onlyAllCats) hq.setAttribute("aria-activedescendant", "sg-all"); else hq.removeAttribute("aria-activedescendant");
  }
  function hideSuggest() {
    sugg.hidden = true; sgActive = -1;
    hq.setAttribute("aria-expanded", "false");
    hq.removeAttribute("aria-activedescendant");
  }
  function moveActive(d) {
    const opts = $$(".sg-item,.sg-all", sugg);
    if (!opts.length) return;
    sgActive = (sgActive + d + opts.length) % opts.length;
    opts.forEach((o, i) => { const on = i === sgActive; o.classList.toggle("on", on); o.setAttribute("aria-selected", String(on)); });
    hq.setAttribute("aria-activedescendant", opts[sgActive].id);
    opts[sgActive].scrollIntoView({ block: "nearest" });
  }
  function submitSearch(q, cat) {
    hideSuggest(); hq.blur();
    q = q.trim();
    if (view === "home") setFilter({ q, ...(cat ? { cat } : {}) }, { scroll: true });
    else location.hash = buildHash({ ...state, q, cat: cat || "all" });
  }
  function pickSuggestion(i) {
    if (i === "all" || i == null) return submitSearch(hq.value);
    const x = sgItems[+i];
    if (!x) return;
    hideSuggest(); hq.blur();
    location.hash = `#/icon/${encodeURIComponent(x.id)}`;
  }
  let hqFilterT;
  hq.addEventListener("input", () => {
    clearTimeout(sgT); sgT = setTimeout(showSuggest, 70);
    // filter the gallery live as the user types (debounced); Enter still jumps to it
    clearTimeout(hqFilterT);
    hqFilterT = setTimeout(() => { if (view === "home" && hq.value.trim() !== state.q) setFilter({ q: hq.value.trim() }); }, 180);
  });
  hq.addEventListener("focus", () => { if (hq.value.trim()) showSuggest(); });
  hq.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); if (sugg.hidden) showSuggest(); else moveActive(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (sugg.hidden) showSuggest(); else moveActive(-1); }
    else if (e.key === "Escape") {
      // first Escape closes the suggestions (focus stays); a second one clears the search
      if (!sugg.hidden) hideSuggest();
      else if (hq.value) { hq.value = ""; hideSuggest(); if (view === "home") setFilter({ q: "" }); hq.blur(); }
    }
  });
  $("#hsForm").addEventListener("submit", e => {
    e.preventDefault();
    const active = $$(".sg-item,.sg-all", sugg)[sgActive];
    if (!sugg.hidden && active) {
      if (active.hasAttribute("data-allcats")) submitSearch(hq.value, "all");
      else pickSuggestion(active.dataset.i);
    }
    else submitSearch(hq.value);
  });
  sugg.addEventListener("mousedown", e => e.preventDefault()); // keep focus in the input
  sugg.addEventListener("click", e => {
    const chip = e.target.closest("[data-sq]");
    if (chip) { hq.value = chip.dataset.sq; showSuggest(); hq.focus(); return; }
    if (e.target.closest("[data-allcats]")) { submitSearch(hq.value, "all"); return; }
    const o = e.target.closest("[data-i]");
    if (o) pickSuggestion(o.dataset.i);
  });

  /* ---------- header: menus, drawer, scroll ---------- */
  function closeMenus(restore = false) {
    $$(".dd.open").forEach(d => {
      d.classList.remove("open");
      const b = d.querySelector(".dd-btn");
      b.setAttribute("aria-expanded", "false");
      // Esc closes the menu and puts focus back on its button
      if (restore && d.contains(document.activeElement)) b.focus();
    });
  }
  const drawerOpen = () => $("#burger").getAttribute("aria-expanded") === "true";
  let drawerT;
  function setDrawer(open) {
    // no-op when already in that state: route() calls this on every
    // navigation, and re-closing a closed drawer flashed it for 160ms
    if (open === drawerOpen()) return;
    const dr = $("#drawer"), burger = $("#burger");
    clearTimeout(drawerT);
    if (!open && dr.contains(document.activeElement)) burger.focus();
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", t(open ? "menu.close" : "menu.open"));
    burger.innerHTML = icon(open ? "close" : "menu");
    // #drawer has the `toggle` attribute, so the browser (and the "close"
    // button) show and hide it. Here we only play the short exit animation:
    // [open] stays for 160ms, then goes. Reduced motion skips the wait.
    const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
    dr.classList.toggle("closing", !open && !instant);
    dr.toggleAttribute("open", open || !instant);
    if (open) { const first = $("#drawer a[href], #drawer button"); if (first) first.focus({ preventScroll: true }); }
    if (!open && !instant) drawerT = setTimeout(() => {
      if (drawerOpen()) return;
      dr.removeAttribute("open");
      dr.classList.remove("closing");
    }, 160);
  }

  document.addEventListener("click", e => {
    const t = e.target;
    const ddBtn = t.closest(".dd-btn");
    if (ddBtn) {
      const dd = ddBtn.parentElement;
      const open = !dd.classList.contains("open");
      closeMenus();
      if (open) { dd.classList.add("open"); ddBtn.setAttribute("aria-expanded", "true"); }
      return;
    }
    if (!t.closest(".dd-menu")) closeMenus();
    else if (t.closest("a")) { closeMenus(); t.closest("a").blur(); }
    if (!t.closest(".hd-search")) hideSuggest();
    if (t.closest("#burger")) { setDrawer(!drawerOpen()); return; }
    // a click outside the open drawer closes it
    if (drawerOpen() && !t.closest("#drawer") && !t.closest("#burger")) setDrawer(false);
    if (t.closest("#drawer a")) setDrawer(false);

    // remember gallery position before opening an icon, so "back" returns to the same spot
    const link = t.closest('a[href^="#/icon/"]');
    if (link && view === "home") {
      try { history.replaceState({ y: window.scrollY, shown: state.shown }, "", location.hash || "#/"); } catch { /* ignore */ }
    }

    if (t.closest("[data-random]")) { e.preventDefault(); goRandom(); return; }
    const go = t.closest("[data-go]");
    if (go) { e.preventDefault(); scrollToSection(go.dataset.go); return; }

    // gallery controls
    const catsToggle = t.closest("[data-cats-toggle]");
    if (catsToggle) { const open = $("#cats").classList.toggle("open"); catsToggle.setAttribute("aria-expanded", String(open)); catsToggle.textContent = dict(open ? "cats.less" : "cats.more"); return; }
    const catBtn = t.closest("#cats .cat");
    if (catBtn) { setFilter({ cat: catBtn.dataset.cat }); $("#cats .cat.on")?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" }); return; }
    const tab = t.closest(".tabs .tab[data-v]");
    if (tab) { setFilter({ v: tab.dataset.v }); return; }
    const tileBtn = t.closest("[data-tiles]");
    if (tileBtn && tileBtn.tagName === "BUTTON") { setTiles(tileBtn.dataset.tiles); return; }
    if (t.closest("[data-more]")) { state.shown += PAGE; try { localStorage.setItem(SHOWN_KEY, String(state.shown)); } catch { /* ignore */ } renderGrid(); return; }
    const nearBtn = t.closest("[data-near]");
    if (nearBtn) { setFilter({ q: nearBtn.dataset.near }); const hq = $("#hq"); if (hq) hq.value = nearBtn.dataset.near; return; }
    const unset = t.closest("[data-unset]");
    if (unset) { setFilter({ [unset.dataset.unset]: DEFAULTS[unset.dataset.unset] }); return; }
    if (t.closest("[data-clear]")) { setFilter({ q: "", cat: "all" }); return; }

    // detail controls
    const ptab = t.closest(".tab[data-panel]");
    if (ptab) {
      try { localStorage.setItem(TAB_KEY, ptab.dataset.panel); } catch { /* ignore */ }
      $$(".tab[data-panel]").forEach(b => { const on = b === ptab; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
      $$(".panel[data-panel]").forEach(p => { p.hidden = p.dataset.panel !== ptab.dataset.panel; });
      // replay the panel entrance animation on the panel that just opened
      const shownPanel = $(`.panel[data-panel="${ptab.dataset.panel}"]`);
      if (shownPanel) { shownPanel.style.animation = "none"; void shownPanel.offsetWidth; shownPanel.style.animation = ""; }
      settleImages(app);
      return;
    }
    const st = t.closest("[data-stage]");
    if (st) {
      try { localStorage.setItem(STAGE_KEY, st.dataset.stage); } catch { /* ignore */ }
      $("#stage").className = `stage ${st.dataset.stage}`;
      $("#stage").focus({ preventScroll: true });
      $$("[data-stage]").forEach(b => { const on = b === st; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      return;
    }
    const cp = t.closest("[data-copy]");
    if (cp) { copyText(cp.dataset.copy, cp); return; }
  });

  document.addEventListener("change", e => {
    if (e.target.id === "sort") setFilter({ sort: e.target.value });
  });

  document.addEventListener("click", e => {
    const lb = e.target.closest(".lang-btn");
    if (lb && lb.dataset.lang !== lang) setLang(lb.dataset.lang);
  });

  function setTiles(mode) {
    document.body.dataset.tiles = mode;
    try { localStorage.setItem(TILE_KEY, mode); } catch { /* ignore */ }
    $$(".seg [data-tiles]").forEach(b => { const on = b.dataset.tiles === mode; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
  }
  try {
    const saved = localStorage.getItem(TILE_KEY);
    if (["auto", "dark", "light"].includes(saved)) document.body.dataset.tiles = saved;
  } catch { /* ignore */ }

  function goRandom() {
    if (!data.length) return;
    const x = data[Math.floor(Math.random() * data.length)];
    location.hash = `#/icon/${encodeURIComponent(x.id)}`;
  }

  const hd = $("#top");
  const fab = $("#toTop");
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      hd.classList.toggle("scrolled", window.scrollY > 4);
      fab.hidden = window.scrollY < 700;
      ticking = false;
    });
  }, { passive: true });
  fab.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* keyboard: "/" focuses search, arrows move between icons on an icon page */
  document.addEventListener("keydown", e => {
    const target = e.target instanceof Element ? e.target : null;
    const inField = !!target && target.matches("input,textarea,select");
    if (e.key === "Escape" && !inField) { closeMenus(true); setDrawer(false); }
    if (inField) return;
    // keep Tab inside the open drawer
    if (e.key === "Tab" && drawerOpen()) {
      const links = $$('a[href],button:not([disabled])', $("#drawer"));
      if (!links.length) return;
      const first = links[0], last = links[links.length - 1];
      if (e.shiftKey && (document.activeElement === first || !$("#drawer").contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (e.key === "/" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); hq.focus(); hq.select(); }
    // arrow keys inside the detail tablist move between tabs, not between icons
    const tabEl = target && target.closest('[role="tab"]');
    if (tabEl && ["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) {
      const tabs = $$('[role="tab"]');
      const rtl = document.documentElement.dir === "rtl";
      const step = (e.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1);
      const next = e.key === "Home" ? tabs[0] : e.key === "End" ? tabs[tabs.length - 1] : tabs[(tabs.indexOf(tabEl) + step + tabs.length) % tabs.length];
      next.focus(); next.click();
      e.preventDefault();
      return;
    }
    if (view === "detail" && !e.altKey && !e.ctrlKey && !e.metaKey) {
      // in RTL the next icon sits to the left, so the arrows flip
      const step = (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0) * (document.documentElement.dir === "rtl" ? -1 : 1);
      if (step) goNeighbor(step);
    }
  });
  function goNeighbor(dir) {
    const m = location.hash.match(/^#\/icon\/([^?]+)/); if (!m) return;
    const x = byId.get(safeDecode(m[1])); if (!x) return;
    const nb = neighbors(x);
    location.hash = "#/icon/" + encodeURIComponent((dir < 0 ? nb.prev : nb.next).id);
  }

  /* ---------- router ---------- */
  function focusMain() {
    if (firstRoute) return;
    const h = app.querySelector("h1");
    if (h) h.focus({ preventScroll: true });
  }
  function route(keepScroll, keepView) {
    if (view === "error") return;
    const h = location.hash || "#/"
    if (keepScroll) { home(); return; }
    // a language switch redraws the same view: no jump to the top, no focus move
    const sameView = keepView && (h.match(/^#\/icon\/([^?]+)/) ? view === "detail" : view === "home");
    closeMenus(); hideSuggest(); setDrawer(false);

    const m = h.match(/^#\/icon\/([^?]+)/);
    if (m) {
      const id = safeDecode(m[1]);
      const x = id != null ? byId.get(id) : null;
      if (x) detail(x); else notFound();
      if (!sameView) { window.scrollTo({ top: 0 }); focusMain(); }
      return;
    }
    if (h === "#/random") { location.replace(`#/icon/${encodeURIComponent(data[Math.floor(Math.random() * data.length)].id)}`); return; }
    if (!h.startsWith("#/")) {
      // in-page anchors: #about lives in the footer, #logos / #download on the home page
      const id = safeDecode(h.slice(1)) || "";
      if (!view) home();
      // use the real header height: the CSS scroll padding is too small on small screens
      const outside = document.getElementById(id);
      if (outside && !app.contains(outside)) { scrollToSection(id); return; }
      if (view !== "home") home();
      if (document.getElementById(id)) setTimeout(() => scrollToSection(id), 30);
      return;
    }

    // an unknown #/... route shows the gallery and repairs the address
    if (h !== "#/" && !h.startsWith("#/?")) history.replaceState(null, "", "#/");
    // home, optionally with filters: #/?q=..&cat=..&v=..&sort=..
    const params = new URLSearchParams(h.split("?")[1] || "");
    const saved = history.state;
    const invalid = applyParams(params);
    // a hand-edited or broken link: clean the address so it matches what is shown
    if (invalid.badCat || invalid.badV || invalid.badSort) history.replaceState(null, "", buildHash());
    // an address that names a pack or sort remembers it; a plain address keeps the last pick
    if (params.has("v")) { try { localStorage.setItem(PACK_KEY, state.v); } catch { /* ignore */ } }
    else { try { const saved = localStorage.getItem(PACK_KEY); if (["regular", "solid", "all"].includes(saved)) state.v = saved; } catch { /* ignore */ } }
    if (params.has("sort")) { try { localStorage.setItem(SORT_KEY, state.sort); } catch { /* ignore */ } }
    else { try { const saved = localStorage.getItem(SORT_KEY); if (["default", "az", "za", "new"].includes(saved)) state.sort = saved; } catch { /* ignore */ } }
    // back navigation restores the exact count; a fresh visit keeps the last "show more" count
    if (saved && saved.shown) state.shown = Math.max(PAGE, saved.shown);
    else { try { const s = +localStorage.getItem(SHOWN_KEY); state.shown = s >= PAGE && s % PAGE === 0 ? s : PAGE; } catch { state.shown = PAGE; } }
    if (view === "home") { syncControls(); renderGrid(); } else home();

    if (sameView) return;
    if (saved && typeof saved.y === "number") {
      window.scrollTo({ top: saved.y });
    } else if (params.has("cat") || params.has("q") || params.has("v")) {
      scrollToGallery(false);
    } else {
      window.scrollTo({ top: 0 });
    }
    // show the active category chip, but never override a restored back-navigation position
    if (!(saved && typeof saved.y === "number") && params.has("cat") && state.cat !== "all") revealActiveCat(true);
  }
  // On first load, do not move focus into the page: the skip link must come first in Tab order.
  let firstRoute = true;
  window.addEventListener("hashchange", () => { firstRoute = false; route(false); });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* ---------- data ---------- */
  function buildMenus() {
    const catName = c => lang === "fa" ? (c.fa || c.en) : c.en;
    const catLink = c => `<a href="#/?cat=${encodeURIComponent(c.key)}"><span>${esc(catName(c))}</span><em>${nf(c.icons)}</em></a>`;
    $("#catMenu").innerHTML = cats.map(catLink).join("");
    $("#drawerCats").innerHTML = cats.map(catLink).join("");
    $("#ftCats").innerHTML = cats.slice(0, 6).map(c => `<li><a href="#/?cat=${encodeURIComponent(c.key)}">${esc(catName(c))} <em>(${nf(c.icons)})</em></a></li>`).join("");
    const year = new Intl.DateTimeFormat("en-US", { year: "numeric" }).format(new Date());
    $("#meta").textContent = t("meta.line", nf(stats.files), nf(stats.icons), year);
    $("#ghCount").textContent = nf(stats.files);
  }

  fetch("data/icons.json")
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(json => {
      data = json;
      for (const x of data) {
        x.categoryFa = CAT_FA[x.category] || x.categoryEn;
        x._n = norm(x.name);
        x._slug = norm(x.slug);
        x._c = norm(x.categoryEn);
        x._cf = norm(x.categoryFa);
        x._t = norm(x.tags);
        x._s = skel(x.name);
      }
      byId = new Map(data.map(x => [x.id, x]));
      dataRank = new Map(data.map((x, i) => [x, i]));
      const m = new Map();
      for (const x of data) {
        if (!m.has(x.category)) m.set(x.category, { key: x.category, en: x.categoryEn, total: 0, icons: 0, _slugs: new Set() });
        const c = m.get(x.category);
        c.total++; c._slugs.add(x.slug);
      }
      cats = [...m.values()].map(c => ({ key: c.key, en: c.en, fa: CAT_FA[c.key] || c.en, total: c.total, icons: c._slugs.size }));
      cats.sort((a, b) => b.icons - a.icons || a.en.localeCompare(b.en, "en"));
      catOrder = new Map(cats.map((c, i) => [c.key, i]));
      stats = {
        files: data.length,
        icons: new Set(data.map(x => x.slug)).size,
        packs: new Set(data.map(x => x.variant)).size,
        cats: cats.length
      };
      document.body.dataset.ready = "1";
      const appEl = $("#app"); if (appEl) appEl.removeAttribute("aria-busy");
      applyI18n();
      syncMeta();
      document.querySelectorAll(".lang-btn").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
      buildMenus();
      route();
      if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
        navigator.serviceWorker.register("sw.js").catch(() => {});
      }
    })
    .catch(() => {
      view = "error";
      document.title = t("load.fail");
      const appEl = $("#app"); if (appEl) appEl.removeAttribute("aria-busy");
      app.innerHTML = `<div class="wrap nf" role="alert"><b>!</b><h1 data-i18n="load.fail">${t("load.fail")}</h1><p data-i18n="load.failText">${t("load.failText")}</p><button class="btn" id="retry" type="button" data-i18n="load.retry">${t("load.retry")}</button></div>`;
      $("#retry").addEventListener("click", () => location.reload());
    });
})();
