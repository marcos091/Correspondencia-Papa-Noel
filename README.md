# 🎅 La Correspondencia de Papá Noel

Aplicación web interactiva ambientada como la **Oficina Postal del Polo Norte**. Escribís una carta para Papá Noel, la enviás y recibís al instante una postal de respuesta personalizada con estética de correo postal real y tipografía manuscrita. También podés explorar las cartas enviadas recientemente por otros visitantes.

## ✨ Características

- **Formulario de carta** con validación en cliente y servidor, contador de caracteres en vivo (límite de 500) y sugerencias rápidas para completar el texto.
- **Postal de respuesta** con borde de sello postal, marco de correo aéreo, matasellos, estampilla SVG y firma caligráfica.
- **Cartas recientes**: listado de las últimas 50 cartas, con acceso a la postal de cada una.
- **Fondo navideño animado** (nieve y trineo) 100 % CSS, con soporte para `prefers-reduced-motion`.
- **Diseño responsivo** de dos paneles (formulario + buzón).
- **API REST** propia: `GET` y `POST` en `/api/carta`.
- **Listo para contenedores**: `Dockerfile` multi-etapa con `output: "standalone"`.

## 🧰 Stack

| Área | Tecnología |
|------|-----------|
| Framework | Next.js 15 (App Router) |
| UI | React 19 |
| Lenguaje | TypeScript 5.7 (strict) |
| Estilos | Tailwind CSS 4 + CSS personalizado |
| Calidad | ESLint (`next/core-web-vitals`) |
| Despliegue | Docker (Node 20 Alpine) |

## 🚀 Cómo correrlo en local

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

Otros comandos:

```bash
npm run build   # compilación de producción
npm start       # servidor de producción
npm run lint    # análisis estático
```

### Con Docker

```bash
docker build -t correspondencia-santa .
docker run -p 8080:8080 correspondencia-santa
```

## 📁 Estructura

```text
src/
├── app/
│   ├── api/carta/route.ts     # Endpoints GET y POST
│   ├── globals.css            # Paleta, papel antiguo, sello postal, animaciones
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── BuzonPostal.tsx        # Postal y cartas recientes
│   ├── FondoNavideno.tsx      # Nieve y trineo
│   └── FormularioCarta.tsx    # Formulario con validaciones
└── lib/
    ├── almacenCartas.ts       # Almacén en memoria (50 cartas)
    └── santa.ts               # Tipos y plantillas de respuesta
```

## ⚠️ Limitaciones conocidas

- Las cartas se guardan **en memoria del servidor**: se pierden al reiniciar.
- Las respuestas de Papá Noel se generan con **plantillas**, sin IA externa.

## 🛣️ Próximos pasos

- Persistencia en una base de datos.
- Respuestas generadas con un modelo de IA, con *fallback* a plantillas, *timeouts* y moderación de contenido.

Más detalle técnico en [`SPEC.md`](./SPEC.md).
