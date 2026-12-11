/* ==========================================================================
   BLACK TIE DIGITAL INDIA - script.js
   Order follows the home page:
   00 Smooth scroll (Lenis)   05 Stats counters        10 ROI calculator
   01 Navbar & footer         06 Clients & partners    11 Process timeline
   02 Cursor (unchanged)      07 Case studies          12 Dress your brand
   03 Back to top             08 Testimonials          13 RSVP form
   04 Hero                    09 Ticker                14 Sticky CTA
   All blocks are guarded, so this file is safe on every page.
   Needs (before this file): https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {

  /* ---------- 00. Smooth scrolling (Lenis) ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;

  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({
      duration: 1.1,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    window.__lenis = lenis; // used by the case viewer below
    (function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    })(performance.now());
  }

  function scrollToY(y) {
    if (lenis) lenis.scrollTo(y);
    else window.scrollTo({ top: y, behavior: "smooth" });
  }

  /* ---------- 01. Navbar & footer ---------- */
  function loadHTML(id, file, callback) {
    fetch(file)
      .then(response => {
        if (!response.ok) throw new Error(`Failed to load ${file}: ${response.status}`);
        return response.text();
      })
      .then(data => {
        const element = document.getElementById(id);
        if (element) {
          element.innerHTML = data;
          if (callback) callback();
        }
      })
      .catch(error => console.error(`Error loading ${file}:`, error));
  }

  loadHTML("navbar", "/fragments/navbar.html", function () {
    const toggle = document.getElementById("menuToggle");
    const nav = document.getElementById("mobileNav");
    const overlay = document.getElementById("navOverlay");
    const navLinks = document.querySelectorAll("#mobileNav a");

    function closeMenu() {
      if (nav) nav.classList.remove("active");
      if (toggle) toggle.classList.remove("active");
      if (overlay) overlay.classList.remove("active");
    }

    // Normalise away trailing "index.html" and slashes
    let currentPath = window.location.pathname.replace(/index\.html$/i, "");
    if (currentPath !== "/") currentPath = currentPath.replace(/\/$/, "");
    if (currentPath === "") currentPath = "/";

    navLinks.forEach(link => {
      let linkPath = new URL(link.getAttribute("href"), window.location.origin).pathname.replace(/index\.html$/i, "");
      if (linkPath !== "/") linkPath = linkPath.replace(/\/$/, "");
      if (linkPath === "") linkPath = "/";
      if (currentPath === linkPath) link.classList.add("active");
      link.addEventListener("click", closeMenu);
    });

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        nav.classList.toggle("active");
        toggle.classList.toggle("active");
        if (overlay) overlay.classList.toggle("active");
      });
    }
    if (overlay) overlay.addEventListener("click", closeMenu);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });

    const pageName = document.getElementById("pageName");
    if (pageName) pageName.innerText = document.title;

    // In-page anchor links scroll smoothly (offset by navbar height)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener("click", function (e) {
        const targetId = this.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const target = document.querySelector(targetId);
        if (!target) return;
        e.preventDefault();
        const navbar = document.querySelector(".navbar");
        const navbarHeight = navbar ? navbar.offsetHeight : 0;
        scrollToY(target.getBoundingClientRect().top + window.pageYOffset - navbarHeight);
        history.pushState(null, "", targetId);
        closeMenu();
      });
    });
  });

  loadHTML("footer", "/fragments/footer.html");

  /* ---------- 02. Cursor (unchanged) ---------- */
  const cursor = document.querySelector(".cursor-hand");

  document.addEventListener("mousemove", function (e) {
    if (cursor) {
      cursor.style.left = e.clientX + "px";
      cursor.style.top = e.clientY + "px";
    }
  });

  document.querySelectorAll("a, button, input, textarea, select, label, [role='button'], .clickable").forEach(el => {
    el.addEventListener("mouseenter", () => document.body.classList.add("hide-custom-cursor"));
    el.addEventListener("mouseleave", () => document.body.classList.remove("hide-custom-cursor"));
  });

  document.addEventListener("mouseover", function (e) {
    if (!e.target.closest("a, button, input, textarea, select")) document.body.classList.add("cursor-hover");
  });
  document.addEventListener("mouseout", () => document.body.classList.remove("cursor-hover"));

  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length > 0) {
    window.addEventListener("scroll", () => {
      reveals.forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight - 100) el.classList.add("active");
      });
    });
  }

  /* ---------- 03. Back to top ---------- */
  const btn = document.getElementById("backToTop");
  if (btn) {
    window.addEventListener("scroll", () => {
      btn.classList.toggle("show", document.documentElement.scrollTop > 200);
    });
    btn.onclick = () => scrollToY(0);
  }

  /* ---------- 04. Hero: icon parallax + word rotator ---------- */
  document.addEventListener("mousemove", function (e) {
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;
    document.querySelectorAll(".floating").forEach(el => {
      const speed = parseFloat(el.getAttribute("data-speed")) || 1;
      el.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
    });
  });

  const words = document.querySelectorAll(".word");
  let wordIndex = 0;
  if (words.length > 0) {
    setInterval(() => {
      words[wordIndex].classList.remove("active");
      wordIndex = (wordIndex + 1) % words.length;
      words[wordIndex].classList.add("active");
    }, 2000);
  }

  /* ---------- 09 (placed early). Loop clones: ticker + testimonials ---------- */
  [document.getElementById("tickerTrack"), document.getElementById("testiTrack")].forEach(t => {
    if (!t) return;
    Array.from(t.children).forEach(c => {
      const n = c.cloneNode(true);
      n.setAttribute("aria-hidden", "true");
      t.appendChild(n);
    });
  });

  /* ---------- 05. Stats counters (prefix / suffix aware: ₹20Cr+, 5x, 10+) ---------- */
  const countObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = +el.dataset.target, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
      const start = performance.now(), dur = 1500;
      (function tick(now) {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = pre + Math.round(target * p) + (p === 1 ? suf : "");
        if (p < 1) requestAnimationFrame(tick);
      })(start);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll(".count2").forEach(c => countObs.observe(c));

  /* ---------- 06. Client logos & partners (edit these lists to change logos) ---------- */
  const logosA = ["butterfly.png", "christclg(3).png", "csb1.png", "dubaifashion.png", "fooddiaries.png", "gpj.png", "hatimee.webp", "icici.png", "liugong.png", "mangalyam.png", "blissclub.png", "download.png", "gokul.png", "indiavoyage.jpg", "leggerythm.jpg", "mptourism.png", "ojasvi.png", "oya-kekars.png", "samadhan.jpg", "s-bike.jpg"];
  const logosB = ["pramila.jpeg", "rivaz.png", "wtcp.png", "apple(1).png", "tata(2).png", "360 logo.png", "house-of-cakes.jpeg", "mithai-logo.png", "om-interior.jpeg", "vista.png", "menu-logo.png", "mintree.png", "nakoda.png", "Social_Logo_Profile-ED01.webp", "vishwavandit.jpg", "odisa.webp", "reform.png", "allure.jpg", "study-tunnel.jpg", "ganesh-driving.jpg"];
  const partners = ["gobbhk.webp", "google Group-47807660.webp", "Meta ads Group-47807661.webp", "Shopyfy Group-47807662.webp", "UNI Group-47807659-2.webp"];

  function fillTrack(id, list, folder, alt, repeat) {
    const el = document.getElementById(id);
    if (!el) return;
    let html = "";
    for (let r = 0; r < repeat; r++) {
      list.forEach(f => {
        html += '<div class="slide"><img alt="' + alt + '" decoding="async" loading="lazy" src="images/' + folder + '/' + f + '" /></div>';
      });
    }
    el.innerHTML = html;
  }
  fillTrack("logosA", logosA, "clientLogo", "Client logo | Black Tie Digital India", 2);
  fillTrack("logosB", logosB, "clientLogo", "Client logo | Black Tie Digital India", 2);
  fillTrack("partnersTrack", partners, "partners", "Trusted partner", 4);

  /* ---------- 07. Case studies: horizontal scroll (unchanged) + ticket tags ---------- */
  const track = document.querySelector(".scroll-track");
  const scrollSection = document.querySelector(".case-study-scroll");

  if (track && scrollSection) {
    window.addEventListener("scroll", () => {
      const rect = scrollSection.getBoundingClientRect();
      const scrollProgress = -rect.top / (scrollSection.offsetHeight - window.innerHeight);
      const maxMove = track.scrollWidth - window.innerWidth;
      track.style.transform = `translateX(-${maxMove * scrollProgress}px)`;
    });
  }

  document.querySelectorAll(".case-card").forEach((c, i) => {
    const t = document.createElement("span");
    t.className = "ticket";
    t.textContent = "Case Study #" + String(i + 1).padStart(2, "0");
    c.appendChild(t);
  });

  /* ---------- 10. ROI calculator (illustrative estimate) ---------- */
  const spend = document.getElementById("spend");
  if (spend) {
    const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
    const industry = document.getElementById("industry");
    function calc() {
      const s = +spend.value, cpl = +industry.value;
      const leads = s / cpl, roas = 3 + Math.min(s / 1000000, 1) * 2; // assumed 3x to 5x
      document.getElementById("spendVal").textContent = inr(s);
      document.getElementById("outLeads").textContent = Math.round(leads).toLocaleString("en-IN");
      document.getElementById("outRoas").textContent = roas.toFixed(1) + "x";
      document.getElementById("outRev").textContent = inr(s * roas);
      const pts = [0, .08, .2, .3, .5, .62, .8, 1].map((v, i) => [i * (300 / 7), 100 - v * 85 * (0.4 + Math.min(s / 400000, 1) * .6)]);
      const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
      document.getElementById("lineP").setAttribute("d", d);
      document.getElementById("areaP").setAttribute("d", d + " L300 110 L0 110 Z");
    }
    spend.addEventListener("input", calc);
    industry.addEventListener("change", calc);
    calc();
  }

  /* ---------- 11. Process timeline: gold line fills on scroll ---------- */
  const tl = document.getElementById("timeline");
  if (tl) {
    const steps = tl.querySelectorAll(".tl-step"), fill = document.getElementById("tlFill");
    function tlUpdate() {
      const r = tl.getBoundingClientRect(), vh = window.innerHeight;
      const p = Math.min(Math.max((vh * 0.75 - r.top) / (r.height + 40), 0), 1);
      fill.style.width = p * 100 + "%";
      steps.forEach((s, i) => s.classList.toggle("on", p >= i / steps.length + 0.02));
    }
    window.addEventListener("scroll", tlUpdate, { passive: true });
    tlUpdate();
  }

  /* ---------- 12. Dress your brand toggle ---------- */
  const dt = document.getElementById("dressToggle");
  if (dt) {
    const card = document.getElementById("dressCard");
    const copy = {
      off: ["We sell good stuff. Buy now.", "best quality cheap price call us today", "Click here"],
      on: ["Crafted for those who notice.", "Considered design, a clear voice and a premium finish.", "Discover More"]
    };
    dt.addEventListener("click", () => {
      const on = card.classList.toggle("formal");
      dt.setAttribute("aria-pressed", on);
      dt.classList.toggle("on", on);
      const c = copy[on ? "on" : "off"];
      document.getElementById("dressH").textContent = c[0];
      document.getElementById("dressP").textContent = c[1];
      document.getElementById("dressB").textContent = c[2];
    });
  }

  /* ---------- 13. RSVP form sends details to WhatsApp ---------- */
  const form = document.getElementById("rsvpForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const f = new FormData(form);
      if (!f.get("name") || !f.get("phone")) { alert("Please enter your name and phone number."); return; }
      const msg = "Hi Black Tie Digital, I'd like a free strategy session.\nName: " + f.get("name") +
        "\nPhone: " + f.get("phone") + "\nWebsite/Instagram: " + (f.get("url") || "-") + "\nService: " + f.get("service");
      window.open("https://wa.me/918890099108?text=" + encodeURIComponent(msg), "_blank", "noopener");
      document.getElementById("rsvpDone").hidden = false;
    });
  }

  /* ---------- 14. Sticky CTA appears after the hero ---------- */
  const sticky = document.getElementById("stickyCta");
  if (sticky) {
    window.addEventListener("scroll", () => {
      sticky.classList.toggle("show", window.scrollY > window.innerHeight * 0.9);
    }, { passive: true });
  }
});

