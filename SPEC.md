# Especificación Técnica — La Correspondencia de Papá Noel

## Objetivo

**La Correspondencia de Papá Noel** (`correspondencia-santa`) es una aplicación web interactiva ambientada como la *Oficina Postal del Polo Norte*. Permite a cualquier persona escribir una carta navideña para Papá Noel, enviarla al instante y recibir una postal personalizada con estética de correo postal real y tipografía manuscrita, además de explorar las cartas enviadas recientemente por otros visitantes.

---

## Stack técnico

- **Framework:** Next.js `15.2.4` (App Router, modo `output: "standalone"` para despliegue en contenedores).
- **Biblioteca de UI:** React `19.0.0` y React DOM `19.0.0`.
- **Lenguaje:** TypeScript `5.7.0` (`strict: true`, alias `@/*` apuntando a `./src/*`).
- **Estilos:** Tailwind CSS `4.0.0` con `@tailwindcss/postcss` y estilos personalizados en `src/app/globals.css`.
- **Tipografías manuscritas:** *Caveat* (cuerpo manuscrito) y *Dancing Script* (firma caligráfica) cargadas vía CSS con respaldo a fuentes cursivas nativas del sistema (`Segoe Script`, `Bradley Hand`, `Apple Chancery`, `Lucida Handwriting`, `cursive`).
- **Calidad de código:** ESLint `8.57.0` con `eslint-config-next` (`next/core-web-vitals`).
- **Entorno de ejecución / Contenedor:** Node.js 20 (`node:20-alpine` en `Dockerfile`).

---

## Identidad visual y ambientación

### Paleta de colores y fondo de papel antiguo (`src/app/globals.css` y `src/app/layout.tsx`)

- **Rojo Navidad:** `#9e1b24` (principal) y `#7a1119` (estado *hover* y énfasis).
- **Verde Pino:** `#164e32` (principal) y `#0f3a24` (oscuro).
- **Dorado Antiguo:** `#c8963e` y `#d4a843` para bordes, sellos y detalles decorativos; `#7d5208` para textos dorados con contraste accesible sobre papel claro.
- **Papel de carta antiguo (`.fondo-papel-antiguo`):** base crema pergamino (`#efe0bf` / `#f7ecd4` / `#fcf6e8`) con degradados radiales de pátina cálida, viñeta suave en los bordes y textura sutil de fibras en SVG estático.
- **Contraste:** tipografía principal en tinta espresso oscura (`#231710`) y tinta secundaria cálida (`#523e30`) sobre tarjetas de papel pergamino opaco (`#fcf6e8`).

### Fondo navideño animado (`src/components/FondoNavideno.tsx`)

- **Capa trasera no intrusiva:** ubicada en `fixed inset-0 z-0 pointer-events-none aria-hidden="true"` detrás del contenido principal (`z-10`) para no afectar la legibilidad ni interceptar interacciones.
- **Nieve cayendo sutil:** 16 copos deterministas en escritorio (6 marcados con `hidden sm:block`, por lo que en dispositivos móviles se renderizan 10 copos) con tamaños y duraciones escalonadas.
- **Trineo corriendo:** ilustración SVG ligera de Papá Noel en su trineo tirado por renos (con Rodolfo al frente y estela dorada) deslizándose por la franja superior.
- **Rendimiento móvil y accesibilidad:** animaciones 100 % CSS por GPU mediante `transform: translate3d(...)` (`caer-nieve`, `deslizar-trineo`, `vaiven-trineo`) sin bucles JavaScript, y soporte completo para `@media (prefers-reduced-motion: reduce)`.

---

## Funcionalidades

La interfaz se organiza en un diseño responsivo de dos paneles (`src/app/page.tsx`): el formulario a la izquierda y el buzón postal a la derecha.

### 1. Formulario de carta (`src/components/FormularioCarta.tsx`)

- **Campos requeridos:**
  - **Tu nombre** (`nombre`, hasta 80 caracteres).
  - **Tu ciudad** (`ciudad`, hasta 80 caracteres).
  - **Tu carta para Papá Noel** (`carta`, hasta 500 caracteres según `LIMITE_CARACTERES_CARTA`).
- **Sugerencias rápidas:** cuatro botones tipo *chip* (*Paz y unión familiar*, *Saludo a Rodolfo y los elfos*, *Un libro de aventuras*, *Agradecimiento navideño*) que completan el texto de la carta con un clic.
- **Contador de caracteres en vivo:** muestra `usados / 500` y resalta el texto en rojo navidad cuando quedan 40 caracteres o menos.
- **Validación y estados:** valida campos no vacíos y límite de longitud tanto en el cliente como en el servidor (`POST /api/carta`), deshabilita controles durante el envío y limpia únicamente el campo de la carta tras un envío exitoso.

### 2. Postal de respuesta (`src/components/BuzonPostal.tsx`)

