import { useEffect, useRef, useState } from "react";
import { winterScene } from "./winterScene";
import styles from "./Invitation.module.css";

import { invitationSound } from "./invitationSound";

// Mouth centre, smile width and tilt in each portrait's 140-unit square.
const smiles = [
  [67, 106, 34, -3], [70, 107, 38, 0], [66, 95, 32, 0], [70, 105, 31, 0],
  [70, 99, 39, 0], [71, 111, 37, -6], [70, 109, 34, 0],
  [67, 106, 38, -4], [70, 110, 34, 0], [66, 105, 38, 1], [70, 103, 36, 0],
  [72, 97, 35, -2], [71, 110, 34, 0], [70, 106, 38, 0],
];

// y on the quadratic garland between (0, 3) and (224, 3).
const wireY = x => 15 - 12 * ((x - 112) / 112) ** 2;

function Portrait({ src, index }) {
  const [x, y, width, tilt] = smiles[index];
  const anchor = 13 + (index % 7) * 33;
  const drop = 24 + (index * 5) % 4;
  const hat = [0, 3, 5, 8, 11, 13].includes(index);
  return (
    <g className={styles.portrait} transform={`translate(${anchor} ${wireY(anchor)})`}>
      <rect x="-14" width="28" height={drop + 15} fill="transparent" />
      <g className={styles.swing} style={{
        animationDuration: `${2.8 + (index * 7 % 9) / 6}s`,
        animationDelay: `-${index * 1.37}s`,
      }}>
        <path d={`M0 0V${drop - 16}`} stroke="#ffdb8c" strokeWidth=".8" />
        <g transform={`translate(0 ${drop})`}>
          <circle cy="-17" r="1.5" fill="none" stroke="#ffe690" strokeWidth=".7" />
          <rect x="-3.3" y="-17" width="6.6" height="4" rx=".8" fill="url(#brassCap)" />
            <g className={styles.face}>
              <circle cx=".45" cy="1.15" r="14.3" fill="#100e2c" opacity=".42" />
              <circle r="14.2" fill="url(#baubleRim)" />
              <circle r="13.05" fill="#fff2c8" />
              <image href={src} x="-11" y="-11" width="22" height="22" />
              <g transform="translate(-11 -11) scale(.157143)">
                <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${width / 36})`}>
                  <g className={styles.smile}>
                    <ellipse cx="-24" cy="-9" rx="8" ry="5" fill="#ff645e" opacity=".42" />
                    <ellipse cx="24" cy="-9" rx="8" ry="5" fill="#ff645e" opacity=".42" />
                    {/* Portrait 11 already has an open smile. */}
                    {index !== 10 && (
                      <>
                        <path d="M-19-5 Q0 0 19-5 Q14 10 0 10 T-19-5" fill="#70252b" />
                        <path d="M-15-3 Q0 0 15-3 Q11 3 0 3 T-15-3" fill="#fff9e8" />
                        <path d="M-8 6 Q0 2 8 6 Q0 10-8 6" fill="#f68178" />
                      </>
                    )}
                  </g>
                </g>
              </g>
              <g pointerEvents="none" transform="scale(1.12)">
                <circle r="11.65" fill="url(#glassDepth)" />
                <path d="M-10.4-2.5A10.7 10.7 0 0 1-3-10.3" stroke="#fff" strokeWidth=".8" strokeLinecap="round" opacity=".85" fill="none" />
                <ellipse cx="-5.6" cy="-7.2" rx="3" ry="1.15" transform="rotate(-34 -5.6 -7.2)" fill="white" opacity=".64" />
                <circle cx="-8.8" cy="-3.4" r=".85" fill="white" opacity=".9" />
                <path d="M4.3 10Q9 8.3 10.3 3.4" stroke="#fff4cb" strokeWidth=".55" strokeLinecap="round" opacity=".86" fill="none" />
              </g>
              {hat && (
                <g transform={`rotate(${index % 2 ? 14 : -14} 0 -6)`}>
                  <path fill="#a91836" d="M-9-7v-4h2v-3h3v-2h10v2h3v5H6v2Z" />
                  <path fill="#ff4947" d="M-7-9v-3h3v-2h8v2H2v3Z" />
                  <path fill="#fff7df" d="M-10-9H8v3h-18ZM7-12h4v4H7Z" />
                  <path fill="#d1e5f5" d="M-10-6H8v1h-18Z" />
                </g>
              )}
            </g>
        </g>
      </g>
    </g>
  );
}

const lights = ["#ffbd4a", "#ff6a61", "#8affe3", "#ffedaa"];

function PortraitRow({ portraits, start }) {
  return (
    <svg className={styles.portraits} viewBox="0 0 224 56" aria-hidden="true">
      <path d="M0 3Q112 27 224 3" fill="none" stroke="#dbad64" strokeWidth=".9" />
      {Array.from({ length: 22 }, (_, i) => {
        const x = (i + 1) * 224 / 23;
        const color = lights[(start + i) % lights.length];
        return (
          <g key={i} transform={`translate(${x} ${wireY(x)})`}>
            <g className={styles.bulb} style={{ animationDelay: `-${i * .41}s` }}>
              <circle r="3.3" fill={color} opacity=".2" />
              <circle r="1.65" fill={color} />
              <circle r=".65" fill="white" />
            </g>
          </g>
        );
      })}
      {portraits.slice(start, start + 7).map((src, i) => (
        <Portrait key={src} src={src} index={start + i} />
      ))}
    </svg>
  );
}

function Envelope({ preview }) {
  return (
    <svg className={styles.envelope} viewBox="0 0 200 128" aria-hidden="true">
      <defs>
        <linearGradient id="brassCap">
          <stop stopColor="#95501c" />
          <stop offset=".28" stopColor="#fff7b5" />
          <stop offset=".55" stopColor="#ffc44f" />
          <stop offset="1" stopColor="#8e471b" />
        </linearGradient>
        <linearGradient id="baubleRim" x2=".6" y2="1">
          <stop stopColor="#fffbd2" />
          <stop offset=".27" stopColor="#ffe698" />
          <stop offset=".52" stopColor="#bd7226" />
          <stop offset=".72" stopColor="#ffcf60" />
          <stop offset="1" stopColor="#914316" />
        </linearGradient>
        <radialGradient id="glassDepth" cx=".5" cy=".5" r=".5" fx=".37" fy=".33">
          <stop offset=".42" stopColor="#fff" stopOpacity="0" />
          <stop offset=".72" stopColor="#65304a" stopOpacity=".04" />
          <stop offset=".94" stopColor="#321839" stopOpacity=".43" />
          <stop offset="1" stopColor="#ffdb80" stopOpacity=".38" />
        </radialGradient>
        <linearGradient id="ruby" x2="0" y2="1">
          <stop stopColor="#ff6557" />
          <stop offset=".45" stopColor="#dc283e" />
          <stop offset="1" stopColor="#a71037" />
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2=".4" y2="1">
          <stop stopColor="#fff9c5" />
          <stop offset=".45" stopColor="#ffc656" />
          <stop offset=".7" stopColor="#ec912e" />
          <stop offset="1" stopColor="#ffe994" />
        </linearGradient>
        <path id="lid" d="M2 3H198L105 73Q100 77 95 73Z" />
        <path id="spark" d="M0-7 1.6-1.6 6 0 1.6 1.6 0 7-1.6 1.6-6 0-1.6-1.6Z" />
        <g id="holly">
          <path d="M0 0Q-8-9-19-8Q-18-17-30-22Q-18-22-16-29Q-10-20-3-22Q-5-13 0 0Z" fill="#12715b" stroke="#073946" />
          <path d="M-27-21Q-12-17 0 0Q-9-9-19-8Q-18-17-27-21" fill="#38b484" />
          <path d="M-24-20L-6-7M-17-15V-20M-13-12L-17-12" fill="none" stroke="#97d690" />
        </g>
        <g id="sprig">
          <use href="#holly" transform="rotate(-38)" />
          <use href="#holly" />
          {[[0,-11],[-9,-6],[-1,-3]].map(([x,y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <circle r="5" fill="url(#ruby)" stroke="#7b1630" />
              <circle cx="-1.5" cy="-1.5" r="1.3" fill="#ffb575" />
            </g>
          ))}
        </g>
      </defs>
      <g className={styles.paperPocket}>
      <rect x="1" y="2" width="198" height="125" rx="4" fill="#731337" stroke="#480e30" strokeWidth="2" />
      {/* The inside of the flap unfolds behind the insert. */}
      <use href="#lid" className={styles.inside} fill="#971434" stroke="#ffbd64" strokeWidth="2" />
      </g>
      <g className={styles.letter}>
        <rect x="12" y="9" width="176" height="115" rx="3" fill="#fff4d6" />
        <rect x="16" y="13" width="168" height="107" rx="2" fill="none" stroke="#d29946" />
        <text x="100" y="32" textAnchor="middle" fontFamily="Georgia, serif" fontSize="12" fontWeight="bold" fill="#982139">Шинэ жилийн урилга</text>
        <path d="M47 40H91M109 40H153" stroke="#d29946" />
        <use href="#spark" x="100" y="40" fill="#d29946" />
        <g fill="none" stroke="#86513b" strokeWidth="1.2" strokeLinecap="round" opacity=".8">
          {[8, 9].map((words, row) => (
            <g key={row} transform={`translate(${row === 0 ? 35 : 29} ${51 + row * 8})`}>
              {Array.from({ length: words }, (_, column) => (
                <path key={column} transform={`translate(${column * 16} 0)`}
                  d={[
                    "M0 0q7-8 3 0t5-2q-1 4 6 1",
                    "M0 0q5-5 3 0q0 2 5-4t1 3q-2 3 5 0",
                    "M0 0q3-6 4-1t4 0q6-4 1 3t5-4",
                  ][(column + row) % 3]} />
              ))}
            </g>
          ))}
          <path d="M146 108q14-16 8-3t8-2q-5 8 11 0M146 113l28-4" stroke="#a32736" />
        </g>
        <g className={styles.picture}>
          <rect x="58" y="64" width="84" height="52" rx="1" fill="#b87537" />
          {preview && <image href={preview} x="60" y="66" width="80" height="48.333" />}
        </g>
      </g>
      <g className={styles.paperPocket}>
      <path d="M2 4L100 75L198 4V124H2Z" fill="url(#ruby)" stroke="#ef684d" strokeWidth="1.5" />
      <path d="M2 122L98 55H102L198 122V125H2Z" fill="url(#ruby)" stroke="#941638" strokeWidth="2" />
      <path d="M7 11V119H193V11M8 118L100 55L192 118" fill="none" stroke="url(#gold)" strokeWidth="1.4" />
      <path d="M12 94V114H42M158 114H188V94" fill="none" stroke="#ffd278" />
      <g className={styles.front}>
        <use href="#lid" y="5" fill="#800b2f" opacity=".65" />
        <use href="#lid" fill="url(#ruby)" stroke="#ffb764" strokeWidth="2" strokeLinejoin="round" />
        <path d="M16 8H184L100 69Z" stroke="#ffd582" strokeWidth="1.2" fill="none" />
        <path d="M64 16H90M110 16H136" stroke="#ffb958" />
        <use href="#spark" x="100" y="16" fill="#fff0af" />
      </g>
      <g className={styles.seal}>
        <use href="#sprig" transform="translate(83 69)" />
        <use href="#sprig" transform="translate(117 69) scale(-1 1)" />
        <circle cx="100" cy="71" r="24" fill="#78112e" />
        <circle cx="100" cy="68" r="24" fill="url(#gold)" stroke="#b85a25" />
        <circle cx="100" cy="68" r="19.5" fill="#a71535" stroke="#fff1a7" strokeWidth="1.5" />
        <circle cx="100" cy="68" r="17.5" fill="url(#ruby)" stroke="#84122a" />
        {Array.from({length: 6}, (_, i) => (
          <path key={i} transform={`translate(100 68) rotate(${i * 60})`}
            d="M0 0V-14M-4-10L0-6L4-10" stroke="#fff2b2" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        ))}
      </g>
      <circle className={styles.pulse} cx="100" cy="68" r="24" fill="none" stroke="#fff4bf" strokeWidth="1.6" />
      <g className={styles.glints} fill="#fff4b3">
        <use href="#spark" x="-7" y="17" />
        <use href="#spark" x="186" y="115" />
        <use href="#spark" x="213" y="75" />
        <use href="#spark" x="19" y="-10" />
      </g>
      </g>
    </svg>
  );
}

export default function Invitation({ assets, onOpen, portraits }) {
  const background = useRef(null);
  const sound = useRef(null);
  const [muted, setMuted] = useState(false);
  const [preview, setPreview] = useState(null);
  const [opening, setOpening] = useState(false);
  const failed = assets === "error";
  const waiting = opening && assets === "loading";
  const revealing = opening && assets === "ready";

  useEffect(() => () => sound.current?.close(), []);
  useEffect(() => {
    if (!revealing) return;
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 580;
    const context = canvas.getContext("2d");
    // The journey uses the same renderer, beginning at exactly this frame.
    window.c = context;
    window.box = (x, y, w, h, color) => {
      context.fillStyle = color;
      context.fillRect(x, y, w, h);
    };
    window.interior(0, 0);
    setPreview(canvas.toDataURL());
    sound.current?.play();
  }, [revealing]);

  function open() {
    if (failed) return window.location.reload();
    try {
      sound.current = invitationSound();
      sound.current?.mute(muted);
    } catch { /* Opening still works when audio is unavailable. */ }
    setOpening(true);
  }

  useEffect(() => winterScene(background.current), []);

  return (
    <main className={styles.invitation} data-opening={revealing}>
      <canvas ref={background} className={styles.scene} aria-hidden="true" />
      <PortraitRow portraits={portraits} start={0} />
      <button
        type="button"
        className={styles.open}
        aria-label={failed ? "Дахин ачаалах" : waiting ? "Ачаалж байна" : "Урилгыг нээх"}
        disabled={opening && !failed}
        onClick={open}
      >
        <Envelope preview={preview} />
        {revealing && <span className={styles.dust} aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => (
            <i key={i} style={{ transform: `rotate(${i * 15}deg)`, "--reach": `${54 + i * 37 % 52}px` }} />
          ))}
        </span>}
        {!opening && !failed && (
          <svg className={styles.tap} viewBox="0 0 40 46" aria-hidden="true">
            <path d="M14 25V6a3.5 3.5 0 0 1 7 0v12a3.5 3.5 0 0 1 7 0v2a3.5 3.5 0 0 1 6 2c3-1 5 1 5 4v6c0 5-4 8-4 12H15c0-4-6-10-11-17-3-5 1-8 5-6z"
              fill="#fff9e2" stroke="#572034" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        )}
        {(waiting || failed) && <span className={styles.status} role="status">
          {failed ? "Дахин ачаалах" : "Ачаалж байна…"}
        </span>}
      </button>
      <PortraitRow portraits={portraits} start={7} />
      <button type="button" className={styles.sound} aria-label="Урилгын дуу"
        aria-pressed={!muted} onClick={() => {
          sound.current?.mute(!muted);
          setMuted(!muted);
        }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M3 9h4l5-4v14l-5-4H3Z" />
          <path d={muted ? "M16 9l6 6m0-6-6 6" : "M16 9q3 3 0 6M19 5q7 7 0 14"} />
        </svg>
      </button>
      {revealing && (
        <div className={styles.reveal} onAnimationEnd={onOpen} aria-hidden="true" />
      )}
    </main>
  );
}
