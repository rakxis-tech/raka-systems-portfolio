import Link from "next/link";
import { ProjectDetailNav } from "@/components/nav/ProjectDetailNav";
import { readPortfolio } from "@/lib/content";

export default function NotFound() {
  const portfolio = readPortfolio();

  return (
    <>
      <ProjectDetailNav
        brandName={portfolio.site.brandName}
        brandDescriptor={portfolio.site.brandDescriptor}
      />
      <main id="content" className="page-detail">
        <div className="wrap">
          <div className="nf">
            <p className="crumb mono">
              <Link href="/#work">← Kembali ke work</Link>
              <span className="sep">/</span>
              <span className="cur">404</span>
            </p>
            <h1>Halaman tidak ditemukan dalam indeks.</h1>
            <p>
              Rute atau proyek yang Anda tuju tidak tersedia atau belum
              dipublikasikan. Silakan kembali ke daftar karya untuk melihat sistem
              yang aktif.
            </p>
            <Link href="/#work">Lihat semua proyek →</Link>
          </div>
        </div>
      </main>
    </>
  );
}
