"use client";

import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import Schedule, { activities } from "./Schedule";
import Keepsake from "./Keepsake";
import Invitation, { TapHand, officeZoom } from "./Invitation";

import photo01 from "../public/team-01-pixel.png";
import photo02 from "../public/team-02-pixel.png";
import photo03 from "../public/team-03-pixel.png";
import photo04 from "../public/team-04-pixel.png";
import photo05 from "../public/team-05-pixel.png";
import photo06 from "../public/team-06-pixel.png";
import photo07 from "../public/team-07-pixel.png";
import photo08 from "../public/team-08-pixel.png";
import photo09 from "../public/team-09-pixel.png";
import photo10 from "../public/team-10-pixel.png";
import photo11 from "../public/team-11-pixel.png";
import photo12 from "../public/team-12-pixel.png";
import photo13 from "../public/team-13-pixel.png";
import photo14 from "../public/team-14-pixel.png";

// Static imports give each new portrait a content-specific URL.
const photos = [photo01.src, photo02.src, photo03.src, photo04.src, photo05.src, photo06.src, photo07.src, photo08.src, photo09.src, photo10.src, photo11.src, photo12.src, photo13.src, photo14.src];

const officeName = "Z Business Center";

let interiorsLoader;

async function loadPortrait(number) {
  const src = photos[number - 1];
  const { props } = getImageProps({ src, width: 64, height: 64, alt: "" });
  const image = new Image();
  image.src = props.src;
  try {
    await image.decode();
  } catch {
    // Keep the local PNG usable if the image optimizer is unavailable.
    image.src = src;
    await image.decode();
  }
  return image;
}

function loadInteriors() {
  if (typeof window === "undefined") return Promise.resolve();
  if (typeof window.interior === "function") return Promise.resolve();
  if (interiorsLoader) return interiorsLoader;

  interiorsLoader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/interiors.js";
    script.async = true;
    script.dataset.newYearInteriors = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Interior scene could not be loaded."));
    document.head.appendChild(script);
  });

  return interiorsLoader;
}

export default function NewYearExperience() {
  const [assets, setAssets] = useState("loading");
  const [portraits, setPortraits] = useState([]);
  const sound = useRef(null);
  const [muted, setMuted] = useState(false);
  useEffect(() => () => sound.current?.close(), []);
  const audioProps = { sound, muted, setMuted };
  const [screen, setScreen] = useState("invitation");

  useEffect(() => {
    let active = true;
    const sources = [];
    loadInteriors()
      .then(() => active && window.preparePortraits(async (number) => {
        const image = await loadPortrait(number);
        sources[number - 1] = image.src;
        return image;
      }))
      .then(() => {
        if (!active) return;
        setPortraits(sources);
        setAssets("ready");
      })
      .catch((error) => {
        console.error(error);
        if (active) setAssets("error");
      });
    return () => { active = false; };
  }, []);

  function restart() {
    sound.current?.close();
    sound.current = null;
    setScreen("closing");
  }

  return screen === "journey"
    ? <Journey {...audioProps} onRestart={restart} />
    : <Invitation {...audioProps} portraits={portraits} assets={assets}
        closing={screen === "closing"} onClosed={() => setScreen("invitation")}
        onOpen={() => setScreen("journey")} />;
}

