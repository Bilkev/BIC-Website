/* Baltic Industrial Composites — site scripts (no dependencies) */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---------- Footer year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ==========================================================================
     Photo data — the list itself lives in assets/js/gallery.js
     ========================================================================== */
  var DATA = window.BIC_GALLERY || {};
  var LABELS = {
    "tanks": "Tanks",
    "gas-purification": "Gas Purification",
    "gas-ducts": "Gas Ducts",
    "chemical-process-equipment": "Chemical Process",
    "site-manufacturing": "Site Manufacturing"
  };
  function labelOf(slug) { return LABELS[slug] || slug.replace(/-/g, " "); }

  function itemsFor(slug) {
    return (DATA[slug] || []).map(function (entry, i) {
      var file = typeof entry === "string" ? entry : entry.file;
      var custom = typeof entry === "object" && entry.alt;
      var base = "images/gallery/" + slug + "/";
      return {
        slug: slug,
        full: base + file,
        thumb: base + "thumbs/" + file,
        alt: custom || labelOf(slug) + " — BIC project photo " + (i + 1),
        caption: custom || ""
      };
    });
  }

  function makeImg(item, eager) {
    var img = document.createElement("img");
    img.loading = eager ? "eager" : "lazy";
    img.decoding = "async";
    img.alt = item.alt;
    img.draggable = false;
    img.src = item.thumb;
    // A new photo may not have a thumbnail: fall back to the full image.
    img.onerror = function () { if (img.src.indexOf("/thumbs/") > -1) { img.onerror = null; img.src = item.full; } };
    return img;
  }

  /* ==========================================================================
     Lightbox
     ========================================================================== */
  var lightbox = document.getElementById("lightbox");
  var current = { items: [], index: 0 };
  var openLightbox = function () {};

  if (lightbox) {
    var lbImg = lightbox.querySelector("img");
    var lbCap = lightbox.querySelector("figcaption");
    var lastFocus = null;

    var show = function () {
      var it = current.items[current.index];
      lbImg.src = it.full;
      lbImg.alt = it.alt;
      lbCap.innerHTML = "";
      lbCap.appendChild(document.createTextNode(labelOf(it.slug) + " · " + (current.index + 1) + " / " + current.items.length));
      // Preload neighbours for instant navigation
      [1, -1].forEach(function (d) {
        var n = current.items[(current.index + d + current.items.length) % current.items.length];
        if (n) { var p = new Image(); p.src = n.full; }
      });
    };
    var step = function (d) {
      current.index = (current.index + d + current.items.length) % current.items.length;
      show();
    };
    openLightbox = function (items, i) {
      current.items = items; current.index = i;
      lastFocus = document.activeElement;
      show();
      if (typeof lightbox.showModal === "function") lightbox.showModal(); else lightbox.setAttribute("open", "");
      document.body.style.overflow = "hidden";
    };
    var close = function () {
      if (lightbox.open && typeof lightbox.close === "function") lightbox.close(); else lightbox.removeAttribute("open");
    };
    lightbox.addEventListener("close", function () {
      document.body.style.overflow = "";
      lbImg.removeAttribute("src");
      if (lastFocus) lastFocus.focus();
    });
    lightbox.querySelector(".lb-close").addEventListener("click", close);
    lightbox.querySelector(".lb-prev").addEventListener("click", function () { step(-1); });
    lightbox.querySelector(".lb-next").addEventListener("click", function () { step(1); });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox || e.target.tagName === "FIGURE") close(); });
    lightbox.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
    var x0 = null;
    lightbox.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* ==========================================================================
     Carousel:  <div data-carousel="tanks" data-limit="12"></div>
     Drag with mouse, swipe on touch, arrows, progress bar.
     ========================================================================== */
  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var slug = root.getAttribute("data-carousel");
    var limit = parseInt(root.getAttribute("data-limit") || "0", 10);
    var all = itemsFor(slug);
    var shown = limit ? all.slice(0, limit) : all;

    document.querySelectorAll('[data-gallery-count="' + slug + '"]').forEach(function (el) { el.textContent = all.length; });

    if (!shown.length) { root.innerHTML = '<p class="gallery-empty">Photos coming soon.</p>'; return; }

    root.classList.add("carousel");
    var track = document.createElement("div");
    track.className = "carousel-track";
    track.setAttribute("role", "list");
    shown.forEach(function (item, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "carousel-slide";
      b.setAttribute("role", "listitem");
      b.setAttribute("data-index", (i + 1) + " / " + all.length);
      b.setAttribute("aria-label", "Open photo " + (i + 1) + " of " + all.length);
      b.appendChild(makeImg(item, i < 3));
      b.addEventListener("click", function () { if (!moved) openLightbox(all, i); });
      track.appendChild(b);
    });

    var bar = document.createElement("div");
    bar.className = "carousel-bar";
    bar.innerHTML =
      '<div class="carousel-progress" aria-hidden="true"><span></span></div>' +
      '<button type="button" class="carousel-btn" data-dir="-1" aria-label="Previous photos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>' +
      '<button type="button" class="carousel-btn" data-dir="1" aria-label="Next photos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>';
    root.appendChild(track);
    root.appendChild(bar);

    var fill = bar.querySelector(".carousel-progress span");
    var prev = bar.querySelector('[data-dir="-1"]');
    var next = bar.querySelector('[data-dir="1"]');

    function update() {
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 0 ? track.scrollLeft / max : 1;
      var visible = max > 0 ? track.clientWidth / track.scrollWidth : 1;
      fill.style.width = Math.max(visible, p) * 100 + "%";
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
    }
    [prev, next].forEach(function (btn) {
      btn.addEventListener("click", function () {
        track.scrollBy({ left: parseInt(btn.getAttribute("data-dir"), 10) * track.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" });
      });
    });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    track.querySelectorAll("img").forEach(function (img) { img.addEventListener("load", update); });
    update();

    // Mouse drag-to-scroll (touch already scrolls natively)
    var down = false, moved = false, startX = 0, startLeft = 0;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add("dragging"); }
      if (moved) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false;
      if (moved) {
        track.classList.remove("dragging");
        // Let the browser re-snap, then allow clicks again
        setTimeout(function () { moved = false; }, 0);
      }
    });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { next.click(); e.preventDefault(); }
      if (e.key === "ArrowLeft") { prev.click(); e.preventDefault(); }
    });
  });

  /* ==========================================================================
     Gallery page:  <div data-gallery-page></div> + <div data-gallery-filters></div>
     Masonry layout, category filters (with #hash), reveal-on-scroll, view transitions.
     ========================================================================== */
  var page = document.querySelector("[data-gallery-page]");
  if (page) {
    var filtersEl = document.querySelector("[data-gallery-filters]");
    var summary = document.querySelector("[data-gallery-summary]");
    var slugs = Object.keys(DATA);
    var everything = [];
    slugs.forEach(function (s) { everything = everything.concat(itemsFor(s)); });

    var observer = ("IntersectionObserver" in window && !reduceMotion) ? new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); observer.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -40px 0px" }) : null;

    var nodes = everything.map(function (item, i) {
      var fig = document.createElement("button");
      fig.type = "button";
      fig.className = "masonry-item";
      fig.setAttribute("data-slug", item.slug);
      fig.style.viewTransitionName = "g" + i;
      fig.setAttribute("aria-label", "Open photo: " + item.alt);
      fig.appendChild(makeImg(item, i < 8));
      var cap = document.createElement("figcaption");
      cap.innerHTML = "<b></b>";
      cap.firstChild.textContent = labelOf(item.slug);
      fig.appendChild(cap);
      fig.addEventListener("click", function () {
        var visible = nodes.filter(function (n) { return !n.el.hidden; });
        var idx = visible.indexOf(nodes[i]);
        openLightbox(visible.map(function (n) { return n.item; }), idx);
      });
      page.appendChild(fig);
      if (observer) observer.observe(fig); else fig.classList.add("is-visible");
      return { el: fig, item: item };
    });

    var buttons = [];
    function addBtn(key, text, count) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "filter-btn";
      b.setAttribute("data-filter", key);
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = "<span></span> <small></small>";
      b.firstChild.textContent = text;
      b.lastChild.textContent = count;
      b.addEventListener("click", function () { setFilter(key, true); });
      filtersEl.appendChild(b);
      buttons.push(b);
    }
    addBtn("all", "All photos", everything.length);
    slugs.forEach(function (s) { addBtn(s, labelOf(s), (DATA[s] || []).length); });

    function apply(key) {
      var n = 0;
      nodes.forEach(function (node) {
        var show = key === "all" || node.item.slug === key;
        node.el.hidden = !show;
        if (show) { n++; node.el.classList.add("is-visible"); }
      });
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-filter") === key ? "true" : "false"); });
      if (summary) summary.textContent = n + " photos" + (key === "all" ? " across all products" : " · " + labelOf(key));
    }
    function setFilter(key, user) {
      if (!DATA[key]) key = "all";
      if (user) {
        if (history.replaceState) history.replaceState(null, "", key === "all" ? location.pathname : "#" + key);
        if (document.startViewTransition && !reduceMotion) { document.startViewTransition(function () { apply(key); }); return; }
      }
      apply(key);
    }
    // First paint: only items for the chosen filter; keep reveal animation for the rest
    var initial = (location.hash || "").slice(1);
    if (!DATA[initial]) initial = "all";
    nodes.forEach(function (node) { node.el.hidden = !(initial === "all" || node.item.slug === initial); });
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-filter") === initial ? "true" : "false"); });
    if (summary) summary.textContent = nodes.filter(function (n) { return !n.el.hidden; }).length + " photos" + (initial === "all" ? " across all products" : " · " + labelOf(initial));
    window.addEventListener("hashchange", function () { setFilter((location.hash || "").slice(1) || "all", false); });
  }

  /* ---------- Click-to-load YouTube & map ---------- */
  document.querySelectorAll("[data-youtube]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-youtube");
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      f.title = btn.getAttribute("aria-label") || "Video";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      f.allowFullscreen = true;
      btn.replaceWith(f);
    });
  });
  document.querySelectorAll("[data-map]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = btn.getAttribute("data-map");
      f.title = "Map: Baltic Industrial Composites, Flotes iela 9, Riga";
      f.loading = "lazy";
      f.referrerPolicy = "no-referrer-when-downgrade";
      btn.replaceWith(f);
    });
  });
})();
