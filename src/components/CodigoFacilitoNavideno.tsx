"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const MENSAJES_DINAMICOS = [
  "🎄 ¡Feliz Navidad y próspero código!",
  "✨ ¡Gracias por inspirar y enseñar a la comunidad!",
  "🎁 ¡Que cada commit llegue lleno de magia!",
  "💚 ¡Un saludo especial directo desde el Polo Norte!",
];

/**
 * Tarjeta festiva con el logo navideño de Código Facilito animado con movimiento
 * de saludo y un mensaje dinámico de "¡Gracias Código Facilito!!".
 */
export function CodigoFacilitoNavideno() {
  const [indiceMensaje, setIndiceMensaje] = useState(0);
  const [saludoExtra, setSaludoExtra] = useState(false);

  useEffect(() => {
    const intervalo = window.setInterval(() => {
      setIndiceMensaje((anterior) => (anterior + 1) % MENSAJES_DINAMICOS.length);
    }, 3600);

    return () => window.clearInterval(intervalo);
  }, []);

  function manejarSaludoInteractivo() {
    setSaludoExtra(true);
    setIndiceMensaje((anterior) => (anterior + 1) % MENSAJES_DINAMICOS.length);
    window.setTimeout(() => setSaludoExtra(false), 750);
  }

  return (
    <aside
      aria-label="Agradecimiento navideño a Código Facilito"
      className="mx-auto mt-5 max-w-2xl"
    >
      <button
        type="button"
        onClick={manejarSaludoInteractivo}
        title="Tocá para saludar y cambiar el mensaje festivo"
        className={`group flex w-full cursor-pointer flex-col items-center gap-4 rounded-3xl border border-[#ffd86b]/45 bg-[#0b2728]/80 px-5 py-3.5 text-left shadow-[0_14px_34px_-12px_rgba(0,0,0,0.6),inset_0_0_24px_rgba(255,216,107,0.08)] backdrop-blur-md transition duration-300 hover:border-[#ffd86b]/85 hover:bg-[#103536]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86b] sm:flex-row sm:gap-5 ${
          saludoExtra ? "scale-[1.02]" : ""
        }`}
      >
        {/* Logo navideño de Código Facilito con movimiento de saludo */}
        <div className="relative shrink-0">
          <div className="animacion-saludo-logo relative overflow-hidden rounded-2xl border-2 border-[#ffd86b]/70 bg-[#06181f] shadow-[0_8px_20px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/images/codigo-facilito-navidad.png"
              alt="Mascota navideña de Código Facilito saludando junto al árbol de Navidad"
              width={260}
              height={92}
              unoptimized
              priority
              className="h-20 w-52 object-cover object-center sm:h-24 sm:w-64"
            />
          </div>

          {/* Mano saludando animada sobre la esquina del logo */}
          <span
            aria-hidden="true"
            className="animacion-mano-saludo absolute -top-2.5 -right-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#ffd86b]/80 bg-[#9e1b24] text-base shadow-md"
          >
            👋
          </span>
        </div>

        {/* Texto dinámico de agradecimiento */}
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#34d399]/35 bg-[#164e32]/65 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#a7f3d0] uppercase">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#34d399]"
            />
            Invitado especial del taller
          </p>

          <p className="fuente-postal texto-gracias-dinamico mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            ¡Gracias Código Facilito!!
          </p>

          <p
            key={indiceMensaje}
            aria-live="polite"
            className="mt-1 min-h-[1.5rem] text-sm font-medium text-[#f7ecd4] transition-opacity duration-500"
          >
            {MENSAJES_DINAMICOS[indiceMensaje]}
          </p>
        </div>
      </button>
    </aside>
  );
}
