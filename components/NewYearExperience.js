"use client";

import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import Invitation from "./Invitation";

const stops = [
  { number: "01", title: "Оффист цуглах", detail: "Z Business Center · 100 м²" },
  { number: "02", title: "Kitchen Studio", detail: "Хоол хийх, зооглох, дарс амсах" },
  { number: "03", title: "Highland Park Mongolia", detail: "Баярын оройн зоог" },
];

const destinations = ["Z Business Center", "Kitchen Studio", "Highland Park Mongolia"];

let interiorsLoader;

async function loadPortrait(number) {
  const src = `/team-${String(number).padStart(2, "0")}-pixel.png`;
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
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    let active = true;
    loadInteriors()
      .then(() => active && window.preparePortraits(loadPortrait))
      .then(() => { if (active) setAssets("ready"); })
      .catch((error) => {
        console.error(error);
        if (active) setAssets("error");
      });
    return () => { active = false; };
  }, []);

  return opened
    ? <Journey />
    : <Invitation assets={assets} onOpen={() => setOpened(true)} />;
}

function Journey() {
  const canvasRef = useRef(null);
  const stopRefs = useRef([]);
  const taskRef = useRef(null);
  const hintRef = useRef(null);
  const goRef = useRef(null);
  const resetRef = useRef(null);

  useEffect(() => {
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
      resetRef.current.disabled = false;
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
        goRef.current.disabled = busy;
        goRef.current.textContent = busy
          ? "Замдаа…"
          : room === 2
            ? "Эхнээс нь"
            : "Дараагийн газар руу";
      };

      const selectStop = (index) => {
        if (target === index) return;
        target = index;
        started = performance.now();
        updateUi();
      };

      const reset = () => {
        room = 0;
        target = 0;
        entered = performance.now();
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

      const frame = (now) => {
        const progress = Math.max(0, (now - started) / 2000);
        if (room !== target && progress >= 1) {
          room = target;
          entered = now;
          updateUi();
        }
        if (room === target) window.interior(room, Math.max(0, now - entered) / 1000);
        else drawLoading(progress);
        animationFrame = requestAnimationFrame(frame);
      };

      const onKeydown = (event) => {
        if (event.code === "Space" && event.target.tagName !== "BUTTON") {
          event.preventDefault();
          if (!event.repeat) goRef.current.click();
        }
      };

      const onGo = () => (room === 2 ? reset() : selectStop(room + 1));
      const handlers = buttons.map((button, index) => () => selectStop(index));
      buttons.forEach((button, index) => button.addEventListener("click", handlers[index]));
      resetRef.current.addEventListener("click", reset);
      goRef.current.addEventListener("click", onGo);
      document.addEventListener("keydown", onKeydown);
      updateUi();
      frame(entered);

      return () => {
        cancelAnimationFrame(animationFrame);
        buttons.forEach((button, index) => button.removeEventListener("click", handlers[index]));
        resetRef.current?.removeEventListener("click", reset);
        goRef.current?.removeEventListener("click", onGo);
        document.removeEventListener("keydown", onKeydown);
      };
    };

    return setup();
  }, []);

  return (
    <main>
      <header>
        <div>
          <small>❄ 2027 • ШИНЭ ЖИЛ</small>
          <h1>Цаст хотын үдэш</h1>
        </div>
        <button ref={resetRef} type="button" disabled>↻ Эхнээс нь</button>
      </header>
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
