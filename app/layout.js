// app/layout.jsx
import "./globals.css";
import Providers from "@/components/Providers";
import { Outfit, Fraunces } from "next/font/google";

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif",
});

export const metadata = {
  title: "The Maple Landscaping LLC | Executive Administration",
  description: "Bespoke Landscaping & Specimen Nursery Management Portal",
};

export default function RootLayout({ children }) {
  return (
    // 'dark' class here ensures Tailwind dark: classes activate everywhere
    <html lang="en" className={`dark ${outfit.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <body className="bg-slate-950 text-slate-100 antialiased font-sans" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}