// Every brush stroke of Emberwick Cliff, painted in code on one canvas.
// The scene is drawn fresh each frame from the world state, so a screenshot
// is always a real render of the game: dusk sky, sea, lighthouse, cottage,
// boat, tide pool, crate, Captain Wren and Mira herself, plus the inventory
// strip, the dialogue panel, the title card and the ending card.

import { VIEW } from './world.js';

const W = VIEW.width;
const H = VIEW.height;
const GROUND = VIEW.groundY;

// Fixed stars, so every frame (and every screenshot) paints the same sky.
const STARS = [];
for (let i = 0; i < 70; i += 1) {
  const s = (i * 2654435761) % 1000 / 1000;
  const t = (i * 40503) % 1000 / 1000;
  STARS.push({ x: s * W, y: t * 300, r: 0.6 + ((i * 7) % 10) / 10, a: 0.35 + ((i * 13) % 10) / 16 });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function drawSky(ctx, time, lit, litTime) {
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  if (lit) {
    sky.addColorStop(0, '#3a2a63');
    sky.addColorStop(0.55, '#c96a4e');
    sky.addColorStop(1, '#f2a95c');
  } else {
    sky.addColorStop(0, '#1d1740');
    sky.addColorStop(0.5, '#5b2f63');
    sky.addColorStop(1, '#d96f45');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 470);
  for (const s of STARS) {
    ctx.globalAlpha = s.a * (lit ? 0.35 : 1);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low sun, half sunk behind the headland.
  const sunY = 392;
  const sunGlow = ctx.createRadialGradient(640, sunY, 8, 640, sunY, 150);
  sunGlow.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  sunGlow.addColorStop(0.4, 'rgba(255, 150, 80, 0.45)');
  sunGlow.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(460, 220, 360, 340);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(640, sunY, 42, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds, brushed flat.
  ctx.fillStyle = 'rgba(214, 140, 170, 0.35)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + time * 6) % (W + 300)) - 150;
    ellipse(ctx, cx, 120 + i * 46, 120, 16);
    ctx.fill();
    ellipse(ctx, cx + 60, 132 + i * 46, 80, 12);
    ctx.fill();
  }
  // Gulls coming home.
  ctx.strokeStyle = 'rgba(30, 20, 50, 0.85)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i += 1) {
    const gx = ((i * 420 + time * 22) % (W + 200)) - 100;
    const gy = 150 + i * 38 + Math.sin(time * 1.4 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy);
    ctx.quadraticCurveTo(gx - 4, gy - 8, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 8, gx + 12, gy);
    ctx.stroke();
  }
}

function drawSea(ctx, time) {
  const sea = ctx.createLinearGradient(0, 420, 0, 520);
  sea.addColorStop(0, '#c96a4e');
  sea.addColorStop(0.25, '#7a4a72');
  sea.addColorStop(1, '#22355e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 420, W, 110);
  // Sun road on the water.
  ctx.fillStyle = 'rgba(255, 200, 120, 0.28)';
  for (let i = 0; i < 7; i += 1) {
    const y = 432 + i * 12;
    const wob = Math.sin(time * 1.2 + i * 2) * 14;
    ctx.fillRect(600 + wob - i * 8, y, 90 + i * 16, 4);
  }
  // Wave lines.
  ctx.strokeStyle = 'rgba(220, 235, 255, 0.28)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r += 1) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const y = 448 + r * 20 + Math.sin(x / 90 + time * 1.5 + r * 2) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Far headland, a dark shoulder on the left horizon.
  ctx.fillStyle = '#2c2140';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(120, 400, 260, 452);
  ctx.quadraticCurveTo(330, 478, 380, 480);
  ctx.lineTo(380, 530);
  ctx.lineTo(0, 530);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx) {
  const ground = ctx.createLinearGradient(0, 500, 0, H);
  ground.addColorStop(0, '#5d4a63');
  ground.addColorStop(0.35, '#46354a');
  ground.addColorStop(1, '#2e2333');
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(320, 490, 640, 512);
  ctx.quadraticCurveTo(960, 534, W, 505);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  // Grass tufts and pebbles.
  ctx.strokeStyle = 'rgba(180, 200, 150, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const x = ((i * 197) % W) + 10;
    const y = 540 + ((i * 89) % 150);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y - 10);
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 8, y - 9);
    ctx.stroke();
  }
}

