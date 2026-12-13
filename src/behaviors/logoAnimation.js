// Approved Luiso logo effect: faint silver lines, then the logo lines
// themselves change and flow through the Luiso colours (green, blue, red,
// gold, brown) for about six seconds before settling white/silver.
// Tap or press Enter on the logo to replay.
const LOGO_COLOURS = [
[53, 212, 101],
[47, 123, 255],
[229, 72, 77],
[212, 160, 23],
[138, 90, 43],
];
const DURATION_MS = 6000;
const SIZE = 400;
function clamp01(value) { return Math.min(1, Math.max(0, value)); }
function smoothstep(value) { const x = clamp01(value); return x * x * (3 - 2 * x); }
function colourAt(position) {
const wrapped = ((position % 1) + 1) % 1;
const scaled = wrapped * LOGO_COLOURS.length;
const index = Math.floor(scaled) % LOGO_COLOURS.length;
const next = LOGO_COLOURS[(index + 1) % LOGO_COLOURS.length];
const mix = scaled - Math.floor(scaled);
const from = LOGO_COLOURS[index];
return [
Math.round(from[0] + (next[0] - from[0]) * mix),
Math.round(from[1] + (next[1] - from[1]) * mix),
Math.round(from[2] + (next[2] - from[2]) * mix),
];
}
export function bootLogoAnimation() {
const stage = document.querySelector('.hero .logo-stage');
if (!stage) return () => {};
const base = stage.querySelector('#logo-base, .logo-base'); document.querySelectorAll('img[src*="E4E2FB4C"]').forEach((img) => { img.style.mixBlendMode = 'screen'; const existingFilter = getComputedStyle(img).filter; img.style.filter = `${existingFilter && existingFilter !== 'none' ? `${existingFilter} ` : ''}contrast(1.85) brightness(1.03)`; });
const colourCanvas = stage.querySelector('.logo-color');
const electricCanvas = stage.querySelector('.logo-electric');
const glow = stage.querySelector('.logo-glow');
const light = stage.querySelector('.logo-light'); base.style.visibility = 'hidden'; if (glow) glow.style.visibility = 'hidden'; colourCanvas.style.animation = 'none'; electricCanvas.style.animation = 'none';
if (!base || !colourCanvas || !electricCanvas) return () => {};
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let raf = 0;
let observer = null;
let pixels = null;
let startedAt = 0;
let disposed = false;
colourCanvas.width = SIZE;
colourCanvas.height = SIZE;
electricCanvas.width = SIZE;
electricCanvas.height = SIZE;
const colourCtx = colourCanvas.getContext('2d');
const electricCtx = electricCanvas.getContext('2d');
function settle() {
base.style.visibility = 'hidden'; if (glow) glow.style.visibility = 'hidden'; colourCanvas.style.animation = 'none'; electricCanvas.style.animation = 'none'; if (pixels) { const out = colourCtx.createImageData(SIZE, SIZE); for (const pixel of pixels) { const offset = (pixel.y * SIZE + pixel.x) * 4; out.data[offset] = 246; out.data[offset + 1] = 246; out.data[offset + 2] = 248; out.data[offset + 3] = pixel.alpha; } colourCtx.putImageData(out, 0, 0); setTimeout(() => { colourCanvas.style.opacity = '1'; }, 0); } else { base.style.visibility = 'visible'; base.style.opacity = '1'; }
if (glow) glow.style.opacity = '0.32';
colourCanvas.style.opacity = '0';
electricCanvas.style.opacity = '0';
if (light) light.style.opacity = '0';
}
function prepare(image) {
const source = document.createElement('canvas');
source.width = SIZE;
source.height = SIZE;
const sourceCtx = source.getContext('2d', { willReadFrequently: true });
sourceCtx.drawImage(image, 0, 0, SIZE, SIZE);
let data;
try { data = sourceCtx.getImageData(0, 0, SIZE, SIZE).data; } catch { return false; }
const list = [];
for (let y = 0; y < SIZE; y += 1) {
for (let x = 0; x < SIZE; x += 1) {
const offset = (y * SIZE + x) * 4;
const luminance = Math.max(data[offset], data[offset + 1], data[offset + 2]); const alpha = Math.min(255, Math.round(luminance * (data[offset + 3] / 255) * 1.25));
if (alpha < 14) continue;
const nx = x / SIZE;
const ny = y / SIZE;
const distance = Math.hypot(nx - 0.5, (ny - 0.84) * 1.08);
list.push({ offset, alpha, distance, flow: distance * 1.55 + ny * 0.42 + Math.abs(nx - 0.5) * 0.3 });
}
}
pixels = list;
return pixels.length > 0;
}
function draw(elapsed) {
const progress = clamp01(elapsed / DURATION_MS);
const colourIn = smoothstep(elapsed / 700);
const colourOut = 1 - smoothstep((elapsed - 4600) / 1300);
const colourAlpha = colourIn * colourOut;
const front = -0.05 + smoothstep((elapsed - 350) / 4050) * 1.25;
const colourImage = colourCtx.createImageData(SIZE, SIZE);
const electricImage = electricCtx.createImageData(SIZE, SIZE);
const colourData = colourImage.data;
const electricData = electricImage.data;
const time = elapsed / 1000;
for (const pixel of pixels) {
const reveal = smoothstep((front - pixel.distance + 0.08) / 0.16);
if (reveal <= 0 && colourAlpha <= 0) continue;
const colour = colourAt(pixel.flow * 1.35 - time * 0.85);
const alpha = Math.round(pixel.alpha * colourAlpha * Math.max(reveal, 0.38));
colourData[pixel.offset] = colour[0];
colourData[pixel.offset + 1] = colour[1];
colourData[pixel.offset + 2] = colour[2];
colourData[pixel.offset + 3] = alpha;
const band = 1 - Math.min(1, Math.abs(pixel.distance - front) / 0.038);
if (band > 0 && elapsed > 300 && elapsed < 4700) {
const flicker = 0.72 + Math.random() * 0.28;
electricData[pixel.offset] = 235;
electricData[pixel.offset + 1] = 248;
electricData[pixel.offset + 2] = 255;
electricData[pixel.offset + 3] = Math.round(pixel.alpha * band * flicker);
}
}
colourCtx.putImageData(colourImage, 0, 0);
electricCtx.putImageData(electricImage, 0, 0);
base.style.opacity = String(0.15 + progress * 0.85);
if (glow) glow.style.opacity = String(0.12 + Math.sin(progress * Math.PI) * 0.42 + progress * 0.2);
colourCanvas.style.opacity = '1';
electricCanvas.style.opacity = '1';
if (light) {
const travel = smoothstep((elapsed - 300) / 4200);
light.style.left = `${50 + Math.sin(travel * Math.PI * 2) * 7}%`;
light.style.top = `${84 - travel * 62}%`;
light.style.opacity = String(elapsed < 4700 ? 0.75 * colourIn : 0);
}
}
function play() {
if (disposed || !pixels) return;
cancelAnimationFrame(raf);
if (reducedMotion) { settle(); return; }
startedAt = performance.now();
const frame = (now) => {
if (disposed) return;
const elapsed = now - startedAt;
draw(elapsed);
if (elapsed < DURATION_MS) raf = requestAnimationFrame(frame);
else settle();
};
raf = requestAnimationFrame(frame);
}
function onTap(event) { const rect = stage.getBoundingClientRect(); if (event && typeof event.clientX === 'number' && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) return; play(); }
function onKey(event) { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); play(); } }
stage.style.cursor = 'pointer';
stage.setAttribute('role', 'button');
stage.setAttribute('tabindex', '0');
stage.setAttribute('aria-label', 'Replay Luiso logo colour animation');
stage.setAttribute('title', 'Tap to replay');
stage.querySelectorAll('*').forEach((element) => { element.style.pointerEvents = 'none'; }); window.addEventListener('pointerdown', onTap, true); window.addEventListener('click', onTap, true);
stage.addEventListener('keydown', onKey);
base.style.opacity = '0.3';
const image = new Image();
image.onload = () => {
if (disposed || !prepare(image)) { settle(); return; }
if ('IntersectionObserver' in window) {
observer = new IntersectionObserver((entries) => {
if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); play(); }
}, { threshold: 0.05 });
observer.observe(stage); setTimeout(() => { const rect = stage.getBoundingClientRect(); if (!disposed && colourCanvas.style.opacity !== '1' && rect.bottom > 0 && rect.top < window.innerHeight) play(); }, 900);
} else play();
};
image.onerror = settle;
image.src = base.currentSrc || base.src;
return () => {
disposed = true;
cancelAnimationFrame(raf);
if (observer) observer.disconnect();
window.removeEventListener('pointerdown', onTap, true); window.removeEventListener('click', onTap, true);
stage.removeEventListener('keydown', onKey);
};
}
