import { memo, useId } from 'react';
import { farmSteps } from '../farm';
import type { Decor } from '../decor';
import { Decorations } from './DecorArt';

function Apple({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path fill="#bf273a" d="M0-5C11-10 9 8 1 7Q0 6-1 7C-9 8-11-10 0-5" />
      <path fill="#ff453c" d="M0-5C7-8 8-2 5 2Q0 8-6 3Q-10-8 0-5" />
      <path stroke="#693528" strokeWidth="1.8" d="M0-4L-1-9" />
      <path fill="#a7df40" d="M0-6Q2-12 7-10Q6-6 0-6" />
      <circle cx="-3.5" cy="-2" r="1.6" fill="#ffefca" />
    </g>
  );
}

function Tree({
  x,
  y,
  scale = 1,
  bloom = false,
}: {
  x: number;
  y: number;
  scale?: number;
  bloom?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse rx="39" ry="7" fill="#346838" opacity=".35" />
      <path fill="#88452a" d="M-10 1L-5-14L-7-47L-28-61L-24-66L0-55L22-69L24-65L6-45L7-14L13 2Z" />
      <path d="M-4-12L-4-43" stroke="#d68148" strokeWidth="3" strokeLinecap="round" />
      <g fill="#247448">
        <circle cy="-85" r="31" />
        <circle cx="-22" cy="-65" r="28" />
        <circle cx="24" cy="-65" r="27" />
        <circle cy="-55" r="25" />
      </g>
      {[
        [0, -90, 27],
        [-23, -73, 24],
        [23, -73, 24],
        [1, -63, 25],
      ].map(([a, b, r], i) => (
        <g key={i} transform={`translate(${a} ${b})`}>
          <circle r={r} fill={bloom ? '#78b851' : '#4eaa3b'} />
          <path d="M-22 0Q-24-24 0-24Q14-23 18-14L7-14Q3-6-6-10Q-13-1-22 0" fill="#a2d842" />
        </g>
      ))}
      {[
        [-32, -70],
        [-11, -92],
        [12, -101],
        [31, -75],
        [1, -67],
        [-16, -51],
        [18, -52],
        [-24, -82],
        [16, -80],
      ].map(([a, b], i) =>
        bloom ? (
          <g key={i} transform={`translate(${a} ${b})`}>
            {[0, 72, 144, 216, 288].map((d) => (
              <circle
                key={d}
                cy="-4"
                r="4.3"
                transform={`rotate(${d})`}
                fill={i % 2 ? '#ffcae0' : '#fff8fb'}
              />
            ))}
            <circle r="3" fill="#fbb31f" />
          </g>
        ) : (
          <g key={i}>
            <Apple x={a} y={b} scale={i % 3 === 0 ? 1 : 0.8} />
          </g>
        ),
      )}
    </g>
  );
}
function Stand() {
  return (
    <g transform="translate(262 62)">
      <ellipse cx="58" cy="103" rx="79" ry="10" fill="#597134" opacity=".5" />
      <path d="M0 40L67 2L123 44V105H0Z" fill="#f2b262" />
      <path fill="#fff3bf" d="M0 46L45 9L92 47V104H0Z" />
      <path d="M-10 42L42 0H92L136 42Z" fill="#be3c30" />
      <path d="M-7 43L42 2L96 45" stroke="#922d28" strokeWidth="12" fill="none" strokeLinejoin="round" />
      <path d="M-7 40L42 1L96 42" stroke="#ff6243" strokeWidth="8" fill="none" strokeLinejoin="round" />
      <Apple x={44} y={29} scale={1.36} />
      <rect x="9" y="52" width="73" height="46" rx="3" fill="#764035" />
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          fill={i % 2 ? '#fff8cd' : '#f74b39'}
          d={`M${i * 15 - 2} 44l-5 17q5 11 15 0l5-17Z`}
        />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <Apple x={15 + i * 11} y={77} scale={0.85} />
        </g>
      ))}
      <path d="M4 85H87V105H4Z" fill="#bc6533" />
      <path d="M2 83H89M5 93H86" stroke="#f4b565" strokeWidth="5" />
      <path d="M99 51H116V104H99Z" fill="#944631" />
    </g>
  );
}

