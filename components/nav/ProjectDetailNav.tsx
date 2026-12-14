"use client";

import Link from "next/link";
import { ThemeToggleButton } from "./ThemeToggleButton";

interface ProjectDetailNavProps {
  brandName: string;
  brandDescriptor: string;
}

export function ProjectDetailNav({
  brandName,
  brandDescriptor,
}: ProjectDetailNavProps) {
  return (
    <header className="nav">
      <div className="wrap" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
        <Link className="brand" href="/">
          <span className="orb" aria-hidden="true" />
          <b>{brandName}</b>
          <span className="mono">{brandDescriptor}</span>
        </Link>

        <div className="detail-nav-right">
          <Link className="nav-back" href="/#work">
            <span aria-hidden="true">←</span> <span>Kembali ke daftar karya</span>
          </Link>
          <ThemeToggleButton className="detail-icon-btn" />
          <Link className="nav-cta" href="/#contact">
            Kontak
          </Link>
        </div>
      </div>
    </header>
  );
}
