// Visual effects only: the site works fully without this file.
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Reveal blocks as they scroll into view
if (!calm && "IntersectionObserver" in window) {
  const blocks = document.querySelectorAll(
    ".stat, .section-head, .card, .panel, .entry, .contact-card, .lang div, .project-art, .page-intro"
  );
  const observer = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty("--delay", Math.min(i * 0.08, 0.4) + "s");
      e.target.classList.add("in");
      observer.unobserve(e.target);
    });
  }, { threshold: 0.08 });
  blocks.forEach((el, i) => {
    if (el.matches(".entry, .panel")) {
      el.style.setProperty("--from", i % 2 ? "36px 0" : "-36px 0"); // alternate sides
    }
    el.classList.add("reveal");
    observer.observe(el);
  });
}

// 2. Mouse trail: each point chases the one in front of it
if (!calm && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const POINTS = 28;
  const EASE = 0.45;
  const canvas = document.createElement("canvas");
  canvas.className = "trail";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const colour = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  let points = null;
  let mouse = null;
  let running = false;

  const resize = () => {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  resize();
  addEventListener("resize", resize);

  const draw = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    points[0] = { ...mouse };
    let moving = false;
    ctx.strokeStyle = colour;
    ctx.lineCap = "round";
    for (let i = 1; i < POINTS; i++) {
      const p = points[i];
      const lead = points[i - 1];
      p.x += (lead.x - p.x) * EASE;
      p.y += (lead.y - p.y) * EASE;
      if (Math.hypot(lead.x - p.x, lead.y - p.y) > 0.1) moving = true;
      ctx.globalAlpha = 0.8 * (1 - i / POINTS);
      ctx.lineWidth = 3 * (1 - i / POINTS) + 0.5;
      ctx.beginPath();
      ctx.moveTo(lead.x, lead.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    if (moving) requestAnimationFrame(draw);
    else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  };

  addEventListener("mousemove", (e) => {
    mouse = { x: e.clientX, y: e.clientY };
    points ??= Array.from({ length: POINTS }, () => ({ ...mouse }));
    if (!running) { running = true; requestAnimationFrame(draw); }
  });
}
