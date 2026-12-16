import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { winterScene } from "./winterScene";
import styles from "./Invitation.module.css";

import { activities, activityArt, dressCode, times } from "./Schedule";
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

function PortraitRow({ portraits, start, ...position }) {
  return (
    <svg className={styles.portraits} viewBox="0 0 224 56" aria-hidden="true" {...position}>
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
      {portraits.slice(start, start + 7).map((image, i) => (
        <Portrait key={image.src} src={image.src} index={start + i} />
      ))}
    </svg>
  );
}

// Both sides of the handoff use the same tilted, viewport-filling office.
export function officeZoom(bounds) {
  const dx = innerWidth / 2 - bounds.left - bounds.width / 2;
  const dy = innerHeight / 2 - bounds.top - bounds.height / 2;
  const width = Math.max(innerWidth * 1.288, innerHeight * 2.12);
  return `translate(${dx}px, ${dy}px) rotate(-12deg) scale(${width / bounds.width})`;
}

function ProgramLetter({ onOpen, preview, envelope }) {
  const paper = useRef(null);
  const letter = useRef(null);
  const [unfolded, setUnfolded] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [entering, setEntering] = useState(false);

  useLayoutEffect(() => {
    if (!unfolded) return;
    const container = letter.current;
    const sheet = paper.current;
    let contentEnd = 0;
    const update = () => setShowHint(container.scrollTop + container.clientHeight < contentEnd - 1);
    const observer = new ResizeObserver(() => {
      // Only prompt when some content is hidden, excluding the paper's bottom margin.
      const top = parseFloat(getComputedStyle(container).paddingTop);
      const bottom = parseFloat(getComputedStyle(sheet).paddingBottom);
      contentEnd = top + sheet.offsetHeight - bottom;
      update();
    });
    observer.observe(container);
    observer.observe(sheet);
    container.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      container.removeEventListener("scroll", update);
    };
  }, [unfolded]);

  function scrollDown() {
    const container = letter.current;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  useLayoutEffect(() => {
    const sheet = paper.current;
    if (!sheet.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setUnfolded(true);
      return;
    }

    const pocket = envelope.current.getBoundingClientRect();
    const page = sheet.getBoundingClientRect();
    const dx = pocket.left + pocket.width / 2 - page.left - page.width / 2;
    const dy = pocket.top + pocket.height / 2 - page.top - page.height / 2;
    // Match the pocket's 200 × 128 viewBox and its V-shaped front edge.
    const unit = pocket.width / 200;
    const scale = 176 * unit / page.width;
    const angle = 12 * Math.PI / 180;
    const tiltedHeight = page.height * Math.cos(angle) + page.width * Math.sin(angle);
    const liftedScale = Math.min(scale, (innerHeight - 88 * unit - 24) / tiltedHeight);
    const lift = (y, size) =>
      `translate(${dx}px, ${dy}px) rotate(-12deg) translateY(${y}px) scale(${size})`;
    const start = page.height * scale / 2 - 55 * unit;
    // Keep the lower part behind the envelope until the pocket drops.
    const pocketClip = (y, size) => {
      const center = page.height / 2 + (29 * unit - y) / size;
      const side = center - page.width * .6 * (71 / 98);
      return `polygon(-10% -10%, 110% -10%, 110% ${side}px, 50% ${center}px, -10% ${side}px)`;
    };
    const midway = -30 * unit;
    const clear = "polygon(-10% -10%, 110% -10%, 110% 110%, 50% 110%, -10% 110%)";
    const animation = sheet.animate([
      { transform: lift(start, scale), clipPath: pocketClip(start, scale), easing: "ease-in" },
      { offset: .32, transform: lift(midway, liftedScale), clipPath: pocketClip(midway, liftedScale), easing: "ease-out" },
      { offset: .51, transform: lift(-44 * unit, liftedScale), clipPath: clear, easing: "ease-in-out" },
      { offset: .68, transform: lift(-22 * unit, liftedScale), clipPath: clear, easing: "cubic-bezier(.2,.7,.25,1)" },
      { transform: "translate(0px, 0px) rotate(0deg) translateY(0px) scale(1)", clipPath: clear },
    ], { delay: 310, duration: 1330, fill: "backwards" });
    animation.onfinish = () => setUnfolded(true);
    return () => animation.cancel();
  }, [envelope]);

  useEffect(() => {
    if (!entering) return;
    const sheet = paper.current;
    const image = sheet.querySelector("img");
    if (!image || !sheet.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onOpen();
      return;
    }
    const bounds = image.getBoundingClientRect();
    const page = sheet.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2 - page.left;
    const y = bounds.top + bounds.height / 2 - page.top;
    sheet.style.transformOrigin = `${x}px ${y}px`;
    const zoom = sheet.animate([
      { transform: "translate(0,0) rotate(0deg) scale(1)" },
      { transform: officeZoom(bounds) },
    ], { duration: 850, easing: "cubic-bezier(.52,0,.42,1)", fill: "forwards" });
    zoom.onfinish = onOpen;
    return () => zoom.cancel();
  }, [entering, onOpen]);

  return (
    <section ref={letter} className={styles.programLetter} data-entering={entering} aria-labelledby="letter-heading">
      {showHint && !entering && (
        <button type="button" className={styles.scrollHint} onClick={scrollDown} aria-label="Захианы төгсгөл рүү гүйлгэх">
          <svg width="23" height="23" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="m3 3 6 5 6-5M3 9l6 5 6-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
      <div ref={paper} className={styles.paper}>
        <h1 id="letter-heading">Шинэ жилийн урилга</h1>
        <div className={styles.divider} aria-hidden="true">✦</div>
        <p className={styles.message}>
          Нэгэн зорилгын төлөө сэтгэл, зүтгэлээ нэгтгэн, амжилт бүтээлийн түүхийг хамтдаа бичилцэж буй эрхэм таныг{" "}
          <strong>“ОРАНЖ ПЛАНЕТ” компанийн анхны шинэ жилийн баярын цэнгүүнд</strong>{" "}
          хүрэлцэн ирж, баярын үдшийг улам гэрэлтүүлэхийг хүсэж байна.
        </p>
        <h2 className={styles.divider}>Хэзээ</h2>
        <time className={styles.eventDate} dateTime="2026-12-22">
          <strong>2026</strong> оны <strong>12</strong> дугаар сарын <strong>22</strong>-ны өдөр<br />
          <strong>Мягмар</strong> гараг
        </time>
        <h2 className={styles.divider}>Хөтөлбөр</h2>
        <ol>
          {activityArt.map((Art, index) => (
            <li key={activities[index]}>
              <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true"><Art /></svg>
              <strong>
                {activities[index]}
                {index === 2 && <small>{dressCode}</small>}
              </strong>
              <span>{times[index]}</span>
            </li>
          ))}
        </ol>
        <button type="button" disabled={entering} onClick={() => setEntering(true)} aria-label="Оффис руу орох">
          {preview && <img src={preview} width="960" height="580" alt="" />}
          <svg className={styles.rays} viewBox="-130 -78 260 156" preserveAspectRatio="none" aria-hidden="true">
            {["1 1", "-1 1", "1 -1", "-1 -1"].map(scale => (
              <path key={scale} transform={`scale(${scale})`} d="
                M17 87 L20 104 L22 87 Z M49 87 L59 110 L55 87 Z
                M84 87 L96 102 L90 87 Z M119 87 L145 108 L126 86 Z
                M139 64 L166 79 L140 58 Z M139 40 L156 43 L139 35 Z
                M139 15 L171 15 L139 9 Z" />
            ))}
          </svg>
          <TapHand />
        </button>
      </div>
    </section>
  );
}

function LetterInsert() {
  return (
    <g>
      <defs>
        <linearGradient id="stationery" x2="0" y2="1">
          <stop stopColor="#fffef4" />
          <stop offset=".6" stopColor="#fff0c8" />
          <stop offset="1" stopColor="#e4ba80" />
        </linearGradient>
      </defs>
      <use href="#lid" transform="translate(0 6) scale(1 -.69)" fill="#a31c37" stroke="#ffcb70" strokeWidth="2" />
      <path d="M12 2L100-40 188 2" fill="#79122c" stroke="#eeb162" strokeWidth="1" />
      <g transform="translate(0 17)">
        <rect x="12" y="-30" width="176" height="100" rx="3" fill="url(#stationery)" stroke="#ffda84" strokeWidth="1.3" />
        <rect x="16" y="-26" width="168" height="92" rx="1" fill="none" stroke="#c7893c" strokeWidth=".7" />
        <path d="M19-17v-6h7m148 0h7v6M62 5h30m16 0h30" fill="none" stroke="#ca8c39" />
        <use href="#spark" transform="translate(100 5) scale(.7)" fill="#c7893c" />
        <text x="100" y="-5" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold"
          fontSize="14" fill="#982139" textLength="144" lengthAdjust="spacingAndGlyphs">Шинэ жилийн урилга</text>
      </g>
    </g>
  );
}

function Envelope({ opened = false, ...position }) {
  return (
    <svg className={styles.envelope} viewBox={opened ? "0 -60 200 164" : "0 0 200 128"} aria-hidden="true" {...position}>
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
      <g className={styles.paperPocket} transform={opened ? "scale(1 .8)" : undefined}>
      <rect x="1" y="2" width="198" height="125" rx="4" fill="#731337" stroke="#480e30" strokeWidth="2" />
      {/* The inside of the flap unfolds behind the insert. */}
      {!opened && <use href="#lid" className={styles.inside} fill="#971434" stroke="#ffbd64" strokeWidth="2" />}
      </g>
      {opened && <LetterInsert />}
      <g className={styles.paperPocket}>
      <g transform={opened ? "scale(1 .8)" : undefined}>
      <path d="M2 4L100 75L198 4V124H2Z" fill="url(#ruby)" stroke="#ef684d" strokeWidth="1.5" />
      <path d="M2 122L98 55H102L198 122V125H2Z" fill="url(#ruby)" stroke="#941638" strokeWidth="2" />
      <path d="M7 11V119H193V11M8 118L100 55L192 118" fill="none" stroke="url(#gold)" strokeWidth="1.4" />
      <path d="M12 94V114H42M158 114H188V94" fill="none" stroke="#ffd278" />
      </g>
      {!opened && <g className={styles.front}>
        <use href="#lid" y="5" fill="#800b2f" opacity=".65" />
        <use href="#lid" fill="url(#ruby)" stroke="#ffb764" strokeWidth="2" strokeLinejoin="round" />
        <path d="M16 8H184L100 69Z" stroke="#ffd582" strokeWidth="1.2" fill="none" />
        <path d="M64 16H90M110 16H136" stroke="#ffb958" />
        <use href="#spark" x="100" y="16" fill="#fff0af" />
      </g>}
      <g className={styles.seal} transform={opened ? "translate(14 4) scale(.86)" : undefined}>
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
      {!opened && <circle className={styles.pulse} cx="100" cy="68" r="24" fill="none" stroke="#fff4bf" strokeWidth="1.6" />}
      <g className={styles.glints} fill="#fff4b3">
        <use href="#spark" x="-7" y="17" />
        <use href="#spark" x="186" y={opened ? 91 : 115} />
        <use href="#spark" x="213" y="75" />
        <use href="#spark" x="19" y={opened ? -28 : -10} />
      </g>
      </g>
    </svg>
  );
}

async function createPostcard(artwork, portraits) {
  const landscape = window.innerWidth > window.innerHeight;
  const width = landscape ? 3840 : 2160;
  const height = landscape ? 2160 : 3840;
  const svg = artwork.cloneNode(true);
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.setAttribute("viewBox", landscape ? "-384 -216 768 432" : "-135 -240 270 480");
  svg.querySelectorAll(`.${styles.smile}`).forEach(node => node.remove());

  // A standalone SVG needs its own copy of each already decoded portrait.
  const tile = document.createElement("canvas");
  tile.width = tile.height = 256;
  const brush = tile.getContext("2d");
  brush.imageSmoothingQuality = "high";
  svg.querySelectorAll("image").forEach((node, index) => {
    brush.clearRect(0, 0, tile.width, tile.height);
    brush.drawImage(portraits[index], 0, 0, tile.width, tile.height);
    node.setAttribute("href", tile.toDataURL());
  });
  const foreground = new Image();
  foreground.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  await foreground.decode();

  const sky = document.createElement("canvas");
  sky.width = width;
  sky.height = height;
  winterScene(sky, 4.1);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sky, 0, 0, width, height);
  ctx.drawImage(foreground, 0, 0);
  const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
  if (!png) throw new Error("PNG export failed");
  return png;
}

export function Postcard({ portraits, visible, dismiss }) {
  const dialog = useRef(null);
  const artwork = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    if (!visible) return;
    const modal = dialog.current;
    modal.showModal();
    return () => modal.close();
  }, [visible]);

  useEffect(() => {
    let cancelled = false;
    let url;
    createPostcard(artwork.current, portraits).then(png => {
      if (cancelled) return;
      url = URL.createObjectURL(png);
      setPhoto(url);
    }).catch(error => {
      if (!cancelled) {
        console.error(error);
        setFailed(true);
      }
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [portraits]);

  return (
    <dialog ref={dialog} className="postcard" aria-label="Дурсгалын зураг" onCancel={dismiss}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div hidden>
        <svg ref={artwork}>
          <PortraitRow portraits={portraits} start={0} x="-120" y="-143" width="240" height="60" overflow="visible" />
          <g transform="translate(0 -10) rotate(-9)">
            <Envelope opened x="-94" y="-77" width="188" height="154.16" overflow="visible" />
          </g>
          <PortraitRow portraits={portraits} start={7} x="-120" y="80" width="240" height="60" overflow="visible" />
        </svg>
      </div>
      <div className="photo-print">
        <button className="photo-close" type="button" aria-label="Хаах" onClick={dismiss}>
          <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 4l12 12M4 16 16 4" />
          </svg>
        </button>
        {photo ? (
          <>
            <img src={photo} alt="Багийн 14 хөргийн дунд нээлттэй дугтуйнаас “Шинэ жилийн урилга” гэсэн гарчиг цухуйна." />
            <a className="photo-save" href={photo} download="Orange-Planet-2026-12-22.png">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
              </svg>
              Хадгалах
            </a>
          </>
        ) : (
          <p role="status">{failed ? "Зураг үүсгэж чадсангүй." : "Зургийг бэлдэж байна…"}</p>
        )}
      </div>
    </dialog>
  );
}

export function TapHand({ taxi = false }) {
  return (
    <svg className={taxi ? styles.taxiTap : styles.tap} viewBox="0 0 40 46" aria-hidden="true">
      <path d="M14 25V6a3.5 3.5 0 0 1 7 0v12a3.5 3.5 0 0 1 7 0v2a3.5 3.5 0 0 1 6 2c3-1 5 1 5 4v6c0 5-4 8-4 12H15c0-4-6-10-11-17-3-5 1-8 5-6z"
        fill="#fff9e2" stroke="#572034" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export default function Invitation({ assets, onOpen, closing, onClosed, portraits, sound, muted, setMuted }) {
  const background = useRef(null);
  const envelope = useRef(null);
  const [preview, setPreview] = useState(null);
  const [opening, setOpening] = useState(false);
  const failed = assets === "error";
  const waiting = opening && assets === "loading";
  const revealing = closing || (opening && assets === "ready");

  const returning = useRef(closing);
  useLayoutEffect(() => {
    if (!closing) {
      if (returning.current) envelope.current.focus({ preventScroll: true });
      returning.current = false;
      return;
    }
    const root = envelope.current.closest("main");
    // Rewind the letter, flap and seal together, leaving looping effects alone.
    const animations = root.getAnimations?.({ subtree: true }).filter(animation =>
      Number.isFinite(animation.effect.getComputedTiming().endTime)
    );
    if (!animations?.length || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClosed();
      return;
    }
    const end = Math.max(...animations.map(animation => animation.effect.getComputedTiming().endTime));
    for (const animation of animations) {
      const duration = animation.effect.getComputedTiming().endTime;
      animation.effect.updateTiming({ endDelay: end - duration, fill: "both" });
      animation.playbackRate = -1.6;
      animation.currentTime = end;
      animation.play();
    }
    animations[0].onfinish = onClosed;
    return () => { animations[0].onfinish = null; };
  }, [closing, onClosed]);

  useEffect(() => {
    if (!revealing) return;
    sound.current?.play();
    // A still of the office before the first arrival. Journey starts on click.
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 580;
    const context = canvas.getContext("2d");
    window.c = context;
    window.box = (x, y, width, height, color) => {
      context.fillStyle = color;
      context.fillRect(x, y, width, height);
    };
    window.interior(0, 0);
    setPreview(canvas.toDataURL());
  }, [revealing, sound]);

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
    <main className={styles.invitation} data-opening={revealing} inert={closing}>
      <canvas ref={background} className={styles.scene} aria-hidden="true" />
      <PortraitRow portraits={portraits} start={0} />
      <button
        type="button"
        ref={envelope}
        className={styles.open}
        aria-label={failed ? "Дахин ачаалах" : waiting ? "Ачаалж байна" : "Урилгыг нээх"}
        disabled={closing || (opening && !failed)}
        onClick={open}
      >
        <Envelope />
        {revealing && <span className={styles.dust} aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => (
            <i key={i} style={{ transform: `rotate(${i * 15}deg)`, "--reach": `${54 + i * 37 % 52}px` }} />
          ))}
        </span>}
        {!revealing && !opening && !failed && (
          <TapHand />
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
      {revealing && <ProgramLetter envelope={envelope} onOpen={onOpen} preview={preview} />}
    </main>
  );
}
