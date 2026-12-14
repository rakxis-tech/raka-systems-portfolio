"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type {
  ProjectData,
  ProjectSectionData,
  ProjectStatus,
  ThemeVariant,
} from "@/lib/schema";
import { ProjectCard } from "@/components/showcase/ProjectCard";
import { ThemeToggleButton } from "@/components/nav/ThemeToggleButton";

interface AdminDashboardProps {
  initialProjects: ProjectData[];
  initialSha: string;
  initialSource: "github" | "local";
  initialError?: string | null;
}

interface DraftForm {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  status: ProjectStatus;
  themeVariant: ThemeVariant;
  featured: boolean;
  published: boolean;
  order: number;
  categoryLabel: string;
  mark: string;
  tagsText: string;
  roleText: string;
  stackText: string;
  url: string;
  linkLabel: string;
  coverSrc: string;
  coverAlt: string;
  sections: Array<{
    key: "problem" | "approach" | "stack" | "outcome" | "status";
    title: string;
    bodyText: string;
  }>;
}

function splitCsv(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function projectToDraft(p: ProjectData): DraftForm {
  return {
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    summary: p.summary,
    status: p.status,
    themeVariant: p.themeVariant,
    featured: p.featured,
    published: p.published,
    order: p.order,
    categoryLabel: p.categoryLabel || "",
    mark: p.mark || "",
    tagsText: p.tags.join(", "),
    roleText: p.role.join(", "),
    stackText: p.stack.join(", "),
    url: p.url || "",
    linkLabel: p.links[0]?.label || "",
    coverSrc: p.cover?.src || "",
    coverAlt: p.cover?.alt || "",
    sections:
      p.sections.length > 0
        ? p.sections.map((s) => ({
            key: s.key,
            title: s.title,
            bodyText: s.body.join("\n\n"),
          }))
        : [
            {
              key: "problem",
              title: "Problem",
              bodyText: "",
            },
          ],
  };
}

function createEmptyDraft(nextOrder: number): DraftForm {
  return {
    slug: "",
    title: "",
    subtitle: "",
    summary: "",
    status: "live",
    themeVariant: "obsidian",
    featured: false,
    published: true,
    order: nextOrder,
    categoryLabel: `${String(nextOrder).padStart(2, "0")} / System`,
    mark: "",
    tagsText: "",
    roleText: "Systems Architect",
    stackText: "Next.js, TypeScript",
    url: "",
    linkLabel: "",
    coverSrc: "",
    coverAlt: "",
    sections: [
      { key: "problem", title: "Problem", bodyText: "" },
      { key: "approach", title: "Approach", bodyText: "" },
      { key: "status", title: "Status & Role", bodyText: "" },
    ],
  };
}

function draftToProject(draft: DraftForm): ProjectData {
  const sections: ProjectSectionData[] = draft.sections
    .map((s) => ({
      key: s.key,
      title: s.title.trim() || s.key,
      body: s.bodyText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    }))
    .filter((s) => s.body.length > 0);

  const cleanUrl = draft.url.trim();
  const cleanCoverSrc = draft.coverSrc.trim();

  return {
    slug: draft.slug.trim().toLowerCase(),
    title: draft.title.trim(),
    subtitle: draft.subtitle.trim(),
    summary: draft.summary.trim(),
    status: draft.status,
    themeVariant: draft.themeVariant,
    featured: draft.featured,
    order: Number(draft.order) || 1,
    published: draft.published,
    categoryLabel: draft.categoryLabel.trim() || undefined,
    mark: draft.mark.trim() || undefined,
    tags: splitCsv(draft.tagsText),
    role: splitCsv(draft.roleText),
    stack: splitCsv(draft.stackText),
    url: cleanUrl || undefined,
    links: cleanUrl
      ? [
          {
            label: draft.linkLabel.trim() || `Kunjungi ${draft.title.trim() || "Proyek"}`,
            url: cleanUrl,
            type: "primary",
          },
        ]
      : [],
    cover: cleanCoverSrc
      ? {
          src: cleanCoverSrc,
          alt: draft.coverAlt.trim() || `Tangkapan layar ${draft.title.trim()}`,
        }
      : undefined,
    sections,
  };
}

export function AdminDashboard({
  initialProjects,
  initialSha,
  initialSource,
  initialError = null,
}: AdminDashboardProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectData[]>(initialProjects);
  const [sha, setSha] = useState(initialSha);
  const [source, setSource] = useState<"github" | "local">(initialSource);
  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftForm>(() => createEmptyDraft(1));

  const [busy, setBusy] = useState(false);
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [lastCommit, setLastCommit] = useState<{
    commitSha: string;
    updatedAt: string;
    action: string;
  } | null>(null);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(
    null
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const previewProject = useMemo(() => {
    const p = draftToProject(draft);
    return {
      ...p,
      title: p.title || "Judul Proyek",
      subtitle: p.subtitle || "Subjudul ringkas proyek",
      summary:
        p.summary || "Ringkasan proyek akan tampil di sini pada kartu publik.",
      slug: p.slug || "preview-slug",
      tags: p.tags.length > 0 ? p.tags : ["Tag"],
      role: p.role.length > 0 ? p.role : ["Builder"],
    };
  }, [draft]);

  const reloadLatest = async () => {
    setBusy(true);
    setErrorMsg(null);
    setConflictMsg(null);
    try {
      const res = await fetch("/api/admin/projects", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login?next=/admin");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal memuat data terbaru");
      } else {
        setProjects(data.projects);
        setSha(data.sha);
        setSource(data.source);
      }
    } catch {
      setErrorMsg("Gagal terhubung ke server saat memuat ulang data");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleQuickToggle = async (
    project: ProjectData,
    field: "published" | "featured"
  ) => {
    setBusy(true);
    setErrorMsg(null);
    setConflictMsg(null);
    try {
      const res = await fetch(`/api/admin/projects/${project.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sha,
          project: { [field]: !project[field] },
        }),
      });
      const data = await res.json();
      if (res.status === 409) {
        setConflictMsg(data.error);
      } else if (!res.ok) {
        setErrorMsg(data.error || "Gagal memperbarui status proyek");
      } else {
        setProjects((prev) =>
          prev.map((p) => (p.slug === project.slug ? data.project : p))
        );
        setSha(data.sha);
        setLastCommit({
          commitSha: data.commitSha,
          updatedAt: data.updatedAt,
          action: `Toggle ${field} pada ${project.slug}`,
        });
      }
    } catch {
      setErrorMsg("Gangguan jaringan saat memperbarui proyek");
    } finally {
      setBusy(false);
    }
  };

  const commitReorder = async (nextList: ProjectData[]) => {
    setBusy(true);
    setErrorMsg(null);
    setConflictMsg(null);
    try {
      const res = await fetch("/api/admin/projects/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sha,
          slugs: nextList.map((p) => p.slug),
        }),
      });
      const data = await res.json();
      if (res.status === 409) {
        setConflictMsg(data.error);
      } else if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan urutan proyek");
      } else {
        setProjects(data.projects);
        setSha(data.sha);
        setLastCommit({
          commitSha: data.commitSha,
          updatedAt: data.updatedAt,
          action: "Memperbarui urutan proyek",
        });
      }
    } catch {
      setErrorMsg("Gangguan jaringan saat menyimpan urutan");
    } finally {
      setBusy(false);
    }
  };

  const moveItem = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= projects.length) return;
    const nextList = [...projects];
    const [moved] = nextList.splice(index, 1);
    nextList.splice(target, 0, moved);
    setProjects(nextList);
    await commitReorder(nextList);
  };

  const handleDrop = async (dropIndex: number) => {
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null);
      return;
    }
    const nextList = [...projects];
    const [moved] = nextList.splice(dragIndex, 1);
    nextList.splice(dropIndex, 0, moved);
    setDragIndex(null);
    setProjects(nextList);
    await commitReorder(nextList);
  };

  const handleDelete = async (slug: string) => {
    setBusy(true);
    setErrorMsg(null);
    setConflictMsg(null);
    try {
      const res = await fetch(`/api/admin/projects/${slug}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sha }),
      });
      const data = await res.json();
      if (res.status === 409) {
        setConflictMsg(data.error);
      } else if (!res.ok) {
        setErrorMsg(data.error || "Gagal menghapus proyek");
      } else {
        setProjects((prev) => prev.filter((p) => p.slug !== slug));
        setSha(data.sha);
        setConfirmDeleteSlug(null);
        setLastCommit({
          commitSha: data.commitSha,
          updatedAt: data.updatedAt,
          action: `Menghapus ${slug}`,
        });
      }
    } catch {
      setErrorMsg("Gangguan jaringan saat menghapus proyek");
    } finally {
      setBusy(false);
    }
  };

  const openCreate = () => {
    const maxOrder = projects.reduce((m, p) => Math.max(m, p.order), 0);
    setDraft(createEmptyDraft(maxOrder + 1));
    setEditingSlug(null);
    setFieldErrors({});
    setErrorMsg(null);
    setMode("create");
  };

  const openEdit = (project: ProjectData) => {
    setDraft(projectToDraft(project));
    setEditingSlug(project.slug);
    setFieldErrors({});
    setErrorMsg(null);
    setMode("edit");
  };

  const handleSaveForm = async () => {
    setBusy(true);
    setErrorMsg(null);
    setConflictMsg(null);
    setFieldErrors({});

    const payloadProject = draftToProject(draft);
    const isCreate = mode === "create";
    const endpoint = isCreate
      ? "/api/admin/projects"
      : `/api/admin/projects/${editingSlug}`;

    try {
      const res = await fetch(endpoint, {
        method: isCreate ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sha,
          project: payloadProject,
        }),
      });
      const data = await res.json();

      if (res.status === 409) {
        if (data.code === "SLUG_EXISTS") {
          setFieldErrors(data.fields || { "project.slug": data.error });
        } else {
          setConflictMsg(data.error);
        }
        setBusy(false);
        return;
      }

      if (res.status === 422) {
        setErrorMsg(data.error || "Terdapat isian yang tidak memenuhi validasi");
        setFieldErrors(data.fields || {});
        setBusy(false);
        return;
      }

      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan perubahan");
        setBusy(false);
        return;
      }

      if (isCreate) {
        setProjects((prev) =>
          [...prev, data.project].sort((a, b) => a.order - b.order)
        );
      } else {
        setProjects((prev) =>
          prev
            .map((p) => (p.slug === editingSlug ? data.project : p))
            .sort((a, b) => a.order - b.order)
        );
      }

      setSha(data.sha);
      setLastCommit({
        commitSha: data.commitSha,
        updatedAt: data.updatedAt,
        action: isCreate
          ? `Menambahkan ${data.project.slug}`
          : `Memperbarui ${data.project.slug}`,
      });
      setMode("list");
    } catch {
      setErrorMsg("Terjadi gangguan jaringan saat menyimpan");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-shell">
      <header className="adm-bar">
        <div className="wrap adm-bar-inner">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Link className="brand" href="/">
              <span className="orb" aria-hidden="true" />
              <b>Raka</b>
              <span className="mono">Admin</span>
            </Link>
            <span className="adm-pill">
              <i aria-hidden="true" />
              {source === "github" ? "GitHub Contents Sync" : "Local JSON Mode"}
            </span>
          </div>

          <div className="adm-actions">
            <button
              type="button"
              className="adm-btn"
              onClick={reloadLatest}
              disabled={busy}
            >
              Muat Ulang
            </button>
            <Link className="adm-btn" href="/">
              Lihat Situs
            </Link>
            <ThemeToggleButton className="detail-icon-btn" />
            <button type="button" className="adm-btn danger" onClick={handleLogout}>
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="wrap" style={{ paddingTop: "28px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <p className="eyebrow">
              <i aria-hidden="true" />
              Single Source of Truth · content/portfolio.json
            </p>
            <h1 style={{ marginTop: "10px", fontSize: "clamp(24px, 3vw, 34px)" }}>
              Manajemen Showcase Proyek
            </h1>
          </div>

          {mode === "list" ? (
            <button
              type="button"
              className="adm-btn primary"
              onClick={openCreate}
              disabled={busy}
            >
              + Tambah Proyek
            </button>
          ) : (
            <button
              type="button"
              className="adm-btn"
              onClick={() => setMode("list")}
              disabled={busy}
            >
              ← Kembali ke Daftar
            </button>
          )}
        </div>

        {conflictMsg && (
          <div className="adm-banner conflict" role="alert">
            <span>{conflictMsg}</span>
            <button
              type="button"
              className="adm-btn primary sm"
              onClick={reloadLatest}
            >
              Muat Ulang Data Terbaru
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="adm-banner conflict" role="alert">
            <span>{errorMsg}</span>
          </div>
        )}

        {lastCommit && (
          <div className="adm-banner ok">
            <span>
              <strong>Tersimpan:</strong> {lastCommit.action}
            </span>
            <span className="mono" style={{ fontSize: "11px", color: "var(--muted)" }}>
              COMMIT {lastCommit.commitSha.slice(0, 7)} ·{" "}
              {new Date(lastCommit.updatedAt).toLocaleString("id-ID")}
            </span>
          </div>
        )}

        {mode === "list" ? (
          <div className="adm-grid">
            <div className="adm-list">
              {projects.map((p, index) => (
                <div
                  key={p.slug}
                  className={`adm-row ${dragIndex === index ? "dragging" : ""}`}
                  draggable={!busy}
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(index)}
                >
                  <div className="adm-order">
                    <span className="adm-drag" title="Seret untuk mengurutkan">
                      ⋮⋮
                    </span>
                    <button
                      type="button"
                      className="adm-btn sm"
                      aria-label={`Naikkan urutan ${p.title}`}
                      disabled={busy || index === 0}
                      onClick={() => moveItem(index, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="adm-btn sm"
                      aria-label={`Turunkan urutan ${p.title}`}
                      disabled={busy || index === projects.length - 1}
                      onClick={() => moveItem(index, 1)}
                    >
                      ↓
                    </button>
                  </div>

                  <div className="adm-info">
                    <h3>
                      <span className="mono" style={{ fontSize: "12px", color: "var(--muted)" }}>
                        #{String(p.order).padStart(2, "0")}
                      </span>
                      {p.title}
                      <span className={`badge ${p.status}`}>
                        <i aria-hidden="true" />
                        {p.status}
                      </span>
                    </h3>
                    <p>
                      <span className="mono">/{p.slug}</span> · {p.subtitle}
                    </p>
                  </div>

                  <div className="adm-row-actions">
                    <button
                      type="button"
                      className={`adm-toggle ${p.published ? "on" : ""}`}
                      disabled={busy}
                      onClick={() => handleQuickToggle(p, "published")}
                    >
                      {p.published ? "Published" : "Draft"}
                    </button>
                    <button
                      type="button"
                      className={`adm-toggle ${p.featured ? "feat-on" : ""}`}
                      disabled={busy}
                      onClick={() => handleQuickToggle(p, "featured")}
                    >
                      {p.featured ? "Featured ★" : "Standard"}
                    </button>
                    <button
                      type="button"
                      className="adm-btn sm"
                      disabled={busy}
                      onClick={() => openEdit(p)}
                    >
                      Edit
                    </button>
                    {confirmDeleteSlug === p.slug ? (
                      <>
                        <button
                          type="button"
                          className="adm-btn sm danger"
                          disabled={busy}
                          onClick={() => handleDelete(p.slug)}
                        >
                          Konfirmasi Hapus
                        </button>
                        <button
                          type="button"
                          className="adm-btn sm"
                          disabled={busy}
                          onClick={() => setConfirmDeleteSlug(null)}
                        >
                          Batal
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="adm-btn sm danger"
                        disabled={busy}
                        onClick={() => setConfirmDeleteSlug(p.slug)}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="adm-editor-wrap">
            <div className="adm-card">
              <h2 style={{ fontSize: "18px", marginBottom: "18px" }}>
                {mode === "create"
                  ? "Tambah Proyek Baru"
                  : `Edit Proyek: ${editingSlug}`}
              </h2>

              <div className="adm-form-grid">
                <div className="adm-field">
                  <label htmlFor="f-slug">Slug (Immutable)</label>
                  <input
                    id="f-slug"
                    value={draft.slug}
                    disabled={mode === "edit"}
                    placeholder="mis. casilog-ai"
                    onChange={(e) =>
                      setDraft({ ...draft, slug: e.target.value })
                    }
                  />
                  {fieldErrors["project.slug"] && (
                    <span className="adm-err">{fieldErrors["project.slug"]}</span>
                  )}
                </div>

                <div className="adm-field">
                  <label htmlFor="f-title">Judul Proyek</label>
                  <input
                    id="f-title"
                    value={draft.title}
                    onChange={(e) =>
                      setDraft({ ...draft, title: e.target.value })
                    }
                  />
                  {fieldErrors["project.title"] && (
                    <span className="adm-err">{fieldErrors["project.title"]}</span>
                  )}
                </div>

                <div className="adm-field full">
                  <label htmlFor="f-subtitle">Subjudul</label>
                  <input
                    id="f-subtitle"
                    value={draft.subtitle}
                    onChange={(e) =>
                      setDraft({ ...draft, subtitle: e.target.value })
                    }
                  />
                  {fieldErrors["project.subtitle"] && (
                    <span className="adm-err">
                      {fieldErrors["project.subtitle"]}
                    </span>
                  )}
                </div>

                <div className="adm-field full">
                  <label htmlFor="f-summary">Ringkasan (Maks 240 karakter)</label>
                  <textarea
                    id="f-summary"
                    value={draft.summary}
                    onChange={(e) =>
                      setDraft({ ...draft, summary: e.target.value })
                    }
                  />
                  {fieldErrors["project.summary"] && (
                    <span className="adm-err">
                      {fieldErrors["project.summary"]}
                    </span>
                  )}
                </div>

                <div className="adm-field">
                  <label htmlFor="f-status">Status</label>
                  <select
                    id="f-status"
                    value={draft.status}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        status: e.target.value as ProjectStatus,
                      })
                    }
                  >
                    <option value="live">Live</option>
                    <option value="beta">Beta</option>
                    <option value="wip">WIP</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div className="adm-field">
                  <label htmlFor="f-variant">Theme Variant</label>
                  <select
                    id="f-variant"
                    value={draft.themeVariant}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        themeVariant: e.target.value as ThemeVariant,
                      })
                    }
                  >
                    <option value="obsidian">Obsidian</option>
                    <option value="alabaster">Alabaster</option>
                    <option value="terminal">Terminal</option>
                    <option value="signal">Signal</option>
                  </select>
                </div>

                <div className="adm-field">
                  <label htmlFor="f-url">URL Situs Live (https://)</label>
                  <input
                    id="f-url"
                    value={draft.url}
                    placeholder="https://..."
                    onChange={(e) => setDraft({ ...draft, url: e.target.value })}
                  />
                </div>

                <div className="adm-field">
                  <label htmlFor="f-link-label">Label Tautan Utama</label>
                  <input
                    id="f-link-label"
                    value={draft.linkLabel}
                    placeholder="Kunjungi Situs"
                    onChange={(e) =>
                      setDraft({ ...draft, linkLabel: e.target.value })
                    }
                  />
                </div>

                <div className="adm-field">
                  <label htmlFor="f-cover-src">
                    Path Cover (/images/projects/...)
                  </label>
                  <input
                    id="f-cover-src"
                    value={draft.coverSrc}
                    placeholder="/images/projects/nama.webp"
                    onChange={(e) =>
                      setDraft({ ...draft, coverSrc: e.target.value })
                    }
                  />
                </div>

                <div className="adm-field">
                  <label htmlFor="f-cover-alt">Alt Text Cover</label>
                  <input
                    id="f-cover-alt"
                    value={draft.coverAlt}
                    onChange={(e) =>
                      setDraft({ ...draft, coverAlt: e.target.value })
                    }
                  />
                </div>

                <div className="adm-field">
                  <label htmlFor="f-tags">Tags (pisahkan dengan koma)</label>
                  <input
                    id="f-tags"
                    value={draft.tagsText}
                    onChange={(e) =>
                      setDraft({ ...draft, tagsText: e.target.value })
                    }
                  />
                </div>

                <div className="adm-field">
                  <label htmlFor="f-role">Role (pisahkan dengan koma)</label>
                  <input
                    id="f-role"
                    value={draft.roleText}
                    onChange={(e) =>
                      setDraft({ ...draft, roleText: e.target.value })
                    }
                  />
                </div>

                <div className="adm-field full">
                  <label htmlFor="f-stack">
                    Tech Stack (pisahkan dengan koma)
                  </label>
                  <input
                    id="f-stack"
                    value={draft.stackText}
                    onChange={(e) =>
                      setDraft({ ...draft, stackText: e.target.value })
                    }
                  />
                </div>

                <div className="adm-field full">
                  <div className="adm-checks">
                    <label className="adm-check">
                      <input
                        type="checkbox"
                        checked={draft.published}
                        onChange={(e) =>
                          setDraft({ ...draft, published: e.target.checked })
                        }
                      />
                      Published di situs publik
                    </label>
                    <label className="adm-check">
                      <input
                        type="checkbox"
                        checked={draft.featured}
                        onChange={(e) =>
                          setDraft({ ...draft, featured: e.target.checked })
                        }
                      />
                      Tandai sebagai Featured
                    </label>
                  </div>
                </div>

                <div className="adm-field full">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <label>Sections Studi Kasus (Pisahkan paragraf dengan baris kosong)</label>
                    <button
                      type="button"
                      className="adm-btn sm"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          sections: [
                            ...draft.sections,
                            { key: "outcome", title: "Outcome", bodyText: "" },
                          ],
                        })
                      }
                    >
                      + Tambah Section
                    </button>
                  </div>

                  {draft.sections.map((sec, sIdx) => (
                    <div key={sIdx} className="adm-sec-box">
                      <div style={{ display: "flex", gap: "10px" }}>
                        <select
                          value={sec.key}
                          onChange={(e) => {
                            const next = [...draft.sections];
                            next[sIdx] = {
                              ...sec,
                              key: e.target.value as DraftForm["sections"][number]["key"],
                            };
                            setDraft({ ...draft, sections: next });
                          }}
                          style={{ maxWidth: "150px" }}
                        >
                          <option value="problem">problem</option>
                          <option value="approach">approach</option>
                          <option value="stack">stack</option>
                          <option value="outcome">outcome</option>
                          <option value="status">status</option>
                        </select>
                        <input
                          value={sec.title}
                          placeholder="Judul Section"
                          onChange={(e) => {
                            const next = [...draft.sections];
                            next[sIdx] = { ...sec, title: e.target.value };
                            setDraft({ ...draft, sections: next });
                          }}
                        />
                        {draft.sections.length > 1 && (
                          <button
                            type="button"
                            className="adm-btn sm danger"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                sections: draft.sections.filter(
                                  (_, idx) => idx !== sIdx
                                ),
                              })
                            }
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                      <textarea
                        value={sec.bodyText}
                        placeholder="Paragraf konten (maks 400 karakter per paragraf)"
                        onChange={(e) => {
                          const next = [...draft.sections];
                          next[sIdx] = { ...sec, bodyText: e.target.value };
                          setDraft({ ...draft, sections: next });
                        }}
                      />
                    </div>
                  ))}
                  {fieldErrors["project.sections"] && (
                    <span className="adm-err">
                      {fieldErrors["project.sections"]}
                    </span>
                  )}
                </div>
              </div>

              <div
                style={{
                  marginTop: "24px",
                  display: "flex",
                  gap: "12px",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  type="button"
                  className="adm-btn"
                  disabled={busy}
                  onClick={() => setMode("list")}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="adm-btn primary"
                  disabled={busy}
                  onClick={handleSaveForm}
                >
                  {busy ? "Menyimpan..." : "Simpan & Commit"}
                </button>
              </div>
            </div>

            <div className="adm-preview-sticky">
              <p className="eyebrow" style={{ marginBottom: "12px" }}>
                <i aria-hidden="true" />
                Live Card Preview
              </p>
              <ProjectCard project={previewProject} disableLink />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
