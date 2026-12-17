import type { RegistroCarta } from "./santa";

const MAXIMO_CARTAS_EN_MEMORIA = 50;

// Conservamos la lista en globalThis para no perder cartas durante recargas en desarrollo
const globalParaAlmacen = globalThis as typeof globalThis & {
  __cartasSanta?: RegistroCarta[];
};

function obtenerLista(): RegistroCarta[] {
  if (!globalParaAlmacen.__cartasSanta) {
    globalParaAlmacen.__cartasSanta = [];
  }
  return globalParaAlmacen.__cartasSanta;
}

/**
 * Guarda una nueva carta al inicio de la lista en memoria del servidor.
 */
export function guardarCarta(registro: RegistroCarta): RegistroCarta {
  const lista = obtenerLista();
  lista.unshift(registro);

  if (lista.length > MAXIMO_CARTAS_EN_MEMORIA) {
    lista.length = MAXIMO_CARTAS_EN_MEMORIA;
  }

  return registro;
}

/**
 * Devuelve una copia de las cartas recientes ordenadas de la más nueva a la más antigua.
 */
export function obtenerCartasRecientes(): RegistroCarta[] {
  return [...obtenerLista()];
}
