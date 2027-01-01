// Player shots: how each weapon level, drone and support item fires.
import { boostPower } from './balance';
import type { Bullet, DroneId, Player } from './types';

export const getDroneColors = (droneId: DroneId) => {
  switch (droneId) {
    case 'AURORA':
      return { main:'#36dfeb',dark:'#20207b',light:'#f6fcff',accent:'#ffe357',visor:'#ba9bfc',bulletMain:'#24ffed',bulletLight:'#ffe357' };
    case 'BLAZE':
      return { main: '#fb6514', dark: '#94200c', light: '#ffcd73', accent: '#ffef87', visor: '#7ffaff', bulletMain: '#ff8617', bulletLight: '#ffdf52' };
    case 'BLOOM':
      return { main: '#ec4899', dark: '#93216a', light: '#ffbee1', accent: '#fff3fe', visor: '#88fff5', bulletMain: '#ff67b5', bulletLight: '#ffcee8' };
    case 'SPEEDSTER':
      return {
        main: '#2563eb',
        dark: '#1e3a8a',
        light: '#93c5fd',
        accent: '#facc15',
        visor: '#fde047',
        bulletMain: '#38bdf8',
        bulletLight: '#bae6fd',
      };
    case 'MAGNET':
      return {
        main: '#10b981',
        dark: '#065f46',
        light: '#a3e635',
        accent: '#bef264',
        visor: '#ecfccb',
        bulletMain: '#34d399',
        bulletLight: '#a7f3d0',
      };
    case 'GUARD':
      return {
        main: '#4f46e5',
        dark: '#1e1b4b',
        light: '#c4b5fd',
        accent: '#fbbf24',
        visor: '#38bdf8',
        bulletMain: '#a78bfa',
        bulletLight: '#fde047',
      };
    case 'STANDARD':
    default:
      return {
        main: '#ef4444',
        dark: '#991b1b',
        light: '#fca5a5',
        accent: '#ffffff',
        visor: '#38bdf8',
        bulletMain: '#fb7185',
        bulletLight: '#fecdd3',
      };
  }
};

