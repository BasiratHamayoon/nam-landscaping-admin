import { Outfit, Fraunces } from "next/font/google"
import "./globals.css"
import Providers from "@/components/Providers"

// Variable sans-serif font (automatically supports weights 100 to 900)
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
})

// Variable luxury serif font (automatically supports weights 100 to 900)
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
})

export const metadata = {
  title: "The Maple Landscaping LLC | Executive Administration",
  description: "Enterprise Operations Management System for The Maple Landscaping UAE",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable} antialiased`}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased selection:bg-emerald-500 selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}