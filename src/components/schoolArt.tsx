// Original drawings for the apple growing lessons: dark outlines, clear
// colours and soft shading, like Famurobo-kun and the bosses of the main game.
import { memo, type CSSProperties, type FC, type ReactNode } from 'react';

export type Season = 'winter' | 'spring' | 'summer' | 'autumn' | 'indoor';
export const INK = '#3a2417';
const LEAF_INK = '#1f5a2c';
export const APPLE = 'M0 -20C-25 -32 -34 -4 -19 16Q-12 24 0 20Q12 24 19 16C34 -4 25 -32 0 -20Z';
const LEAF_SHAPE = 'M0 0C-17 -9 -18 -30 0 -46C18 -30 17 -9 0 0Z';

const Stops = ({ colors }: { colors: string[] }) => <>{colors.map((c, i) => <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />)}</>;
const round = { cx: '.36', cy: '.3', r: '.8' };

/** Gradients and the small background trees, shared by every picture on the page. */
export const ArtDefs = memo(() => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      <linearGradient id="s-trunk" x1="0" x2="1"><Stops colors={['#6b4024', '#b57a46', '#8a5630', '#54301b']} /></linearGradient>
      <linearGradient id="s-leaf" x1="0" x2="1" y1="1" y2="0"><Stops colors={['#2f8a3c', '#57b545', '#a5de5f']} /></linearGradient>
      <linearGradient id="s-leaf-gold" x1="0" x2="1" y1="1" y2="0"><Stops colors={['#6c8f2f', '#a9b73c', '#eed05a']} /></linearGradient>
      <radialGradient id="s-young" {...round}><Stops colors={['#e6f7a0', '#9fd24f', '#4f9434']} /></radialGradient>
      <radialGradient id="s-green" {...round}><Stops colors={['#d4ea8c', '#8dbb48', '#4f7f2f']} /></radialGradient>
      <radialGradient id="s-petal" cx=".5" cy="1" r="1"><Stops colors={['#ffffff', '#fff3f8', '#f9a9cb']} /></radialGradient>
      <radialGradient id="s-bud" cx=".5" cy="1" r="1"><Stops colors={['#ffe6f0', '#fbb9d4', '#ec7aa9']} /></radialGradient>
      <radialGradient id="s-canopy" cx=".4" cy=".25" r=".9"><Stops colors={['#8fd657', '#4ea545', '#256b38']} /></radialGradient>
      <linearGradient id="s-bag" x1="0" x2="1"><Stops colors={['#b98a4d', '#edcc8f', '#c99a5a']} /></linearGradient>
      <linearGradient id="s-bag-red" x1="0" x2="1"><Stops colors={['#b3273f', '#f2788a', '#c93b52']} /></linearGradient>
      <linearGradient id="s-basket" x1="0" x2="1"><Stops colors={['#b8752f', '#f0bd6c', '#c07f38']} /></linearGradient>
      <linearGradient id="s-snow" x1="0" x2="0" y1="0" y2="1"><Stops colors={['#ffffff', '#dbe9fb']} /></linearGradient>
      <linearGradient id="s-mount" x1="0" x2="1"><Stops colors={['#8fb7e0', '#6f97c9']} /></linearGradient>
      <linearGradient id="s-beam" x1="0" x2="1" y1="0" y2="1"><Stops colors={['#fff6b0', '#ffe15a']} /></linearGradient>
      {([['winter', '#eef5ff'], ['spring', '#ffd9e8'], ['summer', '#5fb653'], ['autumn', '#86b04a']] as const).map(([season, color]) => (
        <g id={'s-tree-' + season} key={season}>
          <path d="M-3 0L-2 -18H2L3 0Z" fill="#7b5233" />
          {season === 'winter' ? <>
            <path d="M0 -14L-13 -29M0 -16L12 -31M0 -14V-34M-7 -22L-15 -23M7 -24L16 -24" stroke="#7b5233" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M-16 -25Q-11 -31 -8 -26M7 -29Q12 -35 16 -28M-4 -33Q0 -38 4 -33" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
          </> : <>
            <path d="M-19 -18Q-24 -31 -12 -34Q-7 -46 5 -41Q18 -43 18 -31Q24 -20 13 -16Q0 -11 -19 -18Z" fill={color} />
            <path d="M-13 -30Q-5 -41 7 -37Q-3 -34 -13 -30Z" fill="#fff" opacity=".4" />
            {season !== 'summer' && [[-11, -24], [0, -31], [9, -22], [-2, -20], [12, -32]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.7" fill={season === 'spring' ? '#fff' : '#e23b3b'} />)}
          </>}
        </g>
      ))}
    </defs>
  </svg>
));

const Cloud: FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-38 12Q-50 11 -46 0Q-42 -9 -30 -6Q-26 -24 -8 -20Q4 -34 20 -21Q36 -23 37 -7Q52 -6 49 6Q47 13 38 12Z" fill="#fff" opacity=".95" />
    <path d="M-38 12Q-50 11 -46 2Q-20 9 4 4T49 2Q50 13 38 12Z" fill="#cfe3f6" opacity=".75" />
  </g>
);
const looks: Record<Exclude<Season, 'indoor'>, { sky: string; far: string; near: string; ground: string; dark: string }> = {
  winter: { sky: '#8fb8ea,#e6f1ff', far: '#d9e7f8', near: '#eaf3ff', ground: '#fbfdff', dark: '#cfe0f4' },
  spring: { sky: '#6cc5f7,#e5f7ff', far: '#a9d9a0', near: '#8fd07c', ground: '#a3dd76', dark: '#6fb956' },
  summer: { sky: '#3fa9f0,#cfeeff', far: '#7fc28a', near: '#5fb562', ground: '#7bcb58', dark: '#469c43' },
  autumn: { sky: '#7cc3ee,#ffe9c2', far: '#c2b56a', near: '#b6c25a', ground: '#cdd067', dark: '#9ba33f' },
};
export const skyOf = (season: Season) => season === 'indoor' ? 'linear-gradient(#f4ead7, #d9c3a0)' : `linear-gradient(${looks[season].sky} 78%)`;

