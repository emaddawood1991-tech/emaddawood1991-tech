import * as THREE from "three";
import { random } from "remotion";

const canvas = (w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const el = document.createElement("canvas");
  el.width = w; el.height = h;
  draw(el.getContext("2d")!, w, h);
  return el;
};
const tex = (el: HTMLCanvasElement, rx = 1, ry = rx, color = true) => {
  const t = new THREE.CanvasTexture(el);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const star8 = (c: CanvasRenderingContext2D, x: number, y: number, r: number, rot = 0) => {
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = rot + (i * Math.PI) / 8, rr = i % 2 ? r * 0.765 : r;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
};

/** Carved stucco: interlaced 8-point star lattice. Same drawing is used for colour and relief. */
export const stucco = (base = "#e9dcc2", shade = "#b99f7a", rep = 1) => {
  const el = canvas(512, 512, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 512, 512);
    c.lineJoin = "round";
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) {
      const x = i * 128, y = j * 128;
      c.strokeStyle = shade; c.lineWidth = 9; star8(c, x, y, 62); c.stroke();
      c.lineWidth = 4; star8(c, x, y, 36, Math.PI / 8); c.stroke();
      c.beginPath(); c.arc(x, y, 13, 0, 7); c.stroke();
      c.strokeStyle = "#fff7e6"; c.lineWidth = 2; star8(c, x - 2, y - 2, 57); c.stroke();
      c.strokeStyle = shade; c.lineWidth = 7;
      c.beginPath(); c.moveTo(x + 62, y); c.lineTo(x + 66, y); c.moveTo(x, y + 62); c.lineTo(x, y + 66); c.stroke();
      c.lineWidth = 5; star8(c, x + 64, y + 64, 26, Math.PI / 8); c.stroke();
    }
  });
  return { map: tex(el, rep), bump: tex(el, rep, rep, false) };
};

/** Zellige mosaic with per-tile glaze variation. */
export const zellige = (rx = 1, ry = 1) => tex(canvas(512, 512, (c) => {
  c.fillStyle = "#efe4cc"; c.fillRect(0, 0, 512, 512);
  const cols = ["#104a43", "#123b52", "#4fb8ad", "#a65c3d", "#d8b36a"];
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) {
    const x = i * 128, y = j * 128;
    c.fillStyle = cols[(i + j) % 2 ? 1 : 0]; star8(c, x, y, 60); c.fill();
    c.fillStyle = "#efe4cc"; star8(c, x, y, 34, Math.PI / 8); c.fill();
    c.fillStyle = cols[(i * 3 + j) % 2 ? 2 : 4]; star8(c, x, y, 23); c.fill();
    c.fillStyle = cols[(i + 2 * j) % 2 ? 3 : 2]; star8(c, x + 64, y + 64, 30, Math.PI / 8); c.fill();
    for (const [dx, dy] of [[64, 0], [0, 64]]) { c.save(); c.translate(x + dx, y + dy); c.rotate(Math.PI / 4); c.fillStyle = "#123b52"; c.fillRect(-10, -10, 20, 20); c.restore(); }
  }
  for (let k = 0; k < 2600; k++) { c.fillStyle = `rgba(${random("z" + k) > 0.5 ? "255,255,255" : "0,0,0"},${random("za" + k) * 0.09})`; c.fillRect(random("zx" + k) * 512, random("zy" + k) * 512, 9, 9); }
}), rx, ry);

export const marble = (base = "#e8ddca", rx = 1, ry = rx, slab = false) => tex(canvas(512, 512, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 512, 512);
  for (let v = 0; v < 90; v++) {
    let x = random("mx" + v) * 512, y = random("my" + v) * 512;
    c.strokeStyle = `rgba(${v % 4 ? "135,118,100" : "255,255,255"},${0.05 + random("ma" + v) * 0.2})`;
    c.lineWidth = 0.5 + random("mw" + v) * 2.4;
    c.beginPath(); c.moveTo(x, y);
    for (let s = 0; s < 14; s++) { x += (random(`m${v}-${s}`) - 0.35) * 34; y += (random(`n${v}-${s}`) - 0.5) * 30; c.lineTo(x, y); }
    c.stroke();
  }
  if (slab) { c.strokeStyle = "rgba(60,45,30,0.45)"; c.lineWidth = 3; c.strokeRect(0, 0, 256, 256); c.strokeRect(256, 256, 256, 256); c.strokeRect(256, 0, 256, 256); c.strokeRect(0, 256, 256, 256); }
}), rx, ry);

export const wood = (rx = 1, ry = 1) => tex(canvas(512, 512, (c) => {
  c.fillStyle = "#5a3520"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${i % 2 ? "20,8,2" : "170,110,60"},${0.1 + random("w" + i) * 0.22})`; c.lineWidth = 1 + random("ww" + i) * 3; const x = random("wx" + i) * 512; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 14, 170, x - 14, 340, x + 4, 512); c.stroke(); }
  c.strokeStyle = "#2a1609"; c.lineWidth = 7;
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { star8(c, i * 128, j * 128, 58); c.stroke(); }
  c.fillStyle = "#c99a52"; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { c.beginPath(); c.arc(i * 128, j * 128, 7, 0, 7); c.fill(); }
}), rx, ry);

export const roofTiles = (rx = 1, ry = 1) => tex(canvas(256, 256, (c) => {
  for (let x = 0; x < 256; x += 32) { const g = c.createLinearGradient(x, 0, x + 32, 0); g.addColorStop(0, "#5c2c1c"); g.addColorStop(0.5, "#b4694a"); g.addColorStop(1, "#5c2c1c"); c.fillStyle = g; c.fillRect(x, 0, 32, 256); }
  c.fillStyle = "rgba(0,0,0,0.3)"; for (let y = 0; y < 256; y += 42) c.fillRect(0, y, 256, 5);
}), rx, ry);

let glow: THREE.Texture | null = null;
export const glowTexture = () => (glow ??= tex(canvas(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,0.55)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
})));

export const crescent = () => tex(canvas(512, 512, (c) => {
  const g = c.createRadialGradient(256, 256, 60, 256, 256, 256);
  g.addColorStop(0, "rgba(255,238,200,0.32)"); g.addColorStop(1, "rgba(255,238,200,0)");
  c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  const m = canvas(512, 512, (k) => { k.fillStyle = "#fff2cf"; k.beginPath(); k.arc(256, 256, 92, 0, 7); k.fill(); k.globalCompositeOperation = "destination-out"; k.beginPath(); k.arc(214, 228, 84, 0, 7); k.fill(); });
  c.drawImage(m, 0, 0);
}));
