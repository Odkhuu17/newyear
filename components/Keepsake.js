import { useEffect, useRef } from "react";

export default function Keepsake({dismiss}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className="keepsake" onCancel={dismiss}
      aria-label="Нууц бэлэг">
      <div className="surprise">
        <div className="parcel" aria-hidden="true"><i /></div>
        <article>
          <div aria-hidden="true">✦　❄　✦</div>
          <h2>Нууц бэлэг</h2>
          <p>Энэ жил хамтдаа инээлдсэн мөч бүрд баярлалаа.</p>
          <strong>Шинэ жилийн мэнд!</strong>
        </article>
      </div>
      <div className="gift-actions">
        <button onClick={dismiss}>Хаах</button>
      </div>
    </dialog>
  );
}