function JuiceFactory() {
  return (
    <g strokeLinejoin="round">
      <ellipse cx="87" cy="130" rx="84" ry="9" fill="#567834" opacity=".42" />
      <g fill="#fff" opacity=".82">
        <circle cx="46" cy="16" r="9" />
        <circle cx="63" cy="10" r="11" />
        <circle cx="80" cy="11" r="7" />
      </g>
      <path d="M26 78L30 28H50L54 78" fill="#e75135" />
      <path d="M28 42H52M27 59H53" stroke="#ffeab1" strokeWidth="8" />
      <path d="M27 28H53" stroke="#903d2b" strokeWidth="7" />
      <rect x="11" y="73" width="140" height="56" rx="4" fill="#e88d4d" />
      <path d="M11 77L55 48V77L100 48V77L151 48V112H11Z" fill="#fff3b8" />
      <path d="M7 78L55 47V76L100 47V76L151 47V75" fill="none" stroke="#13566b" strokeWidth="8" />
      <path d="M7 75L55 44V73L100 44V73L151 44" fill="none" stroke="#31a5b6" strokeWidth="5" />
      {[21, 45, 112].map((x) => (
        <g key={x}>
          <rect
            x={x}
            y="84"
            width="18"
            height="22"
            rx="2"
            stroke="#b97647"
            strokeWidth="3"
            fill="#66cae8"
          />
          <path d={`M${x + 3} 99l12-12`} stroke="white" strokeWidth="3" />
        </g>
      ))}
      <rect x="72" y="87" width="34" height="42" rx="4" fill="#80452d" />
      <path d="M73 93H105M73 100H105M73 107H105" stroke="#c88a55" strokeWidth="4" />
      <g transform="translate(87 43)">
        <circle r="25" fill="#f9be40" stroke="#fff7cb" strokeWidth="5" />
        <Apple x={0} y={3} scale={2.2} />
      </g>
      <g transform="translate(148 69)">
        <path
          d="M-10 0H10V12Q19 20 19 27V55Q19 62 12 62H-12Q-19 62-19 55V27Q-19 20-10 12Z"
          fill="#ffb323"
          stroke="#b65a25"
          strokeWidth="3"
        />
        <rect x="-13" y="-6" width="26" height="10" rx="2" fill="#ce3231" />
        <path d="M-12 23V52" stroke="#ffe784" strokeWidth="5" />
        <rect x="-18" y="28" width="36" height="24" fill="#fff5ca" />
        <Apple x={0} y={40} scale={1.25} />
      </g>
    </g>
  );
}
function Balloon() {
  return (
    <g className="farm-balloon">
      <path d="M-16 24L-9 42H9L16 24" fill="none" stroke="#714d36" strokeWidth="2" />
      <path d="M-14 36Q-58-14-20-32Q0-41 20-32Q58-14 14 36Z" fill="#f7404c" />
      <path d="M-6 36Q-34-31 0-36Q34-31 6 36Z" fill="#ffda53" />
      <circle r="16" fill="#fffbe1" />
      <Apple x={0} y={1} scale={1.5} />
      <rect x="-11" y="41" width="22" height="12" rx="3" fill="#9a542c" />
    </g>
  );
}

function Visitors() {
  return (
    <g>
      <g transform="translate(129 150)">
        <ellipse rx="48" ry="5" fill="#6f9233" />
        <path d="M-36 0V-43H36V0" fill="none" stroke="#994925" strokeWidth="8" />
        <path d="M-50-40Q0-78 50-40L46-33Q0-58-46-33Z" fill="#1f9062" stroke="#fff5bc" strokeWidth="3" />
        <circle cy="-52" r="15" fill="#fff8cf" />
        <Apple x={0} y={-51} scale={1.45} />
        <path d="M-32-38L-24-25L-16-41L-8-26L0-42L8-26L16-41L24-25L32-38" fill="#ff6827" />
      </g>
      {[
        [121, 177, 1],
        [153, 179, 0.76],
        [179, 173, 0.9],
      ].map(([x, y, scale], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
          <ellipse rx="16" ry="4" fill="#789336" opacity=".6" />
          <path d="M-5-11V-1M5-11V-1" stroke="#533c38" strokeWidth="6" strokeLinecap="round" />
          <path d="M-10-21L-17-14M9-20L16-29" stroke="#ae592d" strokeWidth="6" strokeLinecap="round" />
          <rect
            x="-11"
            y="-26"
            width="22"
            height="19"
            rx="6"
            fill={['#2b90d2', '#f0515f', '#7248bc'][i]}
          />
          <circle cy="-33" r="13" fill="#713927" />
          <ellipse cy="-31" rx="11" ry="10" fill="#ffcf8a" />
          <path d="M-12-39Q-10-54 0-51Q10-54 12-39" fill="#ffb929" />
          <path d="M-16-39H16" stroke="#ffdf65" strokeWidth="6" strokeLinecap="round" />
          <circle cx="-4" cy="-32" r="1.7" />
          <circle cx="4" cy="-32" r="1.7" />
          <path d="M-3-27Q0-24 3-27" fill="none" stroke="#a24929" strokeWidth="1.5" />
          {i === 2 && <Apple x={17} y={-32} scale={0.84} />}
        </g>
      ))}
    </g>
  );
}

