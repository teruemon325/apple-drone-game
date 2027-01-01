// Each boss has its own flight path and attack pattern.
import type { Bullet, Enemy, GameStage, Point } from './types';

export function moveBoss(e: Enemy, stage: GameStage, now: number) {
  if (stage === 'URA_SPRING') {
    // Phantom Butterfly: graceful figure-8 Lissajous flutter
    e.x = 600 / 2 + Math.sin(now / 720) * 195;
    e.y = 155 + Math.sin(now / 360) * 42;
  } else {
    e.x += e.vx;
    if (e.x < 95 || e.x > 600 - 95) e.vx *= -1;

    // Distinct vertical motion per boss character
    if (stage === 'SPRING') {
      e.y = 145 + Math.sin(now / 550) * 18;
    } else if (stage === 'SUMMER') {
      e.y = 160 - Math.abs(Math.sin(now / 360)) * 42;
    } else if (stage === 'AUTUMN') {
      e.y = 145 + Math.sin(now / 480) * 26;
    } else if (stage === 'FINAL' || stage === 'KING') {
      e.y = 145 + Math.sin(now / 700) * 12;
    } else if (stage === 'URA_SUMMER') {
      // Desert Scorpion: quick low scuttle bounce
      e.y = 150 + Math.abs(Math.sin(now / 280)) * 22;
    } else if (stage === 'URA_AUTUMN') {
      // Magic Owl: deep moonlit swoop
      e.y = 150 + Math.sin(now / 420) * 40;
    } else {
      // Dragon Overlord: majestic wing-flap sweep
      e.y = 145 + Math.sin(now / 520) * 32;
    }
  }
}

