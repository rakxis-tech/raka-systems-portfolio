import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
    default: "Raka Indrabrata — Systems & Build",
    template: "%s · Raka Systems & Build",
  },
  description:
    "Arsitektur web, produk SaaS, infrastruktur digital, dan otomasi AI oleh Raka Indrabrata Setiawan. Membangun sistem yang terpakai di produksi.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    title: "Raka Indrabrata — Systems & Build",
    description:
      "Arsitektur web, produk SaaS, infrastruktur digital, dan otomasi AI—berfokus menyelesaikan hambatan operasional dari kode hingga deployment.",
    siteName: "Raka Systems & Build",
  },
  twitter: {
    card: "summary_large_image",
    title: "Raka Indrabrata — Systems & Build",
    description:
      "Arsitektur web, produk SaaS, infrastruktur digital, dan otomasi AI.",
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
        <a className="skip" href="#content">
          Langsung ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
