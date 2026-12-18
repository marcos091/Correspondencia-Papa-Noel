import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "La Correspondencia de Papá Noel | Buzón Oficial del Polo Norte",
  description:
    "Escribí tu carta para Papá Noel, recibí una postal personalizada del Polo Norte y descubrí las cartas recientes.",
  icons: {
    icon: "/favicon.svg",
  },
};

/**
 * Layout raíz de la aplicación.
 * Define el idioma español, metadatos y el fondo navideño nocturno.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="fondo-navidad-noche min-h-screen text-[#231710] selection:bg-[#9e1b24]/25 selection:text-[#fff9ec]">
        {children}
      </body>
    </html>
  );
}
