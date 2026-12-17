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
