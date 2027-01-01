import type { ReactNode } from 'react';
import { decorScale, type Decor, type DecorId } from '../decor';

const Apple = ({ gold = false }: { gold?: boolean }) => (
  <>
    <path d="M0-12Q-14-18-13-3Q-10 11 0 8Q10 11 13-3Q14-18 0-12" fill={gold ? '#ffc928' : '#f2403f'} stroke={gold ? '#c67d12' : '#b3252f'} strokeWidth="2" />
    <path d="M0-12Q0-19 4-21" fill="none" stroke="#69452a" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M3-15Q8-23 15-18Q11-11 3-15" fill="#5fb437" />
    <ellipse cx="-6" cy="-6" rx="2.5" ry="4" fill="#fff" opacity=".75" />
  </>
);
const Bloom = ({ x, y, color }: { x: number; y: number; color: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0V13" stroke="#2f8a43" strokeWidth="2.5" />
    {[0, 72, 144, 216, 288].map(r => <circle key={r} cy="-4" r="3.8" transform={`rotate(${r})`} fill={color} />)}
    <circle r="2.8" fill="#fff3a8" />
  </g>
);

// Every picture stands on (0, 0) and fits in 64 wide and 64 high.
const art: Record<DecorId, ReactNode> = {
  FLOWERS: (
    <>
      {[[-20, -17, '#ff5a72'], [-7, -22, '#ffb92e'], [7, -18, '#fff'], [20, -22, '#e36bd0'], [-13, -12, '#ffd84d'], [13, -11, '#ff7a45']].map(([x, y, c]) =>
        <g key={x}><Bloom x={Number(x)} y={Number(y)} color={String(c)} /></g>)}
      <path d="M-29-7H29L26 2H-26Z" fill="#c4713d" stroke="#8a4828" strokeWidth="2" />
      <path d="M-27-5H27" stroke="#f0ad6c" strokeWidth="2.5" />
    </>
  ),
  SUNFLOWER: (
    <>
      {[[-14, -34, 0.8], [13, -43, 1]].map(([x, y, s]) => (
        <g key={x}>
          <path d={`M${x} 0V${y}`} stroke="#3c9440" strokeWidth="4" />
          <path d={`M${x}-10q-13-2-14-12q13 0 14 12q13-3 13-13q-12 0-13 13`} fill="#58b548" />
          <g transform={`translate(${x} ${y}) scale(${s})`}>
            {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cy="-13" rx="4" ry="7" transform={`rotate(${i * 30})`} fill={i % 2 ? '#ffc51f' : '#ffdb4d'} />)}
            <circle r="9" fill="#7b4526" /><circle r="5" fill="#9c6033" />
          </g>
        </g>
      ))}
    </>
  ),
  PUMPKIN: (
    <>
      <path d="M-2-31Q-4-41 5-42" stroke="#4f8a35" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="-14" cy="-15" rx="12" ry="15" fill="#e8761d" /><ellipse cx="14" cy="-15" rx="12" ry="15" fill="#e8761d" />
      <ellipse cy="-16" rx="14" ry="17" fill="#ff9430" />
      <path d="M-12-18L-7-25L-2-18ZM2-18L7-25L12-18ZM-13-11Q0-6 13-11Q7 0 0-1Q-7 0-13-11" fill="#653016" />
    </>
  ),
  BENCH: (
    <>
      <path d="M-22 0V-30M22 0V-30" stroke="#6d4029" strokeWidth="5" strokeLinecap="round" />
      <path d="M-28-27H28M-28-20H28" stroke="#d98a4b" strokeWidth="5" strokeLinecap="round" />
      <path d="M-29-10H29" stroke="#efa966" strokeWidth="7" strokeLinecap="round" />
      <g transform="translate(13 -18) scale(.5)"><Apple /></g>
    </>
  ),
  SCARECROW: (
    <>
      <path d="M0 0V-36M-27-28H27" stroke="#9a6235" strokeWidth="5" strokeLinecap="round" />
      <path d="M-20-34H20L18-22L11-23L13-7H-13L-11-23L-18-22Z" fill="#3c86c8" />
      <path d="M-5-33V-8M5-33V-8M-12-15H12" stroke="#fff" opacity=".45" strokeWidth="2" />
      <path d="M-27-33V-23M27-33V-23M-11-7L-13-1M11-7L13-1" stroke="#f2cb5c" strokeWidth="4" />
      <circle cy="-43" r="10" fill="#ffe0a3" />
      <circle cx="-4" cy="-44" r="1.6" /><circle cx="4" cy="-44" r="1.6" />
      <path d="M-4-39Q0-36 4-39" stroke="#9c4a2b" strokeWidth="1.8" fill="none" />
      <path d="M-18-49H18L9-52L3-63L-8-52Z" fill="#dca23a" stroke="#a87020" strokeWidth="1.5" />
    </>
  ),
  SNOWMAN: (
    <>
      <circle cy="-14" r="16" fill="#fff" stroke="#b7d9ec" strokeWidth="2" />
      <circle cy="-38" r="12" fill="#fff" stroke="#b7d9ec" strokeWidth="2" />
      <path d="M-11-29Q0-24 11-29M6-27L9-15" stroke="#e6363f" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="-4" cy="-41" r="1.7" /><circle cx="4" cy="-41" r="1.7" />
      <path d="M0-38L10-36L0-34Z" fill="#ff8c2b" />
      <circle cy="-17" r="2" fill="#40647b" /><circle cy="-9" r="2" fill="#40647b" />
      <path d="M-15-18L-28-27M15-18L28-27" stroke="#855433" strokeWidth="3" strokeLinecap="round" />
      <path d="M-11-47H11L8-60H-8Z" fill="#397ec2" /><path d="M-14-47H14" stroke="#28609b" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  HIVE: (
    <>
      <path d="M-15 0V-7M15 0V-7" stroke="#70452a" strokeWidth="5" />
      <rect x="-20" y="-24" width="40" height="18" fill="#ffd668" stroke="#b97922" strokeWidth="2" />
      <rect x="-20" y="-41" width="40" height="17" fill="#fff0ad" stroke="#b97922" strokeWidth="2" />
      <path d="M-25-41H25L20-48H-20Z" fill="#d9693c" />
      <path d="M-8-9H8" stroke="#563622" strokeWidth="4" strokeLinecap="round" />
      {[[-25, -52], [24, -28], [7, -56]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse cx="-1" cy="-3.5" rx="3" ry="3.5" fill="#e4f6ff" stroke="#86b6cf" strokeWidth=".7" />
          <ellipse rx="5" ry="3.3" fill="#ffc928" /><path d="M-1-3V3M2-3V3" stroke="#4a3420" strokeWidth="1.5" />
        </g>
      ))}
    </>
  ),
  CHICKEN: (
    <>
      <path d="M-4 0V-9M5 0V-9" stroke="#f09a25" strokeWidth="3" strokeLinecap="round" />
      <path d="M-24-32Q-10-22 2-27L5-39Q13-47 19-38Q22-8 1-7Q-20-7-24-32" fill="#fff" stroke="#d4c5b3" strokeWidth="2" />
      <path d="M-11-21Q-2-12 7-20" fill="none" stroke="#dccfbf" strokeWidth="3" strokeLinecap="round" />
      <path d="M6-42Q4-51 10-48Q12-55 15-48Q21-51 19-41Z" fill="#ec3b41" />
      <path d="M19-38L28-34L19-32Z" fill="#ffae29" /><path d="M18-31Q22-24 17-25Z" fill="#ec3b41" />
      <circle cx="14" cy="-37" r="1.8" />
    </>
  ),
  KOI: (
    <>
      <path d="M-20 0V-60" stroke="#a9733c" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="-20" cy="-61" r="3.5" fill="#ffc62e" />
      <g className="decor-sway">
        {[['#374f6b', -53, 1], ['#ef4351', -38, 0.86], ['#2c91d6', -25, 0.7]].map(([c, y, s]) => (
          <g key={c} transform={`translate(-18 ${y}) scale(${s})`}>
            <path d="M0-6Q20-9 34-4L46-9L42 0L46 8L34 4Q18 8 0 6Z" fill={String(c)} />
            <circle cx="7" cy="-1" r="4" fill="#fff" /><circle cx="7" cy="-1" r="2" />
            <path d="M15-5Q19 0 15 5M23-5Q27 0 23 5" stroke="#fff" strokeWidth="2" fill="none" opacity=".75" />
          </g>
        ))}
      </g>
    </>
  ),
  SHEEP: (
    <>
      <path d="M-11 0V-9M-3 0V-9M6 0V-9M13 0V-9" stroke="#51443d" strokeWidth="4" strokeLinecap="round" />
      <g fill="#fffaf0" stroke="#d9cbb6" strokeWidth="1.5">
        <circle cx="-14" cy="-20" r="10" /><circle cx="-5" cy="-29" r="10" /><circle cx="8" cy="-28" r="10" /><circle cx="13" cy="-17" r="9" /><circle cx="-5" cy="-14" r="10" />
      </g>
      <ellipse cy="-21" rx="17" ry="11" fill="#fffaf0" />
      <ellipse cx="20" cy="-29" rx="8" ry="10" fill="#66554b" />
      <path d="M13-34L5-31L12-29" fill="#66554b" /><circle cx="17" cy="-38" r="6" fill="#fffaf0" />
      <circle cx="22" cy="-30" r="2" fill="#fff" /><circle cx="22.5" cy="-30" r="1.1" />
    </>
  ),
  DOG: (
    <>
      <path d="M-18-21Q-30-26-25-36" stroke="#d58b45" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M-14 0V-12M-7 0V-12M7 0V-12M13 0V-12" stroke="#c57a38" strokeWidth="5" strokeLinecap="round" />
      <rect x="-20" y="-28" width="36" height="18" rx="9" fill="#e6a055" /><path d="M-10-11H10" stroke="#fff3dc" strokeWidth="4" strokeLinecap="round" />
      <circle cx="15" cy="-34" r="12" fill="#e6a055" />
      <path d="M6-42L5-54L14-46M18-46L25-53L25-40" fill="#b8692f" />
      <ellipse cx="21" cy="-30" rx="7" ry="5.5" fill="#fff3dc" /><circle cx="25" cy="-33" r="2.3" /><circle cx="15" cy="-36" r="1.9" />
      <path d="M17-28Q21-25 24-28" stroke="#8d4928" strokeWidth="1.5" fill="none" /><path d="M7-24L19-22" stroke="#e23b45" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  POND: (
    <>
      <ellipse cy="-9" rx="31" ry="12" fill="#a99f83" /><ellipse cy="-10" rx="27" ry="9" fill="#4fc0e8" />
      <path d="M-18-12H-7M5-6H17" stroke="#d6f5ff" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M-14-13Q-12-22 1-18L5-27Q12-32 16-24Q17-9 2-9Q-11-8-14-13" fill="#fff" stroke="#cabfa9" strokeWidth="1.5" />
      <path d="M16-25L23-22L16-20" fill="#ff9c27" /><circle cx="12" cy="-24" r="1.5" />
      <path d="M-29-7V-26M-25-6V-20" stroke="#4b973d" strokeWidth="2.5" /><path d="M-29-25V-33" stroke="#91532f" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  TRACTOR: (
    <>
      <path d="M-20-45H8V-20H-20Z" fill="#c6edfb" stroke="#b92c32" strokeWidth="4" /><path d="M-25-46H13" stroke="#d93a3a" strokeWidth="6" strokeLinecap="round" />
      <path d="M-22-24H27V-9H-22Z" fill="#ee4742" /><path d="M10-20H26M10-15H26" stroke="#ffd35a" strokeWidth="2.5" />
      <path d="M20-24V-39" stroke="#5b5b60" strokeWidth="4" strokeLinecap="round" />
      <circle cx="-13" cy="-14" r="14" fill="#3d3f47" /><circle cx="-13" cy="-14" r="7" fill="#ffc938" />
      <circle cx="20" cy="-8" r="8.5" fill="#3d3f47" /><circle cx="20" cy="-8" r="4" fill="#ffc938" />
    </>
  ),
  FOUNTAIN: (
    <>
      <ellipse cy="-5" rx="31" ry="8" fill="#a9b6c4" /><ellipse cy="-9" rx="29" ry="8" fill="#e2e9ef" /><ellipse cy="-10" rx="25" ry="5.5" fill="#52c3ea" />
      <path d="M-5-10L-3-30H3L5-10" fill="#cbd5de" /><ellipse cy="-29" rx="15" ry="4.5" fill="#e2e9ef" stroke="#a9b6c4" strokeWidth="1.5" />
      <path d="M-13-28Q-20-24-19-11M13-28Q20-24 19-11M-8-50Q-23-52-22-36M8-50Q23-52 22-36" stroke="#7fd8f6" strokeWidth="3" fill="none" strokeLinecap="round" />
      <g transform="translate(0 -40) scale(.85)"><Apple /></g>
    </>
  ),
  GOLD: (
    <>
      <path d="M-22 0V-8H22V0ZM-16-8V-22H16V-8Z" fill="#d8dee8" stroke="#8d9aad" strokeWidth="2" />
      <rect x="-9" y="-18" width="18" height="7" rx="2" fill="#e9b32b" />
      <g transform="translate(0 -35) scale(1.35)"><Apple gold /></g>
      {[[-24, -47], [25, -40], [20, -58]].map(([x, y]) => <path key={x} transform={`translate(${x} ${y})`} d="M0-6L1.6-1.6L6 0L1.6 1.6L0 6L-1.6 1.6L-6 0L-1.6-1.6Z" fill="#fff6a6" stroke="#f0b52d" />)}
    </>
  ),
};

export const DecorIcon = ({ id }: { id: DecorId }) => (
  <svg viewBox="-33 -67 66 70" aria-hidden="true" className="decor-icon">{art[id]}</svg>
);

/** Drawn from back to front inside the 400×200 farm picture. */
export function Decorations({ items, selected = -1 }: { items: Decor[]; selected?: number }) {
  return (
    <>
      {items.map((d, i) => ({ d, i })).filter(({ d }) => d.out && art[d.id]).sort((a, b) => a.d.y - b.d.y).map(({ d, i }) => (
        <g key={i} transform={`translate(${d.x} ${d.y}) scale(${decorScale(d.y)})`}>
          <ellipse rx="28" ry="5" fill="#3f6b2c" opacity=".3" />
          {i === selected && <ellipse rx="35" ry="10" fill="#fff" fillOpacity=".45" stroke="#ea580c" strokeWidth="3" strokeDasharray="6 4" />}
          <g transform={d.flip ? 'scale(-1 1)' : undefined}>{art[d.id]}</g>
          {i === selected && <path d="M0-69L-8-80H8Z" fill="#ea580c" stroke="#fff" strokeWidth="2" />}
        </g>
      ))}
    </>
  );
}
