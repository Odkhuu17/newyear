import { useEffect, useRef, useState } from "react";
import { winterScene } from "./winterScene";
import styles from "./Invitation.module.css";

function Envelope() {
  return (
    <svg className={styles.envelope} viewBox="0 0 200 128" aria-hidden="true">
      <defs>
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
      <rect x="1" y="2" width="198" height="125" rx="4" fill="#731337" stroke="#480e30" strokeWidth="2" />
      {/* The inside of the flap unfolds behind the insert. */}
      <use href="#lid" className={styles.inside} fill="#971434" stroke="#ffbd64" strokeWidth="2" />
      <g className={styles.letter}>
        <rect x="12" y="9" width="176" height="115" rx="3" fill="#fff4d6" />
        <rect x="16" y="13" width="168" height="107" rx="2" fill="none" stroke="#d29946" />
        <text x="100" y="40" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14" fontWeight="bold" fill="#982139">Цаст хотын үдэш</text>
        <path d="M55 53H92M108 53H145" stroke="#d29946" />
        <use href="#spark" x="100" y="53" fill="#d29946" />
      </g>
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
      <g className={styles.glints} fill="#fff4b3">
        <use href="#spark" x="-7" y="17" />
        <use href="#spark" x="186" y="115" />
        <use href="#spark" x="213" y="75" />
        <use href="#spark" x="19" y="-10" />
      </g>
    </svg>
  );
}

export default function Invitation({ assets, onOpen }) {
  const background = useRef(null);
  const [opening, setOpening] = useState(false);
  const failed = assets === "error";
  const waiting = opening && assets === "loading";
  const revealing = opening && assets === "ready";

  useEffect(() => winterScene(background.current), []);

  return (
    <main className={styles.invitation} data-opening={revealing}>
      <canvas ref={background} className={styles.scene} aria-hidden="true" />
      <div className={styles.heading}>
        <div className={styles.year}>2027</div>
        <h1>Шинэ жилийн урилга</h1>
      </div>
      <button
        type="button"
        className={styles.open}
        disabled={opening && !failed}
        onClick={() => failed ? window.location.reload() : setOpening(true)}
      >
        <Envelope />
        <span className={styles.label} aria-live="polite">
          {failed ? "Дахин ачаалах" : waiting ? "Ачаалж байна…" : "Дугтуйг нээх"}
        </span>
      </button>
      {revealing && (
        <div className={styles.reveal} onAnimationEnd={onOpen} aria-hidden="true" />
      )}
    </main>
  );
}