function Journey({sound, muted, setMuted, onRestart}) {
  const [active, setActive] = useState(0);
  const [travelling, setTravelling] = useState(false);
  const [gift, setGift] = useState(false);
  const giftRef = useRef(null);
  const taxiRef = useRef(null);
  const hoveredVan = useRef(-1);
  const canvasRef = useRef(null);
  const borderRef = useRef(null);
  const stopRefs = useRef([]);
  const convoyRef = useRef(null);
  useLayoutEffect(() => {
    let animationFrame;
    const setup = () => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !context) return;

      window.c = context;
      window.box = (x, y, width, height, color) => {
        context.fillStyle = color;
        context.fillRect(x, y, width, height);
      };

      const buttons = stopRefs.current.filter(Boolean);
      const border = borderRef.current;
      const resize = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        // Follow the canvas's 10px corners with the stroke inset by 2px.
        border.setAttribute("d", `M${width / 2} 2 H${width - 10} a8 8 0 0 1 8 8
          V${height - 10} a8 8 0 0 1 -8 8 H10 a8 8 0 0 1 -8 -8
          V10 a8 8 0 0 1 8 -8 Z`);
      });
      resize.observe(border.ownerSVGElement);
      function showProgress(progress) {
        border.style.strokeDashoffset = 1 - progress;
        border.style.stroke = progress === 1 ? "#65ffb2" : "#ffca24";
      }
      const audio = sound.current;
      let entered = performance.now();
      let room = 0;
      let target = 0;
      let started = 0;

      const convoy = convoyRef.current;
      const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
      const visited = new Set();
      const updateUi = () => {
        const busy = room !== target;
        if (!busy) visited.add(room);
        convoy.hidden = !busy || reducedMotion.matches;
        convoy.classList.toggle("reverse", target < room);
        buttons.forEach((button, index) => {
          button.disabled = busy;
          const row = button.parentElement;
          row.classList.toggle("done", visited.has(index) && index !== target);
          row.classList.toggle("travelling", busy && index === target);
          if (index === target) row.setAttribute("aria-current", "step");
          else row.removeAttribute("aria-current");
        });
        setActive(target);
        setTravelling(busy);
        audio?.scene(busy ? "road" : room);
      };

      const selectStop = (index) => {
        if (target === index || room !== target) return;
        taxiRef.current.hidden = true;
        hoveredVan.current = -1;
        target = index;
        showProgress(0);
        started = performance.now();
        updateUi();
      };

      const drawLoading = (progress) => {
        const night = "#101b34";
        const ice = "#eff8ff";
        const gold = "#ffd253";
        window.box(0, 0, 960, 580, night);
        context.save();
        context.scale(4, 4);
        for (let index = 0; index < 90; index += 1) {
          window.box(
            (index * 83 + 240 - Math.floor(progress * 90)) % 240,
            (index * 43 + Math.floor(progress * (20 + (index % 40)))) % 145,
            1,
            1,
            "#b5d3ff77",
          );
        }
        for (let i=0;i<13;i++) {
          const x = (i*23 + 299 - Math.floor(progress*75))%299-24;
          const height = 12+(i*17)%35;
          window.box(x,86-height,21,height,"#233b5b");
          for (let y=4;y<height;y+=6) window.box(x+4,86-height+y,3,2,(i+y)%3 ? "#48688c" : gold);
          window.box(x,85-height,21,2,"#bfd8ee");
        }
        window.box(0, 86, 240, 2, ice);
        window.box(0, 88, 240, 13, "#304563");
        window.box(0, 101, 240, 2, ice);
        for (let index = 0; index < 12; index += 1) {
          window.box(index * 24 - (Math.floor(progress * 240) % 24), 94, 12, 1, ice);
        }

        const shift = Math.round(46 * (progress - 0.5));
        for (const [x, color] of [[53 + shift, ice], [132 + shift, gold]]) {
          window.drawXLVan(x, 61 + Math.round(Math.sin(progress * 38 + x * .1)), color);
        }
        window.box(50, 116, 140, 2, "#384a68");
        window.box(50, 116, Math.round(140 * progress), 2, gold);
        context.restore();
      };

      const pointer = { giftHover: 0, vanLift: [0, 0], reducedMotion: reducedMotion.matches };
      function drawRoom(index, seconds, zoom=1) {
        context.save();
        if (zoom !== 1) {
          window.box(0,0,960,580,"#101b34");
          context.translate(480,290);
          context.scale(zoom,zoom);
          context.translate(-480,-290);
        }
        const parked = window.interior(index, seconds, pointer, room === target ? showProgress : undefined);
        if (parked && room === target && taxiRef.current.hidden) taxiRef.current.hidden = false;
        context.restore();
      }
      let previousFrame = entered;
      const frame = (now) => {
        const elapsed = Math.max(0, now - previousFrame);
        previousFrame = now;
        const giftButton = giftRef.current;
        const over = giftButton?.matches(":hover, :focus-visible");
        pointer.giftHover += (Number(!!over)-pointer.giftHover)*(1-Math.exp(-elapsed/85));
        for (let i = 0; i < pointer.vanLift.length; i++) {
          const lift = Number(hoveredVan.current === i);
          pointer.vanLift[i] += (lift - pointer.vanLift[i]) * (1 - Math.exp(-elapsed / 65));
        }
        const progress = Math.max(0, (now - started) / 2000);
        if (room !== target && progress >= 1) {
          room = target;
          entered = now;
          updateUi();
        }
        const seconds = Math.max(0, now-entered)/1000;
        if (room === target) {
          drawRoom(room, seconds);
        } else {
          const edge = reducedMotion.matches ? 0 : .18;
          if (progress < edge || progress > 1-edge) {
            const leaving = progress < edge;
            const amount = (leaving ? progress : 1-progress) / edge;
            const fade = amount*amount*(3-2*amount);
            drawRoom(leaving ? room : target, leaving ? seconds : 0, 1-.18*fade);
            context.globalAlpha = fade;
            window.box(0,0,960,580,"#101b34");
            context.globalAlpha = 1;
          } else {
            drawLoading((progress-edge)/(1-2*edge));
          }
          if (!convoy.hidden) {
            const position = room + (target - room) * progress;
            convoy.style.top = ((position + 0.5) / buttons.length * 100) + "%";
            convoy.style.opacity = Math.min(1, progress * 8, (1 - progress) * 8);
          }
        }
        animationFrame = requestAnimationFrame(frame);
      };

      const onKeydown = (event) => {
        if (event.target.closest("button, a, dialog") || document.querySelector("dialog[open]")) return;
        if (event.code === "Space" && room+1 < buttons.length) {
          event.preventDefault();
          if (!event.repeat) selectStop(room+1);
        }
      };

      const handlers = buttons.map((button, index) => () => selectStop(index));
      buttons.forEach((button, index) => button.addEventListener("click", handlers[index]));
      document.addEventListener("keydown", onKeydown);
      updateUi();
      frame(entered);
      const transition = reducedMotion.matches ? null : canvas.animate([
        { transform: officeZoom(canvas.getBoundingClientRect()), borderRadius: "0" },
        { transform: "none", borderRadius: "10px" },
      ], { duration: 450, easing: "cubic-bezier(.3,0,.19,1)" });

      return () => {
        transition?.cancel();
        resize.disconnect();
        audio?.scene(null);
        cancelAnimationFrame(animationFrame);
        buttons.forEach((button, index) => button.removeEventListener("click", handlers[index]));
        document.removeEventListener("keydown", onKeydown);
      };
    };

    return setup();
  }, [sound]);

  return (
    <main className="journey" data-room={active}>
      <header className="controls">
        <button aria-label="Орчны дуу" aria-pressed={!muted} onClick={() => {
          sound.current?.mute(!muted);
          setMuted(!muted);
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 9h4l5-4v14l-5-4H3Z" />
            <path d={muted ? "M16 9l6 6m0-6-6 6" : "M16 9q3 3 0 6M19 5q7 7 0 14"} />
          </svg>
        </button>
        <strong aria-live="polite">{activities[active]}</strong>
        <button type="button" onClick={onRestart} title="Урилгыг хааж эхлэл рүү буцах">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 3v5h5M3 8a7 7 0 1 1 0 5" />
          </svg>
          Эхлэх
        </button>
      </header>
      <div className="stage">
        <div className="scene-frame">
          <canvas ref={canvasRef} width="960" height="580"
            aria-label={travelling ? "Замд яваа хоёр XL-VAN" : activities[active]} />
          <svg className="scene-progress" aria-hidden="true">
            <path ref={borderRef} pathLength="1" strokeDasharray="1" strokeDashoffset="1"
              strokeWidth="4" fill="none" />
          </svg>
          <button ref={taxiRef} hidden className="taxi-target"
            aria-label={active === 1 ? "Таксинд сууж баярын үдэшт очих" : "Таксинд сууж хамтдаа хоол хийхээр явах"}
            onPointerLeave={() => { hoveredVan.current = -1; }}
            onClick={() => stopRefs.current[active + 1]?.click()}>
            <TapHand taxi />
            {[0, 1].map(index => (
              <span key={index} className="van-area" aria-hidden="true"
                onPointerEnter={() => { hoveredVan.current = index; }} />
            ))}
          </button>
          {active === 0 && !travelling && <button className="gift-target" ref={giftRef}
            aria-label="Нууц бэлгийг нээх" onClick={() => {
              sound.current?.play();
              setGift(true);
            }} />}
        </div>
      </div>
      <div id="program">
        <Schedule officeName={officeName} stopRefs={stopRefs} convoyRef={convoyRef} />
      </div>
      {gift && <Keepsake dismiss={() => setGift(false)} />}
    </main>
  );
}
