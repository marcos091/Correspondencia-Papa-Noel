import type { CSSProperties } from "react";

interface BombillaNavidena {
  id: number;
  cx: number;
  cy: number;
  color: string;
  fase: "a" | "b" | "c";
  retraso: string;
  inclinacion: number;
}

const BOMBILLAS_GUIRNALDA: BombillaNavidena[] = [
  { id: 1, cx: 48, cy: 27, color: "#ff3b5c", fase: "a", retraso: "0s", inclinacion: 10 },
  { id: 2, cx: 102, cy: 40, color: "#ffd43b", fase: "b", retraso: "0.15s", inclinacion: 5 },
  { id: 3, cx: 162, cy: 46, color: "#34d399", fase: "c", retraso: "0.3s", inclinacion: 0 },
  { id: 4, cx: 222, cy: 40, color: "#38bdf8", fase: "a", retraso: "0.45s", inclinacion: -6 },
  { id: 5, cx: 276, cy: 27, color: "#e879f9", fase: "b", retraso: "0.1s", inclinacion: -10 },

  { id: 6, cx: 368, cy: 27, color: "#fb923c", fase: "c", retraso: "0.25s", inclinacion: 10 },
  { id: 7, cx: 422, cy: 40, color: "#ff3b5c", fase: "a", retraso: "0.4s", inclinacion: 5 },
  { id: 8, cx: 482, cy: 46, color: "#ffd43b", fase: "b", retraso: "0.55s", inclinacion: 0 },
  { id: 9, cx: 542, cy: 40, color: "#34d399", fase: "c", retraso: "0.15s", inclinacion: -5 },
  { id: 10, cx: 596, cy: 27, color: "#38bdf8", fase: "a", retraso: "0.3s", inclinacion: -10 },

  { id: 11, cx: 688, cy: 27, color: "#e879f9", fase: "b", retraso: "0.45s", inclinacion: 10 },
  { id: 12, cx: 742, cy: 40, color: "#fb923c", fase: "c", retraso: "0.1s", inclinacion: 5 },
  { id: 13, cx: 802, cy: 46, color: "#ff3b5c", fase: "a", retraso: "0.25s", inclinacion: 0 },
  { id: 14, cx: 862, cy: 40, color: "#ffd43b", fase: "b", retraso: "0.4s", inclinacion: -5 },
  { id: 15, cx: 916, cy: 27, color: "#34d399", fase: "c", retraso: "0.55s", inclinacion: -10 },

  { id: 16, cx: 1008, cy: 27, color: "#38bdf8", fase: "a", retraso: "0.2s", inclinacion: 10 },
  { id: 17, cx: 1062, cy: 40, color: "#e879f9", fase: "b", retraso: "0.35s", inclinacion: 5 },
  { id: 18, cx: 1122, cy: 46, color: "#fb923c", fase: "c", retraso: "0.5s", inclinacion: 0 },
  { id: 19, cx: 1182, cy: 40, color: "#ff3b5c", fase: "a", retraso: "0.1s", inclinacion: -5 },
  { id: 20, cx: 1236, cy: 27, color: "#ffd43b", fase: "b", retraso: "0.25s", inclinacion: -10 },

  { id: 21, cx: 1318, cy: 27, color: "#34d399", fase: "c", retraso: "0.4s", inclinacion: 8 },
  { id: 22, cx: 1378, cy: 41, color: "#38bdf8", fase: "a", retraso: "0.55s", inclinacion: 0 },
  { id: 23, cx: 1432, cy: 32, color: "#e879f9", fase: "b", retraso: "0.15s", inclinacion: -8 },
];

const ARCOS_GUIRNALDA = [
  { xInicio: 0, xControl: 160, xFin: 320 },
  { xInicio: 320, xControl: 480, xFin: 640 },
  { xInicio: 640, xControl: 800, xFin: 960 },
  { xInicio: 960, xControl: 1120, xFin: 1280 },
  { xInicio: 1280, xControl: 1365, xFin: 1440 },
];

const LAZOS_GUIRNALDA = [320, 640, 960, 1280];

/**
 * Guirnalda superior de ramas de pino con bayas rojas, moños dorados
 * y luces navideñas multicolores que prenden y apagan de forma alternada.
 */