- Pestaña **Postal de Papá Noel**: muestra la postal recibida tras el envío o al seleccionar una carta de la lista de recientes.
- **Estética de postal real:**
  - **Borde tipo sello postal (`.borde-sello-postal`):** borde troquelado escalable mediante `border-image` SVG con sombra suave.
  - **Marco navideño y papel rayado:** marco diagonal en rojo navidad, verde pino y dorado (`.borde-correo-aereo`) rodeando el cuerpo con líneas sutiles de carta antigua (`.papel-postal-lineado`).
  - **Encabezado postal:** leyenda *Tarjeta Postal · Correo Aéreo*, destinatario y ciudad, matasellos circular del Polo Norte y estampilla navideña SVG inline (`EstampillaPoloNorte`).
  - **Tipografía manuscrita y firma oficial:** el saludo y el cuerpo del mensaje se renderizan con `.fuente-manuscrita` alineados a las líneas del papel; la función `separarCuerpoYFirma` extrae la despedida y resalta la firma **"Papá Noel, Polo Norte"** con `.fuente-firma` y subrayado dorado.
  - **Pie postal:** incluye *"Matasellos oficial del Taller de Papá Noel"* y fecha formateada (`es-ES`).
- **Estados visuales:** incluye un estado inicial vacío con instrucciones y un estado animado de carga mientras se procesa el envío.

### 3. Cartas recientes (`src/components/BuzonPostal.tsx` y `src/app/api/carta/route.ts`)

- Pestaña **Cartas recientes**: muestra un contador con la cantidad de registros disponibles y actualiza la lista al cargar la página y al cambiar a esta pestaña (`GET /api/carta` con `cache: "no-store"`).
- **Lista interactiva:** presenta hasta las últimas 50 cartas almacenadas en memoria (de la más nueva a la más antigua) con autor, ciudad, fecha y un extracto de dos líneas del mensaje.
- **Visualización:** al hacer clic en cualquier entrada de la lista, se abre su postal de respuesta completa en la pestaña **Postal de Papá Noel**.

---

## Estructura de archivos

```text
correspondencia-santa/
├── public/
│   └── favicon.svg                 # Ícono SVG del sello postal del Polo Norte
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts        # Endpoints dinámicos GET y POST /api/carta
│   │   ├── globals.css             # Paleta navideña, papel antiguo, sello postal y animaciones CSS
│   │   ├── layout.tsx              # Layout raíz en español (lang="es") y metadatos
│   │   └── page.tsx                # Página principal con fondo animado y dos paneles
│   ├── components/
│   │   ├── BuzonPostal.tsx         # Panel derecho con postal troquelada y cartas recientes
│   │   ├── FondoNavideno.tsx       # Fondo fijo con nieve cayendo y trineo de Papá Noel
│   │   └── FormularioCarta.tsx     # Panel izquierdo con formulario, chips y validaciones
│   └── lib/
│       ├── almacenCartas.ts        # Almacén en memoria del servidor (límite: 50 cartas)
│       └── santa.ts                # Tipos, constante de límite y plantillas de Papá Noel
├── .dockerignore                   # Exclusiones al construir la imagen Docker
├── .eslintrc.json                  # Configuración de ESLint (next/core-web-vitals)
├── .gcloudignore                   # Exclusiones al subir código fuente a Google Cloud
├── .gitignore                      # Exclusiones de Git
├── Dockerfile                      # Build multi-etapa standalone para puerto 8080
├── next.config.ts                  # Configuración Next.js con output: "standalone"
├── package.json                    # Dependencias y scripts npm
├── postcss.config.mjs              # Plugin @tailwindcss/postcss
└── tsconfig.json                   # Configuración de TypeScript
```

---

## Cómo correr en local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```
   *(o `npm ci` si se utiliza el `package-lock.json` existente).*

2. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

3. Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

4. **Otros comandos útiles:**
   - `npm run build`: compila la aplicación para producción (incluye el artefacto en `.next/standalone`).
   - `npm run start`: ejecuta el servidor compilado en modo producción.
   - `npm run lint`: ejecuta ESLint sobre el proyecto.

---

## Cómo desplegar en Cloud Run

El repositorio ya está preparado para ejecutarse en **Google Cloud Run**:
- `next.config.ts` habilita `output: "standalone"`.
- `Dockerfile` utiliza una compilación multi-etapa (`deps` → `builder` → `runner`) sobre `node:20-alpine`, copia `.next/standalone`, `.next/static` y `public/`, ejecuta bajo el usuario sin privilegios `nextjs` y expone el puerto `8080` con `HOSTNAME="0.0.0.0"`.
- `.gcloudignore` evita subir `node_modules/`, `.next/` y archivos de entorno locales.

### Despliegue directo desde el código fuente

Con Google Cloud CLI (`gcloud`) autenticado y el proyecto configurado:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --platform managed \
  --port 8080 \
  --allow-unauthenticated
