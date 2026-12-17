"use client";

import { useState, type FormEvent } from "react";
import { LIMITE_CARACTERES_CARTA } from "@/lib/santa";

interface SugerenciaRapida {
  etiqueta: string;
  texto: string;
}

const SUGERENCIAS_RAPIDAS: SugerenciaRapida[] = [
  {
    etiqueta: "Paz y unión familiar",
    texto:
      "Querido Papá Noel, este año solo quiero pedir salud, paz y muchos momentos felices junto a mi familia.",
  },
  {
    etiqueta: "Saludo a Rodolfo y los elfos",
    texto:
      "¡Hola Papá Noel! Quería agradecerte por tu trabajo y mandarles un abrazo enorme a Rodolfo y a todos los elfos del taller.",
  },
  {
    etiqueta: "Un libro de aventuras",
    texto:
      "Este año me porté muy bien y me encantaría recibir un libro lleno de historias mágicas para leer antes de dormir.",
  },
  {
    etiqueta: "Agradecimiento navideño",
    texto:
      "Gracias por mantener viva la ilusión cada diciembre. Prometo dejar galletas caseras y leche tibia junto al árbol.",
  },
];

interface FormularioCartaProps {
  enviando: boolean;
  errorServidor: string | null;
  onEnviar: (datos: {
    nombre: string;
    ciudad: string;
    carta: string;
  }) => Promise<boolean>;
}

/**
 * Panel izquierdo con el formulario de envío, chips de sugerencias rápidas y validación.
 */
