"use client";

import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import Invitation from "./Invitation";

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

const stops = [
  { number: "01", title: "Оффист цуглах", detail: "Z Business Center · 100 м²" },
  { number: "02", title: "Kitchen Studio", detail: "Хоол хийх, зооглох, дарс амсах" },
  { number: "03", title: "Highland Park Mongolia", detail: "Баярын оройн зоог" },
];

const destinations = ["Z Business Center", "Kitchen Studio", "Highland Park Mongolia"];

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
  const [opened, setOpened] = useState(false);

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

  return opened
    ? <Journey />
    : <Invitation portraits={portraits} assets={assets} onOpen={() => setOpened(true)} />;
}

function Journey() {
  const canvasRef = useRef(null);
  const stopRefs = useRef([]);
  const taskRef = useRef(null);
  const hintRef = useRef(null);
  const goRef = useRef(null);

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
      buttons.forEach((button) => { button.disabled = false; });
      let entered = performance.now();
      let room = 0;
      let target = 0;
      let started = 0;

      const updateUi = () => {
        const busy = room !== target;
        buttons.forEach((button, index) => {
          const row = button.parentElement;
          row.classList.toggle("done", index < target);
          if (index === target) row.setAttribute("aria-current", "step");
          else row.removeAttribute("aria-current");
        });
        taskRef.current.textContent = destinations[target];
        hintRef.current.textContent = busy
          ? "Хоёр XL-VAN замдаа явж байна."
          : "Хөтөлбөрөөс очих газраа сонгоорой.";
        const lastStop = !busy && room === stops.length - 1;
        goRef.current.hidden = lastStop;
        goRef.current.disabled = busy || lastStop;
        goRef.current.textContent = busy ? "Замдаа…" : "Дараагийн газар руу";
      };

      const selectStop = (index) => {
        if (target === index) return;
        target = index;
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
        window.box(0, 86, 240, 2, ice);
        window.box(0, 88, 240, 13, "#304563");
        window.box(0, 101, 240, 2, ice);
        for (let index = 0; index < 12; index += 1) {
          window.box(index * 24 - (Math.floor(progress * 240) % 24), 94, 12, 1, ice);
        }

        const drawVan = (x, color) => {
          context.save();
          context.translate(x, Math.round(Math.sin(progress * 38 + x * 0.1)));
          window.box(0, 66, 46, 19, color);
          window.box(3, 64, 36, 2, color);
          window.box(46, 71, 5, 14, color);
          window.box(51, 76, 4, 9, color);
          window.box(0, 79, 55, 2, "#ed9444");
          for (const offset of [3, 13, 23, 36]) {
            window.box(offset, 68, 8, 8, night);
            window.box(offset + 1, 69, 4, 2, "#719bc0");
          }
          window.box(44, 71, 4, 5, night);
          window.box(53, 78, 3, 3, ice);
          window.box(0, 77, 2, 4, "#fc5764");
          window.box(16, 61, 11, 4, gold);
          for (const offset of [6, 38]) {
            window.box(offset, 82, 10, 8, night);
            window.box(offset + 1, 81, 8, 10, night);
            window.box(offset + 3, 84, 4, 4, "#8ba3b8");
          }
          context.restore();
        };

        const shift = Math.round(46 * (progress - 0.5));
        drawVan(53 + shift, ice);
        drawVan(132 + shift, gold);
        window.box(50, 116, 140, 2, "#384a68");
        window.box(50, 116, Math.round(140 * progress), 2, gold);
        context.restore();
        context.fillStyle = ice;
        context.textAlign = "center";
        context.font = "bold 34px Arial";
        context.fillText(`${destinations[target]} руу явж байна`, 480, 157);
      };

      const pointer = { x: -1, y: -1, giftHover: 0, elapsed: 0 };
      const trackPointer = (event) => {
        if (event.pointerType === "touch") return;
        pointer.x = event.offsetX * canvas.width / canvas.clientWidth;
        pointer.y = event.offsetY * canvas.height / canvas.clientHeight;
      };
      const clearPointer = () => { pointer.x = pointer.y = -1; };
      let previousFrame = entered;
      const frame = (now) => {
        pointer.elapsed = Math.max(0, now - previousFrame);
        previousFrame = now;
        if (room !== 0 || target !== 0) pointer.giftHover = 0;
        const progress = Math.max(0, (now - started) / 2000);
        if (room !== target && progress >= 1) {
          room = target;
          entered = now;
          updateUi();
        }
        if (room === target) window.interior(room, Math.max(0, now - entered) / 1000, pointer);
        else drawLoading(progress);
        animationFrame = requestAnimationFrame(frame);
      };

      const onKeydown = (event) => {
        if (event.code === "Space" && !goRef.current.disabled && event.target.tagName !== "BUTTON") {
          event.preventDefault();
          if (!event.repeat) goRef.current.click();
        }
      };

      const onGo = () => selectStop(room + 1);
      const handlers = buttons.map((button, index) => () => selectStop(index));
      buttons.forEach((button, index) => button.addEventListener("click", handlers[index]));
      goRef.current.addEventListener("click", onGo);
      document.addEventListener("keydown", onKeydown);
      canvas.addEventListener("pointermove", trackPointer);
      canvas.addEventListener("pointerleave", clearPointer);
      updateUi();
      frame(entered);
      // Continue from the tilted office picture at the end of the invitation.
      const bounds = canvas.getBoundingClientRect();
      const pictureWidth = Math.max(innerWidth * 3.22, innerHeight * 5.3) * .4;
      const dx = innerWidth / 2 - bounds.left - bounds.width / 2;
      const dy = innerHeight * .49 - bounds.top - bounds.height / 2;
      const transition = matchMedia("(prefers-reduced-motion: reduce)").matches ? null :
        canvas.animate([
          { transform: `translate(${dx}px, ${dy}px) rotate(-12deg) scale(${pictureWidth / bounds.width})`, borderRadius: "0" },
          { transform: "none", borderRadius: "16px" },
        ], { duration: 450, easing: "cubic-bezier(.3,0,.19,1)" });

      return () => {
        transition?.cancel();
        cancelAnimationFrame(animationFrame);
        buttons.forEach((button, index) => button.removeEventListener("click", handlers[index]));
        goRef.current?.removeEventListener("click", onGo);
        document.removeEventListener("keydown", onKeydown);
        canvas.removeEventListener("pointermove", trackPointer);
        canvas.removeEventListener("pointerleave", clearPointer);
      };
    };

    return setup();
  }, []);

  return (
    <main>
      <div className="layout">
        <section>
          <canvas
            ref={canvasRef}
            width="960"
            height="580"
            aria-label="Шинэ жилийн хөтөлбөр ба хоёр XL-VAN"
          />
          <footer>
            <div aria-live="polite">
              <b ref={taskRef} />
              <div ref={hintRef}>Дүрүүдийг ачаалж байна…</div>
            </div>
            <button ref={goRef} type="button" disabled>Дараагийн газар руу</button>
          </footer>
        </section>
        <aside>
          <h2>Хөтөлбөр</h2>
          <ol>
            {stops.map((stop, index) => (
              <li key={stop.number}>
                <button
                  ref={(element) => {
                    stopRefs.current[index] = element;
                  }}
                  className="stop"
                  type="button"
                  disabled
                >
                  <i>{stop.number}</i>
                  <strong>
                    <b>{stop.title}</b>
                    <span>{stop.detail}</span>
                  </strong>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </main>
  );
}
