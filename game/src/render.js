// Sunny Acres: everything the player sees. One canvas, flat cheerful shapes,
// no images and no network. The layout object is shared with input, so the
// buttons drawn here are the buttons a click can hit.
import { CROPS, CROP_KEYS, DAY_SECONDS, GRID_COLS, GRID_ROWS, SEASON_DAYS, TOOLS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const BED_W = 270;
const BED_H = 148;
const BED_GAP_X = 20;
const BED_GAP_Y = 22;
const GRID_X = 70;
const GRID_Y = 112;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.bezierCurveTo(0, 8, -6, 4, -6, 0);
  ctx.bezierCurveTo(-6, -4, -2, -6, 0, -3);
  ctx.bezierCurveTo(1, -5, 2, -6, 4, -6);
  ctx.bezierCurveTo(7, -6, 8, -4, 8, -2);
  ctx.bezierCurveTo(8, 2, 8, 6, 8, 14);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e63946' : '#d8cfc0';
  ctx.fill();
  ctx.restore();
}

function drawCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#4a90d9';
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(10, -6);
  ctx.lineTo(14, 10);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3570ad';
  ctx.fillRect(-16, -12, 30, 7);
  ctx.strokeStyle = '#3570ad';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.quadraticCurveTo(26, -6, 24, 8);
  ctx.stroke();
  ctx.fillStyle = '#7ec8f7';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(26 + i * 2, 12 + i * 5, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPest(ctx, x, y, wobble) {
  ctx.save();
  ctx.translate(x, y + Math.sin(wobble * 6) * 2);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-6, i * 4);
    ctx.lineTo(-13, i * 7);
    ctx.moveTo(6, i * 4);
    ctx.lineTo(13, i * 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(-4, -2, 2.5, 0, Math.PI * 2);
  ctx.arc(4, -2, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, -12);
  ctx.restore();
}

function drawPlant(ctx, x, y, key, stage, ripe, withered) {
  const crop = CROPS[key];
  const maxStage = crop.stages;
  const growth = stage / maxStage;
  ctx.save();
  ctx.translate(x, y);
  if (withered) {
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-8, -26);
    ctx.moveTo(0, 0);
    ctx.lineTo(8, -22);
    ctx.stroke();
    ctx.fillStyle = '#a0824a';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('withered', 0, 16);
    ctx.restore();
    return;
  }
  if (stage === 0) {
    ctx.fillStyle = '#5b3a1e';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(dx, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  // Leaves grow with the stage; fruit appears at the top stages.
  const leafH = 12 + growth * 26;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-10, -leafH * 0.6, -14, -leafH);
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(10, -leafH * 0.6, 14, -leafH);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -leafH);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  for (const dx of [-14, 14]) {
    ctx.beginPath();
    ctx.ellipse(dx, -leafH, 9, 5, dx < 0 ? -0.5 : 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= Math.ceil(maxStage * 0.6)) {
    ctx.fillStyle = crop.fruit;
    if (key === 'pumpkin') {
      ctx.beginPath();
      ctx.ellipse(0, -10, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c96a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(0, 6);
      ctx.stroke();
    } else if (key === 'tomato') {
      for (const [dx, dy] of [[-12, -14], [10, -20], [0, -8]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.lineTo(8, -8);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (ripe) {
    ctx.fillStyle = '#2e7d32';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY!', 0, -50);
  }
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const layout = {
    bedAt: null,
    toolButtons: [],
    seedCards: [],
    startButton: null,
    restartButton: null,
    resumeButton: null,
    pauseButton: null,
    muteButton: null,
  };

  function bedRect(index) {
    const col = index % GRID_COLS;
    const row = Math.floor(index / GRID_COLS);
    return {
      x: GRID_X + col * (BED_W + BED_GAP_X),
      y: GRID_Y + row * (BED_H + BED_GAP_Y),
      w: BED_W,
      h: BED_H,
    };
  }

  layout.bedAt = (x, y) => {
    for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) {
      const r = bedRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  };

  function drawSky(weather) {
    const sky = ctx.createLinearGradient(0, 0, 0, 700);
    if (weather === 'Rainy') {
      sky.addColorStop(0, '#8fa8bf');
      sky.addColorStop(1, '#c3d4de');
    } else if (weather === 'Heatwave') {
      sky.addColorStop(0, '#ffd98a');
      sky.addColorStop(1, '#fff3c4');
    } else {
      sky.addColorStop(0, '#8ed0f7');
      sky.addColorStop(1, '#d8f3dc');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    // Grass with a few wildflowers along the bottom strip.
    ctx.fillStyle = '#79c94f';
    ctx.fillRect(0, 640, VIEW_WIDTH, 160);
    ctx.fillStyle = '#6ab844';
    for (let x = 0; x < VIEW_WIDTH; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, 660);
      ctx.lineTo(x + 8, 640);
      ctx.lineTo(x + 16, 660);
      ctx.fill();
    }
    const flowerColors = ['#ff8fab', '#ffd93b', '#c77dff', '#ffffff'];
    for (let i = 0; i < 10; i += 1) {
      const fx = 60 + i * 128 + (i % 3) * 17;
      const fy = 652 + (i % 2) * 8;
      ctx.fillStyle = flowerColors[i % flowerColors.length];
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f4a259';
      ctx.beginPath();
      ctx.arc(fx, fy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBed(state, index, hoverBed, time) {
    const bed = state.beds[index];
    const r = bedRect(index);
    const hovered = index === hoverBed;
    ctx.save();
    if (hovered) {
      ctx.shadowColor = 'rgba(255,255,255,0.9)';
      ctx.shadowBlur = 18;
    }
    ctx.fillStyle = bed.watered ? '#5f3d22' : '#8a5a3b';
    roundRect(ctx, r.x, r.y, r.w, r.h, 16);
    ctx.fill();
    ctx.restore();
    // Soil rows
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 14, r.y + (r.h / 4) * i);
      ctx.lineTo(r.x + r.w - 14, r.y + (r.h / 4) * i);
      ctx.stroke();
    }
    if (bed.watered) {
      ctx.fillStyle = '#7ec8f7';
      for (const [dx, dy] of [[20, 20], [60, 34], [110, 18], [180, 30], [230, 20]]) {
        ctx.beginPath();
        ctx.arc(r.x + dx, r.y + dy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const cx = r.x + r.w / 2;
    const base = r.y + r.h - 34;
    if (bed.crop) {
      const crop = CROPS[bed.crop];
      const ripe = bed.stage >= crop.stages;
      const withered = bed.ripeDays > 2;
      drawPlant(ctx, cx, base, bed.crop, bed.stage, ripe, withered);
      ctx.fillStyle = '#fff8e7';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(crop.name, cx, r.y + 20);
      if (!ripe && !withered) {
        ctx.fillStyle = '#ffe9a8';
        ctx.font = '12px sans-serif';
        ctx.fillText(`stage ${bed.stage}/${crop.stages}${bed.watered ? ' · watered' : ' · thirsty'}`, cx, r.y + 38);
      }
    } else {
      ctx.fillStyle = 'rgba(255,248,231,0.75)';
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty bed — plant a seed', cx, r.y + r.h / 2);
    }
    if (bed.pest) drawPest(ctx, r.x + r.w - 34, r.y + 34, time + index);
  }

  function drawHud(state, seasonName, seasonDay, muted) {
    ctx.fillStyle = '#fff8e7';
    roundRect(ctx, 0, 0, VIEW_WIDTH, 84, 0);
    ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🌻 Sunny Acres', 24, 40);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#7a5a34';
    ctx.fillText('Day ' + state.day + ' · ' + seasonName + ' ' + seasonDay + '/' + SEASON_DAYS, 24, 66);
    const weatherIcon = state.weather === 'Rainy' ? '🌧' : state.weather === 'Heatwave' ? '☀️' : state.weather === 'Cloudy' ? '☁️' : '🌤';
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#5b3a1e';
    ctx.fillText(weatherIcon + ' ' + state.weather, 300, 42);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('🪙 ' + state.coins, 480, 42);
    ctx.fillText('⭐ ' + state.score, 620, 42);
    for (let i = 0; i < 3; i += 1) drawHeart(ctx, 780 + i * 34, 34, 26, i < state.lives);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#7a5a34';
    ctx.fillText('lives', 770, 66);
    // Day progress bar
    ctx.fillStyle = '#e8dcc3';
    roundRect(ctx, 900, 30, 180, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#f4a259';
    const frac = Math.min(1, state.dayTime / DAY_SECONDS);
    roundRect(ctx, 900, 30, 180 * frac, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#7a5a34';
    ctx.font = '13px sans-serif';
    ctx.fillText('day progress', 900, 62);
    layout.pauseButton = { x: 1100, y: 20, w: 72, h: 44 };
    ctx.fillStyle = '#f4a259';
    roundRect(ctx, 1100, 20, 72, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.paused ? '▶' : 'II', 1136, 50);
    layout.muteButton = { x: 1184, y: 20, w: 72, h: 44 };
    ctx.fillStyle = '#8a9a5b';
    roundRect(ctx, 1184, 20, 72, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(muted ? '🔇' : '🔊', 1220, 50);
    ctx.textAlign = 'left';
  }

  function drawToolbar(state, hoverBed) {
    const y = 668;
    ctx.fillStyle = 'rgba(255,248,231,0.96)';
    roundRect(ctx, 24, y, VIEW_WIDTH - 48, 116, 18);
    ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Tools — click a bed to use the one in hand:', 44, y + 26);
    const tools = [
      { tool: TOOLS.seed, label: '🌱 Seeds', key: '1' },
      { tool: TOOLS.water, label: '💧 Water', key: 'W' },
      { tool: TOOLS.harvest, label: '🧺 Harvest', key: 'H' },
      { tool: TOOLS.shovel, label: '🪏 Shovel', key: 'X' },
    ];
    layout.toolButtons = tools.map((t, i) => {
      const bx = 44 + i * 132;
      const by = y + 38;
      const active = state.tool === t.tool;
      ctx.fillStyle = active ? '#f4a259' : '#e8dcc3';
      roundRect(ctx, bx, by, 120, 58, 12);
      ctx.fill();
      if (active) {
        ctx.strokeStyle = '#b25e09';
        ctx.lineWidth = 3;
        roundRect(ctx, bx, by, 120, 58, 12);
        ctx.stroke();
      }
      ctx.fillStyle = active ? '#fff' : '#5b3a1e';
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.label, bx + 60, by + 28);
      ctx.font = '12px sans-serif';
      ctx.fillText('key ' + t.key, bx + 60, by + 48);
      return { x: bx, y: by, w: 120, h: 58, tool: t.tool };
    });
    // Seed cards with buy buttons and inventory counts.
    layout.seedCards = CROP_KEYS.map((key, i) => {
      const crop = CROPS[key];
      const cx = 600 + i * 220;
      const cy = y + 8;
      ctx.fillStyle = '#fdf3d0';
      roundRect(ctx, cx, cy, 208, 100, 12);
      ctx.fill();
      ctx.strokeStyle = state.tool === TOOLS.seed && state.seed === key ? '#f4a259' : '#d8c9a3';
      ctx.lineWidth = state.tool === TOOLS.seed && state.seed === key ? 3 : 1;
      roundRect(ctx, cx, cy, 208, 100, 12);
      ctx.stroke();
      ctx.fillStyle = '#5b3a1e';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(crop.name + '  🌱', cx + 12, cy + 28);
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#7a5a34';
      ctx.fillText(`seed ${crop.seedCost}🪙 · sells ${crop.value}🪙`, cx + 12, cy + 50);
      ctx.font = '13px sans-serif';
      ctx.fillText(`have ${state.seeds[key]} · picked ${state.harvested[key]}`, cx + 12, cy + 70);
      const buy = { x: cx + 142, y: cy + 72, w: 56, h: 24 };
      ctx.fillStyle = '#8a9a5b';
      roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 8);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`+ Buy`, buy.x + 28, buy.y + 17);
      return { x: cx, y: cy, w: 208, h: 100, key, buy };
    });
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7a5a34';
    ctx.font = '13px sans-serif';
    ctx.fillText('Keys: 1/2/3 seeds · W water · H harvest · X shovel · P pause · M mute', 44, y + 104);
  }

  function drawMessages(state) {
    ctx.textAlign = 'center';
    state.messages.forEach((m, i) => {
      const y = 108 + i * 30;
      ctx.globalAlpha = Math.max(0, 1 - m.age / 4);
      ctx.font = 'bold 16px sans-serif';
      const w = ctx.measureText(m.text).width + 24;
      ctx.fillStyle = 'rgba(255,248,231,0.9)';
      roundRect(ctx, VIEW_WIDTH / 2 - w / 2, y - 20, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#5b3a1e';
      ctx.fillText(m.text, VIEW_WIDTH / 2, y);
    });
    ctx.globalAlpha = 1;
  }

  function drawWateringCanCursor(state, mouse) {
    if (state.tool !== TOOLS.water || !mouse) return;
    drawCan(ctx, mouse.x + 16, mouse.y - 10, 0.9);
  }

  function drawTitle(state, best) {
    // A garden behind the panel: a few beds already growing.
    for (let i = 0; i < 12; i += 1) drawBed(state, i, -1, 0);
    ctx.fillStyle = 'rgba(60,40,10,0.45)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = '#fff8e7';
    roundRect(ctx, 290, 130, 700, 470, 24);
    ctx.fill();
    ctx.strokeStyle = '#f4a259';
    ctx.lineWidth = 4;
    roundRect(ctx, 290, 130, 700, 470, 24);
    ctx.stroke();
    ctx.fillStyle = '#5b3a1e';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌻 Sunny Acres', 640, 220);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#7a5a34';
    ctx.fillText('A little garden game — plant, water, pick, repeat.', 640, 260);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#2e7d32';
    ctx.fillText('How to play', 640, 310);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#5b3a1e';
    const lines = [
      '1 · Pick a seed, click an empty bed to plant it.',
      '2 · Water it — watered crops grow when the day ends.',
      '3 · Pick ripe crops for coins. Watch out for pests!',
      'Ripe crops left for 2 days wither, and withering costs a life.',
      'You have 3 lives. Rain waters for free. Heat dries the soil.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 640, 344 + i * 30));
    layout.startButton = { x: 520, y: 510, w: 240, h: 62 };
    ctx.fillStyle = '#f4a259';
    roundRect(ctx, 520, 510, 240, 62, 14);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('▶  Start gardening', 640, 550);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#7a5a34';
    ctx.fillText(best > 0 ? `Best score so far: ${best}` : 'Mouse or keyboard — keys 1/2/3, W, H, X, P', 640, 592);
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(60,40,10,0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = '#fff8e7';
    roundRect(ctx, 440, 280, 400, 240, 20);
    ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused', 640, 350);
    ctx.font = '18px sans-serif';
    ctx.fillText('Take a breath. The garden waits.', 640, 390);
    layout.resumeButton = { x: 490, y: 420, w: 140, h: 52 };
    ctx.fillStyle = '#8a9a5b';
    roundRect(ctx, 490, 420, 140, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Resume', 560, 454);
    layout.restartButton = { x: 650, y: 420, w: 140, h: 52 };
    ctx.fillStyle = '#e8dcc3';
    roundRect(ctx, 650, 420, 140, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.fillText('Restart', 720, 454);
    ctx.textAlign = 'left';
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(60,40,10,0.6)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = '#fff8e7';
    roundRect(ctx, 390, 170, 500, 420, 24);
    ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🥀 Season Over', 640, 240);
    ctx.font = '20px sans-serif';
    ctx.fillText('The garden got the better of you this time.', 640, 280);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`Score: ${state.score}   ·   Coins earned: ${state.score}`, 640, 330);
    ctx.font = '20px sans-serif';
    ctx.fillText(`Days tended: ${state.day}   ·   Harvests: ${Object.values(state.harvested).reduce((a, b) => a + b, 0)}`, 640, 366);
    ctx.fillText(`Carrots ${state.harvested.carrot} · Tomatoes ${state.harvested.tomato} · Pumpkins ${state.harvested.pumpkin}`, 640, 398);
    ctx.fillText(best > state.score ? `Best: ${best}` : 'New best score! 🎉', 640, 434);
    layout.restartButton = { x: 520, y: 470, w: 240, h: 62 };
    ctx.fillStyle = '#f4a259';
    roundRect(ctx, 520, 470, 240, 62, 14);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('↻  Play again', 640, 510);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#7a5a34';
    ctx.fillText('Press R or click the button', 640, 566);
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best, mouse, time, extras) {
    const info = extras || { seasonName: 'Spring', seasonDay: 1, muted: false };
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    drawSky(state.weather);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) drawBed(state, i, mouse ? mouse.hoverBed : -1, time);
    drawHud(state, info.seasonName, info.seasonDay, info.muted);
    drawToolbar(state, mouse ? mouse.hoverBed : -1);
    drawMessages(state);
    drawWateringCanCursor(state, mouse);
    if (screen === SCREEN_PAUSED) drawPaused();
    if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw, layout };
}
