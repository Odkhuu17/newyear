import { useEffect, useRef } from "react";

// Paint the print border into the PNG so the download matches the keepsake.
export function makePrint(scene) {
  const sheet = document.createElement("canvas");
  sheet.width = scene.width + 48;
  sheet.height = scene.height + 112;
  const ctx = sheet.getContext("2d");
  ctx.fillStyle = "#fff9e9";
  ctx.fillRect(0,0,sheet.width,sheet.height);
  ctx.drawImage(scene,24,24);
  ctx.textAlign = "center";
  ctx.fillStyle = "#273149";
  ctx.font = "italic bold 34px Georgia, serif";
  ctx.fillText("Хамтдаа угтах шинэ жил",sheet.width/2,sheet.height-34);
  return sheet.toDataURL();
}

export default function Keepsake({photo, dismiss}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className="keepsake" onCancel={dismiss}
      aria-label={photo ? "Багийн дурсгалын зураг" : "Нууц бэлэг"}>
      {photo ? (
        <img className="print" src={photo} alt="Баярын гоёлтой 14 найзын дурсгалын зураг" />
      ) : (
        <div className="surprise">
          <div className="parcel" aria-hidden="true"><i /></div>
          <article>
            <div aria-hidden="true">✦　❄　✦</div>
            <h2>Нууц бэлэг</h2>
            <p>Энэ жил хамтдаа инээлдсэн мөч бүрд баярлалаа.</p>
            <p>Орой бүгдээрээ нэг зураг авахуулъя. Зургаа хадгалахаа мартав аа!</p>
            <strong>Шинэ жилийн мэнд!</strong>
          </article>
        </div>
      )}
      <div className="print-actions">
        {photo && <a href={photo} download="hamtdaa.png">Зураг хадгалах</a>}
        <button onClick={dismiss}>Хаах</button>
      </div>
    </dialog>
  );
}
