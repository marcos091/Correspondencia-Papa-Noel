import { neon } from "@neondatabase/serverless";
import type { CartaReciente, DatosCarta } from "./santa";

/**
 * Cliente de Neon Postgres (vía HTTP serverless) exclusivo para código de servidor
 * (Route Handlers / Server Components). Nunca debe importarse desde el cliente.
 *
 * Variable de entorno requerida:
 * - `DATABASE_URL`: cadena de conexión de PostgreSQL provista por Neon / Vercel.
 */

const LIMITE_CARTAS_RECIENTES = 20;

export interface DatosGuardarCarta extends DatosCarta {
  respuesta: string;
}

interface FilaCartaNeon {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  created_at: Date | string;
}

/**
 * Devuelve la cadena de conexión configurada o `null` si Neon no está habilitado.
 */
function obtenerDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  return url && url.length > 0 ? url : null;
}

/**
 * Indica si Neon Postgres está configurado en el entorno actual.
 */
export function neonConfigurado(): boolean {
  return obtenerDatabaseUrl() !== null;
}

/**
 * Convierte `created_at` (Date o string ISO) en cadena ISO 8601.
 */
function serializarCreatedAt(valor: unknown): string {
  if (valor instanceof Date) {
    return valor.toISOString();
  }
  if (typeof valor === "string" && valor.trim().length > 0) {
    return valor;
  }
  return new Date().toISOString();
}

/**
 * Obtiene el cliente HTTP de Neon de forma perezosa para evitar errores durante `next build`.
 */
function obtenerClienteSql() {
  const url = obtenerDatabaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL no está configurada en las variables de entorno.");
  }
  return neon(url);
}

/**
 * Guarda una carta y la respuesta de Papá Noel en la tabla `cartas` de Neon Postgres.
 * Devuelve el UUID generado por PostgreSQL.
 */
export async function guardarCartaEnNeon(
  datos: DatosGuardarCarta
): Promise<string> {
  const sql = obtenerClienteSql();

  const filas = (await sql`
    insert into public.cartas (nombre, ciudad, carta, respuesta)
    values (${datos.nombre}, ${datos.ciudad}, ${datos.carta}, ${datos.respuesta})
    returning id
  `) as Array<{ id?: unknown }>;

  const id = filas[0]?.id;
  if (typeof id !== "string" || id.length === 0) {
    return crypto.randomUUID();
  }

  return id;
}

/**
 * Obtiene las cartas más recientes desde Neon ordenadas por `created_at` descendente,
 * proyectando únicamente los campos públicos requeridos.
 */
export async function obtenerCartasRecientesNeon(
  limite = LIMITE_CARTAS_RECIENTES
): Promise<CartaReciente[]> {
  const sql = obtenerClienteSql();

  const filas = (await sql`
    select id, nombre, ciudad, respuesta, created_at
    from public.cartas
    order by created_at desc
    limit ${limite}
  `) as FilaCartaNeon[];

  return filas.map((fila) => ({
    id: typeof fila.id === "string" ? fila.id : "",
    nombre: typeof fila.nombre === "string" ? fila.nombre : "",
    ciudad: typeof fila.ciudad === "string" ? fila.ciudad : "",
    respuesta: typeof fila.respuesta === "string" ? fila.respuesta : "",
    createdAt: serializarCreatedAt(fila.created_at),
  }));
}
