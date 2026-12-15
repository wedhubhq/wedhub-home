(function () {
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

    var isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    var segments = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i];
      var b = pts[i + 1];
      var c1x = a.x;
      var c2x = b.x;
      var c1y, c2y;
      if (isMobile) {
        var midY = (a.y + b.y) / 2;
        c1y = midY;
        c2y = midY;
      } else {
        var dy = b.y - a.y;
        c1y = a.y + dy * 0.54;
        c2y = b.y - dy * 0.54;
      }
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
    var activeC1y, activeC2y;
    if (isMobile) {
      var activeMidY = (p0.y + p1.y) / 2;
      activeC1y = activeMidY;
      activeC2y = activeMidY;
    } else {
      var firstDy = p1.y - p0.y;
      activeC1y = p0.y + firstDy * 0.54;
      activeC2y = p1.y - firstDy * 0.54;
    }
    var activeD =
      'M ' +
      p0.x.toFixed(1) +
      ' ' +
      p0.y.toFixed(1) +
      ' C ' +
      p0.x.toFixed(1) +
      ' ' +
      activeC1y.toFixed(1) +
      ', ' +
      p1.x.toFixed(1) +
      ' ' +
      activeC2y.toFixed(1) +
      ', ' +
      p1.x.toFixed(1) +
      ' ' +
      p1.y.toFixed(1);
    activePath.setAttribute('d', activeD);
  }

  document.addEventListener('DOMContentLoaded', function () {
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