```

*(Ajustar `--region` o agregar `--project <PROJECT_ID>` según el entorno).*

### Alternativa construyendo la imagen manualmente

1. Construir y subir la imagen a Artifact Registry (o Container Registry):
   ```bash
   docker build -t REGION-docker.pkg.dev/PROJECT_ID/REPO/correspondencia-santa:latest .
   docker push REGION-docker.pkg.dev/PROJECT_ID/REPO/correspondencia-santa:latest
   ```
2. Desplegar en Cloud Run apuntando a esa imagen en el puerto `8080`.

---

## Decisiones tomadas

1. **Respuestas prediseñadas con plantillas (`src/lib/santa.ts`):**
   - Actualmente `generarRespuesta` selecciona aleatoriamente entre 4 plantillas en español (`PLANTILLAS_PAPA_NOEL`) firmadas por `"Papá Noel, Polo Norte"` e inserta el nombre, la ciudad y una frase contextual generada por `resumirIntencionCarta` mediante coincidencia simple de palabras clave (familia/afectos, buenos deseos, regalos/objetos o saludo general).
   - La función mantiene una firma simple y aislada (`DatosCarta -> string`) y es invocada con `await Promise.resolve(...)` en `src/app/api/carta/route.ts` para poder reemplazarla por una llamada asíncrona a un modelo de IA sin modificar el resto de la API ni la UI.

2. **Almacenamiento en memoria del servidor (`src/lib/almacenCartas.ts`):**
   - Las cartas se guardan en un arreglo en memoria asociado a `globalThis.__cartasSanta`, limitado a un máximo de 50 registros (`MAXIMO_CARTAS_EN_MEMORIA = 50`) ordenados del más reciente al más antiguo.
   - Se utilizó `globalThis` para evitar perder las cartas durante recargas en caliente (*HMR*) en desarrollo local, sin requerir configurar una base de datos en esta etapa inicial.
   - Tanto `GET` como `POST` en `src/app/api/carta/route.ts` declaran `export const dynamic = "force-dynamic"` y `Cache-Control: no-store` en `GET` para asegurar lecturas frescas de la memoria del proceso.

3. **Estética navideña ligera con CSS puro y respaldo local de tipografías:**
   - La paleta navideña, la textura de papel antiguo, el borde troquelado tipo sello postal (`.borde-sello-postal`) y las animaciones por GPU se resuelven íntegramente con Tailwind CSS v4, CSS personalizado y gráficos SVG propios (`public/favicon.svg`, `EstampillaPoloNorte` y el trineo de `FondoNavideno`), evitando librerías pesadas en el cliente.
   - Las tipografías manuscritas (*Caveat* y *Dancing Script*) se declaran en `src/app/globals.css` con respaldo directo a fuentes cursivas del sistema para mantener la legibilidad incluso sin conexión externa y evitar advertencias de compilación/lint.

4. **Rendimiento móvil y accesibilidad visual:**
   - La nieve y el trineo operan sobre una capa fija trasera (`z-0`, `pointer-events-none`) usando solo `transform: translate3d(...)`, con menor cantidad de copos en pantallas pequeñas y desactivación/pausa automática bajo `prefers-reduced-motion: reduce`.
   - Los paneles de lectura y escritura utilizan fondos crema pergamino opacos (`#fcf6e8`) y tintas de alto contraste (`#231710`, `#523e30`, `#9e1b24`, `#164e32`).

5. **Empaquetado `standalone` para Cloud Run:**
   - Se configuró `output: "standalone"` y un `Dockerfile` multi-etapa para reducir el tamaño final de la imagen y arrancar directamente con `node server.js` en el puerto `8080`.

---

## Pendientes

- **Conectar un modelo de IA para las respuestas de Papá Noel:**
  - Reemplazar la lógica basada en plantillas de `generarRespuesta` en `src/lib/santa.ts` por una integración real (por ejemplo, con la API de Gemini) utilizando variables de entorno/secretos en Cloud Run, manejo de *timeouts*, *fallback* a plantillas si falla el proveedor y validación/moderación de entradas y salidas.
- **Persistencia permanente de las cartas:**
  - Sustituir el almacén en memoria (`src/lib/almacenCartas.ts`) por una base de datos persistente (como Cloud Firestore, Cloud SQL / PostgreSQL o similar). Actualmente, las cartas se pierden cuando se reinicia el servidor o cuando Cloud Run escala a cero, y no se comparten entre múltiples instancias concurrentes.
- **Pruebas automatizadas:**
  - Incorporar tests unitarios para `validarCampos`, `generarRespuesta`, `separarCuerpoYFirma` y `almacenCartas`, además de pruebas de integración para `/api/carta` y componentes de UI (actualmente `package.json` no incluye suite de tests).
- **Paginación o filtrado de cartas recientes:**
  - Una vez que exista persistencia en base de datos, agregar paginación o límite configurable en `GET /api/carta` en lugar del tope fijo de 50 elementos en memoria.
