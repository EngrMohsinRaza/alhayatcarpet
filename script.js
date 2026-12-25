"use strict";
const $ = (s, base = document) => base.querySelector(s);
const $$ = (s, base = document) => Array.from(base.querySelectorAll(s));
const root = document.documentElement;
const menu = $("#menu");
const nav = $("#nav");
const language = $("#language");
const viewer = $("#viewer");
const brief = $("#brief");
const topic = $("#topic");
const statusText = $("#status");
const notes = $("#requirements");
const manual = $("#manual");
const scenes = $$(".scene");
const thumbs = $$(".thumbs button");
const stage = $(".stage");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let lang = "en";
let slide = 0;
let kashta = 0;
let group = "home";
let position = 0;
let reference = null;
const tr = (en, ar) => (lang === "ar" ? ar : en);
const num = (n) => String(n).padStart(2, "0");
const modulo = (n, size) => ((n % size) + size) % size;
// A photo has a local path and a caption in each language. All photography is from the supplied site.
const photos = {
  majlis: [
    "hero.png",
    "The majlis",
    "المجلس",
    "Indigo and gold frame the seating area in a sunlit majlis.",
    "يجمع السجاد بين الكحلي والذهبي في مجلس تضيئه الشمس.",
  ],
  home0: ["bursa/image.webp", "Crimson & olive", "قرمزي وزيتوني"],
  home1: [
    "bursa/image_1.webp",
    ...["01 / TIMELESS PATTERN", "٠١ / نقوش خالدة"],
  ],
  home2: [
    "bursa/image_2.webp",
    ...["02 / HERITAGE TONES", "٠٢ / ألوان تراثية"],
  ],
  home3: [
    "bursa/image_3.webp",
    ...["03 / THE COLOUR STORY", "٠٣ / حكاية الألوان"],
  ],
  home4: ["bursa/image_4.webp", "Warm neutrals", "ألوان حيادية دافئة"],
  home5: ["bursa/image_5.webp", ...["04 / WOVEN DETAIL", "٠٤ / تفاصيل النسيج"]],
  family: [
    "canva/family-rug.webp",
    "Life at home",
    "الحياة في المنزل",
    "A patterned rug brings the family together.",
    "سجادة مزخرفة تجمع أفراد العائلة.",
  ],
  hotel: [
    "canva/hotel.webp",
    "Guest rooms",
    "غرف الضيوف",
    "A soft geometric repeat runs under the bed and across the room.",
    "نقوش هندسية هادئة تمتد أسفل السرير وفي أنحاء الغرفة.",
  ],
  hall: [
    "canva/corridor.webp",
    "Hotel corridors",
    "ممرات الفنادق",
    "A continuous curved pattern leads the eye along the corridor.",
    "تنساب الخطوط المنحنية على امتداد الممر.",
  ],
  office: [
    "canva/projects.webp",
    "Office carpets",
    "موكيت المكاتب",
    "Changes in colour and direction define the different areas of an open office.",
    "يحدّد تنوّع الألوان واتجاهات النقوش مساحات العمل المختلفة في المكتب المفتوح.",
  ],
  mosque: [
    "canva/mosque.webp",
    "Mosque carpets",
    "سجاد المساجد",
    "A circular motif and detailed borders in rich shades of red.",
    "زخرفة دائرية وحواف دقيقة بتدرجات حمراء غنية.",
  ],
  k0: [
    "kashta/kashta-1.webp",
    "Kashta at sunset",
    "كشتة عند الغروب",
    "The full design, laid out on the desert sand.",
    "التصميم كاملًا على رمال الصحراء.",
  ],
  k1: [
    "kashta/kashta-2.webp",
    "Kashta in detail",
    "تفاصيل كشتة",
    "A closer look at the repeating diamonds and woven border.",
    "نظرة عن قرب إلى الأشكال المعيّنة المتكررة والحواف المنسوجة.",
  ],
  k2: [
    "kashta/kashta-3.webp",
    "Gathered around coffee",
    "جلسة قهوة",
    "A place for family and coffee as the sun sets.",
    "جلسة عائلية مع القهوة وقت الغروب.",
  ],
};
const galleries = {
  home: {
    topic: 5,
    keys: [
      "home3",
      "home0",
      "home1",
      "home2",
      "home4",
      "home5",
      "family",
      "majlis",
    ],
  },
  hotel: { topic: 6, keys: ["hall", "hotel"] },
  mosque: { topic: 7, keys: ["mosque"] },
  office: { topic: 8, keys: ["office"] },
  kashta: { topic: 4, keys: ["k0", "k1", "k2"] },
  featured: { topic: 5, keys: ["majlis", "k1", "home0"] },
};
const featuredNames = [
  ["The majlis", "المجلس"],
  ["Kashta", "كشتة"],
  ["Our spaces", "مساحاتنا"],
];
function showSlide(n) {
  slide = modulo(n, scenes.length);
  scenes.forEach((scene, i) => {
    scene.classList.toggle("current", i === slide);
    scene.setAttribute("aria-hidden", String(i !== slide));
  });
  $("#scene-name").textContent = tr(...featuredNames[slide]);
  $("#current").textContent = num(slide + 1);
  $(".track i").style.transform = "translateX(" + 100 * slide + "%)";
}
function showKashta(n) {
  kashta = modulo(n, thumbs.length);
  thumbs.forEach((b, i) =>
    b.setAttribute("aria-pressed", String(kashta === i)),
  );
  const photo = photos["k" + kashta];
  const target = $(".photo-open img");
  if (target.getAttribute("src") !== photo[0]) {
    target.classList.remove("changed");
    target.onload = () => target.classList.add("changed");
    target.src = photo[0];
  }
  target.alt = tr(photo[3], photo[4]);
}
function gallerySubject() {
  if (group === "featured" && position === 1) return 4;
  return galleries[group].topic;
}
function description(photo) {
  return photo[3]
    ? tr(photo[3], photo[4])
    : tr(
        ...[
          "Explore richly patterned carpets and welcoming interiors inspired by our customer, Bursa.",
          "اكتشفوا نقوش السجاد الغنية والمساحات الدافئة المستوحاة من عميلنا بورصة.",
        ],
      );
}
function showPhoto(n) {
  const list = galleries[group].keys;
  position = modulo(n, list.length);
  const photo = photos[list[position]];
  const picture = $("#view-picture");
  picture.classList.remove("changed");
  picture.onload = () => picture.classList.add("changed");
  picture.classList.toggle("compact", photo[0].startsWith("canva/"));
  picture.src = photo[0];
  picture.alt = description(photo);
  $("#view-title").textContent = topic.options[gallerySubject()].textContent;
  $(".view-count").textContent = num(position + 1) + " / " + num(list.length);
  $("#photo-title").textContent = tr(photo[1], photo[2]);
  $("#photo-info").textContent = description(photo);
  $("#view-enquire").dataset.subject = gallerySubject();
  $(".view-stage").classList.toggle("singleton", list.length === 1);
  $$("[data-step]", viewer).forEach((b) => (b.hidden = list.length === 1));
}
function openPhotos(name, n = 0) {
  group = name;
  showPhoto(n);
  viewer.showModal();
  $(".close", viewer).focus({ preventScroll: true });
}
function galleryControls(el, step) {
  $$("[data-step]", el).forEach((b) =>
    b.addEventListener("click", () => step(Number(b.dataset.step))),
  );
  el.addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    step((e.key === "ArrowRight" ? 1 : -1) * tr(1, -1));
  });
}
function swipe(el, step) {
  let start;
  el.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  el.addEventListener(
    "touchend",
    (e) => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.65)
        step((dx < 0 ? 1 : -1) * tr(1, -1));
    },
    { passive: true },
  );
}
galleryControls(stage, (n) => showSlide(slide + n));
galleryControls(viewer, (n) => showPhoto(position + n));
swipe(stage, (n) => showSlide(slide + n));
swipe($(".view-stage"), (n) => showPhoto(position + n));
swipe($(".kashta-art"), (n) => showKashta(kashta + n));
$("#hero-expand").addEventListener("click", () =>
  openPhotos("featured", slide),
);
$$("[data-gallery]").forEach((b) =>
  b.addEventListener("click", () =>
    openPhotos(
      b.dataset.gallery,
      b.dataset.gallery === "kashta" ? kashta : Number(b.dataset.start || 0),
    ),
  ),
);
thumbs.forEach((b, i) => b.addEventListener("click", () => showKashta(i)));
$(".close").addEventListener("click", () => viewer.close());
const detailsList = $$(".accordion details");
const serviceImages = $$(".service-art img");
detailsList.forEach((details, i) =>
  details.addEventListener("toggle", () => {
    if (!details.open) return;
    detailsList.forEach((other, k) => {
      if (k !== i) other.open = false;
    });
    serviceImages.forEach((image, j) => (image.hidden = j !== i));
  }),
);
function menuOpen(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute(
    "aria-label",
    open ? tr("Close menu", "إغلاق القائمة") : tr("Open menu", "فتح القائمة"),
  );
}
menu.addEventListener("click", () => menuOpen(!nav.classList.contains("open")));
document.addEventListener("click", (e) => {
  if (
    !menu.contains(e.target) &&
    (!nav.contains(e.target) || e.target.closest("a"))
  )
    menuOpen(false);
});
document.addEventListener("focusin", (e) => {
  if (!nav.contains(e.target) && !menu.contains(e.target)) menuOpen(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    menuOpen(false);
    menu.focus();
  }
  if (
    e.key === "Tab" &&
    e.target === menu &&
    nav.classList.contains("open") &&
    !e.shiftKey
  ) {
    e.preventDefault();
    nav.querySelector("a").focus();
  }
});
matchMedia("(max-width: 930px)").addEventListener("change", () =>
  menuOpen(false),
);
const links = $$("a", nav);
function showSection() {
  const line = $("header").offsetHeight + Math.min(135, innerHeight * 0.26);
  links.forEach((a) => {
    const box = $(a.hash).getBoundingClientRect();
    if (box.top <= line && box.bottom > line)
      a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", showSection, { passive: true });
const picked = $("#picked");
$("#picked button").addEventListener("click", () => {
  reference = null;
  resetStatus();
  topic.focus({ preventScroll: true });
});
function resetStatus() {
  picked.hidden = !reference;
  if (reference) {
    const photo = photos[reference];
    $("img", picked).src = photo[0];
    $("span", picked).textContent =
      tr("Selected design — ", "التصميم المختار — ") + tr(photo[1], photo[2]);
  }
  manual.hidden = true;
  statusText.textContent = statusText.dataset[lang];
}
function setLanguage(next) {
  lang = next;
  root.lang = lang;
  root.dir = tr("ltr", "rtl");
  document.title = "Al Hayat Carpet Factory | مصنع الحياة للسجاد";
  $$("[data-en]").forEach((el) => (el.textContent = el.dataset[lang]));
  $$("[data-alt-en]").forEach(
    (el) => (el.alt = tr(el.dataset.altEn, el.dataset.altAr)),
  );
  $$("[data-label-en]").forEach((el) =>
    el.setAttribute("aria-label", tr(el.dataset.labelEn, el.dataset.labelAr)),
  );
  $("span", language).textContent = tr("عربي ↗", "English ↗");
  $("span", language).lang = tr("ar", "en");
  language.setAttribute(
    "aria-label",
    tr("Switch to Arabic", "التبديل إلى الإنجليزية"),
  );
  notes.placeholder = tr(
    "Room dimensions, quantities or design ideas…",
    "أبعاد الغرفة أو الكميات أو أفكار التصميم…",
  );
  notes.dir = notes.value.trim() ? "auto" : root.dir;
  menuOpen(false);
  showSlide(slide);
  showKashta(kashta);
  resetStatus();
  showSection();
  try {
    localStorage.setItem("alhayat-language", lang);
  } catch {}
}
language.addEventListener("click", () => {
  const current = $$("main > section, footer").find((el) => {
    const b = el.getBoundingClientRect();
    return b.top < innerHeight * 0.4 && b.bottom > innerHeight * 0.4;
  });
  const prev = current?.getBoundingClientRect().top || 0;
  const atTop = scrollY < 10;
  const atBottom =
    document.documentElement.scrollHeight - window.innerHeight - scrollY < 8;
  setLanguage(tr("ar", "en"));
  if (atBottom)
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    });
  else if (current && !atTop)
    window.scrollBy({
      top: current.getBoundingClientRect().top - prev,
      behavior: "instant",
    });
});
try {
  if (localStorage.getItem("alhayat-language") === "ar") lang = "ar";
} catch {}
setLanguage(lang);
// Prepare an enquiry in the visitor's own mail application. The page sends and saves no form data.
const address = $('address a[href^="mailto:"]').href.slice(7);
function makeDraft() {
  const title = topic.selectedOptions[0].textContent;
  const name = reference ? tr(photos[reference][1], photos[reference][2]) : "";
  const subject =
    tr("Enquiry about ", "استفسار عن ") + title + (name ? " — " + name : "");
  const text = [
    tr("Hello Al Hayat team,", "السلام عليكم، فريق الحياة"),
    tr(
      "I would like more information about the following.",
      "أرغب في معرفة المزيد عن التالي.",
    ) +
      "\n" +
      title +
      (name ? " — " + name : ""),
    notes.value.trim().slice(0, 650),
    tr("Thank you.", "شكرًا لكم."),
  ]
    .filter(Boolean)
    .join("\n\n");
  return { subject, text };
}
$$("[data-subject]").forEach((link) =>
  link.addEventListener("click", (e) => {
    const fromGallery = link.id === "view-enquire";
    if (fromGallery) {
      e.preventDefault();
      viewer.close();
    }
    topic.value = link.dataset.subject;
    reference = fromGallery ? galleries[group].keys[position] : null;
    resetStatus();
    if (fromGallery) {
      location.hash = "contact";
      $("#contact").scrollIntoView({
        behavior: reduced.matches ? "instant" : "smooth",
      });
    }
  }),
);
topic.addEventListener("change", () => {
  reference = null;
  resetStatus();
});
notes.addEventListener("input", () => {
  notes.dir = notes.value.trim() ? "auto" : root.dir;
  resetStatus();
});
brief.addEventListener("submit", (e) => {
  e.preventDefault();
  const { subject, text } = makeDraft();
  statusText.textContent =
    tr(
      "If your mail app doesn’t open, copy the enquiry and email it to ",
      "إذا لم يفتح تطبيق البريد، انسخ الاستفسار وأرسله إلى ",
    ) + address;
  manual.hidden = true;
  window.location.href =
    "mailto:" +
    address +
    "?subject=" +
    encodeURIComponent(subject) +
    "&body=" +
    encodeURIComponent(text);
});
$("#copy").addEventListener("click", async () => {
  const { subject, text } = makeDraft();
  const message = address + "\n" + subject + "\n\n" + text;
  try {
    await navigator.clipboard.writeText(message);
    statusText.textContent = tr(
      "Enquiry copied. Paste it into your email app.",
      "تم نسخ الاستفسار. الصقه في تطبيق البريد الإلكتروني.",
    );
    manual.hidden = true;
  } catch {
    manual.value = message;
    manual.hidden = false;
    manual.select();
    statusText.textContent = tr(
      "Select and copy the text below.",
      "حدّد النص أدناه وانسخه.",
    );
  }
});

// Keep the enquiry shortcut clear of the form, footer and expanded menu.
const shortcut = $(".contact-link");
function checkShortcut() {
  shortcut.hidden =
    (innerWidth <= 750 &&
      $(".hero").getBoundingClientRect().bottom > innerHeight - 76) ||
    $("#contact").getBoundingClientRect().top <= innerHeight - 54 ||
    nav.classList.contains("open");
}
new MutationObserver(checkShortcut).observe(nav, {
  attributes: true,
  attributeFilter: ["class"],
});
window.addEventListener("scroll", checkShortcut, { passive: true });
window.addEventListener("resize", checkShortcut);
checkShortcut();
