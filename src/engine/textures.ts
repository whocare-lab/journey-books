import * as THREE from 'three';

export function makePaperTexture(base = '#f3ead7', ink = '#c9b89a'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unsupported');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.fillStyle = `rgba(90, 70, 40, ${Math.random() * 0.06})`;
    ctx.fillRect(x, y, 1.4, 1.4);
  }
  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.18;
  ctx.lineWidth = 1;
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 80 + i * 52);
    ctx.bezierCurveTo(260, 40 + i * 52, 700, 120 + i * 52, 1024, 70 + i * 52);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function makeBlueprintTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unsupported');
  ctx.fillStyle = '#0a2344';
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.strokeStyle = 'rgba(120, 200, 255, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 32; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 32, 0);
    ctx.lineTo(i * 32, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * 32);
    ctx.lineTo(1024, i * 32);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(140, 220, 255, 0.35)';
  for (let r = 40; r < 480; r += 46) {
    ctx.beginPath();
    ctx.arc(512, 512, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeCeramicTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unsupported');
  const grd = ctx.createRadialGradient(512, 512, 80, 512, 512, 520);
  grd.addColorStop(0, '#f7f1e6');
  grd.addColorStop(0.72, '#efe4d2');
  grd.addColorStop(1, '#d9c4a4');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.strokeStyle = '#2f5f8a';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(512, 512, 470, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(512, 512, 448, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
