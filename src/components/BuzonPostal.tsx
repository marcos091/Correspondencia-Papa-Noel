"use client";

import { useState } from "react";
import { ModalVideoSanta } from "@/components/ModalVideoSanta";
import type { RegistroCarta } from "@/lib/santa";

export type PestanaBuzon = "postal" | "recientes";

interface BuzonPostalProps {
  pestanaActiva: PestanaBuzon;
  onCambiarPestana: (pestana: PestanaBuzon) => void;
  enviando: boolean;
  postalActual: RegistroCarta | null;
  cartasRecientes: RegistroCarta[];
  cargandoRecientes: boolean;
  onSeleccionarCarta: (registro: RegistroCarta) => void;
}

/**
 * Formatea una fecha ISO en español legible para el destinatario.
 */
function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

/**
 * Separa los párrafos del mensaje de la despedida y firma oficial
 * para resaltar la firma manuscrita "Papá Noel, Polo Norte" al pie de la postal.
 */
function separarCuerpoYFirma(respuesta: string): {
  parrafos: string[];
  despedida: string | null;
  firma: string;
} {
  const bloques = respuesta
    .split("\n\n")
    .map((bloque) => bloque.trim())
    .filter(Boolean);

  if (bloques.length === 0) {
    return {
      parrafos: [],
      despedida: null,
      firma: "Papá Noel, Polo Norte",
    };
  }

  const ultimoBloque = bloques[bloques.length - 1];
  const lineasUltimo = ultimoBloque
    .split("\n")
    .map((linea) => linea.trim())
    .filter(Boolean);
  const ultimaLinea = lineasUltimo[lineasUltimo.length - 1] ?? "";

  if (/papá noel|santa/i.test(ultimaLinea)) {
    const despedida =
      lineasUltimo.length > 1 ? lineasUltimo.slice(0, -1).join(" ") : null;
    return {
      parrafos: bloques.slice(0, -1),
      despedida,
      firma: "Papá Noel, Polo Norte",
    };
  }

  return {
    parrafos: bloques,
    despedida: null,
    firma: "Papá Noel, Polo Norte",
  };
}

/**
 * Estampilla navideña y matasellos del Polo Norte en SVG inline.
 */
function EstampillaPoloNorte() {
  return (
    <div className="relative flex shrink-0 items-center gap-2">
      {/* Ondas y sello circular de matasellos postal */}
      <div
        aria-hidden="true"
        className="hidden items-center sm:flex"
      >
        <svg
          width="54"
          height="54"
          viewBox="0 0 60 60"
          className="-mr-4 rotate-[-10deg] opacity-75"
        >
          <circle
            cx="30"
            cy="30"
            r="25"
            fill="none"
            stroke="#9e1b24"
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
          <circle
            cx="30"
            cy="30"
            r="17"
            fill="none"
            stroke="#9e1b24"
            strokeWidth="1"
          />
          <text
            x="30"
            y="21"
            textAnchor="middle"
            fontSize="5.4"
            fontWeight="bold"
            fill="#9e1b24"
            letterSpacing="0.8"
          >
            POLO NORTE
          </text>
          <text
            x="30"
            y="32"
            textAnchor="middle"
            fontSize="6"
            fontWeight="bold"
            fill="#164e32"
          >
            ★ 25 DIC ★
          </text>
          <text
            x="30"
            y="43"
            textAnchor="middle"
            fontSize="4.8"
            fontWeight="bold"
            fill="#9e1b24"
          >
            OFICIAL
          </text>
        </svg>
      </div>

      {/* Estampilla festiva con borde dorado dentado */}
      <div className="rotate-2 rounded-md border-2 border-dotted border-[#b8860b] bg-[#fbf0d8] p-1.5 shadow-xs">
        <svg
          width="48"
          height="56"
          viewBox="0 0 48 56"
          role="img"
          aria-label="Estampilla navideña del Polo Norte"
        >
          <rect width="48" height="56" rx="3" fill="#164e32" />
          <rect
            x="2.5"
            y="2.5"
            width="43"
            height="51"
            rx="2"
            fill="none"
            stroke="#d4a843"
            strokeWidth="1"
          />
          <path d="M24 10L12 31h24L24 10z" fill="#fcf6e8" opacity="0.95" />
          <path d="M24 15L14 33h20L24 15z" fill="#9e1b24" />
          <circle cx="24" cy="10" r="2.8" fill="#e5be53" />
          <rect x="21" y="33" width="6" height="6" fill="#7c4a21" />
          <text
            x="24"
            y="48"
            textAnchor="middle"
            fontSize="6.2"
            fontWeight="bold"
            fill="#f7e3b5"
            letterSpacing="0.6"
          >
            POLO NORTE
          </text>
        </svg>
      </div>
    </div>
  );
}

