import type { Metadata } from "next";
import { Inter } from "next/font/google";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { CarritoProvider } from "@/components/CarritoProvider";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Tienda EcoFlow · Estaciones de energía y energía solar",
    template: "%s · Tienda EcoFlow",
  },
  description:
    "Tienda pequeña de productos EcoFlow: estaciones de energía portátiles, paneles solares, neveras portátiles y accesorios. Pago seguro con tarjeta.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <CarritoProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </CarritoProvider>
      </body>
    </html>
  );
}
