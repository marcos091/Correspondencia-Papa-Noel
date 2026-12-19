"use client";

import { useCallback, useEffect, useState } from "react";
import { BuzonPostal, type PestanaBuzon } from "@/components/BuzonPostal";
import { CodigoFacilitoNavideno } from "@/components/CodigoFacilitoNavideno";
import { FondoNavideno } from "@/components/FondoNavideno";
import { FormularioCarta } from "@/components/FormularioCarta";
import { GuirnaldaLuces } from "@/components/GuirnaldaLuces";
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
      const respuesta = await fetch("/api/cartas", { cache: "no-store" });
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
      setCartasRecientes((anteriores) =>
        [
          resultado.carta as RegistroCarta,
          ...anteriores.filter((item) => item.id !== resultado.carta?.id),
        ].slice(0, 20)
      );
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
      <GuirnaldaLuces />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24 sm:pb-14 lg:px-8">
        {/* Encabezado principal */}
        <header className="mb-8 text-center sm:mb-10">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#ffd86b]/55 bg-[#9e1b24]/90 px-4 py-1 text-xs font-bold tracking-wider text-[#fff9ec] uppercase shadow-md backdrop-blur-xs">
            <span aria-hidden="true" className="text-[#ffd86b]">
              ★
            </span>{" "}
            Oficina Postal del Polo Norte{" "}
            <span aria-hidden="true" className="text-[#ffd86b]">
              ★
            </span>
          </p>
          <h1 className="fuente-postal mt-4 text-3xl font-bold tracking-tight text-[#fff9ec] drop-shadow-[0_3px_14px_rgba(0,0,0,0.65)] sm:text-5xl">
            La Correspondencia de{" "}
            <span className="text-[#ffd86b]">Papá Noel</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl rounded-2xl border border-[#ffd86b]/20 bg-[#071c22]/65 px-4 py-2 text-base leading-relaxed font-medium text-[#f5ebd6] shadow-sm backdrop-blur-xs">
            Enviá tus deseos navideños directo al taller de los elfos y recibí
            al instante una postal oficial firmada por Papá Noel.
          </p>

          <CodigoFacilitoNavideno />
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