/**
 * Panel derecho que representa el buzón postal navideño con sus dos pestañas.
 */
export function BuzonPostal({
  pestanaActiva,
  onCambiarPestana,
  enviando,
  postalActual,
  cartasRecientes,
  cargandoRecientes,
  onSeleccionarCarta,
}: BuzonPostalProps) {
  const [mostrarVideo, setMostrarVideo] = useState(false);
  const contenidoPostal = postalActual
    ? separarCuerpoYFirma(postalActual.respuesta)
    : null;

  return (
    <section
      aria-label="Buzón postal navideño"
      className="flex flex-col rounded-3xl border-2 border-[#ffd86b]/55 bg-[#fcf6e8] p-5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55),inset_0_0_28px_rgba(180,132,64,0.08)] sm:p-8"
    >
      {/* Barra de pestañas del buzón */}
      <div
        role="tablist"
        aria-label="Vistas del buzón"
        className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-[#c8963e]/40 bg-[#f4e6c8] p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={pestanaActiva === "postal"}
          onClick={() => onCambiarPestana("postal")}
          className={`cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b24] ${
            pestanaActiva === "postal"
              ? "border border-[#d4a843]/60 bg-[#9e1b24] text-white shadow-xs"
              : "text-[#3a281c] hover:bg-[#ead6b0]"
          }`}
        >
          Postal de Papá Noel
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={pestanaActiva === "recientes"}
          onClick={() => onCambiarPestana("recientes")}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164e32] ${
            pestanaActiva === "recientes"
              ? "border border-[#d4a843]/60 bg-[#164e32] text-white shadow-xs"
              : "text-[#3a281c] hover:bg-[#ead6b0]"
          }`}
        >
          <span>Cartas recientes</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-bold ${
              pestanaActiva === "recientes"
                ? "bg-white/20 text-white"
                : "bg-[#dcc396] text-[#231710]"
            }`}
          >
            {cartasRecientes.length}
          </span>
        </button>
      </div>

      {/* Contenido de la pestaña "Postal de Papá Noel" */}
      {pestanaActiva === "postal" && (
        <div role="tabpanel" className="flex flex-1 flex-col">
          {enviando ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#c8963e]/65 bg-[#f7ecd4]/80 px-6 py-14 text-center">
              <div
                aria-hidden="true"
                className="mb-4 flex h-14 w-14 animate-bounce items-center justify-center rounded-full border border-[#c8963e]/40 bg-[#9e1b24]/10 text-2xl text-[#9e1b24]"
              >
                ✉
              </div>
              <p className="fuente-postal text-xl font-semibold text-[#231710]">
                Los elfos están entregando tu carta...
              </p>
              <p className="mt-2 max-w-sm text-sm text-[#523e30]">
                El correo expreso acaba de despegar rumbo al taller de Papá Noel
                en el Polo Norte.
              </p>
            </div>
          ) : postalActual && contenidoPostal ? (
            <div className="flex flex-1 flex-col gap-4">
              <article
                aria-live="polite"
                className="borde-sello-postal flex flex-1 flex-col"
              >
              <div className="borde-correo-aereo flex flex-1 flex-col rounded-sm p-1.5">
                <div className="papel-postal-lineado flex flex-1 flex-col justify-between border border-[#c8963e]/50 p-4 sm:p-7">
                  <div>
                    {/* Cabecera de tarjeta postal con destinatario y estampilla */}
                    <div className="flex items-start justify-between gap-4 border-b border-[#c8963e]/45 pb-4">
                      <div className="min-w-0 flex-1">
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-[#164e32] uppercase">
                          <span aria-hidden="true" className="text-[#b47b16]">
                            ★
                          </span>
                          Tarjeta Postal · Correo Aéreo
                        </p>
                        <h3 className="fuente-manuscrita mt-1.5 text-2xl font-bold text-[#231710] sm:text-3xl">
                          Para {postalActual.nombre}
                        </h3>
                        <p className="mt-0.5 text-sm font-semibold text-[#523e30]">
                          Destino:{" "}
                          <span className="border-b border-dotted border-[#8d6b3c] pb-0.5 text-[#231710]">
                            {postalActual.ciudad}
                          </span>
                        </p>
                      </div>
                      <EstampillaPoloNorte />
                    </div>

                    {/* Mensaje manuscrito de Papá Noel sobre líneas de carta */}
                    <div className="fuente-manuscrita mt-5 space-y-4 text-[21px] leading-[32px] font-medium text-[#231710] sm:text-[23px] sm:leading-[32px]">
                      {contenidoPostal.parrafos.map((parrafo, indice) => (
                        <p key={indice} className="whitespace-pre-line">
                          {parrafo}
                        </p>
                      ))}
                    </div>

                    {/* Despedida y firma caligráfica oficial */}
                    <div className="mt-6 flex flex-col items-end text-right">
                      {contenidoPostal.despedida && (
                        <p className="fuente-manuscrita text-[21px] leading-snug font-medium text-[#3b271a] sm:text-[22px]">
                          {contenidoPostal.despedida}
                        </p>
                      )}
                      <p className="fuente-firma mt-1 border-b-2 border-[#c8963e]/55 pb-1 text-2xl font-bold text-[#9e1b24] sm:text-3xl">
                        {contenidoPostal.firma}
                      </p>
                    </div>
                  </div>

                  {/* Pie con matasellos y fecha */}
                  <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#c8963e]/40 pt-3.5 text-xs font-medium text-[#523e30]">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#9e1b24] text-[9px] text-[#f7e3b5]"
                      >
                        ★
                      </span>
                      Matasellos oficial del Taller de Papá Noel
                    </span>
                    <time dateTime={postalActual.createdAt}>
                      {formatearFecha(postalActual.createdAt)}
                    </time>
                  </footer>
                </div>
              </div>
            </article>

              {/* Botón al final de la postal para abrir el video con voz de Papá Noel */}
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setMostrarVideo(true)}
                  className="group inline-flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-[#d4a843]/80 bg-gradient-to-r from-[#9e1b24] via-[#8b1620] to-[#164e32] px-6 py-3.5 text-base font-bold text-[#fff9ec] shadow-[0_10px_24px_-8px_rgba(122,17,25,0.65)] transition hover:scale-[1.01] hover:border-[#ffd86b] hover:shadow-[0_14px_28px_-8px_rgba(122,17,25,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b24] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fcf6e8]"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ffd86b]/70 bg-[#fff9ec]/15 text-sm text-[#ffd86b] transition group-hover:scale-110"
                  >
                    ▶
                  </span>
                  <span>Ver mensaje de Papá Noel</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#c8963e]/65 bg-[#f7ecd4]/80 px-6 py-14 text-center">
              <div
                aria-hidden="true"
                className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#c8963e]/45 bg-[#164e32]/10 text-2xl text-[#164e32]"
              >
                ★
              </div>
              <h3 className="fuente-postal text-xl font-bold text-[#231710]">
                Tu postal aparecerá aquí
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#523e30]">
                Completá el formulario de la izquierda y enviá tu carta al Polo
                Norte para recibir una postal firmada por Papá Noel.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Contenido de la pestaña "Cartas recientes" */}
      {pestanaActiva === "recientes" && (
        <div role="tabpanel" className="flex flex-1 flex-col">
          {cargandoRecientes ? (
            <div className="flex flex-1 items-center justify-center py-12 text-sm font-medium text-[#523e30]">
              Revisando el buzón de nieve...
            </div>
          ) : cartasRecientes.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#c8963e]/65 bg-[#f7ecd4]/80 px-6 py-14 text-center">
              <p className="fuente-postal text-lg font-bold text-[#231710]">
                El buzón todavía está vacío
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#523e30]">
                Sé la primera persona en enviar una carta al Polo Norte hoy.
              </p>
            </div>
          ) : (
            <ul className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
              {cartasRecientes.map((item) => {
                const estaSeleccionada = postalActual?.id === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSeleccionarCarta(item)}
                      className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164e32] ${
                        estaSeleccionada
                          ? "border-[#9e1b24]/65 bg-[#9e1b24]/10 shadow-xs"
                          : "border-[#c8963e]/45 bg-[#f7ecd4]/75 hover:border-[#164e32]/50 hover:bg-[#f4e6c8]"
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-semibold text-[#231710]">
                          {item.nombre}{" "}
                          <span className="font-normal text-[#523e30]">
                            desde {item.ciudad}
                          </span>
                        </p>
                        <time
                          dateTime={item.createdAt}
                          className="text-xs font-medium text-[#523e30]"
                        >
                          {formatearFecha(item.createdAt)}
                        </time>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#3d2b1f]">
                        “{item.respuesta}”
                      </p>

                      <span className="mt-2.5 inline-block text-xs font-bold text-[#9e1b24]">
                        Ver postal de respuesta →
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
      {mostrarVideo && postalActual && (
        <ModalVideoSanta
          postal={postalActual}
          onCerrar={() => setMostrarVideo(false)}
        />
      )}
    </section>
  );
}