export function GuirnaldaLuces() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-20 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1440 84"
        preserveAspectRatio="xMidYMin slice"
        className="h-14 w-full sm:h-20"
        fill="none"
      >
        <defs>
          <linearGradient id="pino-oscuro" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#145334" />
            <stop offset="100%" stopColor="#0a2e1d" />
          </linearGradient>
          <linearGradient id="pino-claro" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#267a4e" />
            <stop offset="100%" stopColor="#11442a" />
          </linearGradient>
          <linearGradient id="lazo-dorado" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe58f" />
            <stop offset="55%" stopColor="#d4a843" />
            <stop offset="100%" stopColor="#9f6f18" />
          </linearGradient>
        </defs>

        {/* Arcos frondosos de guirnalda de pino */}
        {ARCOS_GUIRNALDA.map((arco) => {
          const d = `M ${arco.xInicio} 6 Q ${arco.xControl} 58 ${arco.xFin} 6`;
          return (
            <g key={arco.xInicio}>
              {/* Sombra suave detrás de la guirnalda */}
              <path
                d={d}
                stroke="#04120c"
                strokeOpacity="0.55"
                strokeWidth="22"
                strokeLinecap="round"
              />
              {/* Base de pino denso */}
              <path
                d={d}
                stroke="url(#pino-oscuro)"
                strokeWidth="17"
                strokeLinecap="round"
                strokeDasharray="6 4"
              />
              {/* Agujas más claras encima */}
              <path
                d={d}
                stroke="url(#pino-claro)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray="3 5"
              />
              {/* Cable negro de la serie de luces */}
              <path
                d={`M ${arco.xInicio} 9 Q ${arco.xControl} 62 ${arco.xFin} 9`}
                stroke="#18221e"
                strokeWidth="2.2"
              />
            </g>
          );
        })}

        {/* Pequeñas bayas rojas decorativas sobre las ramas */}
        {[90, 230, 410, 550, 730, 870, 1050, 1190, 1360].map((x, idx) => (
          <g key={x} transform={`translate(${x}, ${idx % 2 === 0 ? 22 : 24})`}>
            <circle cx="0" cy="0" r="3.4" fill="#d92638" />
            <circle cx="4.8" cy="2.2" r="3" fill="#b91c2c" />
            <circle cx="-1" cy="-1" r="1" fill="#ffc4cb" opacity="0.85" />
          </g>
        ))}

        {/* Moños rojos con borde dorado en las uniones de cada tramo */}
        {LAZOS_GUIRNALDA.map((x) => (
          <g key={x} transform={`translate(${x}, 12)`}>
            <path
              d="M0 2 C-12 -8, -18 4, -4 6 Z"
              fill="#b91c2c"
              stroke="url(#lazo-dorado)"
              strokeWidth="1.2"
            />
            <path
              d="M0 2 C12 -8, 18 4, 4 6 Z"
              fill="#b91c2c"
              stroke="url(#lazo-dorado)"
              strokeWidth="1.2"
            />
            <path d="M-3 5 L-9 20 L-2 17 Z" fill="#9e1b24" />
            <path d="M3 5 L9 20 L2 17 Z" fill="#9e1b24" />
            <circle cx="0" cy="3" r="4" fill="url(#lazo-dorado)" />
          </g>
        ))}

        {/* Bombillas navideñas de colores que prenden y apagan */}
        {BOMBILLAS_GUIRNALDA.map((bombilla) => {
          const claseFase =
            bombilla.fase === "a"
              ? "luz-navidena-a"
              : bombilla.fase === "b"
                ? "luz-navidena-b"
                : "luz-navidena-c";

          const estiloLuz: CSSProperties = {
            color: bombilla.color,
            animationDelay: bombilla.retraso,
          };

          return (
            <g
              key={bombilla.id}
              transform={`translate(${bombilla.cx}, ${bombilla.cy}) rotate(${bombilla.inclinacion})`}
            >
              {/* Casquillo metálico */}
              <rect
                x="-3.2"
                y="-3"
                width="6.4"
                height="6.2"
                rx="1.5"
                fill="#29322f"
                stroke="#8c7442"
                strokeWidth="0.7"
              />
              {/* Foco luminoso con encendido/apagado */}
              <g className={claseFase} style={estiloLuz}>
                <path
                  d="M0 3.2 C5.2 4, 6.2 12, 0 18.5 C-6.2 12, -5.2 4, 0 3.2 Z"
                  fill={bombilla.color}
                />
                {/* Filamento / brillo interno */}
                <ellipse
                  cx="-1.2"
                  cy="8.5"
                  rx="1.6"
                  ry="3.2"
                  fill="#ffffff"
                  opacity="0.7"
                />
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