type Aim = Pick<Player, 'x' | 'y' | 'weaponLevel' | 'overboostLevel'>;
export function playerVolley(
  p: Aim,
  { drone, miniDrones, elapsedMs, isFever }: { drone: DroneId; miniDrones: number; elapsedMs: number; isFever: boolean },
): Bullet[] {
  const bullets: Bullet[] = [];
  const playerColors = getDroneColors(drone);
  const attackMult = drone === 'BLAZE' ? 1.2 : 1;
  const rainbowHue = (elapsedMs * 0.45) % 360;
  const feverColor = `hsl(${rainbowHue}, 95%, 62%)`;
  const mainColor = isFever ? feverColor : playerColors.bulletMain;
  const lightColor = isFever ? `hsl(${(rainbowHue + 60) % 360}, 95%, 70%)` : playerColors.bulletLight;
  const overboostMult = boostPower(p.overboostLevel);

  const makeBullet = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    damage: number,
    width: number,
    height: number,
    color: string
  ): Bullet => ({
    id: Math.random().toString(36).substr(2, 9),
    x,
    y,
    width,
    height,
    vx,
    vy,
    damage: damage * attackMult * overboostMult * (isFever ? 1.05 : 1),
    isPlayer: true,
    color,
  });

  // Gradual 10-tier power-up curve (1.0 -> 15.4 dmg/volley across Surface & Ura stages)
  if (p.weaponLevel === 1) {
    bullets.push(makeBullet(p.x, p.y - 20, 0, -12, 1.0, 6, 14, mainColor));
  } else if (p.weaponLevel === 2) {
    bullets.push(makeBullet(p.x, p.y - 22, 0, -13, 1.6, 8, 18, mainColor));
  } else if (p.weaponLevel === 3) {
    bullets.push(
      makeBullet(p.x - 11, p.y - 16, 0, -12.5, 1.2, 6, 15, mainColor),
      makeBullet(p.x + 11, p.y - 16, 0, -12.5, 1.2, 6, 15, mainColor)
    );
  } else if (p.weaponLevel === 4) {
    bullets.push(
      makeBullet(p.x - 14, p.y - 12, -2.0, -12.5, 1.1, 6, 15, lightColor),
      makeBullet(p.x, p.y - 22, 0, -13, 1.4, 7, 17, mainColor),
      makeBullet(p.x + 14, p.y - 12, 2.0, -12.5, 1.1, 6, 15, lightColor)
    );
  } else if (p.weaponLevel === 5) {
    bullets.push(
      makeBullet(p.x - 16, p.y - 12, -2.3, -13, 1.4, 7, 17, lightColor),
      makeBullet(p.x, p.y - 22, 0, -13.5, 1.8, 8, 19, mainColor),
      makeBullet(p.x + 16, p.y - 12, 2.3, -13, 1.4, 7, 17, lightColor)
    );
  } else if (p.weaponLevel === 6) {
    bullets.push(
      makeBullet(p.x - 20, p.y - 8, -3.2, -13, 1.4, 7, 17, lightColor),
      makeBullet(p.x - 7, p.y - 20, -0.7, -13.5, 1.7, 7, 19, mainColor),
      makeBullet(p.x + 7, p.y - 20, 0.7, -13.5, 1.7, 7, 19, mainColor),
      makeBullet(p.x + 20, p.y - 8, 3.2, -13, 1.4, 7, 17, lightColor)
    );
  } else if (p.weaponLevel === 7) {
    bullets.push(
      makeBullet(p.x - 24, p.y - 4, -4.0, -13, 1.4, 7, 18, lightColor),
      makeBullet(p.x - 12, p.y - 15, -1.6, -13.5, 1.7, 7, 19, mainColor),
      makeBullet(p.x, p.y - 24, 0, -14, 2.2, 8, 21, mainColor),
      makeBullet(p.x + 12, p.y - 15, 1.6, -13.5, 1.7, 7, 19, mainColor),
      makeBullet(p.x + 24, p.y - 4, 4.0, -13, 1.4, 7, 18, lightColor)
    );
  } else if (p.weaponLevel === 8) {
    bullets.push(
      makeBullet(p.x - 26, p.y - 2, -4.2, -13.5, 1.8, 8, 20, lightColor),
      makeBullet(p.x - 13, p.y - 15, -1.8, -14, 2.1, 8, 21, mainColor),
      makeBullet(p.x, p.y - 26, 0, -14.5, 2.8, 10, 24, isFever ? feverColor : '#fde047'),
      makeBullet(p.x + 13, p.y - 15, 1.8, -14, 2.1, 8, 21, mainColor),
      makeBullet(p.x + 26, p.y - 2, 4.2, -13.5, 1.8, 8, 20, lightColor)
    );
  } else if (p.weaponLevel === 9) {
    bullets.push(
      makeBullet(p.x - 28, p.y, -4.5, -13.5, 1.9, 8, 20, lightColor),
      makeBullet(p.x - 16, p.y - 12, -2.0, -14, 2.1, 8, 21, mainColor),
      makeBullet(p.x - 6, p.y - 25, 0, -15, 2.5, 9, 24, isFever ? feverColor : '#fde047'),
      makeBullet(p.x + 6, p.y - 25, 0, -15, 2.5, 9, 24, isFever ? feverColor : '#fde047'),
      makeBullet(p.x + 16, p.y - 12, 2.0, -14, 2.1, 8, 21, mainColor),
      makeBullet(p.x + 28, p.y, 4.5, -13.5, 1.9, 8, 20, lightColor)
    );
  } else {
    bullets.push(
      makeBullet(p.x - 30, p.y + 2, -5.0, -13.5, 1.9, 8, 20, lightColor),
      makeBullet(p.x - 20, p.y - 10, -2.8, -14, 2.1, 8, 21, mainColor),
      makeBullet(p.x - 10, p.y - 20, -1.0, -14.5, 2.3, 9, 22, isFever ? feverColor : '#fde047'),
      makeBullet(p.x, p.y - 28, 0, -15.5, 3.0, 11, 26, isFever ? '#ffffff' : '#fef08a'),
      makeBullet(p.x + 10, p.y - 20, 1.0, -14.5, 2.3, 9, 22, isFever ? feverColor : '#fde047'),
      makeBullet(p.x + 20, p.y - 10, 2.8, -14, 2.1, 8, 21, mainColor),
      makeBullet(p.x + 30, p.y + 2, 5.0, -13.5, 1.9, 8, 20, lightColor)
    );
  }

  // Bonus rainbow side bolts during Fruit Fever
  if (isFever) {
    bullets.push(
      makeBullet(p.x - 24, p.y - 8, -3.4, -14, 1.1, 7, 17, `hsl(${(rainbowHue + 120) % 360}, 95%, 65%)`),
      makeBullet(p.x + 24, p.y - 8, 3.4, -14, 1.1, 7, 17, `hsl(${(rainbowHue + 240) % 360}, 95%, 65%)`)
    );
  }

  // Companion Mini Drones fire helpful support shots
  if (miniDrones >= 1) {
    const bobL = Math.sin(elapsedMs * 0.008) * 5;
    bullets.push(makeBullet(p.x - 46, p.y + bobL, 0, -13.5, 0.7, 5, 14, '#c084fc'));
  }
  if (miniDrones >= 2) {
    const bobR = Math.cos(elapsedMs * 0.008) * 5;
    bullets.push(makeBullet(p.x + 46, p.y + bobR, 0, -13.5, 0.7, 5, 14, '#38bdf8'));
  }
  return bullets;
}
