// Glides from one page to the next: one mouse wheel step, swipe or key press
// moves exactly one page. Without this script, the browser's own scrolling and
// the CSS scroll snapping in style.css still work.

/** How long a move takes, in milliseconds. */
const duration = 1000;

// The body scrolls, not the window: see style.css.
const scroller = document.body;
const pages = [...document.querySelectorAll<HTMLElement>(".page")];
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");

let frame = 0; // not 0 while moving
let lastTime = 0;
let lastSize = 0;

/** Starts and ends gently. t goes from 0 to 1. */
const gentle = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
/** Starts at full speed and ends gently: goes on from a moving finger. */
const slowDown = (t: number) => 1 - (1 - t) ** 3;

const jump = (top: number) => scroller.scrollTo({ top, behavior: "instant" });

function stop() {
  cancelAnimationFrame(frame);
  frame = 0;
  scroller.style.scrollSnapType = "";
}

function glide(to: number, time = duration, ease = gentle) {
  stop();
  if (lessMotion.matches) return jump(to);
  const from = scroller.scrollTop;
  let start = 0;
  // Snapping would pull against the movement.
  scroller.style.scrollSnapType = "none";
  const step = (now: number) => {
    start ||= now;
    const t = Math.min((now - start) / time, 1);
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
  glide(scroller.scrollTop + (down ? next.top : next.bottom - innerHeight));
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
  const { key } = event;
  const space = key === " ";
  if (event.shiftKey && !space) return;
  const end = key === "End";
  const down = end || key === "ArrowDown" || key === "PageDown" || (space && !event.shiftKey);
  if (!down && !space && key !== "Home" && key !== "ArrowUp" && key !== "PageUp") return;
  event.preventDefault();
  if (frame) return;
  if (end || key === "Home") glide(end ? scroller.scrollHeight - innerHeight : 0);
  // The browser sends keys to the window, which doesn't scroll.
  else if (!move(down)) scroller.scrollBy({ top: (down ? 1 : -1) * innerHeight * (key.startsWith("Arrow") ? 0.2 : 0.9) });
});

for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href="#projects"]:not(.skip)')) {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const target = document.getElementById("projects")!;
    history.pushState(null, "", link.hash);
    target.focus({ preventScroll: true });
    glide(scroller.scrollTop + target.getBoundingClientRect().top);
  });
}

// Touch. When the browser scrolls, phones hide and show the address bar during
// the swipe, the pages change height, and the scrolling jumps. So the browser
// may only zoom, and the pages follow the finger here.
scroller.style.touchAction = "pinch-zoom";

let drag: { y: number; top: number; first: number; last: number; points: { y: number; time: number }[] } | null = null;

addEventListener(
  "touchstart",
  (event) => {
    if (event.touches.length > 1) return release();
    stop();
    scroller.style.scrollSnapType = "none";
    const top = scroller.scrollTop;
    const page = pages.find((page) => page.getBoundingClientRect().bottom > innerHeight / 2)!;
    const box = page.getBoundingClientRect();
    const y = event.touches[0]!.clientY;
    // From first to last, the screen shows only this page.
    drag = { y, top, first: top + box.top, last: top + box.bottom - innerHeight, points: [{ y, time: event.timeStamp }] };
  },
  { passive: true },
);

addEventListener(
  "touchmove",
  (event) => {
    if (!drag) return;
    const y = event.touches[0]!.clientY;
    drag.points = [...drag.points.filter((point) => event.timeStamp - point.time < 80), { y, time: event.timeStamp }];
    jump(drag.top + drag.y - y);
  },
  { passive: true },
);

function release(time = 0) {
  if (!drag) return;
  const { first, last, points } = drag;
  drag = null;
  const a = points[0]!;
  const b = points.at(-1)!;
  // Pixels per millisecond, downwards on the page. 0 if the finger rested.
  const speed = b.time > a.time && time - b.time < 80 ? (a.y - b.y) / (b.time - a.time) : 0;
  const now = scroller.scrollTop;
  let to = Math.min(Math.max(now + speed * 250, first), last);
  // Past the end of this page: go on to the next one, or back.
  const past = now > last ? now - last : now < first ? now - first : 0;
  const far = Math.abs(past) > innerHeight / 4;
  if (past > 0) to = speed > 0.2 || (far && speed > -0.2) ? last + innerHeight : last;
  if (past < 0) to = speed < -0.2 || (far && speed < 0.2) ? first - innerHeight : first;
  to = Math.min(Math.max(to, 0), scroller.scrollHeight - innerHeight);
  const way = Math.abs(to - now);
  if (way < 1) return stop();
  // slowDown starts at 3 * way / time: keep the finger's speed if it fits.
  glide(to, Math.min(Math.max((3 * way) / Math.max(Math.abs(speed), 0.01), 380), 700), slowDown);
}

addEventListener("touchend", (event) => release(event.timeStamp), { passive: true });
addEventListener("touchcancel", () => release(), { passive: true });

export {};
