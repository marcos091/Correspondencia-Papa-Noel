"use client";

import { useCallback, useEffect, useState } from "react";
import { BuzonPostal, type PestanaBuzon } from "@/components/BuzonPostal";
import { FondoNavideno } from "@/components/FondoNavideno";
import { FormularioCarta } from "@/components/FormularioCarta";
import type { RegistroCarta } from "@/lib/santa";

interface RespuestaPostCarta {
  carta?: RegistroCarta;
  respuesta?: string;
  error?: string;
}

interface RespuestaGetCartas {
  cartas?: RegistroCarta[];
}

/**
 * Página principal de "La Correspondencia de Papá Noel".
 * Presenta un diseño responsivo en dos paneles: formulario a la izquierda y buzón postal a la derecha.
 */
export default function PaginaPrincipal() {
  const [pestanaActiva, setPestanaActiva] = useState<PestanaBuzon>("postal");
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [postalActual, setPostalActual] = useState<RegistroCarta | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<RegistroCarta[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  const cargarCartasRecientes = useCallback(async () => {
    try {
      const respuesta = await fetch("/api/carta", { cache: "no-store" });
      if (!respuesta.ok) return;
      const datos = (await respuesta.json()) as RespuestaGetCartas;
      if (Array.isArray(datos.cartas)) {
        setCartasRecientes(datos.cartas);
      }
    } catch {
      // Silenciamos fallos transitorios de lectura para no bloquear el formulario
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    void cargarCartasRecientes();
  }, [cargarCartasRecientes]);

  async function manejarEnvioCarta(datos: {
    nombre: string;
    ciudad: string;
    carta: string;
  }): Promise<boolean> {
    setEnviando(true);
    setErrorServidor(null);
    setPestanaActiva("postal");

    try {
      const respuestaHttp = await fetch("/api/carta", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
      });

      const resultado = (await respuestaHttp.json()) as RespuestaPostCarta;

      if (!respuestaHttp.ok || !resultado.carta) {
        setErrorServidor(
          resultado.error ??
            "No pudimos entregar tu carta al Polo Norte. Intentá nuevamente."
        );
        return false;
      }

      setPostalActual(resultado.carta);
      setCartasRecientes((anteriores) => [
        resultado.carta as RegistroCarta,
        ...anteriores.filter((item) => item.id !== resultado.carta?.id),
      ]);
      return true;
    } catch {
      setErrorServidor(
        "Ocurrió un problema de conexión con el Polo Norte. Intentá de nuevo en un instante."
      );
      return false;
    } finally {
      setEnviando(false);
    }
  }

  function manejarCambiarPestana(pestana: PestanaBuzon) {
    setPestanaActiva(pestana);
    if (pestana === "recientes") {
      void cargarCartasRecientes();
    }
  }

  function manejarSeleccionarCarta(registro: RegistroCarta) {
    setPostalActual(registro);
    setPestanaActiva("postal");
  }

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <FondoNavideno />

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Encabezado principal */}
        <header className="mb-8 text-center sm:mb-10">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#c8963e]/60 bg-[#fcf6e8]/95 px-4 py-1 text-xs font-bold tracking-wider text-[#9e1b24] uppercase shadow-xs">
            <span aria-hidden="true" className="text-[#b47b16]">
              ★
            </span>{" "}
            Oficina Postal del Polo Norte{" "}
            <span aria-hidden="true" className="text-[#b47b16]">
              ★
            </span>
          </p>
          <h1 className="fuente-postal mt-4 text-3xl font-bold tracking-tight text-[#231710] drop-shadow-[0_1px_0_rgba(255,252,244,0.85)] sm:text-5xl">
            La Correspondencia de{" "}
            <span className="text-[#9e1b24]">Papá Noel</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl rounded-2xl bg-[#f7ecd4]/70 px-4 py-1.5 text-base leading-relaxed font-medium text-[#463326]">
            Enviá tus deseos navideños directo al taller de los elfos y recibí
            al instante una postal oficial firmada por Papá Noel.
          </p>
        </header>

        {/* Diseño principal en dos paneles */}
        <main className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <FormularioCarta
              enviando={enviando}
              errorServidor={errorServidor}
              onEnviar={manejarEnvioCarta}
            />
          </div>

          <div className="flex flex-col lg:col-span-6">
            <BuzonPostal
              pestanaActiva={pestanaActiva}
              onCambiarPestana={manejarCambiarPestana}
              enviando={enviando}
              postalActual={postalActual}
              cartasRecientes={cartasRecientes}
              cargandoRecientes={cargandoRecientes}
              onSeleccionarCarta={manejarSeleccionarCarta}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
