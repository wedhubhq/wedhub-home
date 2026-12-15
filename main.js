(function () {
  var THEME_KEY = 'wedhub_home_theme';

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(next) {
    var val = next === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', val);
    document.documentElement.style.colorScheme = val;
    try {
      localStorage.setItem(THEME_KEY, val);
    } catch (e) {
      // Ignore storage errors
    }
    var btn = document.getElementById('theme-toggle-btn');
    if (btn) {
      btn.setAttribute('aria-pressed', val === 'dark' ? 'true' : 'false');
      btn.setAttribute('title', val === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('aria-label', val === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  function drawRoadmapCurve() {
    var roadmap = document.getElementById('roadmap');
    var svg = document.getElementById('roadmap-svg');
    var basePath = document.getElementById('roadmap-path-base');
    var activePath = document.getElementById('roadmap-path-active');
    if (!roadmap || !svg || !basePath || !activePath) return;

    var dots = Array.prototype.slice.call(roadmap.querySelectorAll('[data-phase-dot]'));
    if (dots.length < 2) return;

    var hostRect = roadmap.getBoundingClientRect();
    if (!hostRect.width || !hostRect.height) return;

    svg.setAttribute('viewBox', '0 0 ' + hostRect.width + ' ' + hostRect.height);

    var pts = dots.map(function (dot) {
      var r = dot.getBoundingClientRect();
      return {
        x: r.left - hostRect.left + r.width / 2,
        y: r.top - hostRect.top + r.height / 2
      };
    });

    var segments = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i];
      var b = pts[i + 1];
      var dy = b.y - a.y;
      var c1x = a.x;
      var c1y = a.y + dy * 0.54;
      var c2x = b.x;
      var c2y = b.y - dy * 0.54;
      if (i === 0) {
        segments.push('M ' + a.x.toFixed(1) + ' ' + a.y.toFixed(1));
      }
      segments.push(
        'C ' +
          c1x.toFixed(1) +
          ' ' +
          c1y.toFixed(1) +
          ', ' +
          c2x.toFixed(1) +
          ' ' +
          c2y.toFixed(1) +
          ', ' +
          b.x.toFixed(1) +
          ' ' +
          b.y.toFixed(1)
      );
    }

    basePath.setAttribute('d', segments.join(' '));

    var p0 = pts[0];
    var p1 = pts[1];
    var firstDy = p1.y - p0.y;
    var activeD =
      'M ' +
      p0.x.toFixed(1) +
      ' ' +
      p0.y.toFixed(1) +
      ' C ' +
      p0.x.toFixed(1) +
      ' ' +
      (p0.y + firstDy * 0.54).toFixed(1) +
      ', ' +
      p1.x.toFixed(1) +
      ' ' +
      (p1.y - firstDy * 0.54).toFixed(1) +
      ', ' +
      p1.x.toFixed(1) +
      ' ' +
      p1.y.toFixed(1);
    activePath.setAttribute('d', activeD);
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(getTheme());

    var toggleBtn = document.getElementById('theme-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
      });
    }

    drawRoadmapCurve();
    requestAnimationFrame(drawRoadmapCurve);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(drawRoadmapCurve).catch(function () {});
    }

    if (typeof ResizeObserver !== 'undefined') {
      var roadmap = document.getElementById('roadmap');
      if (roadmap) {
        var ro = new ResizeObserver(function () {
          requestAnimationFrame(drawRoadmapCurve);
        });
        ro.observe(roadmap);
      }
    }

    window.addEventListener('resize', drawRoadmapCurve);
  });
})();
