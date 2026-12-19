import type { Metadata } from "next"
import { Oswald, Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google"
import "../styles/globals.css"
import PublicChrome from "@/components/PublicChrome"
import { getSiteContent } from "@/lib/content-store"

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
})

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
})

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "https://ryhar.my.id"),
  title: {
    default: "RyHar | Portfolio",
    template: "%s | RyHar Portfolio",
  },
  description: "Personal portfolio of RyHar. Software Developer specializing in Next.js, Node.js, and modern web development.",
  keywords: ["RyHar", "Portfolio", "Software Developer", "Web Development", "Backend", "Frontend", "Next.js", "React", "Node.js"],
  authors: [{ name: "RyHar" }],
  creator: "RyHar",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    title: "RyHar | Portfolio",
    description: "Personal portfolio of RyHar. Software Developer specializing in Next.js, Node.js, and modern web development.",
    siteName: "RyHar Portfolio",
    images: [
      {
        url: "/images/hero.jpg",
        width: 1200,
        height: 630,
        alt: "RyHar Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RyHar | Portfolio",
    description: "Personal portfolio of RyHar. Software Developer specializing in Next.js, Node.js, and modern web development.",
    images: ["/images/hero.jpg"],
    creator: "@RyHar",
  },
  icons: {
    icon: "/images/hero.jpg",
    shortcut: "/images/hero.jpg",
    apple: "/images/hero.jpg",
  },
  alternates: {
    canonical: "/",
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { music } = getSiteContent()

  return (
    <html lang="en" suppressHydrationWarning className={`${oswald.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem('theme')==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="font-sans antialiased bg-background text-text-primary selection:bg-accent selection:text-white">
        <PublicChrome music={music} />
        {children}
      </body>
    </html>
  )
}