function drawCottage(ctx, state, time) {
  // Stone cottage, warm window, chimney smoke.
  ctx.fillStyle = '#8a6a52';
  ctx.fillRect(70, 470, 220, 170);
  ctx.fillStyle = '#6d4f3d';
  ctx.beginPath();
  ctx.moveTo(50, 472);
  ctx.lineTo(180, 396);
  ctx.lineTo(310, 472);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a8433a';
  ctx.beginPath();
  ctx.moveTo(58, 468);
  ctx.lineTo(180, 402);
  ctx.lineTo(302, 468);
  ctx.lineTo(292, 478);
  ctx.lineTo(180, 420);
  ctx.lineTo(68, 478);
  ctx.closePath();
  ctx.fill();
  // Door.
  ctx.fillStyle = '#4a3226';
  roundRect(ctx, 158, 548, 52, 92, 6);
  ctx.fill();
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath();
  ctx.arc(200, 596, 4, 0, Math.PI * 2);
  ctx.fill();
  // Lit window and the sill where the matches wait.
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(92, 512, 64, 56);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(98, 518, 52, 44);
  ctx.strokeStyle = '#3a2a20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(124, 518);
  ctx.lineTo(124, 562);
  ctx.moveTo(98, 540);
  ctx.lineTo(150, 540);
  ctx.stroke();
  ctx.fillStyle = '#7a5a3a';
  ctx.fillRect(88, 566, 72, 8);
  if (!state.hasMatches) {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(108, 550, 30, 14);
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(112, 553, 22, 8);
  }
  // Chimney and smoke.
  ctx.fillStyle = '#6d4f3d';
  ctx.fillRect(252, 408, 26, 60);
  ctx.fillStyle = 'rgba(220, 220, 230, 0.35)';
  for (let i = 0; i < 3; i += 1) {
    const sy = 396 - ((time * 14 + i * 26) % 78);
    ellipse(ctx, 268 + Math.sin(time + i) * 8, sy, 12 + i * 3, 7);
    ctx.fill();
  }
}

