import type { CSSProperties } from "react";

interface CopoNieve {
  id: number;
  izquierda: string;
  tamano: number;
  duracion: string;
  retraso: string;
  opacidad: number;
  soloEscritorio?: boolean;
}

/**
 * Conjunto determinista de copos para evitar desajustes de hidratación
 * y mantener un número acotado de nodos animados en pantalla.
 */
const COPOS_NIEVE: CopoNieve[] = [
  { id: 1, izquierda: "4%", tamano: 9, duracion: "14s", retraso: "-3s", opacidad: 0.7 },
  { id: 2, izquierda: "11%", tamano: 6, duracion: "17s", retraso: "-11s", opacidad: 0.55 },
  { id: 3, izquierda: "18%", tamano: 11, duracion: "13s", retraso: "-6s", opacidad: 0.75, soloEscritorio: true },
  { id: 4, izquierda: "25%", tamano: 7, duracion: "16s", retraso: "-9s", opacidad: 0.6 },
  { id: 5, izquierda: "33%", tamano: 10, duracion: "15s", retraso: "-1s", opacidad: 0.7, soloEscritorio: true },
  { id: 6, izquierda: "41%", tamano: 6, duracion: "18s", retraso: "-13s", opacidad: 0.5 },
  { id: 7, izquierda: "48%", tamano: 9, duracion: "14.5s", retraso: "-7s", opacidad: 0.65 },
  { id: 8, izquierda: "56%", tamano: 11, duracion: "13.5s", retraso: "-4s", opacidad: 0.75, soloEscritorio: true },
  { id: 9, izquierda: "63%", tamano: 7, duracion: "16.5s", retraso: "-12s", opacidad: 0.55 },
  { id: 10, izquierda: "70%", tamano: 10, duracion: "15.5s", retraso: "-2s", opacidad: 0.68 },
  { id: 11, izquierda: "77%", tamano: 6, duracion: "19s", retraso: "-14s", opacidad: 0.5, soloEscritorio: true },
  { id: 12, izquierda: "84%", tamano: 9, duracion: "14s", retraso: "-8s", opacidad: 0.7 },
  { id: 13, izquierda: "91%", tamano: 11, duracion: "16s", retraso: "-5s", opacidad: 0.72 },
  { id: 14, izquierda: "96%", tamano: 7, duracion: "17.5s", retraso: "-10s", opacidad: 0.58, soloEscritorio: true },
  { id: 15, izquierda: "14%", tamano: 8, duracion: "15s", retraso: "-15s", opacidad: 0.62, soloEscritorio: true },
  { id: 16, izquierda: "52%", tamano: 8, duracion: "16.5s", retraso: "-16s", opacidad: 0.6 },
];

/**
 * Fondo decorativo navideño con nieve cayendo suavemente y el trineo de Papá Noel
 * cruzando el cielo en segundo plano. Usa exclusivamente animaciones CSS por GPU
 * (transform y opacity) para cuidar la legibilidad y el rendimiento móvil.
 */
export function FondoNavideno() {
  return (
    <div
      aria-hidden="true"
      className="fondo-animado-navidad pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Trineo de Papá Noel con renos deslizándose en la parte superior */}
      <div className="trineo-pista absolute top-3 left-0 sm:top-5">
        <div className="trineo-vaiven">
          <svg
            viewBox="0 0 240 68"
            className="h-10 w-36 opacity-30 sm:h-14 sm:w-52 sm:opacity-35"
            fill="none"
          >
            {/* Estela dorada sutil detrás del trineo */}
            <circle cx="10" cy="40" r="1.8" fill="#c8963e" opacity="0.7" />
            <circle cx="20" cy="46" r="1.3" fill="#c8963e" opacity="0.55" />
            <circle cx="28" cy="37" r="1.5" fill="#b45309" opacity="0.6" />

            {/* Patines del trineo */}
            <path
              d="M34 54c12 2 34 2 46 0 4-.8 7-3.5 8-7"
              stroke="#9a6b24"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M42 54l3-7M68 54l-2-7"
              stroke="#9a6b24"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Cuerpo del trineo en rojo navidad y borde dorado */}
            <path
              d="M34 36c2 8 8 12 18 12h22c6 0 11-3 13-9l-7-3c-4 3-8 4-13 4H53c-5 0-9-3-11-7l-8 3z"
              fill="#9e1b24"
            />
            <path
              d="M36 37c4 6 10 9 18 9h20c5 0 9-2 11-6"
              stroke="#d4a843"
              strokeWidth="1.4"
              strokeLinecap="round"
            />

            {/* Bolsa de regalos y silueta de Papá Noel */}
            <ellipse cx="47" cy="34" rx="7" ry="6" fill="#164e32" />
            <circle cx="62" cy="27" r="4.5" fill="#9e1b24" />
            <path
              d="M55 39c1-5 4-8 8-8 3 0 6 3 7 8H55z"
              fill="#9e1b24"
            />
            <path d="M58 24l4-5 5 4-9 1z" fill="#9e1b24" />
            <circle cx="63" cy="18.5" r="1.6" fill="#fffdf8" />
            <path
              d="M60 28.5c1.5 2.5 4.5 2.5 6 0"
              stroke="#fffdf8"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Riendas doradas */}
            <path
              d="M72 34c18 2 38 1 56-4M72 34c32 3 68 1 98-5"
              stroke="#b8860b"
              strokeWidth="1"
              strokeDasharray="2 1"
              opacity="0.75"
            />

            {/* Segundo reno */}
            <g transform="translate(116, 18)">
              <path
                d="M10 18c6-2 14-2 20 1l5-7c1-1 3-1 3 1l-2 7c4 1 6 3 6 5l-5 1-3-3-4 8-3-1 2-7-10-1-5 7-3-1 3-8-4-1z"
                fill="#7c522b"
              />
              <path
                d="M35 11l3-5M36 9l3-1M33 11l-2-4"
                stroke="#7c522b"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </g>

            {/* Reno guía (Rodolfo) */}
            <g transform="translate(168, 14)">
              <path
                d="M10 18c6-2 14-2 20 1l5-7c1-1 3-1 3 1l-2 7c4 1 6 3 6 5l-5 1-3-3-4 8-3-1 2-7-10-1-5 7-3-1 3-8-4-1z"
                fill="#6b4423"
              />
              <path
                d="M35 11l3-5M36 9l3-1M33 11l-2-4"
                stroke="#6b4423"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              {/* Nariz brillante de Rodolfo */}
              <circle cx="43.5" cy="24" r="2.2" fill="#c81e1e" />
            </g>
          </svg>
        </div>
      </div>

      {/* Copos de nieve sutiles cayendo en el fondo */}
      {COPOS_NIEVE.map((copo) => {
        const estiloCopo: CSSProperties = {
          left: copo.izquierda,
          width: `${copo.tamano}px`,
          height: `${copo.tamano}px`,
          opacity: copo.opacidad,
          animationDuration: copo.duracion,
          animationDelay: copo.retraso,
        };

        return (
          <span
            key={copo.id}
            style={estiloCopo}
            className={`copo-nieve absolute -top-6 rounded-full ${
              copo.soloEscritorio ? "hidden sm:block" : "block"
            }`}
          />
        );
      })}
    </div>
  );
}
