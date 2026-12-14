import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://raka.systems";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Raka Indrabrata Setiawan — Web, AI Tools & Extensions",
    template: "%s · Raka Indrabrata Setiawan",
  },
  description:
    "Freelance Systems Builder — pembuatan website, landing page, AI tools, dan browser extension untuk workflow personal maupun perusahaan.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    title: "Raka Indrabrata Setiawan — Web, AI Tools & Extensions",
    description:
      "Pembuatan website, landing page, AI tools, dan browser extension untuk workflow personal maupun perusahaan.",
    siteName: "Raka Indrabrata Setiawan",
  },
  twitter: {
    card: "summary_large_image",
    title: "Raka Indrabrata Setiawan — Web, AI Tools & Extensions",
    description:
      "Pembuatan website, landing page, AI tools, dan browser extension siap pakai.",
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('raka-theme');if(t==='dark')document.documentElement.dataset.theme='dark';}catch(e){}if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion');})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-theme="light"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <MotionProvider>
          <ScrollProgress />
          <a className="skip" href="#content">
            Langsung ke konten utama
          </a>
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
