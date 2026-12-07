import type { Metadata, Viewport } from "next"
import { Bricolage_Grotesque, Plus_Jakarta_Sans, Poppins } from "next/font/google"
import Script from "next/script"
import "./globals.css"

/** Gövde metni: sıcak, okunaklı, Türkçe karakterleri tam */
const body = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
  display: "swap",
})

/** Başlıklar: karakterli, iştah açan bir grotesk */
const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz", "wdth"],
  display: "swap",
})

/** Yalnızca logo yazısı için (logodaki kalın, yuvarlak harfler) */
const brand = Poppins({
  variable: "--font-brand",
  subsets: ["latin", "latin-ext"],
  weight: ["700", "800"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Bana Bi Döner Düzce | Ocaktan taze tavuk ve et döner",
  description:
    "Düzce Orhangazi Mahallesi'nde ustanın bıçağından taze kesilen tavuk ve et döner. Dürüm, ekmek arası ve menüler; Yemeksepeti'nden sipariş verin.",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#120d0a" },
    { media: "(prefers-color-scheme: light)", color: "#fbf7f0" },
  ],
}

/**
 * Tema, sayfa boyanmadan önce seçilir (yanıp sönme olmaz).
 * Varsayılan karanlık görünümdür; kullanıcının seçimi hatırlanır.
 */
const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.remove("dark")}catch(e){}`

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`dark ${body.variable} ${display.variable} ${brand.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-svh bg-bg font-sans text-fg">
        <Script id="tema" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
        {children}
      </body>
    </html>
  )
}
