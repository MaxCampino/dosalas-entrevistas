import type { Metadata } from "next";
import { Barlow } from "next/font/google";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Dos Alas — Cuestionario de postulación",
  description: "Cuestionario de postulación para Gerentes de Proyecto en Dos Alas",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${barlow.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-dosalas-perla text-dosalas-negro font-sans">
        {children}
      </body>
    </html>
  );
}
