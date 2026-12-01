import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { NativeBridge } from "@/components/native-bridge";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
// Serif suave de los títulos (identidad «Ola»): fuente variable con el eje SOFT.
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["SOFT", "WONK", "opsz"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Marea",
  description: "Reservas de clases, paquetes y administración del estudio.",
  appleWebApp: { capable: true, title: "Marea", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f7f3ec",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${figtree.variable} ${fraunces.variable} ${geistMono.variable} antialiased`}>
      <body className="min-h-dvh">
        <NativeBridge />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
