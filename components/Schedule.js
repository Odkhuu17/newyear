export const activities = ["Оффист цуглах", "Хамтдаа хоол хийх", "Баярын үдэш"];
export const times = ["09:00", "12:00 – 17:00", "18:00 – 00:00"];
export const dressCode = "Хувцаслалт: cocktail dress";

function Office() {
  return <>
    <path fill="#355479" d="M1 29V17h7v12h16V13h6v16z" />
    <path fill="#91bfd9" d="M6 29V7h4V4h12v3h3v22z" />
    <path fill="#20395e" d="M8 29V8h15v21z" />
    <path fill="#ff7979" d="M15 1h2v3h-2z" />
    {Array.from({length: 12}, (_, i) =>
      <rect key={i} x={9 + i%3*5} y={9 + Math.floor(i/3)*4}
        width="3" height="2" fill={i%5 < 2 ? "#ffcf69" : "#5482ab"}
        className={i%5 < 2 ? "" : "window"} style={{transitionDelay: (i%4)*55+"ms"}} />
    )}
    <path fill="#ed6268" d="M9 23h13v2H9z"/>
    <path fill="#ffedb4" d="M12 25h7v4h-7z"/>
    <path fill="#e1f8ff" d="M1 28h30v2H1zM5 6h21v2H5zM10 3h12v2H10z"/>
  </>;
}

function Kitchen() {
  return <>
    {[10,16,22].map((x,i) => <path key={x} className="steam" fill="#c9efff"
      style={{animationDelay: -i*.37+"s"}} d={`M${x} 10v-3h-2V4h2V2h2v3h-2v1h2v4z`} />)}
    <path fill="#527996" d="M3 26h26v4H3z"/>
    <path fill="#ff983e" d="M7 26v-3h2v2h3v-2h3v2h3v-2h3v2h2v-2h2v3z"/>
    <path fill="#aa3546" d="M5 14h22v8h-2v2H7v-2H5z"/>
    <path fill="#ff6861" d="M5 15h19v6H7v-1H5z"/>
    <path fill="#ffd49b" d="M8 16h2v4H8zM14 10h4v2h-4z"/>
    <path fill="#abcada" d="M1 15h4v3H1zM27 15h4v3h-4zM4 12h24v2H4z"/>
    <path fill="#f8ffff" d="M6 11h19v2H6zM5 27h20v1H5z"/>
  </>;
}

function Toast() {
  return <>
    {[0,1].map(i => <g key={i} transform={i ? "translate(32 0) scale(-1 1)" : undefined}>
      <g className="glass" transform="rotate(16 7 26)">
        <path fill="#c5efff" d="M2 8h10v10h-2v2H8v7h4v2H2v-2h4v-7H4v-2H2z"/>
        <path fill="#477092" d="M3 9h8v4H3z"/>
        <path fill="#ffad36" d="M3 12h8v5H9v2H5v-2H3z"/>
        <path fill="#fff6c0" d="M4 10h2v6H4zM8 13h1v1H8z"/>
      </g>
    </g>)}
    <path className="toast-sparks" fill="#ffde77" d="M15 1h2v4h-2zM9 3h2v2H9zM21 3h2v2h-2z"/>
  </>;
}

function Van({color}) {
  return <svg width="12" height="22" viewBox="0 0 12 22" shapeRendering="crispEdges">
    <path fill="#070f24" d="M0 2h12v18H0z"/>
    <path fill={color} d="M2 0h8v1h1v19h-1v1H2v-1H1V1h1z"/>
    <path fill="#244065" d="M2 2h8v3H2zM2 13h8v4H2zM2 6h1v6H2zM9 6h1v6H9z"/>
    <path fill="#ff6468" d="M1 1h2v1H1zM9 1h2v1H9z"/>
    <path fill="#fff8bd" d="M1 18h3v2H1zM8 18h3v2H8z"/>
  </svg>;
}

export const activityArt = [Office, Kitchen, Toast];

export default function Schedule({officeName, stopRefs, convoyRef}) {
  return (
    <aside className="schedule" aria-label="Хөтөлбөр">
      <h2>Хөтөлбөр</h2>
      <div className="route">
        <ol>
          {activityArt.map((Art, index) => (
            <li key={activities[index]}>
              <button ref={element => { stopRefs.current[index] = element; }}
                className="stop" type="button">
                <i aria-hidden="true">0{index+1}</i>
                <svg className="stop-art" viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
                  <Art />
                </svg>
                <strong>
                  {activities[index]}
                  <span className="stop-time">{times[index]}</span>
                  {index === 0 && <span>{officeName}</span>}
                  {index === 2 && <span>{dressCode}</span>}
                </strong>
              </button>
            </li>
          ))}
        </ol>
        <div className="convoy" ref={convoyRef} aria-hidden="true" hidden>
          <Van color="#eff8ff"/><Van color="#ffd253"/>
        </div>
      </div>
    </aside>
  );
}