export function bossVolley(stage: GameStage, e: Point, p: Point, shotIndex: number, damage: number): Bullet[] {
  const bullets: Bullet[] = [];
  const aimAngle = Math.atan2(p.y - e.y, p.x - e.x);

  if (stage === 'SPRING') {
    // Aphid queen: three aimed drops of honeydew
    [-0.28, 0, 0.28].forEach(offset => {
      const a = aimAngle + offset;
      bullets.push({
        id: Math.random().toString(36).substr(2, 9),
        x: e.x,
        y: e.y + 20,
        width: 12,
        height: 12,
        vx: Math.cos(a) * 4.5,
        vy: Math.sin(a) * 4.5,
        damage: damage,
        isPlayer: false,
        color: '#facc15',
        shape: 'SEED',
      });
    });
  } else if (stage === 'SUMMER') {
    // Longhorn beetle: 4 gravity-arcing green seed lobs
    [-3.2, -1.1, 1.1, 3.2].forEach(vx => {
      bullets.push({
        id: Math.random().toString(36).substr(2, 9),
        x: e.x,
        y: e.y,
        width: 14,
        height: 14,
        vx,
        vy: -2.4,
        ay: 0.11,
        damage: damage,
        isPlayer: false,
        color: '#a3e635',
        shape: 'SEED',
      });
    });
  } else if (stage === 'AUTUMN') {
    // Giant Crow: alternates 5-feather downward fan and 2 fast aimed twin feathers
    if (shotIndex % 2 === 0) {
      [-0.62, -0.31, 0, 0.31, 0.62].forEach(offset => {
        const a = Math.PI / 2 + offset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 15,
          width: 12,
          height: 12,
          vx: Math.cos(a) * 5.2,
          vy: Math.sin(a) * 5.2,
          damage: damage,
          isPlayer: false,
          color: '#c084fc',
          shape: 'FEATHER',
        });
      });
    } else {
      [-0.14, 0.14].forEach(offset => {
        const a = aimAngle + offset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 15,
          width: 13,
          height: 13,
          vx: Math.cos(a) * 6.4,
          vy: Math.sin(a) * 6.4,
          damage: damage,
          isPlayer: false,
          color: '#e879f9',
          shape: 'FEATHER',
        });
      });
    }
  } else if (stage === 'FINAL' || stage === 'KING') {
    const winter = stage === 'FINAL';
    if (shotIndex % 2 === 0) {
      const count = winter ? 6 : 8;
      const spinOffset = shotIndex * 0.45;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + spinOffset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y,
          width: 14,
          height: 14,
          vx: Math.cos(a) * 5.2,
          vy: Math.sin(a) * 5.2,
          damage: damage,
          isPlayer: false,
          color: winter ? '#7deaff' : '#f87171',
          shape: winter ? 'FROST' : 'STAR',
        });
      }
    } else {
      [-0.36, -0.12, 0.12, 0.36].forEach(offset => {
        const a = aimAngle + offset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 10,
          width: 13,
          height: 13,
          vx: Math.cos(a) * 6.0,
          vy: Math.sin(a) * 6.0,
          damage: damage,
          isPlayer: false,
          color: '#38bdf8',
          shape: winter ? 'FROST' : 'STAR',
        });
      });
    }
  } else if (stage === 'URA_SPRING') {
    // Phantom Butterfly: blooming 6-petal ring alternating with 3 aimed sparkling petals
    if (shotIndex % 2 === 0) {
      const count = 6;
      const spinOffset = shotIndex * 0.35;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + spinOffset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y,
          width: 14,
          height: 14,
          vx: Math.cos(a) * 4.7,
          vy: Math.sin(a) * 4.7,
          damage: damage,
          isPlayer: false,
          color: '#f472b6',
          shape: 'PETAL',
        });
      }
    } else {
      [-0.26, 0, 0.26].forEach(offset => {
        const a = aimAngle + offset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 15,
          width: 13,
          height: 13,
          vx: Math.cos(a) * 5.8,
          vy: Math.sin(a) * 5.8,
          damage: damage,
          isPlayer: false,
          color: '#f0abfc',
          shape: 'PETAL',
        });
      });
    }
  } else if (stage === 'URA_SUMMER') {
    // Desert Giant Scorpion: arcing twin pincer lob & 3 fast venom stingers
    if (shotIndex % 2 === 0) {
      [-3.8, -1.6, 1.6, 3.8].forEach(vx => {
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 10,
          width: 14,
          height: 14,
          vx,
          vy: -1.8,
          ay: 0.12,
          damage: damage,
          isPlayer: false,
          color: '#fb923c',
          shape: 'STINGER',
        });
      });
    } else {
      [-0.24, 0, 0.24].forEach(offset => {
        const a = aimAngle + offset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 15,
          width: 13,
          height: 13,
          vx: Math.cos(a) * 6.4,
          vy: Math.sin(a) * 6.4,
          damage: damage,
          isPlayer: false,
          color: '#fde047',
          shape: 'STINGER',
        });
      });
    }
  } else if (stage === 'URA_AUTUMN') {
    // Magic Giant Owl: 5-feather crescent wave & 3-shot aimed magic stars
    if (shotIndex % 2 === 0) {
      [-0.72, -0.36, 0, 0.36, 0.72].forEach(offset => {
        const a = Math.PI / 2 + offset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 15,
          width: 12,
          height: 12,
          vx: Math.cos(a) * 4.7,
          vy: Math.sin(a) * 4.7,
          damage: damage,
          isPlayer: false,
          color: '#a78bfa',
          shape: 'FEATHER',
        });
      });
    } else {
      [-0.24, 0, 0.24].forEach(offset => {
        const a = aimAngle + offset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 15,
          width: 14,
          height: 14,
          vx: Math.cos(a) * 5.3,
          vy: Math.sin(a) * 5.3,
          damage: damage,
          isPlayer: false,
          color: '#38bdf8',
          shape: 'STAR',
        });
      });
    }
  } else {
    // Dragon Overlord (URA_FINAL): 3-pattern cycle (8-star nova / 5-flame fan / 4 aimed meteors)
    const pat = shotIndex % 3;
    if (pat === 0) {
      const count = 8;
      const spinOffset = shotIndex * 0.4;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + spinOffset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y,
          width: 14,
          height: 14,
          vx: Math.cos(a) * 5.2,
          vy: Math.sin(a) * 5.2,
          damage: damage,
          isPlayer: false,
          color: '#facc15',
          shape: 'STAR',
        });
      }
    } else if (pat === 1) {
      [-0.6, -0.3, 0, 0.3, 0.6].forEach(offset => {
        const a = Math.PI / 2 + offset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 20,
          width: 15,
          height: 15,
          vx: Math.cos(a) * 5.8,
          vy: Math.sin(a) * 5.8,
          damage: damage,
          isPlayer: false,
          color: '#f97316',
          shape: 'FLAME',
        });
      });
    } else {
      [-0.3, -0.1, 0.1, 0.3].forEach(offset => {
        const a = aimAngle + offset;
        bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 15,
          width: 14,
          height: 14,
          vx: Math.cos(a) * 6.5,
          vy: Math.sin(a) * 6.5,
          damage: damage,
          isPlayer: false,
          color: '#ef4444',
          shape: 'FLAME',
        });
      });
    }
  }
  return bullets;
}
