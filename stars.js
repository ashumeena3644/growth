/* Lightweight twinkling starfield, drawn into any <canvas> inside .cosmos */
(function () {
  function initStarfield(canvas) {
    const ctx = canvas.getContext('2d');
    let stars = [];
    let w, h;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.floor((w * h) / 9000);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.2,
        baseAlpha: Math.random() * 0.6 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.004,
        drift: (Math.random() - 0.5) * 0.02,
      }));
    }

    let t = 0;
    function tick() {
      t += 1;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.phase += s.speed;
        const alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(s.phase));
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        s.y += s.drift;
        if (s.y > h) s.y = 0;
        if (s.y < 0) s.y = h;
      }
      requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(tick);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.cosmos canvas[data-stars]').forEach(initStarfield);
  });
})();