function Palace() {
  return (
    <g strokeLinejoin="round">
      <ellipse cx="202" cy="149" rx="99" ry="10" fill="#688330" opacity=".5" />
      {[138, 262, 200].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 2 ? 15 : 50})`}>
          <rect x="-21" y="39" width="42" height="64" rx="7" fill="#bd624a" />
          <rect x="-20" y="39" width="35" height="62" rx="5" fill="#fff6d3" />
          <path d="M-28 43L0 0L28 43Z" fill="#b32a46" />
          <path d="M-28 43L0 0L8 43Z" fill="#ff4657" />
          <path d="M-28 43H28M-20 85H19" stroke="#ffbe30" strokeWidth="6" strokeLinecap="round" />
          <path d="M-6 73V60A6 6 0 0 1 6 60V73Z" fill="#734499" stroke="#ffb031" strokeWidth="3" />
          {i !== 2 ? (
            <>
              <path d="M0 5V-22" stroke="#7b4b36" strokeWidth="3" />
              <path d="M1-22L26-16L1-9Z" fill="#ff3963" />
            </>
          ) : (
            <g>
              <path
                d="M0-4Q-18-10-13 6Q-9 19 0 14Q11 20 14 4Q15-10 0-4"
                fill="#ffce34"
                stroke="#c47312"
                strokeWidth="2"
              />
              <path d="M0-4Q1-14 12-13Q10-4 0-4" fill="#198e4a" />
              <circle cx="-6" r="3" fill="#fff9bc" />
            </g>
          )}
        </g>
      ))}
      <path d="M116 149V98H284V149Z" fill="#ffdd95" stroke="#ce7354" strokeWidth="3" />
      <path d="M115 99H285" stroke="#fff7d0" strokeWidth="12" strokeDasharray="14 7" />
      <path d="M158 149V108L200 76L242 108V149Z" fill="#fff6d3" />
      <path
        d="M151 111L200 73L249 111"
        fill="none"
        stroke="#ef384a"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <Apple x={200} y={95} scale={1.35} />
      <path d="M181 149V129A19 19 0 0 1 219 129V149" fill="#763756" stroke="#ffa62e" strokeWidth="5" />
      {[134, 265].map((x) => (
        <g key={x} transform={`translate(${x} 120)`}>
          <Apple x={0} y={0} scale={1.3} />
        </g>
      ))}
      <path d="M180 150H221L265 200H130Z" fill="#fdbe47" />
      <path d="M185 150H215L248 200H150Z" fill="#f64f59" />
      {[
        [100, 45],
        [230, 22],
        [166, 55],
        [305, 82],
        [67, 94],
        [248, 161],
        [333, 20],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={`translate(${x} ${y})`}
          fill="#fffdb2"
          stroke="#ffbd38"
          d="M0-11L3-3L10 0L3 3L0 11L-3 3L-10 0L-3-3Z"
        />
      ))}
    </g>
  );
}
function ExpandedFarm({ level }: { level: number }) {
  return (
    <>
      <g transform={level === 5 ? 'translate(4 18)' : 'translate(2 35) scale(.65)'}>
        <JuiceFactory />
      </g>
      {level >= 6 && (
        <g transform="translate(340 39) scale(.8)">
          <Balloon />
        </g>
      )}
      {level === 7 ? (
        <Palace />
      ) : (
        <Tree x={level === 6 ? 229 : 211} y={149} scale={level === 6 ? 1.11 : 0.88} />
      )}
      <g transform="translate(66 40) scale(.82)">
        <Stand />
      </g>
      {level === 6 && <Visitors />}
      {level === 7 && (
        <>
          <Tree x={102} y={164} scale={0.6} />
          <Tree x={290} y={174} scale={0.6} />
        </>
      )}
      <Tree x={43} y={172} scale={level === 5 ? 0.43 : 0.59} />
      {level === 5 && <Tree x={106} y={168} scale={0.32} />}
    </>
  );
}

export const FarmScene = memo(function FarmScene({ level, decor }: { level: number; decor?: Decor[] }) {
  const id = useId();
  return (
    <svg
      className="farm-scene"
      viewBox="0 0 400 200"
      role="img"
      aria-label={farmSteps[level].name + 'の風景'}
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={level === 7 ? '#9a7bea' : '#64cdfb'} />
          <stop offset=".65" stopColor={level === 7 ? '#ffdda3' : '#fff6c9'} />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill={`url(#${id})`} />
      <circle cx="325" cy="39" r="31" fill="#fffaad" stroke="#fff9ce" strokeWidth="6" />
      <path
        fill="#fff"
        opacity=".86"
        d="M8 47q0-11 18-11q11-33 41-11q21-8 30 9q14 0 18 13ZM225 31q0-9 9-10q11-22 30-3q25-1 25 13Z"
      />
      <path d="M0 95L72 58L116 81L202 24L286 87L363 63L400 78V154H0" fill="#76baad" />
      <path d="M155 55L202 24L242 54L213 45L203 50L187 43Z" fill="#efffff" />
      <path d="M0 82Q80 68 230 118Q330 65 400 81V200H0" fill="#62b65e" />
      <path d="M0 100Q80 89 183 122Q268 81 400 109V200H0" fill="#99d453" />
      <path d="M0 129Q202 98 400 140V200H0" fill="#cce562" />
      <path fill="#fce098" d="M234 115Q334 126 239 151T288 200H162Q98 158 230 138Q300 128 222 115" />
      {level >= 4 && (
        <>
          {level < 7 && (
            <g
              transform={
                level === 4
                  ? 'translate(60 57)'
                  : level === 5
                    ? 'translate(267 51) scale(.72)'
                    : 'translate(149 57) scale(.62)'
              }
            >
              <path d="M-17 57L-10 0H10L17 57Z" fill="#fff0cd" />
              <path d="M-15 0L0-21L15 0" fill="#bf3f39" />
              <rect x="-5" y="27" width="10" height="15" fill="#78634c" />
              <g className="mill-rotor">
                {[20, 110, 200, 290].map((r) => (
                  <g key={r} transform={`rotate(${r})`}>
                    <path d="M0 0V-43" stroke="#8a5136" strokeWidth="4" />
                    <path d="M0-14H10V-43H0" fill="white" stroke="#db995a" strokeWidth="1.5" />
                  </g>
                ))}
                <circle r="6" fill="#ff9d39" />
              </g>
            </g>
          )}
          {[14, 92, 125, 160, 195, 230, 259, 292, 331, 366, 398].map((x, i) => (
            <g key={i}>
              <Tree x={x} y={112 + (i % 2) * 5} scale={0.35} />
            </g>
          ))}
        </>
      )}
      <g stroke="#ffefc3" strokeWidth="5">
        <path d="M0 130L116 124M0 140L116 134M317 128L402 123M317 138L402 133" />
        {[12, 40, 68, 96, 323, 351, 379].map((x) => (
          <path key={x} d={`M${x} 118v29`} strokeLinecap="round" />
        ))}
      </g>
      {level >= 5 ? (
        <ExpandedFarm level={level} />
      ) : (
        <>
          {level > 2 && <Stand />}
          {level === 4 && (
            <>
              <Tree x={42} y={166} scale={0.59} />
              <Tree x={106} y={150} scale={0.63} />
            </>
          )}
          {level === 0 ? (
            <g transform="translate(188 159)">
              <ellipse rx="44" ry="9" fill="#855432" />
              <ellipse rx="38" ry="7" cy="-4" fill="#bc7e47" />
              <path d="M0 0Q-6-39 5-68" stroke="#82613d" strokeWidth="6" fill="none" />
              <path d="M0-27Q-34-19-38-50Q-3-53 0-27M0-41Q13-68 39-59Q33-30 0-41" fill="#248748" />
              <path
                d="M-1-27Q-13-42-38-50Q-4-55-1-27M0-41Q13-68 39-59Q12-54 0-41M4-53Q-18-66-8-85Q15-74 4-53"
                fill="#6fbe2d"
              />
            </g>
          ) : (
            <Tree x={level === 4 ? 180 : 154} y={166} scale={1.17} bloom={level === 1} />
          )}
          {level === 2 && <Tree x={303} y={149} scale={0.77} />}
        </>
      )}
      {level >= 2 && level < 7 && (
        <g transform="translate(234 170)">
          {[-14, 0, 14].map((x) => (
            <g key={x}>
              <Apple x={x} y={-12} />
            </g>
          ))}
          <Apple x={-6} y={-21} />
          <path d="M-26-8H26L21 10H-21Z" fill="#b86c37" stroke="#89452c" strokeWidth="2" />
          <path d="M-26-10H26M-23 0H23" stroke="#f5b458" strokeWidth="5" />
        </g>
      )}
      <path d="M0 160Q90 170 149 200H0ZM400 155Q340 178 260 200H400Z" fill="#7ec63c" />
      {[
        [23, 174],
        [71, 162],
        [122, 188],
        [360, 190],
        [310, 182],
        [50, 188],
        [380, 169],
        [100, 176],
      ].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-11 4L-4 6L-2 13L-11 9M1 12Q3-3 12 3" fill="#31954d" />
          <circle r="5" fill={i % 3 === 0 ? '#ff96ae' : 'white'} />
          <circle r="2.5" fill="#ffb12e" />
        </g>
      ))}
      {decor && <Decorations items={decor} />}
    </svg>
  );
});