/* ==========================================================================
   Case-study viewer (global scope so inline onclick="openCase(i)" works)
   ========================================================================== */

const cases = [
  { title: "Chetna Joshi", images: ["images/caseStudy/BTD_page-0029.jpg", "images/caseStudy/BTD_page-0030.jpg", "images/caseStudy/BTD_page-0031.jpg", "images/caseStudy/BTD_page-0032.jpg"] },
  { title: "Aanchal Shrivastava", images: ["images/caseStudy/BTD_page-0033.jpg", "images/caseStudy/BTD_page-0034.jpg", "images/caseStudy/BTD_page-0035.jpg", "images/caseStudy/BTD_page-0036.jpg"] },
  { title: "Raman Kapur", images: ["images/caseStudy/BTD_page-0037.jpg", "images/caseStudy/BTD_page-0038.jpg", "images/caseStudy/BTD_page-0039.jpg"] },
  { title: "Lata Tondon", images: ["images/caseStudy/BTD_page-0041.jpg", "images/caseStudy/BTD_page-0042.jpg", "images/caseStudy/BTD_page-0043.jpg", "images/caseStudy/BTD_page-0044.jpg"] },
  { title: "Meal Berg", images: ["images/caseStudy/BTD_page-0012.jpg", "images/caseStudy/BTD_page-0013.jpg", "images/caseStudy/BTD_page-0014.jpg", "images/caseStudy/BTD_page-0015.jpg", "images/caseStudy/BTD_page-0016.jpg"] },
  { title: "Vedansh Craft", images: ["images/caseStudy/BTD_page-0017.jpg", "images/caseStudy/BTD_page-0018.jpg", "images/caseStudy/BTD_page-0019.jpg", "images/caseStudy/BTD_page-0020.jpg"] },
  { title: "Think Tank Interiors", images: ["images/caseStudy/BTD_page-0021.jpg", "images/caseStudy/BTD_page-0022.jpg", "images/caseStudy/BTD_page-0023.jpg", "images/caseStudy/BTD_page-0024.jpg"] },
  { title: "Country Sports", images: ["images/caseStudy/BTD_page-0025.jpg", "images/caseStudy/BTD_page-0026.jpg", "images/caseStudy/BTD_page-0027.jpg"] },
  { title: "360 DigiTMG", images: ["images/caseStudy/BTD_page-0045.jpg", "images/caseStudy/BTD_page-0046.jpg", "images/caseStudy/BTD_page-0047.jpg"] },
  { title: "Oya Kekars", images: ["images/caseStudy/BTD_page-0048.jpg", "images/caseStudy/BTD_page-0049.jpg", "images/caseStudy/BTD_page-0050.jpg", "images/caseStudy/BTD_page-0051.jpg"] }
];

