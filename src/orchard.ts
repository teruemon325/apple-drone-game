import { renderScale } from './renderScale';
import { OPEN_WATER, RIVER_WIDTH } from './river';
import type { GameStage } from './types';

type Brush = CanvasRenderingContext2D;
type Palette = {
  field: [string, string];
  water: [string, string];
  leaves: [string, string, string];
  fleck: string;
};

const themes: Record<GameStage, Palette> = {
  SPRING: {
    field: ['#296945', '#599346'],
    water: ['#146e9f', '#49cfdd'],
    leaves: ['#77395e', '#e984a1', '#ffdfdf'],
    fleck: '#ffd4df',
  },
  SUMMER: {
    field: ['#145d48', '#45984d'],
    water: ['#126d94', '#31d8cb'],
    leaves: ['#104735', '#409737', '#bce751'],
    fleck: '#fff39b',
  },
  AUTUMN: {
    field: ['#834830', '#bd7a32'],
    water: ['#285775', '#63b6bd'],
    leaves: ['#832d29', '#e36126', '#ffbe41'],
    fleck: '#ffcb58',
  },
  KING: {
    field: ['#371d4c', '#843e48'],
    water: ['#3c286f', '#9d6ba9'],
    leaves: ['#551840', '#a9463e', '#f7aa32'],
    fleck: '#ffd270',
  },
  FINAL: {
    field: ['#355075', '#628ba4'],
    water: ['#254984', '#83dbfd'],
    leaves: ['#233663', '#48869a', '#e6fcff'],
    fleck: '#f1fbff',
  },
  URA_SPRING: {
    field: ['#10203e', '#146256'],
    water: ['#111855', '#0e8994'],
    leaves: ['#101938', '#0b6357', '#58c58b'],
    fleck: '#d9ff70',
  },
  URA_SUMMER: {
    field: ['#8c4032', '#d69550'],
    water: ['#15636b', '#69d4b5'],
    leaves: ['#813e33', '#bf6036', '#ffb161'],
    fleck: '#ffe2a3',
  },
  URA_AUTUMN: {
    field: ['#251946', '#564283'],
    water: ['#111e60', '#5664cb'],
    leaves: ['#261339', '#7e3893', '#d887e2'],
    fleck: '#ffe6b0',
  },
  URA_FINAL: {
    field: ['#221932', '#50324c'],
    water: ['#9e1531', '#ff792b'],
    leaves: ['#191627', '#41304b', '#80647e'],
    fleck: '#ff9e43',
  },
};

const TAU = 2 * Math.PI;
function oval(c: Brush, x: number, y: number, rx: number, ry: number, color: string, angle = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, TAU);
  c.fill();
}

