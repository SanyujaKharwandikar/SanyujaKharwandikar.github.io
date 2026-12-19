// GitHub Pages lets browsers reuse a saved page for 10 minutes, so after an
// update some pages would still show the old version. Ask the server for the
// current one, and reload once if it is newer than the page on screen.
(function () {
  if (!window.fetch || location.protocol === "file:") return;
  var shown = Date.parse(document.lastModified);

  function check() {
    fetch(location.href.split("#")[0], { cache: "no-cache" }).then(function (r) {
      var header = r.ok && r.headers.get("Last-Modified");
      var latest = header ? Date.parse(header) : NaN;
      if (!(latest > shown)) return;
      var key = "reloaded:" + location.pathname;
      if (sessionStorage.getItem(key) === header) return;
      sessionStorage.setItem(key, header);
      location.reload();
    }).catch(function () {});
  }

  check();
  // Going back can restore a page straight from memory.
  window.addEventListener("pageshow", function (e) { if (e.persisted) check(); });
})();

// Fade the page out before opening another page of this site. The fade-in is
// in style.css. New-tab clicks, external links and same-page links are left alone.
(function () {
  var root = document.documentElement;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || still.matches) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin) return;
    if (a.pathname === location.pathname || !/(\/|\.html)$/.test(a.pathname)) return;
    e.preventDefault();
    if (window.fetch) fetch(a.href).catch(function () {}); // load it during the fade
    root.classList.add("leaving");
    setTimeout(function () { location.href = a.href; }, 120);
  });

  // Going back can restore the faded-out page from memory.
  window.addEventListener("pageshow", function () { root.classList.remove("leaving"); });
})();

// Theme toggle (dark by default, choice remembered) and video playback.
(function () {
  var root = document.documentElement;
  var btn = document.querySelector(".theme-toggle");

  function label() {
    var light = root.getAttribute("data-theme") === "light";
    var text = light ? "Switch to dark theme" : "Switch to light theme";
    btn.setAttribute("aria-label", text);
    btn.title = text;
  }

  if (btn) {
    label();
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      label();
    });
  }

  // Chapter buttons jump their video to a time and play it.
  Array.prototype.forEach.call(document.querySelectorAll("[data-seek]"), function (b) {
    b.addEventListener("click", function () {
      var v = document.getElementById(b.getAttribute("data-video"));
      if (!v) return;
      var t = parseFloat(b.getAttribute("data-seek"));
      var go = function () {
        v.currentTime = t;
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      };
      if (v.readyState >= 1) { go(); }
      else { v.addEventListener("loadedmetadata", go, { once: true }); v.preload = "metadata"; v.load(); }
      v.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  });

  // Publication buttons: Abs and Bib each open a panel, one at a time per entry.
  Array.prototype.forEach.call(document.querySelectorAll(".pub-toggle"), function (b) {
    b.addEventListener("click", function () {
      var entry = b.closest(".pub");
      var wasOpen = b.getAttribute("aria-expanded") === "true";
      Array.prototype.forEach.call(entry.querySelectorAll(".pub-toggle"), function (o) {
        o.setAttribute("aria-expanded", "false");
        var p = document.getElementById(o.getAttribute("aria-controls"));
        if (p) p.hidden = true;
      });
      if (!wasOpen) {
        var panel = document.getElementById(b.getAttribute("aria-controls"));
        if (panel) { panel.hidden = false; b.setAttribute("aria-expanded", "true"); }
      }
    });
  });

  // Looping clips play only while on screen. With reduced motion they stay
  // paused and get controls instead.
  var videos = Array.prototype.slice.call(document.querySelectorAll("video[autoplay]"));
  if (!videos.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    videos.forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); v.controls = true; });
    return;
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var p = e.target.play();
          if (p && p.catch) p.catch(function () { e.target.controls = true; });
        } else {
          e.target.pause();
        }
      });
    }, { threshold: 0.3 });
    videos.forEach(function (v) { io.observe(v); });
  }
})();
