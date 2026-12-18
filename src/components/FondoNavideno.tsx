"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { reproducirSonidoTrineo } from "@/lib/sonidoTrineo";

interface CopoNieve {
  id: number;
  izquierda: string;
  tamano: number;
  duracion: string;
  retraso: string;
  opacidad: number;
  tipo: "cristal" | "esfera";
  soloEscritorio?: boolean;
}

interface EstrellaCielo {
  id: number;
  izquierda: string;
  arriba: string;
  tamano: number;
  retraso: string;
}

/**
 * Conjunto determinista de copos grandes (15 px a 36 px) mezclando cristales SVG
 * y esferas suaves de nieve para evitar desajustes de hidratación.
 */
const COPOS_NIEVE: CopoNieve[] = [
  { id: 1, izquierda: "3%", tamano: 26, duracion: "14s", retraso: "-3s", opacidad: 0.85, tipo: "cristal" },
  { id: 2, izquierda: "9%", tamano: 16, duracion: "17s", retraso: "-11s", opacidad: 0.65, tipo: "esfera" },
  { id: 3, izquierda: "15%", tamano: 32, duracion: "13.5s", retraso: "-6s", opacidad: 0.82, tipo: "cristal", soloEscritorio: true },
  { id: 4, izquierda: "21%", tamano: 18, duracion: "16s", retraso: "-9s", opacidad: 0.72, tipo: "esfera" },
  { id: 5, izquierda: "27%", tamano: 28, duracion: "15s", retraso: "-1s", opacidad: 0.8, tipo: "cristal", soloEscritorio: true },
  { id: 6, izquierda: "34%", tamano: 20, duracion: "18s", retraso: "-13s", opacidad: 0.68, tipo: "esfera" },
  { id: 7, izquierda: "40%", tamano: 34, duracion: "14.5s", retraso: "-7s", opacidad: 0.86, tipo: "cristal" },
  { id: 8, izquierda: "46%", tamano: 17, duracion: "15.5s", retraso: "-4s", opacidad: 0.7, tipo: "esfera", soloEscritorio: true },
  { id: 9, izquierda: "52%", tamano: 24, duracion: "16.5s", retraso: "-12s", opacidad: 0.78, tipo: "cristal" },
  { id: 10, izquierda: "58%", tamano: 22, duracion: "15s", retraso: "-2s", opacidad: 0.74, tipo: "esfera", soloEscritorio: true },
  { id: 11, izquierda: "64%", tamano: 36, duracion: "18.5s", retraso: "-14s", opacidad: 0.84, tipo: "cristal" },
  { id: 12, izquierda: "70%", tamano: 15, duracion: "14s", retraso: "-8s", opacidad: 0.66, tipo: "esfera", soloEscritorio: true },
  { id: 13, izquierda: "76%", tamano: 30, duracion: "16s", retraso: "-5s", opacidad: 0.84, tipo: "cristal" },
  { id: 14, izquierda: "82%", tamano: 19, duracion: "17.5s", retraso: "-10s", opacidad: 0.72, tipo: "esfera", soloEscritorio: true },
  { id: 15, izquierda: "88%", tamano: 27, duracion: "14.5s", retraso: "-15s", opacidad: 0.8, tipo: "cristal" },
  { id: 16, izquierda: "94%", tamano: 21, duracion: "16.5s", retraso: "-16s", opacidad: 0.75, tipo: "esfera" },
  { id: 17, izquierda: "12%", tamano: 24, duracion: "19s", retraso: "-7.5s", opacidad: 0.75, tipo: "cristal", soloEscritorio: true },
  { id: 18, izquierda: "61%", tamano: 22, duracion: "13s", retraso: "-4.5s", opacidad: 0.76, tipo: "esfera", soloEscritorio: true },
];

const ESTRELLAS_CIELO: EstrellaCielo[] = [
  { id: 1, izquierda: "6%", arriba: "11%", tamano: 3, retraso: "0s" },
  { id: 2, izquierda: "14%", arriba: "19%", tamano: 4, retraso: "0.8s" },
  { id: 3, izquierda: "24%", arriba: "9%", tamano: 3, retraso: "1.6s" },
  { id: 4, izquierda: "33%", arriba: "22%", tamano: 2.5, retraso: "2.1s" },
  { id: 5, izquierda: "44%", arriba: "12%", tamano: 4, retraso: "0.4s" },
  { id: 6, izquierda: "55%", arriba: "17%", tamano: 3, retraso: "1.3s" },
  { id: 7, izquierda: "66%", arriba: "8%", tamano: 4, retraso: "2.6s" },
  { id: 8, izquierda: "75%", arriba: "20%", tamano: 3, retraso: "0.9s" },
  { id: 9, izquierda: "85%", arriba: "11%", tamano: 3.5, retraso: "1.9s" },
  { id: 10, izquierda: "93%", arriba: "18%", tamano: 3, retraso: "2.4s" },
  { id: 11, izquierda: "29%", arriba: "30%", tamano: 2.5, retraso: "1.1s" },
  { id: 12, izquierda: "71%", arriba: "29%", tamano: 3, retraso: "0.3s" },
];

