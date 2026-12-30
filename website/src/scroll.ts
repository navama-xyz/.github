// Glides from one page to the next: one mouse wheel step, trackpad swipe or
// key press moves exactly one page. Touch uses the browser's own scrolling
// with the CSS scroll snapping in style.css, and so does everything else when
// this script doesn't run.

/** How long a move takes, in milliseconds. */
const duration = 1000;

const root = document.documentElement;
const pages = [...document.querySelectorAll<HTMLElement>(".page")];
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");

let frame = 0; // not 0 while moving
let lastTime = 0;
let lastSize = 0;

/** Starts and ends gently. t goes from 0 to 1. */
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

const jump = (top: number) => scrollTo({ top, behavior: "instant" });

function stop() {
  cancelAnimationFrame(frame);
  frame = 0;
  root.style.scrollSnapType = "";
}

function glide(to: number) {
  stop();
  if (lessMotion.matches) return jump(to);
  const from = scrollY;
  let start = 0;
  // Snapping would pull against the movement.
  root.style.scrollSnapType = "none";
  const step = (now: number) => {
    start ||= now;
    const t = Math.min((now - start) / duration, 1);
    jump(from + (to - from) * ease(t));
    if (t < 1) frame = requestAnimationFrame(step);
    else stop();
  };
  frame = requestAnimationFrame(step);
}

/** Moves one page. Returns false when the browser should scroll by itself. */
function move(down: boolean): boolean {
  const now = pages.findIndex((page) => page.getBoundingClientRect().bottom > innerHeight / 2);
  const { top, bottom } = pages[now]!.getBoundingClientRect();
  // A page taller than the screen scrolls to its own end first.
  if ((down ? bottom - innerHeight : -top) > 1) return false;
  const next = pages[now + (down ? 1 : -1)]?.getBoundingClientRect();
  if (!next) return false;
  glide(scrollY + (down ? next.top : next.bottom - innerHeight));
  return true;
}

function atEdge(down: boolean): boolean {
  return pages.some((page) => {
    const { top, bottom } = page.getBoundingClientRect();
    return Math.abs(down ? bottom - innerHeight : top) <= 1;
  });
}

addEventListener(
  "wheel",
  (event) => {
    if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const down = event.deltaY > 0;
    const size = Math.abs(event.deltaY);
    // A trackpad keeps sending smaller and smaller steps after a swipe: they
    // are part of the same swipe, and must not move another page.
    const sameSwipe = event.timeStamp - lastTime < 150 && size < lastSize * 1.5 + 10;
    lastTime = event.timeStamp;
    lastSize = size;
    if (frame || (sameSwipe && atEdge(down)) || move(down)) event.preventDefault();
  },
  { passive: false },
);

addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  const space = event.key === " ";
  if (event.shiftKey && !space) return;
  const down = event.key === "ArrowDown" || event.key === "PageDown" || (space && !event.shiftKey);
  if (!down && !space && event.key !== "ArrowUp" && event.key !== "PageUp") return;
  if (frame || move(down)) event.preventDefault();
});

for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href="#projects"]:not(.skip)')) {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const target = document.getElementById("projects")!;
    history.pushState(null, "", link.hash);
    target.focus({ preventScroll: true });
    glide(scrollY + target.getBoundingClientRect().top);
  });
}

// A finger on the screen takes over.
addEventListener("touchstart", () => frame && stop(), { passive: true });

export {};