export function FormularioCarta({
  enviando,
  errorServidor,
  onEnviar,
}: FormularioCartaProps) {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  const caracteresUsados = carta.length;
  const caracteresRestantes = LIMITE_CARACTERES_CARTA - caracteresUsados;
  const mensajeError = errorLocal ?? errorServidor;

  function aplicarSugerencia(textoSugerido: string) {
    setErrorLocal(null);
    setCarta(textoSugerido.slice(0, LIMITE_CARACTERES_CARTA));
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorLocal(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setErrorLocal(
        "Completá tu nombre, tu ciudad y tu carta para que los elfos sepan dónde responder."
      );
      return;
    }

    if (cartaLimpia.length > LIMITE_CARACTERES_CARTA) {
      setErrorLocal(
        `Tu carta supera el límite de ${LIMITE_CARACTERES_CARTA} caracteres.`
      );
      return;
    }

    const exito = await onEnviar({
      nombre: nombreLimpio,
      ciudad: ciudadLimpia,
      carta: cartaLimpia,
    });

    if (exito) {
      setCarta("");
    }
  }

  return (
    <section
      aria-labelledby="titulo-formulario"
      className="rounded-3xl border-2 border-[#c8963e]/45 bg-[#fcf6e8] p-5 shadow-[0_12px_30px_-12px_rgba(74,47,18,0.22),inset_0_0_28px_rgba(180,132,64,0.08)] sm:p-8"
    >
      <div className="mb-6 border-b border-[#c8963e]/35 pb-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#164e32]/25 bg-[#164e32]/10 px-3 py-1 text-xs font-bold tracking-wide text-[#164e32] uppercase">
          <span aria-hidden="true" className="text-[#9e1b24]">
            ❄
          </span>{" "}
          Correo del Polo Norte
        </span>
        <h2
          id="titulo-formulario"
          className="fuente-postal mt-3 text-2xl font-bold text-[#231710] sm:text-3xl"
        >
          Escribí tu carta para Papá Noel
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#523e30]">
          Contanos cómo te llamás, desde dónde escribís y qué te gustaría decirle
          a Papá Noel.
        </p>
      </div>

      <form onSubmit={manejarEnvio} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="nombre"
              className="mb-1.5 block text-sm font-semibold text-[#231710]"
            >
              Tu nombre
            </label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              required
              maxLength={80}
              disabled={enviando}
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                if (errorLocal) setErrorLocal(null);
              }}
              placeholder="Ej. Lucía"
              className="w-full rounded-xl border border-[#cbb082] bg-[#fffdf7] px-4 py-2.5 text-base text-[#231710] placeholder-[#7e6754] transition focus:border-[#9e1b24] focus:outline-none focus:ring-2 focus:ring-[#9e1b24]/20 disabled:cursor-not-allowed disabled:bg-[#f2e7cf]"
            />
          </div>

          <div>
            <label
              htmlFor="ciudad"
              className="mb-1.5 block text-sm font-semibold text-[#231710]"
            >
              Tu ciudad
            </label>
            <input
              id="ciudad"
              name="ciudad"
              type="text"
              required
              maxLength={80}
              disabled={enviando}
              value={ciudad}
              onChange={(e) => {
                setCiudad(e.target.value);
                if (errorLocal) setErrorLocal(null);
              }}
              placeholder="Ej. Córdoba"
              className="w-full rounded-xl border border-[#cbb082] bg-[#fffdf7] px-4 py-2.5 text-base text-[#231710] placeholder-[#7e6754] transition focus:border-[#9e1b24] focus:outline-none focus:ring-2 focus:ring-[#9e1b24]/20 disabled:cursor-not-allowed disabled:bg-[#f2e7cf]"
            />
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold tracking-wide text-[#7d5208] uppercase">
            Sugerencias rápidas
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
              <button
                key={sugerencia.etiqueta}
                type="button"
                disabled={enviando}
                onClick={() => aplicarSugerencia(sugerencia.texto)}
                className="cursor-pointer rounded-full border border-[#c8963e]/55 bg-[#f7ecd4] px-3 py-1.5 text-xs font-semibold text-[#3a281c] transition hover:border-[#164e32]/60 hover:bg-[#164e32]/10 hover:text-[#164e32] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164e32] disabled:cursor-not-allowed disabled:opacity-60"
              >
                + {sugerencia.etiqueta}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="carta"
              className="block text-sm font-semibold text-[#231710]"
            >
              Tu carta para Papá Noel
            </label>
            <span
              className={`text-xs font-semibold ${
                caracteresRestantes <= 40 ? "text-[#9e1b24]" : "text-[#523e30]"
              }`}
              aria-live="polite"
            >
              {caracteresUsados} / {LIMITE_CARACTERES_CARTA}
            </span>
          </div>
          <textarea
            id="carta"
            name="carta"
            rows={5}
            required
            maxLength={LIMITE_CARACTERES_CARTA}
            disabled={enviando}
            value={carta}
            onChange={(e) => {
              setCarta(e.target.value);
              if (errorLocal) setErrorLocal(null);
            }}
            placeholder="Querido Papá Noel, este año quiero contarte..."
            className="w-full resize-y rounded-xl border border-[#cbb082] bg-[#fffdf7] px-4 py-3 text-base leading-relaxed text-[#231710] placeholder-[#7e6754] transition focus:border-[#9e1b24] focus:outline-none focus:ring-2 focus:ring-[#9e1b24]/20 disabled:cursor-not-allowed disabled:bg-[#f2e7cf]"
          />
        </div>

        {mensajeError && (
          <div
            role="alert"
            className="rounded-xl border border-[#9e1b24]/35 bg-[#9e1b24]/10 px-4 py-3 text-sm font-semibold text-[#7a1119]"
          >
            {mensajeError}
          </div>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[#d4a843]/70 bg-[#9e1b24] px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-[#7a1119] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b24] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fcf6e8] disabled:cursor-wait disabled:bg-[#9e1b24]/80"
        >
          {enviando ? (
            <>
              <span
                aria-hidden="true"
                className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
              />
              <span>Los elfos están entregando tu carta...</span>
            </>
          ) : (
            <>
              <span aria-hidden="true" className="text-[#f7e3b5]">
                ✉
              </span>
              <span>Enviar carta al Polo Norte</span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
