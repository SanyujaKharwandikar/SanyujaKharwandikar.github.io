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