/** The orchard around the work. It reaches far beyond the 320 x 250 scene, so any screen shape is filled. */
export const Backdrop = memo(({ season, sun = true }: { season: Season; sun?: boolean }) => {
  if (season === 'indoor') return (
    <g pointerEvents="none">
      {[-330, -170, -10, 150, 310, 470].map(x => <g key={x} transform={`translate(${x} 0)`}>
        <rect x="20" y="14" width="104" height="62" rx="5" fill="#a9ddf7" stroke="#8b6a45" strokeWidth="5" />
        <path d="M22 60Q50 38 76 54T122 50V74H22Z" fill="#a8cf6b" /><path d="M72 14V76" stroke="#8b6a45" strokeWidth="4" />
      </g>)}
      <rect x="-500" y="150" width="1400" height="700" fill="#b98d5d" /><path d="M-500 152H900M-500 190H900M-500 236H900" stroke="#9a7145" strokeWidth="3" />
    </g>
  );
  const { far, near, ground, dark } = looks[season];
  return (
    <g pointerEvents="none">
      {sun && season !== 'winter' && <g transform="translate(290 26)"><circle r="30" fill="#fff3a6" opacity=".5" /><circle r="19" fill="#ffd83d" /></g>}
      {[[-250, 20, 1.1], [40, 22, 0.75], [205, 50, 0.6], [470, 24, 1.1], [-80, -60, 1.2], [300, -90, 1.3]].map(([x, y, s]) => <Cloud key={x} x={x} y={y} s={season === 'summer' ? s * 1.25 : s} />)}
      <path d="M-420 190L-250 96L-150 150L20 74Q44 62 66 78L170 140L330 92L470 150L600 90L760 190Z" fill="url(#s-mount)" opacity=".7" />
      <path d="M-6 86L20 74Q44 62 66 78L88 91L68 97L54 89L38 99L22 89L8 96Z" fill="#fff" opacity={season === 'winter' ? 1 : 0.75} />
      <path d="M-420 176Q-280 128 -130 164T140 156T400 152T760 168V300H-420Z" fill={far} />
      {Array.from({ length: 19 }, (_, i) => <use key={i} href={'#s-tree-' + season} x={-380 + i * 58} y={177 + (i % 3) * 3} opacity=".8" />)}
      <path d="M-420 186Q-160 158 60 184T400 178T760 186V300H-420Z" fill={near} />
      <path d="M-500 208Q-180 184 60 206T400 198T900 206V900H-500Z" fill={ground} />
      {Array.from({ length: 22 }, (_, i) => {
        const x = -390 + i * 51, y = 216 + (i * 37) % 30;
        return season === 'winter'
          ? <path key={i} d={`M${x} ${y}q14 -7 30 0`} stroke={dark} strokeWidth="3" strokeLinecap="round" fill="none" />
          : <g key={i}><path d={`M${x} ${y}l-3 -8M${x + 3} ${y}v-10M${x + 6} ${y}l4 -8`} stroke={dark} strokeWidth="2.4" strokeLinecap="round" />
            {i % 2 === 0 && <circle cx={x + 17} cy={y - 3} r="3" fill={season === 'spring' ? '#fff' : season === 'summer' ? '#ffe45c' : '#d9652b'} />}</g>;
      })}
      {season === 'autumn' && [[26, 66], [300, 104]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y}) rotate(-14)`}>
        <path d="M-2 0L-13 -7M2 -1L-9 -12M0 0L11 -9M3 0L14 -4" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".85" /><path d="M-4 0H17" stroke="#dc3a22" strokeWidth="3" strokeLinecap="round" /><circle cx="-6" r="3" fill="#a92a18" /></g>)}
    </g>
  );
});

/** A rounded, lit branch. `d` may hold several strokes. */
export const Bough: FC<{ d: string; w: number; tone?: 'old' | 'young' | 'strain' }> = ({ d, w, tone = 'old' }) => {
  const [base, light] = { old: ['#8a5630', '#c28a55'], young: ['#c08a50', '#ecc48c'], strain: ['#c2571c', '#f2a45c'] }[tone];
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 4.5} />
      <path d={d} stroke={base} strokeWidth={w} />
      {w > 7 && <path d={d} stroke="#5d3820" strokeWidth={w * 0.85} strokeDasharray="1.5 15" strokeLinecap="butt" opacity=".45" />}
      <path d={d} stroke={light} strokeWidth={w * 0.3} transform={`translate(${-w * 0.14} ${-w * 0.2})`} />
    </g>
  );
};
export const Trunk = ({ d, snow = false }: { d: string; snow?: boolean }) => (
  <g>
    <path d={d} fill="url(#s-trunk)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M156 226Q160 200 157 176M165 214Q168 190 164 150M151 236Q153 226 152 214" stroke="#54301b" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".6" />
    {snow ? <path d="M118 244Q128 226 148 232Q162 222 176 232Q196 228 204 244Z" fill="url(#s-snow)" stroke="#a9c3de" strokeWidth="1.5" />
      : <path d="M132 248l-4 -10M137 248l1 -14M143 248l5 -10M178 248l-4 -11M184 248v-14M190 248l5 -10" fill="none" stroke="#4f9a3f" strokeWidth="3.2" strokeLinecap="round" />}
  </g>
);

/** Base at the origin, growing upwards. */
export const Leaf = ({ gold = false }: { gold?: boolean }) => (
  <g>
    <path d={LEAF_SHAPE} fill={gold ? 'url(#s-leaf-gold)' : 'url(#s-leaf)'} stroke={LEAF_INK} strokeWidth="2" strokeLinejoin="round" />
    <path d="M0 3V-38M0 -11L-8 -18M0 -11L8 -18M0 -22L-8 -29M0 -22L8 -29" stroke="#e4f7b0" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity=".85" />
  </g>
);
export const Leaves = ({ at, gold }: { at: number[][]; gold?: boolean }) => (
  <g pointerEvents="none">{at.map(([x, y, angle, s = 0.7]) => <g key={`${x}-${y}-${angle}`} transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}><Leaf gold={gold} /></g>)}</g>
);
export const Canopy = memo(({ d, top = 52, height = 128, gold = false }: { d: string; top?: number; height?: number; gold?: boolean }) => (
  <g pointerEvents="none">
    <path d={d} fill="url(#s-canopy)" stroke={LEAF_INK} strokeWidth="3.5" strokeLinejoin="round" />
    {[[78, 0.18, 46], [160, 0.05, 54], [240, 0.2, 44], [112, 0.55, 44], [206, 0.55, 46]].map(([x, y, r]) => <g key={x}>
      <path d={`M${x - r} ${top + y * height + 8}a${r * 0.55} ${r * 0.45} 0 0 1 ${r * 0.6} ${-r * 0.5}a${r * 0.6} ${r * 0.5} 0 0 1 ${r} 0a${r * 0.5} ${r * 0.45} 0 0 1 ${r * 0.4} ${r * 0.5}Z`} fill="#b6ec72" opacity=".28" />
    </g>)}
    <Leaves gold={gold} at={Array.from({ length: 30 }, (_, i) => [40 + (i * 71) % 244, top + (i * 47) % height, (i * 67) % 360, 0.5])} />
  </g>
));

const stem = 'M0 -16Q1 -28 7 -36';
export const YoungFruit = ({ r = 1, hurt = false }: { r?: number; hurt?: boolean }) => (
  <g className="school-grow" style={{ transform: `scale(${r})` }}>
    <path d={stem} stroke={LEAF_INK} strokeWidth="6" fill="none" strokeLinecap="round" /><path d={stem} stroke="#8fbf4a" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d={APPLE} fill="url(#s-young)" stroke="#2f6424" strokeWidth="2.4" />
    <path d="M-5 20l2.5 -4l2.5 4l2.5 -4l2.5 4" fill="none" stroke="#54742c" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    <ellipse cx="-10" cy="-8" rx="4" ry="7" fill="#fff" opacity=".7" transform="rotate(18 -10 -8)" />
    {hurt && <g strokeLinecap="round" fill="none"><path d="M3 1L14 -6M4 7L17 2M1 12L11 11" stroke="#fff3c9" strokeWidth="6" /><path d="M3 1L14 -6M4 7L17 2M1 12L11 11" stroke="#6b3d17" strokeWidth="3.6" /></g>}
  </g>
);
export const GreenApple = () => (
  <g>
    <path d="M0 -16Q1 -26 7 -33" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
    <path d={APPLE} fill="url(#s-green)" stroke="#e9f4c8" strokeWidth="3" /><path d={APPLE} fill="none" stroke="#3f6423" strokeWidth="1.2" />
    <ellipse cx="-10" cy="-8" rx="4" ry="7" fill="#fff" opacity=".6" transform="rotate(18 -10 -8)" />
  </g>
);

const petal = 'M0 -3C-13 -7 -13 -22 0 -23C13 -22 13 -7 0 -3Z';
const turns = [0, 72, 144, 216, 288];
/** `fruit`: after pollination the petals drop and a small fruit appears. */
export const Flower = ({ on, fruit = false }: { on: boolean; fruit?: boolean }) => (
  <g>
    {fruit && on && <g className="school-set"><g transform="translate(0 4) scale(.62)"><YoungFruit /></g></g>}
    {turns.map((a, i) => (
      <g key={a} transform={`rotate(${a})`}>
        <g className={fruit && on ? 'school-petal' : undefined} style={{ '--i': i } as CSSProperties}>
          <path d={petal} fill={on ? 'url(#s-petal)' : 'url(#s-bud)'} stroke={on ? '#db7ba4' : '#c65b8b'} strokeWidth="1.5" /><path d="M0 -8V-16" stroke="#f3a6c4" strokeWidth="1.2" />
        </g>
      </g>
    ))}
    <g className={fruit && on ? 'school-petal' : undefined}>
      {turns.map(a => <g key={a} transform={`rotate(${a + 36})`}><path d="M0 0V-8" stroke="#b9cf6a" strokeWidth="1.5" /><circle cy="-9" r="2.4" fill={on ? '#ffb703' : '#f2e3a0'} stroke="#a36b06" strokeWidth=".8" /></g>)}
      <circle r="3.6" fill={on ? '#ffd23f' : '#cfe08d'} stroke="#8a9a3a" strokeWidth="1" />
    </g>
    {on && <Sparkle color="#ffd21f" />}
  </g>
);

/** Shines once, when it appears. */
export const Sparkle = ({ color = '#fff6a8' }: { color?: string }) => (
  <g className="school-sparkle" pointerEvents="none">
    {[0, 60, 120, 180, 240, 300].map(a => <g key={a} transform={`rotate(${a})`}><path d="M0 -30L3 -22L10 -19L3 -16L0 -8L-3 -16L-10 -19L-3 -22Z" fill={color} stroke="#fff" strokeWidth="1.5" /></g>)}
  </g>
);
/** Something cut, picked off or shaken loose: it drops out of the picture. */
export const Falling: FC<{ children: ReactNode; spin?: number; dx?: number }> = ({ children, spin = 40, dx = 14 }) => (
  <g className="school-falling" aria-hidden="true" style={{ '--spin': `${spin}deg`, '--dx': `${dx}px` } as CSSProperties}>{children}</g>
);
/** Travels from (fx, fy), relative to where it is drawn. */
export const Flying: FC<{ children: ReactNode; fx: number; fy: number }> = ({ children, fx, fy }) => (
  <g className="school-flying" aria-hidden="true" style={{ '--fx': `${fx}px`, '--fy': `${fy}px` } as CSSProperties}>{children}</g>
);

export const Basket: FC<{ children?: ReactNode }> = ({ children }) => (
  <g pointerEvents="none">
    <path d="M-40 -8Q0 -58 40 -8" fill="none" stroke={INK} strokeWidth="7" /><path d="M-40 -8Q0 -58 40 -8" fill="none" stroke="#d99b4c" strokeWidth="3.5" />
    <path d="M-42 -10H42L36 4H-36Z" fill="#7c4a1c" stroke={INK} strokeWidth="2" />
    {children}
    <path d="M-43 -5H43L32 27Q0 31 -32 27Z" fill="url(#s-basket)" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M-40 6H40M-36 16H36M-22 -4L-17 27M0 -4V28M22 -4L17 27" stroke="#8d5520" strokeWidth="2" opacity=".8" />
    <path d="M-44 -5H44" stroke="#ffd88f" strokeWidth="4" strokeLinecap="round" />
  </g>
);
/** Where the n-th apple lies in the basket. */
export const basketSlot = (n: number) => [[-20, -7], [20, -7], [0, -9], [-11, -19], [11, -19], [0, -29]][n % 6];

export const PaperBag: FC<{ inner?: boolean }> = ({ inner = false }) => (
  <g className="school-pop">
    <path d="M0 -24Q1 -32 6 -38" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M-24 -23L-17 -27L-9 -23L0 -27L9 -23L17 -27L24 -23L30 27Q0 35 -30 27Z" fill={inner ? 'url(#s-bag-red)' : 'url(#s-bag)'} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M-15 -14L-19 25M15 -14L19 25M0 -12V28" stroke={inner ? '#8f1f35' : '#8d6635'} strokeWidth="1.6" opacity=".6" fill="none" />
    <path d="M-21 -15Q0 -9 21 -15" stroke="#4d7c2a" strokeWidth="4.5" strokeLinecap="round" fill="none" /><path d="M-17 -8L-21 18" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".45" />
  </g>
);
/** One big leaf to look for insects on, 200 x 110. */
export const BigLeaf = memo(() => (
  <g>
    <path d="M6 62Q40 -8 140 10Q182 20 196 54Q164 110 84 105Q30 100 6 62Z" fill="url(#s-leaf)" stroke={LEAF_INK} strokeWidth="4" strokeLinejoin="round" />
    <path d="M14 58Q60 8 140 18Q168 24 182 42Q110 24 14 58Z" fill="#fff" opacity=".2" />
    <path d="M-6 66Q100 42 188 54M52 57L78 22M52 57L74 92M92 51L124 18M92 51L118 97M136 50L162 28M136 50L158 84" stroke="#dcf5a4" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".8" />
  </g>
));