// Bake a repeatable tile only when entering a different orchard. The scenery
// uses its own random sequence so it never affects item or enemy spawns.
function paintTile(stage: GameStage, scale: number) {
  const tile = document.createElement('canvas');
  tile.width = Math.round(600 * scale);
  tile.height = Math.round(800 * scale);
  const c = tile.getContext('2d')!;
  c.scale(tile.width / 600, tile.height / 800);
  const t = themes[stage];
  let seed = 317;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const desert = stage === 'URA_SUMMER';
  const castle = stage === 'URA_FINAL';
  const snow = stage === 'FINAL';
  const [shade, middle, light] = t.leaves;
  const field = c.createLinearGradient(80, 0, 600, 0);
  field.addColorStop(0, t.field[0]);
  field.addColorStop(0.52, t.field[1]);
  field.addColorStop(1, t.field[0]);
  c.fillStyle = field;
  c.fillRect(0, 0, 600, 800);

  if (castle) {
    for (let row = 0; row < 20; row++) {
      for (let x = 80 - (row % 2) * 40; x < 600; x += 80) {
        c.fillStyle = '#0c081c40';
        c.fillRect(x, row * 40, 79, 39);
        c.fillStyle = '#ffd8ee12';
        c.fillRect(x, row * 40, 78, 2);
      }
    }
  } else if (desert) {
    for (let y = -80; y < 880; y += 100) {
      c.fillStyle = '#ffd99424';
      c.beginPath();
      c.moveTo(80, y);
      c.bezierCurveTo(285, y + 100, 370, y - 85, 600, y);
      c.bezierCurveTo(370, y - 54, 285, y + 120, 80, y);
      c.fill();
    }
  } else {
    for (let x = 89; x < 600; x += 64) {
      c.fillStyle = '#0419340a';
      c.fillRect(x, 0, 31, 800);
      for (let y = 6; y < 800; y += 40) {
        const h = y + random() * 17;
        oval(c, x + 14, h, 2, 5, '#061a2526', -0.65);
        oval(c, x + 20, h - 1, 2, 6, '#e5febc26', 0.65);
      }
    }
  }
  for (let i = 0; i < 1100; i++) {
    oval(
      c,
      80 + random() * 520,
      random() * 800,
      1 + random() * 2,
      1 + random(),
      i % 2 ? '#fff7ba15' : '#101d2212',
    );
  }

  // Keep the river in the same 80px channel as the peaches.
  const water = c.createLinearGradient(0, 0, RIVER_WIDTH + 1, 0);
  water.addColorStop(0, t.water[0]);
  water.addColorStop(0.6, t.water[1]);
  water.addColorStop(1, t.water[0]);
  c.fillStyle = water;
  c.fillRect(0, 0, RIVER_WIDTH + 1, 800);
  for (let y = 0; y < 800; y += 16) {
    const x = 5 + random() * 41;
    c.strokeStyle = castle ? '#ffe17c88' : '#ddffff66';
    c.lineWidth = 1 + random() * 2;
    c.beginPath();
    c.moveTo(x, y + 6);
    c.quadraticCurveTo(x + 12, y + 1, x + 24, y + 6);
    c.stroke();
    oval(
      c,
      RIVER_WIDTH - 1,
      y + 7,
      6 + random() * 6,
      11,
      castle ? '#342233' : snow ? '#b5def2' : desert ? '#f1b969' : '#607751',
    );
    oval(c, RIVER_WIDTH - 3, y + 4, 4, 6, '#ffffd744');
  }

  // The two outer rows are intentionally much more detailed than the flight path.
  function tree(x: number, y: number) {
    const rotation = random() * TAU;
    oval(c, x + 8, y + 14, 51, 46, '#101c344f');
    if (snow) {
      c.save();
      c.translate(x, y);
      c.rotate((rotation - Math.PI) * 0.06);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      function branch(points: number[][], width: number) {
        for (const [color, offset, size] of [['#322738', 2, width + 2], ['#775049', 0, width],
          ['#ddf4ff', -width * .3, width * .42]] as const) {
          c.beginPath();
          c.strokeStyle = color;
          c.lineWidth = size;
          points.forEach(([x, y], index) => {
            if (index) c.lineTo(x, y + offset);
            else c.moveTo(x, y + offset);
          });
          c.stroke();
        }
      }
      oval(c, 0, 33, 28, 10, '#a0c7e2');
      oval(c, -3, 30, 25, 8, '#d6f1ff');
      branch([[0, 30], [-5, 8], [3, -10], [0, -29]], 13);
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        const h = random() * 12;
        branch([[0, 12], [17, -1], [35, -3 - h], [41, -18 - h]], 7);
        branch([[18, -1], [14, -17], [24, -25]], 4);
        branch([[1, -17], [10, -29], [15, -42]], 5);
        branch([[35, -3 - h], [47, -10 - h]], 4);
        oval(c, 27, -7 - h / 2, 13, 5, '#f6feff', -.25);
        oval(c, 8, -31, 9, 4, '#e8f7ff', -.5);
        c.restore();
      }
      c.restore();
      return;
    }
    oval(c, x, y, 48, 45, shade);
    for (let i = 0; i < 12; i++) {
      const angle = rotation + i * 2.4;
      const radius = 32 + random() * 7 - i * 2.6;
      const cx = x + Math.cos(angle) * radius;
      const cy = y + Math.sin(angle) * radius;
      oval(c, cx, cy, 19, 17, shade);
      oval(c, cx - 1, cy - 4, 18, 15, middle);
      oval(c, cx - 3, cy - 9, 15, 9, light, -0.24);
      if (!snow) {
        oval(c, cx + 4, cy - 6, 9, 6, middle, 0.6);
        oval(c, cx - 7, cy - 10, 4, 2, '#fffad17d', -0.7);
      }
    }
    for (let i = 0; i < 7; i++) {
      const fx = x + Math.cos(rotation + i * 2.4) * (i * 4 + 6);
      const fy = y + Math.sin(rotation + i * 2.4) * (i * 4 + 6);
      if (stage === 'SPRING') {
        for (let j = 0; j < 5; j++)
          oval(c, fx + Math.cos((j * TAU) / 5) * 4, fy + Math.sin((j * TAU) / 5) * 4, 3, 3, '#fff3ee');
        oval(c, fx, fy, 2.4, 2.4, '#faac4e');
      } else if (stage === 'SUMMER' || stage === 'AUTUMN') {
        oval(c, fx, fy, 5, 6, stage === 'SUMMER' ? '#538126' : '#861d2a');
        oval(c, fx, fy - 2, 5, 5, stage === 'SUMMER' ? '#c4e840' : '#f13b2c');
        oval(c, fx - 2, fy - 4, 1.6, 1.4, '#fff6ab');
        oval(c, fx + 3, fy - 8, 4, 2, '#19562a', -0.5);
      }
    }
  }

  function landmark(x: number, y: number) {
    if (castle) {
      oval(c, x + 5, y + 12, 48, 48, '#11091b73');
      for (const [r, color] of [
        [44, shade],
        [40, light],
        [37, middle],
        [29, shade],
        [20, '#952644'],
        [12, '#fc7139'],
      ] as const) {
        oval(c, x, y, r, r, color);
      }
      for (let i = 0; i < 8; i++) {
        c.save();
        c.translate(x, y);
        c.rotate((i * TAU) / 8);
        c.fillStyle = shade;
        c.fillRect(-10, 30, 20, 16);
        c.fillStyle = light;
        c.fillRect(-9, 28, 18, 12);
        c.restore();
      }
      oval(c, x, y - 3, 6, 8, '#ffdf86');
    } else if (desert) {
      for (let i = 0; i < 5; i++) {
        const cx = x + random() * 34 - 17,
          cy = y + random() * 40 - 20;
        oval(c, cx + 4, cy + 8, 24, 18, shade);
        oval(c, cx, cy, 22, 18, middle);
        oval(c, cx - 3, cy - 6, 17, 10, light, -0.24);
      }
      c.lineCap = 'round';
      for (const [size, color] of [
        [14, '#185446'],
        [8, '#44a163'],
        [3, '#a9d873'],
      ] as const) {
        c.strokeStyle = color;
        c.lineWidth = size;
        c.stroke(new Path2D(`M${x} ${y + 23} v-58 m-17 10 v12 q0 9 17 9 m0 11 q19 0 19 -12 v-12`));
      }
    } else tree(x, y);
  }

  for (const x of [119, 565]) {
    if (castle) {
      c.fillStyle = shade;
      c.fillRect(x - 21, 0, 42, 800);
      for (let y = 0; y < 800; y += 25) {
        c.fillStyle = middle;
        c.fillRect(x - 17, y, 34, 23);
        for (const side of [-1, 1]) {
          c.fillStyle = light;
          c.fillRect(x + side * 18 - 6, y, 12, 14);
        }
      }
      for (let y = x === 119 ? 132 : 44; y < 800; y += 160) {
        c.fillStyle = '#992539';
        c.beginPath();
        c.moveTo(x - 13, y - 30);
        c.lineTo(x + 13, y - 30);
        c.lineTo(x + 13, y + 18);
        c.lineTo(x, y + 31);
        c.lineTo(x - 13, y + 18);
        c.closePath();
        c.fill();
        c.fillStyle = '#ffbf65';
        c.fillRect(x - 16, y - 30, 32, 5);
        oval(c, x, y, 5, 13, '#ffac55');
      }
    } else if (!desert) {
      c.fillStyle = castle ? '#25172f' : '#422b1e99';
      c.fillRect(x - 5, 0, 11, 800);
      c.fillStyle = snow ? '#def5ff' : castle ? '#897183' : '#cb9654';
      c.fillRect(x - 4, 0, 5, 800);
      for (let y = 0; y < 800; y += 40) {
        c.fillStyle = castle ? middle : '#834830';
        c.fillRect(x - 7, y + 9, 15, 16);
        c.fillStyle = castle ? light : '#ecbf84';
        c.fillRect(x - 7, y + 6, 15, 12);
      }
    }
    for (let i = 0; i < 5; i++) {
      const y = i * 160 + (x === 119 ? 52 : 124) + (castle ? 0 : random() * 18 - 9);
      const scale = castle ? 1 : 0.76 + random() * 0.31;
      const dx = castle ? 0 : random() * 16 - 8;
      const seedBefore = seed;
      // Repeat the same silhouette on the opposite edge of the tile.
      for (const center of [y, y < 400 ? y + 800 : y - 800]) {
        if (center < -78 || center > 878) continue;
        seed = seedBefore;
        c.save();
        // The widest canopy reaches 39px + 19px left of its center.
        const treeX = castle || desert ? x + dx : Math.max(x + dx, OPEN_WATER + 58 * scale);
        c.translate(treeX, center);
        c.scale(scale, scale);
        landmark(0, 0);
        c.restore();
      }
      if (!castle && !desert) {
        const bx = x + (i % 2 ? 1 : -1) * 21,
          by = (y + 80) % 800;
        for (let j = 0; j < 6; j++) {
          const xx = bx + random() * 20 - 10,
            yy = by + random() * 14 - 7;
          oval(c, xx, yy, 8, 7, '#13393288');
          oval(c, xx - 2, yy - 3, 7, 6, snow ? '#e1f4ff' : stage.startsWith('URA_') ? middle : '#61903b');
          oval(c, xx - 4, yy - 5, 4, 2, '#e9ff9e55', -0.5);
        }
      }
    }
  }
  // Desaturate banks slightly so pick-ups stay prominent.
  c.fillStyle = stage.startsWith('URA_') ? '#080f2a42' : '#081e301f';
  c.fillRect(0, 0, 600, 800);
  return tile;
}

