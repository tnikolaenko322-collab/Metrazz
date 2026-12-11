import { useRef, useState } from "react";
import {
  Armchair,
  Expand,
  Minus,
  Plus,
  Maximize2,
  X,
  Scan,
  Grid2X2,
} from "lucide-react";
import { Room, area, num, uid } from "./model";
const shapes = ["Диван", "Кресло", "Стол", "Растение", "Кровать", "Шкаф", "Телевизор"];
function Symbol({ type }: { type: string }) {
  if (type === "Телевизор")
    return (
      <g>
        <rect x="-33" y="-7" width="66" height="8" rx="1" fill="#6a7975" />
        <path d="M-30 -5h60 M0 1v6 M-13 7h26" fill="none" />
      </g>
    );
  if (type === "Растение")
    return (
      <g>
        <circle r="13" />
        {Array.from({ length: 15 }, (_, i) => (
          <g key={i} transform={"rotate(" + i * 137.5 + ")"}>
            <path
              d={"M0 1 Q-10 -12 0 -" + (20 + (i % 4) * 2) + " Q8 -12 0 1Z"}
              fill="#d3ddc9"
            />
            <path d="M0 0 0 -18" strokeWidth=".6" />
          </g>
        ))}
      </g>
    );
  if (type === "Диван")
    return (
      <g fill="#e2e8e4">
        <rect x="-26" y="-62" width="52" height="124" rx="4" />
        <rect x="-26" y="-62" width="51" height="10" rx="3" />
        <rect x="-26" y="52" width="51" height="10" rx="3" />
        <rect x="-24" y="-52" width="10" height="104" rx="3" />
        {[-51, -17, 17].map((n) => (
          <rect key={n} x="-14" y={n} width="38" height="34" rx="4" />
        ))}
        <path
          d="M-9 -47 8 -43 4 -24 -14 -29Z M-12 30 3 26 10 43 -6 48Z"
          fill="#cad4cf"
        />
      </g>
    );
  if (type === "Кресло")
    return (
      <g transform="rotate(-27)" fill="#e6e9e1">
        <rect x="-23" y="-24" width="46" height="48" rx="8" />
        <rect x="-16" y="-16" width="32" height="29" rx="7" />
        <path d="M-22 12 Q0 25 22 12 M-16 -17v29 M16 -17v29" fill="none" />
      </g>
    );
  if (type === "Стол")
    return (
      <g>
        <ellipse rx="25" ry="33" fill="#e2ded1" />
        <ellipse rx="22.5" ry="30.5" fill="none" strokeWidth=".5" />
        <path d="m-11 -9 14 -4 5 17 -14 4z" fill="#cbd3c7" />
        <circle cx="7" cy="12" r="4" fill="#ebede3" />
      </g>
    );
  if (type === "Кровать")
    return (
      <g fill="#e4e6d9">
        <rect x="-48" y="-58" width="96" height="116" />
        <rect x="-43" y="-54" width="39" height="22" rx="4" />
        <rect x="4" y="-54" width="39" height="22" rx="4" />
        <path d="M-48 -25H48 M-48 -19H48 M30 -19v77" fill="none" />
      </g>
    );
  return (
    <g fill="#dadfd4">
      <rect x="-40" y="-16" width="80" height="32" />
      <path d="M-38 -14 0 14 38 -14 M0 -16v32" fill="none" />
    </g>
  );
}
export function Plan({
  r,
  update,
}: {
  r: Room;
  update: (s: Partial<Room>) => void;
}) {
  const [zoom, Z] = useState(1),
    [full, F] = useState(false),
    [grid, G] = useState(true),
    [menu, M] = useState(false);
  const ref = useRef<SVGGElement>(null),
    drag = useRef<string | null>(null);
  const w = Math.min(426, (282 * r.w) / r.h),
    h = Math.min(282, (426 * r.h) / r.w),
    x = (600 - w) / 2,
    y = (376 - h) / 2;
  const object = (type: string, px: number, py: number, scale = 1) => (
    <g
      transform={
        "translate(" +
        w * px +
        " " +
        h * py +
        ") scale(" +
        Math.min(w / 315, h / 282) * scale +
        ")"
      }
    >
      <Symbol type={type} />
    </g>
  );
  return (
    <div
      className={"planblock " + (full ? "full" : "")}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          F(false);
          M(false);
        }
      }}
    >
      <div className="cardhead">
        <h2>
          <Scan />
          План помещения
        </h2>
        <div className="actions">
          <button
            className="iconbtn"
            title="Переключить сетку"
            onClick={() => G(!grid)}
          >
            <Grid2X2 />
          </button>
          <button
            className="iconbtn"
            title={full ? "Свернуть" : "Развернуть план"}
            onClick={() => F(!full)}
          >
            {full ? <X /> : <Expand />}
          </button>
        </div>
      </div>
      <div className={"blueprint " + (grid ? "gridded" : "")}>
        <div className="plan-tag">ВИД СВЕРХУ</div>
        <svg className="compass" viewBox="0 0 32 49">
          <text x="16" y="10" textAnchor="middle">
            С
          </text>
          <path d="m16 15-6 21 6-5 6 5z" fill="none" stroke="currentColor" />
          <path d="m16 15-6 21 6-5z" fill="currentColor" />
        </svg>
        <svg
          className="drawing"
          viewBox="0 0 600 376"
          aria-label={"Чертёж помещения — " + r.type}
          onPointerUp={() => (drag.current = null)}
          onPointerMove={(e) => {
            if (!drag.current || !ref.current) return;
            const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(
              ref.current.getScreenCTM()!.inverse(),
            );
            update({
              furn: r.furn.map((f) =>
                f.id === drag.current
                  ? {
                      ...f,
                      x: Math.min(0.9, Math.max(0.1, pt.x / w)),
                      y: Math.min(0.87, Math.max(0.13, pt.y / h)),
                    }
                  : f,
              ),
            });
          }}
        >
          <defs>
            <pattern
              id="wall"
              width="4"
              height="4"
              patternUnits="userSpaceOnUse"
            >
              <rect width="4" height="4" fill="#778c8a" />
              <path d="M0 4 4 0" stroke="#51696a" strokeWidth="1.2" />
            </pattern>
            <pattern
              id="rug"
              width="5"
              height="5"
              patternUnits="userSpaceOnUse"
            >
              <rect width="5" height="5" fill="#d2dedc" />
              <path d="M0 0 5 5 M-1 4 1 6" stroke="#9cadaa" strokeWidth=".6" />
            </pattern>
            <pattern
              id="floor"
              width="56"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <rect width="56" height="28" fill="#e0e9e8" />
              <path
                d="M0 0h56M0 14h56 M14 0v14 M42 14v14"
                stroke="#c7d4d1"
                strokeWidth=".7"
              />
            </pattern>
          </defs>
          <g
            transform={
              "translate(300 188) scale(" + zoom + ") translate(-300 -188)"
            }
          >
            <g
              ref={ref}
              transform={"translate(" + x + " " + y + ")"}
              stroke="#506566"
              strokeWidth="1.5"
            >
              <rect
                x="-6"
                y="-6"
                width={w + 12}
                height={h + 12}
                fill="url(#wall)"
                stroke="#425658"
                strokeWidth="2"
              />
              <rect width={w} height={h} fill="url(#floor)" />
              <g strokeWidth="1" fill="#ecf1ee">
                <rect x={w * 0.29} y="-6" width={w * 0.44} height="6" />
                <path d={`M${w * 0.29} -3h${w * 0.44} M${w * 0.51} -9v12`} />
                <rect x={w - 1} y={h * 0.23} width="7" height={h * 0.4} />
                <path d={`M${w + 3} ${h * 0.23}v${h * 0.4}`} />
              </g>
              <rect
                x={w * 0.09}
                y={h - 1}
                width={w * 0.21}
                height="9"
                stroke="none"
                fill="#d7e4e5"
              />
              <path
                d={`M${w * 0.09} ${h + 1}v${-w * 0.21} A${w * 0.21} ${w * 0.21} 0 0 1 ${w * 0.3} ${h + 1}`}
                fill="none"
                strokeWidth="1"
              />
              {r.type === "Гостиная" || r.type === "Вся квартира" ? (
                <>
                  <rect
                    x={w * 0.16}
                    y={h * 0.2}
                    width={w * 0.55}
                    height={h * 0.6}
                    fill="url(#rug)"
                    stroke="#9cadaa"
                    strokeWidth="1"
                  />
                  <rect
                    x={w * 0.17}
                    y={h * 0.21}
                    width={w * 0.53}
                    height={h * 0.58}
                    fill="none"
                    stroke="#a8b7b2"
                  />
                  {object("Диван", 0.14, 0.47, 1.05)}
                  {object("Стол", 0.43, 0.49)}
                  {object("Кресло", 0.76, 0.77)}
                  {object("Растение", 0.88, 0.12)}
                  <g transform={`translate(${w * 0.88} ${h * 0.25})`}>
                    <rect width={w * 0.085} height={h * 0.38} fill="#dbe0d4" />
                    <rect
                      x={w * 0.025}
                      y={h * 0.04}
                      width="4"
                      height={h * 0.3}
                      fill="#6a7975"
                    />
                  </g>
                  {r.type === "Вся квартира" && (
                    <path
                      d={`M0 ${h * 0.75}h${w * 0.4}v${h * 0.25}`}
                      strokeWidth="6"
                    />
                  )}
                </>
              ) : r.type === "Ванная" ? (
                <>
                  <rect
                    x={w * 0.08}
                    y={h * 0.08}
                    width={w * 0.36}
                    height={h * 0.66}
                    rx="6"
                    fill="#e7edeb"
                  />
                  <rect
                    x={w * 0.11}
                    y={h * 0.11}
                    width={w * 0.3}
                    height={h * 0.6}
                    rx="22"
                    fill="none"
                  />
                  <ellipse
                    cx={w * 0.8}
                    cy={h * 0.3}
                    rx="16"
                    ry="23"
                    fill="#e8ece8"
                  />
                  {object("Шкаф", 0.72, 0.8)}
                </>
              ) : r.type === "Кухня" ? (
                <>
                  <path
                    d={`M0 0h${w}v${h * 0.14}H${w * 0.16}V${h * 0.7}H0Z`}
                    fill="#d1d8ce"
                  />
                  {object("Стол", 0.56, 0.54, 1.45)}
                  {object("Кресло", 0.8, 0.65, 0.7)}
                  {object("Растение", 0.88, 0.88, 0.6)}
                </>
              ) : r.type === "Прихожая" ? (
                <>
                  {object("Шкаф", 0.35, 0.14, 1.5)}
                  {object("Кресло", 0.82, 0.73)}
                  {object("Растение", 0.84, 0.16)}
                </>
              ) : (
                <>
                  {object(
                    "Кровать",
                    0.35,
                    0.35,
                    r.type === "Детская" ? 0.8 : 1.2,
                  )}
                  {object("Шкаф", 0.75, 0.85)}
                  {object(r.type === "Детская" ? "Стол" : "Растение", 0.8, 0.2)}
                </>
              )}
              {r.furn.map((f) => (
                <g
                  key={f.id}
                  style={{ cursor: "grab", touchAction: "none" }}
                  onPointerDown={(e) => {
                    drag.current = f.id;
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                >
                  {object(f.type, f.x, f.y, 0.8)}
                </g>
              ))}
              <g stroke="#627e82" strokeWidth=".9" fill="none">
                <path
                  d={`M0 -12v-25 M${w} -12v-25 M-5 -25h${w + 10} M-3 -21l6 -8 M${w - 3} -21l6 -8 M-12 0h-26 M-12 ${h}h-26 M-25 -5v${h + 10} M-29 3l8 -6 M-29 ${h + 3}l8 -6`}
                />
              </g>
              <g
                stroke="none"
                fill="#354f54"
                fontSize="12"
                fontFamily="monospace"
                textAnchor="middle"
              >
                <text x={w / 2} y="-30">
                  {num(r.w * 1000)}
                </text>
                <text transform={`translate(-31 ${h / 2}) rotate(-90)`}>
                  {num(r.h * 1000)}
                </text>
              </g>
            </g>
          </g>
        </svg>
        <div className="plan-bottom">
          <span className="room-key">
            <i />
            {r.type} · {num(area(r), 2)} м²
          </span>
          <div className="zooms">
            <button
              title="Уменьшить"
              disabled={zoom <= 0.6}
              onClick={() => Z(Math.max(0.6, zoom - 0.2))}
            >
              <Minus />
            </button>
            <button title="Исходный масштаб" onClick={() => Z(1)}>
              {Math.round(zoom * 100)}%
            </button>
            <button
              title="Увеличить"
              disabled={zoom >= 1.8}
              onClick={() => Z(Math.min(1.8, zoom + 0.2))}
            >
              <Plus />
            </button>
          </div>
        </div>
      </div>
      <div className="planfoot">
        <span>
          <Maximize2 />
          {num(r.w, 2)} × {num(r.h, 2)} м
        </span>
        <button onClick={() => M(!menu)}>
          <Armchair /> Мебель <Plus size={13} />
        </button>
        {menu && (
          <div className="furnmenu">
            <b>Добавить на план</b>
            {shapes.map((type) => (
              <button
                key={type}
                onClick={() => {
                  update({
                    furn: [...r.furn, { id: uid(), type, x: 0.52, y: 0.55 }],
                  });
                  M(false);
                }}
              >
                {type}
                <Plus size={13} />
              </button>
            ))}
            {r.furn.length > 0 && (
              <button onClick={() => update({ furn: r.furn.slice(0, -1) })}>
                Убрать последний
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