let currentCaseIndex = 0;
let currentImageIndex = 0;

function updateViewer() {
  const caseData = cases[currentCaseIndex];
  const viewerImg = document.getElementById("caseImage");
  viewerImg.src = caseData.images[currentImageIndex];
  viewerImg.alt = caseData.title + " case study slide " + (currentImageIndex + 1) + " of " + caseData.images.length;
  document.getElementById("caseTitle").innerText = caseData.title;
  document.getElementById("imageCount").innerText = (currentImageIndex + 1) + " / " + caseData.images.length;
}

function openCase(index) {
  currentCaseIndex = index;
  currentImageIndex = 0;
  document.getElementById("caseViewer").classList.add("active");
  if (window.__lenis) window.__lenis.stop(); // freeze page scroll behind the viewer
  updateViewer();
}

function closeCase() {
  document.getElementById("caseViewer").classList.remove("active");
  if (window.__lenis) window.__lenis.start();
}

function nextCase() {
  const caseData = cases[currentCaseIndex];
  currentImageIndex = currentImageIndex < caseData.images.length - 1 ? currentImageIndex + 1 : 0;
  updateViewer();
}

function prevCase() {
  const caseData = cases[currentCaseIndex];
  currentImageIndex = currentImageIndex > 0 ? currentImageIndex - 1 : caseData.images.length - 1;
  updateViewer();
}