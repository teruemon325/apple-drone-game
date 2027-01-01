import bee from './assets/seasons/bee.webp';
import ladybug from './assets/seasons/ladybug.webp';
import springChest from './assets/seasons/springChest.webp';
import iceChest from './assets/seasons/iceChest.webp';
import goldPeach from './assets/seasons/goldPeach.webp';
import coin from './assets/seasons/coin.svg';
import type { Friend, Item } from './seasons';
import type { GameStage, Point } from './types';
import type { Hazard } from './balance';
import { gust } from './seasons';

function sprite(src: string) {
  const img = new Image();
  img.src = src;
  return img;
}
export const art: Record<Item | Friend, HTMLImageElement | string> = {
  bee: sprite(bee), ladybug: sprite(ladybug), springChest: sprite(springChest),
  iceChest: sprite(iceChest), goldPeach: sprite(goldPeach), coin: sprite(coin),
  pollen: '🌼', water: '💧', sun: '☀️', nutrients: '🌱', energy: '⚡', repair: '🧰', chestnut: '🌰',
};
export function drawItem(c: CanvasRenderingContext2D, item: Item | Friend, x: number, y: number, size = 40) {
  const pic = art[item];
  if (typeof pic === 'string') c.fillText(pic, x, y);
  else if (pic.naturalWidth) c.drawImage(pic, x - size / 2, y - size / 2, size, size);
}
export function drawFriend(c: CanvasRenderingContext2D, friend: Point & {kind: Friend}) {
  const {x, y, kind} = friend;
  c.save();
  c.beginPath();
  c.arc(x, y, 29, 0, Math.PI * 2);
  c.fillStyle = '#e8fff4db';
  c.fill();
  c.strokeStyle = '#14eab2';
  c.lineWidth = 4;
  c.stroke();
  drawItem(c, kind, x, y, 49);
  c.fillStyle = '#056250';
  c.fillRect(x - 25, y - 47, 50, 22);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'bold 16px sans-serif';
  c.fillStyle = 'white';
  c.fillText('味方', x, y - 36);
  c.restore();
}
export function drawWeather(c: CanvasRenderingContext2D, stage: GameStage, ms: number, lane?: Hazard) {
  const rain = stage === 'SUMMER' && lane?.axis === 'x';
  const wind = gust(stage, ms);
  if (!wind && !rain) return;
  c.save();
  c.strokeStyle = rain ? '#e4f6ffa8' : '#fffde878';
  c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 50; i++) {
    const x = ((i * 131 + ms * (rain ? -0.14 : (wind > 0 ? 0.48 : -0.48))) % 690 + 690) % 690 - 45;
    const y = (i * 97 + ms * (rain ? 0.82 : 0.09)) % 830 - 15;
    c.moveTo(x, y);
    c.lineTo(x + (rain ? -4 : wind * 39), y + (rain ? 24 : 5));
  }
  c.stroke();
  c.fillStyle = '#112c4bd9';
  c.fillRect(226, 53, 148, 32);
  c.font = 'bold 20px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = 'white';
  c.fillText(rain ? '⚡ 落雷注意' : (wind < 0 ? '←← ' : '') + (stage === 'FINAL' ? '吹雪' : '強風') + (wind > 0 ? ' →→' : ''), 300, 69);
  c.restore();
}