/**
 * Ilustración SVG detallada y de gran escala del trineo de Papá Noel
 * tirado por un equipo de 4 renos con Rodolfo al frente y estela dorada.
 */
function TrineoDetallado({ className }: { className?: string }) {
  const prefijo = useId().replace(/:/g, "");

  return (
    <svg
      viewBox="0 0 640 190"
      className={className}
      fill="none"
    >
      <defs>
        <linearGradient id={`${prefijo}-cuerpo`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d92638" />
          <stop offset="55%" stopColor="#9e1b24" />
          <stop offset="100%" stopColor="#5e0d14" />
        </linearGradient>
        <linearGradient id={`${prefijo}-oro`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffe89e" />
          <stop offset="50%" stopColor="#d4a843" />
          <stop offset="100%" stopColor="#9c6c19" />
        </linearGradient>
        <linearGradient id={`${prefijo}-reno-a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9b6638" />
          <stop offset="100%" stopColor="#5c381b" />
        </linearGradient>
        <linearGradient id={`${prefijo}-reno-b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#82522a" />
          <stop offset="100%" stopColor="#482a13" />
        </linearGradient>
        <radialGradient id={`${prefijo}-nariz`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff4d5a" stopOpacity="1" />
          <stop offset="45%" stopColor="#ef233c" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ef233c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${prefijo}-farol`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff3b0" stopOpacity="1" />
          <stop offset="55%" stopColor="#ffd166" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Estela mágica dorada detrás del trineo */}
      <g opacity="0.9">
        <path
          d="M10 128 Q 70 118, 125 130"
          stroke={`url(#${prefijo}-oro)`}
          strokeWidth="2.4"
          strokeDasharray="6 6"
          opacity="0.55"
        />
        <path
          d="M22 142 Q 82 135, 134 143"
          stroke="#ffe89e"
          strokeWidth="1.6"
          strokeDasharray="3 7"
          opacity="0.45"
        />
        <circle cx="24" cy="124" r="3" fill="#ffe89e" opacity="0.85" />
        <circle cx="48" cy="136" r="2.2" fill="#ffd166" opacity="0.75" />
        <circle cx="72" cy="116" r="2.6" fill="#ffffff" opacity="0.8" />
        <circle cx="94" cy="144" r="2" fill="#ffd166" opacity="0.7" />
        {/* Destellos de 4 puntas */}
        <path d="M38 112 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z" fill="#ffe89e" opacity="0.9" />
        <path d="M84 126 l1.5 4.5 l4.5 1.5 l-4.5 1.5 l-1.5 4.5 l-1.5 -4.5 l-4.5 -1.5 l4.5 -1.5 z" fill="#fff8dc" opacity="0.85" />
      </g>

      {/* Patines metálicos curvos del trineo con volutas ornamentales */}
      <path
        d="M110 156 C 148 164, 224 164, 260 156 C 276 152, 286 140, 284 128 C 283 121, 275 119, 271 124 C 268 128, 272 133, 277 132"
        stroke={`url(#${prefijo}-oro)`}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d="M115 150 C 150 156, 222 156, 255 150"
        stroke="#8d5e13"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Soportes verticales del patín */}
      <path
        d="M142 158 L 150 134 M 188 160 L 190 136 M 234 157 L 228 134"
        stroke={`url(#${prefijo}-oro)`}
        strokeWidth="3.6"
        strokeLinecap="round"
      />

      {/* Saco gigante de juguetes y regalos envueltos */}
      <g>
        <path
          d="M126 116 C 118 96, 126 70, 148 64 C 166 59, 180 76, 178 114 Z"
          fill="#1b5e3a"
          stroke="#0f3a24"
          strokeWidth="2"
        />
        {/* Cajas de regalo asomando del saco */}
        <rect x="134" y="54" width="18" height="16" rx="2" transform="rotate(-12 134 54)" fill="#e63946" stroke="#ffd166" strokeWidth="1.4" />
        <path d="M141 53 l3 15 M133 62 l17 -3" stroke="#ffd166" strokeWidth="2" />
        <rect x="152" y="50" width="16" height="17" rx="2" transform="rotate(10 152 50)" fill="#ffd166" stroke="#9e1b24" strokeWidth="1.4" />
        <path d="M160 51 l-2 15 M151 59 l16 2" stroke="#9e1b24" strokeWidth="2" />
        <circle cx="146" cy="74" r="5" fill="#38bdf8" />
      </g>

      {/* Papá Noel sentado al mando del trineo */}
      <g>
        {/* Abrigo rojo con ribete blanco */}
        <path
          d="M174 118 C 176 92, 190 78, 206 78 C 222 78, 232 94, 232 118 Z"
          fill="#b91c2c"
          stroke="#7a1119"
          strokeWidth="1.5"
        />
        {/* Cinturón negro con hebilla dorada */}
        <path d="M178 106 Q 204 110 230 106" stroke="#1f1a17" strokeWidth="5.5" strokeLinecap="round" />
        <rect x="200" y="102" width="10" height="8" rx="1.5" stroke="#ffd166" strokeWidth="2" fill="none" />
        {/* Rostro amable */}
        <circle cx="206" cy="66" r="11" fill="#fbd2b6" />
        <circle cx="210" cy="64" r="1.4" fill="#231710" />
        <circle cx="212" cy="67.5" r="2.2" fill="#f28482" opacity="0.7" />
        {/* Barba blanca abundante */}
        <path
          d="M196 67 C 195 82, 204 92, 212 88 C 220 84, 222 73, 216 67 C 212 72, 201 72, 196 67 Z"
          fill="#fffdf8"
        />
        {/* Gorro de Papá Noel */}
        <path d="M193 60 C 195 45, 212 42, 222 50 L 200 58 Z" fill="#b91c2c" />
        <path d="M192 59 Q 207 54 218 60" stroke="#fffdf8" strokeWidth="5" strokeLinecap="round" />
        <circle cx="190" cy="52" r="4.2" fill="#fffdf8" />
        {/* Brazo extendido sujetando riendas */}
        <path d="M214 88 L 238 96" stroke="#b91c2c" strokeWidth="9" strokeLinecap="round" />
        <circle cx="241" cy="97" r="4.5" fill="#fffdf8" />
        <circle cx="242" cy="97" r="4" fill="#164e32" />
      </g>

      {/* Carrocería del trineo (delante de Papá Noel y el saco para dar profundidad) */}
      <path
        d="M114 96 C 122 126, 146 140, 184 140 L 246 140 C 266 140, 276 125, 274 102 C 264 104, 254 114, 240 116 C 216 119, 194 115, 174 106 C 154 97, 134 92, 114 96 Z"
        fill={`url(#${prefijo}-cuerpo)`}
        stroke={`url(#${prefijo}-oro)`}
        strokeWidth="3.2"
      />
      {/* Moldura dorada lateral y voluta trasera */}
      <path
        d="M126 106 C 145 125, 172 132, 244 131 C 257 130, 265 122, 268 112"
        stroke={`url(#${prefijo}-oro)`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M120 96 C 110 88, 108 74, 120 72 C 128 70, 132 78, 126 83"
        stroke={`url(#${prefijo}-oro)`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />

      {/* Farolito cálido en la proa del trineo */}
      <g transform="translate(274, 98)">
        <circle cx="0" cy="0" r="16" fill={`url(#${prefijo}-farol)`} />
        <rect x="-4" y="-6" width="8" height="11" rx="2" fill="#ffe066" stroke="#8d5e13" strokeWidth="1.5" />
        <path d="M-5 -6 L 5 -6 L 0 -11 Z" fill="#8d5e13" />
      </g>

      {/* Riendas doradas tensas conectando con los 4 renos */}
      <g stroke={`url(#${prefijo}-oro)`} strokeWidth="1.5" opacity="0.85">
        <path d="M244 97 Q 312 104 378 88" />
        <path d="M244 97 Q 350 108 455 82" />
        <path d="M244 97 Q 396 102 528 74" />
        <path d="M244 97 Q 420 112 588 68" />
      </g>

      {/* Reno 4 (trasero lejano, ligeramente más arriba y oscuro para perspectiva) */}
      <g transform="translate(328, 48) scale(0.86)">
        <path
          d="M18 46 C 34 38, 56 38, 72 44 L 84 23 C 86 19, 92 20, 92 24 L 88 38 C 97 39, 104 43, 104 48 C 103 52, 96 52, 90 50 L 82 54 L 94 74 L 88 76 L 74 58 L 54 58 L 62 76 L 56 78 L 44 59 L 30 59 L 16 74 L 10 70 L 22 52 L 10 47 Z"
          fill={`url(#${prefijo}-reno-b)`}
        />
        <path d="M84 22 L 90 6 M 88 14 L 98 10 M 86 18 L 78 12" stroke="#482a13" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M74 44 L 84 52" stroke="#9e1b24" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="84" cy="53" r="2.6" fill="#ffd166" />
      </g>

      {/* Reno 3 (trasero cercano) */}
      <g transform="translate(365, 62) scale(0.95)">
        <path
          d="M18 46 C 34 38, 56 38, 72 44 L 84 23 C 86 19, 92 20, 92 24 L 88 38 C 97 39, 104 43, 104 48 C 103 52, 96 52, 90 50 L 82 54 L 94 74 L 88 76 L 74 58 L 54 58 L 62 76 L 56 78 L 44 59 L 30 59 L 16 74 L 10 70 L 22 52 L 10 47 Z"
          fill={`url(#${prefijo}-reno-a)`}
        />
        <path d="M40 53 Q 56 56 68 52" stroke="#c99a6b" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
        <path d="M84 22 L 90 6 M 88 14 L 98 10 M 86 18 L 78 12" stroke="#5c381b" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M74 44 L 84 52" stroke="#b91c2c" strokeWidth="4" strokeLinecap="round" />
        <circle cx="84" cy="53" r="3" fill="#ffd166" />
      </g>

      {/* Reno 2 (delantero secundario) */}
      <g transform="translate(454, 40) scale(0.9)">
        <path
          d="M18 46 C 34 38, 56 38, 72 44 L 84 23 C 86 19, 92 20, 92 24 L 88 38 C 97 39, 104 43, 104 48 C 103 52, 96 52, 90 50 L 82 54 L 94 74 L 88 76 L 74 58 L 54 58 L 62 76 L 56 78 L 44 59 L 30 59 L 16 74 L 10 70 L 22 52 L 10 47 Z"
          fill={`url(#${prefijo}-reno-b)`}
        />
        <path d="M84 22 L 90 6 M 88 14 L 98 10 M 86 18 L 78 12" stroke="#482a13" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M74 44 L 84 52" stroke="#9e1b24" strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="84" cy="53" r="2.8" fill="#ffd166" />
      </g>

      {/* Reno líder: Rodolfo con su brillante nariz roja */}
      <g transform="translate(508, 48)">
        <path
          d="M18 46 C 34 38, 56 38, 72 44 L 84 23 C 86 19, 92 20, 92 24 L 88 38 C 97 39, 104 43, 104 48 C 103 52, 96 52, 90 50 L 82 54 L 94 74 L 88 76 L 74 58 L 54 58 L 62 76 L 56 78 L 44 59 L 30 59 L 16 74 L 10 70 L 22 52 L 10 47 Z"
          fill={`url(#${prefijo}-reno-a)`}
        />
        {/* Pecho y lomo sombreados */}
        <path d="M40 53 Q 56 56 68 52" stroke="#c99a6b" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
        {/* Cornamenta ramificada */}
        <path d="M84 22 L 92 4 M 89 12 L 100 8 M 86 17 L 77 10 M 90 8 L 83 3" stroke="#5c381b" strokeWidth="2.6" strokeLinecap="round" />
        {/* Collar rojo con cascabel dorado */}
        <path d="M74 44 L 84 52" stroke="#d92638" strokeWidth="4.2" strokeLinecap="round" />
        <circle cx="84" cy="53" r="3.2" fill="#ffe066" />
        {/* Ojo */}
        <circle cx="89" cy="36" r="1.5" fill="#1a1109" />
        {/* Resplandor mágico de la nariz de Rodolfo */}
        <circle cx="104" cy="46" r="16" fill={`url(#${prefijo}-nariz)`} />
        <circle cx="104" cy="46" r="4.2" fill="#ff2a3c" />
        <circle cx="103" cy="44.8" r="1.3" fill="#ffd6da" />
      </g>
    </svg>
  );
}

/**
 * Fondo navideño nocturno del Polo Norte:
 * - Cielo estrellado con luna llena y paisaje nevado de pinos.
 * - Copos de nieve grandes cayendo suavemente.
 * - Entrada triunfal del trineo de Papá Noel con sonido al iniciar la página,
 *   que luego se ubica suavemente en el fondo del cielo.
 */
export function FondoNavideno() {
  const [faseTrineo, setFaseTrineo] = useState<"entrada" | "fondo">("entrada");
  const [claveEntrada, setClaveEntrada] = useState(0);
  const [audioBloqueado, setAudioBloqueado] = useState(false);
  const [sonidoActivo, setSonidoActivo] = useState(false);
  const reproduciendoEnVueloRef = useRef(false);

  const dispararSonido = useCallback(async () => {
    const resultado = await reproducirSonidoTrineo();
    if (resultado === "reproducido") {
      setAudioBloqueado(false);
      setSonidoActivo(true);
      reproduciendoEnVueloRef.current = true;
      return true;
    }
    if (resultado === "bloqueado") {
      setAudioBloqueado(true);
    }
    return false;
  }, []);

  // Al iniciar la página, intentamos reproducir el sonido del trineo durante su entrada
  useEffect(() => {
    const reducirMovimiento = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducirMovimiento) {
      setFaseTrineo("fondo");
      return;
    }

    void dispararSonido();

    // Si el navegador bloquea el autoplay inicial, desbloqueamos al primer clic o tecla
    const alPrimeraInteraccion = () => {
      if (!reproduciendoEnVueloRef.current) {
        void dispararSonido();
      }
      window.removeEventListener("pointerdown", alPrimeraInteraccion);
      window.removeEventListener("keydown", alPrimeraInteraccion);
    };

    window.addEventListener("pointerdown", alPrimeraInteraccion, { passive: true });
    window.addEventListener("keydown", alPrimeraInteraccion, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", alPrimeraInteraccion);
      window.removeEventListener("keydown", alPrimeraInteraccion);
    };
  }, [dispararSonido]);

  // Temporizador de respaldo por si onAnimationEnd no dispara (pestaña oculta, etc.)
  useEffect(() => {
    if (faseTrineo !== "entrada") return;
    const temporizador = window.setTimeout(() => {
      setFaseTrineo("fondo");
    }, 6000);
    return () => window.clearTimeout(temporizador);
  }, [faseTrineo, claveEntrada]);

  function manejarRepetirTrineo() {
    reproduciendoEnVueloRef.current = false;
    setFaseTrineo("entrada");
    setClaveEntrada((anterior) => anterior + 1);
    void dispararSonido();
  }

  return (
    <>
      {/* Capa fija trasera del paisaje navideño nocturno */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        {/* Luna llena brillante sobre el cielo polar */}
        <div className="absolute top-16 right-[7%] h-24 w-24 rounded-full bg-[radial-gradient(circle_at_38%_38%,#fffdf2_0%,#fbe8a6_55%,rgba(251,232,166,0.12)_76%,transparent_100%)] opacity-85 blur-[0.5px] sm:top-20 sm:right-[10%] sm:h-36 sm:w-36" />

        {/* Estrellas titilantes en el cielo nocturno */}
        {ESTRELLAS_CIELO.map((estrella) => (
          <span
            key={estrella.id}
            style={{
              left: estrella.izquierda,
              top: estrella.arriba,
              width: `${estrella.tamano}px`,
              height: `${estrella.tamano}px`,
              animationDelay: estrella.retraso,
            }}
            className="estrella-cielo absolute rounded-full bg-[#fff7d6] shadow-[0_0_8px_rgba(255,245,200,0.9)]"
          />
        ))}

        {/* Trineo ya ubicado suavemente en el fondo después de su pasada inicial */}
        {faseTrineo === "fondo" && (
          <div className="trineo-fondo-reposo absolute top-16 right-[3%] opacity-50 transition-opacity duration-1000 sm:top-20 sm:right-[6%] sm:opacity-60">
            <div className="trineo-vaiven">
              <TrineoDetallado className="h-auto w-[230px] drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)] sm:w-[360px] lg:w-[430px]" />
            </div>
          </div>
        )}

        {/* Copos de nieve más grandes cayendo por todo el cielo */}
        {COPOS_NIEVE.map((copo) => {
          const estiloCopo: CSSProperties = {
            left: copo.izquierda,
            width: `${copo.tamano}px`,
            height: `${copo.tamano}px`,
            opacity: copo.opacidad,
            animationDuration: copo.duracion,
            animationDelay: copo.retraso,
          };

          const visibilidad = copo.soloEscritorio ? "hidden sm:block" : "block";

          if (copo.tipo === "cristal") {
            return (
              <span
                key={copo.id}
                style={estiloCopo}
                className={`copo-nieve absolute -top-10 ${visibilidad} text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.65)]`}
              >
                <svg viewBox="0 0 32 32" className="h-full w-full" fill="none">
                  <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                    <path d="M16 2v28M3.9 9l24.2 14M28.1 9L3.9 23" />
                    <path d="M12.5 5.5L16 9l3.5-3.5M12.5 26.5L16 23l3.5 3.5" />
                    <path d="M5.5 13.5L9.8 12l-1.3-4.3M26.5 18.5L22.2 20l1.3 4.3" />
                    <path d="M26.5 13.5L22.2 12l1.3-4.3M5.5 18.5L9.8 20l-1.3 4.3" />
                  </g>
                  <circle cx="16" cy="16" r="2.2" fill="currentColor" />
                </svg>
              </span>
            );
          }

          return (
            <span
              key={copo.id}
              style={estiloCopo}
              className={`copo-nieve copo-nieve-esfera absolute -top-10 rounded-full ${visibilidad}`}
            />
          );
        })}

        {/* Horizonte nevado con siluetas de pinos navideños en el borde inferior */}
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-28 w-full sm:h-44"
          fill="none"
        >
          {/* Colinas nevadas lejanas */}
          <path
            d="M0 165 Q 240 110 520 155 T 1040 145 T 1440 160 L 1440 220 L 0 220 Z"
            fill="#0d3528"
            opacity="0.82"
          />
          {/* Siluetas de pinos del Polo Norte */}
          {[
            { x: 45, s: 1.05 },
            { x: 115, s: 0.8 },
            { x: 210, s: 1.15 },
            { x: 310, s: 0.75 },
            { x: 1120, s: 0.85 },
            { x: 1210, s: 1.2 },
            { x: 1315, s: 0.9 },
            { x: 1395, s: 1.1 },
          ].map((pino) => (
            <g
              key={pino.x}
              transform={`translate(${pino.x}, 182) scale(${pino.s})`}
            >
              <path d="M0 -88 L-24 -42 L-11 -42 L-30 -8 L-13 -8 L-36 28 L36 28 L13 -8 L30 -8 L11 -42 L24 -42 Z" fill="#09291e" />
              <path d="M0 -88 L-11 -66 L0 -69 L11 -66 Z" fill="#e6f2ff" opacity="0.55" />
            </g>
          ))}
          {/* Manto blanco de nieve en primer plano */}
          <path
            d="M0 184 Q 310 156 640 182 T 1260 176 Q 1360 170 1440 182 L 1440 220 L 0 220 Z"
            fill="#e8f3ff"
            opacity="0.16"
          />
        </svg>
      </div>

      {/* Pasada triunfal del trineo al iniciar la página (por delante del cielo superior) */}
      {faseTrineo === "entrada" && (
        <div
          key={claveEntrada}
          aria-hidden="true"
          onAnimationEnd={() => setFaseTrineo("fondo")}
          className="trineo-entrada pointer-events-none fixed top-14 left-0 z-30 select-none sm:top-16"
        >
          <div className="trineo-vaiven">
            <TrineoDetallado className="h-auto w-[340px] drop-shadow-[0_12px_28px_rgba(0,0,0,0.55)] sm:w-[560px] lg:w-[680px]" />
          </div>
        </div>
      )}

      {/* Control flotante discreto para escuchar o repetir el paso del trineo */}
      <div className="fixed bottom-4 left-4 z-30 flex items-center gap-2">
        {audioBloqueado && !sonidoActivo ? (
          <button
            type="button"
            onClick={manejarRepetirTrineo}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-[#ffd86b]/60 bg-[#9e1b24]/95 px-3.5 py-2 text-xs font-semibold text-[#fff9ec] shadow-lg backdrop-blur-sm transition hover:bg-[#7a1119] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86b]"
          >
            <span aria-hidden="true">🔔</span>
            <span>Activar sonido del trineo</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={manejarRepetirTrineo}
            title="Volver a pasar el trineo con sonido"
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#ffd86b]/45 bg-[#0b2434]/85 px-3 py-1.5 text-xs font-semibold text-[#fdf7ea] shadow-md backdrop-blur-sm transition hover:border-[#ffd86b]/80 hover:bg-[#12384c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86b]"
          >
            <span aria-hidden="true">🛷</span>
            <span>Pasar trineo</span>
          </button>
        )}
      </div>
    </>
  );
}