let current: { stage: GameStage; scale: number; tile: HTMLCanvasElement } | undefined;

export function drawOrchard(c: Brush, stage: GameStage, offset: number, time: number) {
  const scale = renderScale(c);
  if (current?.stage !== stage || current.scale !== scale) current = { stage, scale, tile: paintTile(stage, scale) };
  const y = Math.round(offset * scale) / scale;
  c.drawImage(current.tile, 0, y, 600, 800);
  c.drawImage(current.tile, 0, y - 800, 600, 800);
  const fireflies = stage === 'URA_SPRING';
  const moon = stage === 'URA_AUTUMN';
  const color = themes[stage].fleck;
  if (moon) {
    c.save();
    c.shadowBlur = 28 * scale;
    c.shadowColor = '#fcf0cb';
    oval(c, 459, 105, 39, 39, '#fff5bb99');
    c.restore();
    oval(c, 449, 91, 8, 6, '#65519344');
    oval(c, 440, 114, 5, 4, '#65519344');
  }
  for (let i = 0; i < (stage === 'FINAL' ? 58 : 25); i++) {
    const a = time * 0.001 + i * 2.39;
    const px = 90 + ((i * 173) % 510) + 16 * Math.sin(a);
    const py =
      ((i * 103 + time * (stage === 'URA_FINAL' ? -0.056 : fireflies ? 0.01 : 0.045) + 84000) % 840) - 20;
    if (fireflies || moon) {
      oval(c, px, py, 8, 8, color + '1a');
      oval(c, px, py, 2 + Math.sin(a * 3), 2 + Math.sin(a * 3), color);
    } else oval(c, px, py, stage === 'FINAL' ? 2.5 : 5, 2.3, color + '99', a);
  }
}