function drawBoatAndWren(ctx, state, time) {
  // Beached rowboat.
  ctx.fillStyle = '#5a3d28';
  ctx.beginPath();
  ctx.moveTo(392, 600);
  ctx.quadraticCurveTo(470, 640, 560, 600);
  ctx.lineTo(548, 622);
  ctx.quadraticCurveTo(470, 662, 404, 622);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5236';
  ctx.fillRect(420, 596, 96, 10);
  ctx.strokeStyle = '#4a3226';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(430, 600);
  ctx.lineTo(470, 560);
  ctx.lineTo(520, 600);
  ctx.stroke();
  // Captain Wren: navy coat, white beard, flat cap, leaning on his oar.
  const bx = 506;
  const by = 652;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(ctx, bx, by + 2, 34, 7);
  ctx.fill();
  ctx.strokeStyle = '#6b4a2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(bx + 34, by - 118);
  ctx.lineTo(bx + 44, by - 6);
  ctx.stroke();
  // Legs and boots.
  ctx.fillStyle = '#2c2c3a';
  ctx.fillRect(bx - 14, by - 52, 12, 50);
  ctx.fillRect(bx + 4, by - 52, 12, 50);
  ctx.fillStyle = '#1c1c26';
  ctx.fillRect(bx - 16, by - 6, 16, 8);
  ctx.fillRect(bx + 2, by - 6, 16, 8);
  // Navy coat.
  ctx.fillStyle = '#274060';
  ctx.beginPath();
  ctx.moveTo(bx - 22, by - 52);
  ctx.quadraticCurveTo(bx - 26, by - 118, bx, by - 122);
  ctx.quadraticCurveTo(bx + 26, by - 118, bx + 22, by - 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8b25a';
  ctx.fillRect(bx - 3, by - 112, 6, 58);
  // Beard and face.
  ctx.fillStyle = '#f0d0b0';
  ctx.beginPath();
  ctx.arc(bx, by - 132, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5f0e6';
  ctx.beginPath();
  ctx.moveTo(bx - 13, by - 126);
  ctx.quadraticCurveTo(bx, by - 96, bx + 13, by - 126);
  ctx.quadraticCurveTo(bx, by - 116, bx - 13, by - 126);
  ctx.closePath();
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#1f2f45';
  ellipse(ctx, bx, by - 144, 17, 7);
  ctx.fill();
  ctx.fillRect(bx - 17, by - 148, 34, 5);
  // Arm resting toward the oar.
  ctx.strokeStyle = '#274060';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(bx + 16, by - 108);
  ctx.lineTo(bx + 34, by - 96);
  ctx.stroke();
}

function drawTidePool(ctx, state, time) {
  ctx.fillStyle = '#16324a';
  ellipse(ctx, 713, 648, 96, 26);
  ctx.fill();
  ctx.fillStyle = '#1e4a66';
  ellipse(ctx, 713, 644, 80, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 230, 255, 0.35)';
  ctx.lineWidth = 2;
  ellipse(ctx, 713, 644, 62, 14);
  ctx.stroke();
  // Starfish, still guarding its secret even after the key is gone.
  ctx.fillStyle = '#e8703a';
  ctx.save();
  ctx.translate(700, 642);
  ctx.rotate(0.4);
  for (let i = 0; i < 5; i += 1) {
    ctx.rotate((Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(4, 6);
    ctx.lineTo(-4, 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  if (!state.hasKey) {
    const glint = 0.6 + Math.sin(time * 3) * 0.4;
    ctx.fillStyle = `rgba(255, 220, 120, ${glint})`;
    ctx.beginPath();
    ctx.arc(730, 638, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8b25a';
    ctx.fillRect(724, 634, 12, 5);
  }
  ctx.fillStyle = '#8a9a8a';
  ellipse(ctx, 760, 656, 12, 6);
  ctx.fill();
  ellipse(ctx, 668, 658, 9, 5);
  ctx.fill();
}

function drawCrate(ctx, state) {
  ctx.fillStyle = '#7a5236';
  ctx.fillRect(830, 580, 104, 92);
  ctx.strokeStyle = '#5a3d28';
  ctx.lineWidth = 4;
  ctx.strokeRect(830, 580, 104, 92);
  ctx.beginPath();
  ctx.moveTo(830, 580);
  ctx.lineTo(934, 672);
  ctx.moveTo(934, 580);
  ctx.lineTo(830, 672);
  ctx.stroke();
  if (!state.hasOil) {
    // Brass oil can on top of the crate.
    ctx.fillStyle = '#c9a227';
    roundRect(ctx, 858, 540, 48, 40, 6);
    ctx.fill();
    ctx.fillStyle = '#a8842a';
    ctx.beginPath();
    ctx.moveTo(906, 548);
    ctx.lineTo(926, 536);
    ctx.lineTo(930, 544);
    ctx.lineTo(908, 556);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6d1f';
    ctx.fillRect(872, 532, 18, 10);
  }
}

function drawLighthouse(ctx, state, time) {
  const lit = state.lit;
  // Rock the tower stands on.
  ctx.fillStyle = '#3a2c44';
  ctx.beginPath();
  ctx.moveTo(950, 700);
  ctx.quadraticCurveTo(960, 560, 1010, 520);
  ctx.lineTo(1090, 520);
  ctx.quadraticCurveTo(1140, 560, 1150, 700);
  ctx.closePath();
  ctx.fill();
  // Tower: teal with cream bands.
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(1000, 560);
  ctx.lineTo(1014, 190);
  ctx.lineTo(1074, 190);
  ctx.lineTo(1088, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e6c8';
  ctx.beginPath();
  ctx.moveTo(1006, 470);
  ctx.lineTo(1010, 400);
  ctx.lineTo(1078, 400);
  ctx.lineTo(1082, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1010, 300);
  ctx.lineTo(1012, 240);
  ctx.lineTo(1076, 240);
  ctx.lineTo(1078, 300);
  ctx.closePath();
  ctx.fill();
  // Gallery and lamp room.
  ctx.fillStyle = '#22303a';
  ctx.fillRect(1000, 178, 88, 14);
  ctx.fillStyle = lit ? '#ffe9a8' : '#1c2836';
  ctx.fillRect(1008, 118, 72, 60);
  ctx.strokeStyle = '#22303a';
  ctx.lineWidth = 4;
  ctx.strokeRect(1008, 118, 72, 60);
  ctx.beginPath();
  ctx.moveTo(1044, 118);
  ctx.lineTo(1044, 178);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(1044, 148, 6, 1044, 148, 120);
    glow.addColorStop(0, 'rgba(255, 230, 150, 0.9)');
    glow.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(924, 28, 240, 240);
  }
  // Roof.
  ctx.fillStyle = '#a8433a';
  ctx.beginPath();
  ctx.moveTo(996, 118);
  ctx.lineTo(1044, 82);
  ctx.lineTo(1092, 118);
  ctx.closePath();
  ctx.fill();
  // Door: shut dark wood, or swung open onto warm stairs.
  if (state.doorOpen) {
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(1006, 552, 72, 116);
    ctx.fillStyle = '#3a2a20';
    ctx.fillRect(1014, 560, 56, 108);
    ctx.fillStyle = '#5a3d28';
    ctx.beginPath();
    ctx.moveTo(1078, 552);
    ctx.lineTo(1108, 566);
    ctx.lineTo(1108, 668);
    ctx.lineTo(1078, 668);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#4a3226';
    roundRect(ctx, 1006, 552, 72, 116, 6);
    ctx.fill();
    ctx.strokeStyle = '#2e1f16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1042, 552);
    ctx.lineTo(1042, 668);
    ctx.stroke();
    ctx.fillStyle = '#d8b25a';
    ctx.beginPath();
    ctx.arc(1064, 612, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The beam, once the lamp wakes: two slow sweeping cones of light.
  if (lit) {
    const angle = Math.sin(time * 0.5) * 0.5;
    ctx.save();
    ctx.translate(1044, 148);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255, 236, 160, 0.55)');
    beam.addColorStop(1, 'rgba(255, 236, 160, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-560, -90);
    ctx.lineTo(-560, 90);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawMira(ctx, state, time) {
  const mira = state.mira;
  const bob = mira.walking ? Math.abs(Math.sin(time * 9)) * 3 : Math.sin(time * 2) * 1;
  const x = mira.x;
  const y = GROUND - bob;
  const f = mira.facing;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ellipse(ctx, x, GROUND + 2, 30, 6);
  ctx.fill();
  // Boots and legs.
  ctx.fillStyle = '#2c2c3a';
  ctx.fillRect(x - 12, y - 26, 10, 24);
  ctx.fillRect(x + 2, y - 26, 10, 24);
  // Red coat.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 24);
  ctx.quadraticCurveTo(x - 24, y - 72, x, y - 76);
  ctx.quadraticCurveTo(x + 24, y - 72, x + 20, y - 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8e2a20';
  ctx.fillRect(x - 2, y - 74, 4, 48);
  // Yellow scarf, fluttering.
  ctx.fillStyle = '#f1c40f';
  ctx.fillRect(x - 12, y - 78, 24, 8);
  ctx.beginPath();
  ctx.moveTo(x + 8 * f, y - 74);
  ctx.quadraticCurveTo(x + 26 * f, y - 70 + Math.sin(time * 5) * 3, x + 30 * f, y - 58);
  ctx.lineTo(x + 22 * f, y - 56);
  ctx.quadraticCurveTo(x + 14 * f, y - 64, x + 8 * f, y - 66);
  ctx.closePath();
  ctx.fill();
  // Head, hair bun, face.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(x, y - 88, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3226';
  ctx.beginPath();
  ctx.arc(x, y - 92, 14, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 4 * f, y - 104, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath();
  ctx.arc(x + 5 * f, y - 89, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Arm holding her little lantern, glowing warm.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 14 * f, y - 62);
  ctx.lineTo(x + 26 * f, y - 44);
  ctx.stroke();
  const lg = ctx.createRadialGradient(x + 28 * f, y - 40, 2, x + 28 * f, y - 40, 26);
  lg.addColorStop(0, 'rgba(255, 210, 122, 0.95)');
  lg.addColorStop(1, 'rgba(255, 210, 122, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(x + 28 * f - 26, y - 66, 52, 52);
  ctx.fillStyle = '#2c2c3a';
  ctx.fillRect(x + 24 * f - 3, y - 52, 6, 4);
  ctx.fillStyle = '#ffd27a';
  roundRect(ctx, x + 22 * f - 3, y - 48, 10, 14, 2);
  ctx.fill();
}

function drawHotspotGlows(ctx, world, ui, time) {
  for (const h of world.hotspots) {
    const active = ui.hover === h.id || ui.focusId === h.id;
    const pulse = 0.45 + Math.sin(time * 2.4 + h.glow.x) * 0.18;
    ctx.save();
    ctx.globalAlpha = active ? 0.95 : pulse;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = active ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(h.glow.x, h.glow.y, h.glow.r * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.moveTo(h.glow.x, h.glow.y - h.glow.r * 0.42 - 12);
    ctx.lineTo(h.glow.x + 6, h.glow.y - h.glow.r * 0.42 - 2);
    ctx.lineTo(h.glow.x - 6, h.glow.y - h.glow.r * 0.42 - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (active) {
      ctx.font = '600 15px Georgia, serif';
      const label = h.label;
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(W - tw - 28, h.glow.x - tw / 2));
      // Keep the label clear of the dialogue panel at the top of the screen.
      let ly = h.glow.y - h.glow.r * 0.42 - 44;
      if (ly < 106) ly = h.glow.y + h.glow.r * 0.42 + 20;
      ctx.fillStyle = 'rgba(20, 14, 40, 0.88)';
      roundRect(ctx, lx - 8, ly - 4, tw + 16, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(label, lx, ly + 15);
    }
  }
}

function drawItemIcon(ctx, id, x, y) {
  if (id === 'key') {
    ctx.strokeStyle = '#e8c96a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 10, y + 10, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 14);
    ctx.lineTo(x + 28, y + 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 24, y + 22);
    ctx.lineTo(x + 28, y + 18);
    ctx.moveTo(x + 27, y + 25);
    ctx.lineTo(x + 31, y + 21);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#c9a227';
    roundRect(ctx, x + 6, y + 8, 22, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#a8842a';
    ctx.beginPath();
    ctx.moveTo(x + 28, y + 12);
    ctx.lineTo(x + 36, y + 6);
    ctx.lineTo(x + 38, y + 10);
    ctx.lineTo(x + 30, y + 16);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(x + 4, y + 10, 28, 16);
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(x + 8, y + 14, 20, 8);
    ctx.fillStyle = '#e8c96a';
    ctx.fillRect(x + 4, y + 10, 4, 16);
  }
}

function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(16, 10, 32, 0.92)';
  ctx.fillRect(0, 676, W, 44);
  ctx.fillStyle = '#8a7aa8';
  ctx.fillRect(0, 676, W, 2);
  ctx.font = '600 14px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('PACK', 16, 704);
  const items = state.inventory;
  if (items.length === 0) {
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillStyle = '#8a7aa8';
    ctx.fillText('Empty for now — the cliff is full of useful things.', 90, 704);
  }
  items.forEach((id, i) => {
    const x = 90 + i * 130;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(255, 215, 106, 0.25)' : 'rgba(255, 255, 255, 0.06)';
    roundRect(ctx, x, 682, 120, 32, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, x, 682, 120, 32, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 4, 686);
    ctx.font = '600 13px Georgia, serif';
    ctx.fillStyle = selected ? '#ffe9a8' : '#e8e0f0';
    const names = { key: 'Brass Key', oil: 'Oil Can', matches: 'Matchbox' };
    ctx.fillText(names[id], x + 44, 703);
  });
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#8a7aa8';
  ctx.fillText('Tab: choose a place · Enter: use it · 1–3: pick from pack · Esc: close', 880, 704);
}

function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const current = state.dialogue.lines[state.dialogue.index];
  ctx.fillStyle = 'rgba(16, 10, 32, 0.92)';
  roundRect(ctx, 240, 14, 800, 84, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  roundRect(ctx, 240, 14, 800, 84, 12);
  ctx.stroke();
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(current.who.toUpperCase(), 264, 40);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#f5efe0';
  wrapText(ctx, current.text, 264, 66, 752, 22);
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillStyle = '#8a7aa8';
  ctx.textAlign = 'right';
  ctx.fillText('click or press Enter to continue', 1024, 88);
  ctx.textAlign = 'left';
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawTitle(ctx, time) {
  ctx.fillStyle = 'rgba(12, 8, 28, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText('MIRA AND THE', 640, 250);
  ctx.fillText('CLOCKWORK LIGHTHOUSE', 640, 312);
  ctx.fillStyle = '#f5efe0';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A point and click tale of one keeper, one dark lamp, and the ships coming in.', 640, 356);
  const blink = 0.65 + Math.sin(time * 3) * 0.35;
  ctx.globalAlpha = blink;
  ctx.font = '600 20px Georgia, serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText('— Click or press Enter to begin —', 640, 430);
  ctx.globalAlpha = 1;
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#c8bce0';
  ctx.fillText('Mouse: click the glowing places · Tab + Enter: choose and use · 1–3: pack · Esc: close a talk', 640, 480);
  ctx.fillText('Find the key, take the oil, open the door, and light the lamp before dawn.', 640, 506);
  ctx.textAlign = 'left';
}

function drawEnding(ctx, state, time) {
  ctx.fillStyle = 'rgba(12, 8, 28, 0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 52px Georgia, serif';
  ctx.fillText('THE LIGHT IS BACK', 640, 280);
  ctx.fillStyle = '#f5efe0';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('The great lamp turns again over Emberwick, and the ships find their way home.', 640, 322);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#c8bce0';
  const minutes = Math.max(1, Math.round(state.elapsed / 60));
  ctx.fillText(`Captain Wren remembers your kindness · ${state.clicks} clicks · about ${minutes} minute${minutes === 1 ? '' : 's'} on the cliff`, 640, 366);
  const blink = 0.65 + Math.sin(time * 3) * 0.35;
  ctx.globalAlpha = blink;
  ctx.font = '600 19px Georgia, serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText('— Press R to play again —', 640, 420);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// ui: { time, screen, hover, focusId }. In shot mode time is frozen so the
// frame is the same every run.
export function drawScene(ctx, world, ui) {
  const state = world.state;
  const time = ui.time;
  drawSky(ctx, time, state.lit, 0);
  drawSea(ctx, time);
  drawGround(ctx);
  drawCottage(ctx, state, time);
  drawBoatAndWren(ctx, state, time);
  drawTidePool(ctx, state, time);
  drawCrate(ctx, state);
  drawLighthouse(ctx, state, time);
  drawMira(ctx, state, time);
  if (ui.screen === 'play') drawHotspotGlows(ctx, world, ui, time);
  if (state.lit) {
    ctx.fillStyle = 'rgba(242, 169, 92, 0.10)';
    ctx.fillRect(0, 0, W, H);
  }
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (ui.screen === 'title') drawTitle(ctx, time);
  if (ui.screen === 'end' || state.ended) drawEnding(ctx, state, time);
}
