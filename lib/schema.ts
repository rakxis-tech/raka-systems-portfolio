import { z } from "zod";

const httpsUrlSchema = z
  .string()
  .url("URL harus valid")
  .refine((val) => val.startsWith("https://"), {
    message: "URL wajib menggunakan protokol https://",
  });

const noRawHtml = (val: string) => !/<[a-z][\s\S]*>/i.test(val);

const safeText = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(min, `${label} minimal ${min} karakter`)
    .max(max, `${label} maksimal ${max} karakter`)
    .refine(noRawHtml, `${label} tidak boleh mengandung tag HTML mentah`);

export const GuardrailItemSchema = z.object({
  id: z.string().trim().min(1).max(32),
  title: safeText(2, 60, "Judul guardrail"),
  body: safeText(10, 240, "Deskripsi guardrail"),
  evidence: safeText(2, 100, "Catatan bukti guardrail").optional(),
});

export const CredentialItemSchema = z.object({
  period: safeText(2, 24, "Periode kredensial"),
  label: safeText(4, 90, "Label kredensial"),
});

export const SiteSchema = z.object({
  brandName: safeText(1, 30, "Nama brand"),
  brandDescriptor: safeText(1, 40, "Deskriptor brand"),
  headline: safeText(10, 90, "Headline utama"),
  subline: safeText(20, 200, "Subline utama"),
  heroNote: safeText(5, 100, "Catatan hero").optional(),
  ticker: z.array(safeText(3, 80, "Item ticker")).min(3).max(12),
  aboutHeadline: safeText(5, 80, "Headline prinsip").optional(),
  aboutNote: safeText(20, 400, "Catatan latar belakang"),
  guardrails: z.array(GuardrailItemSchema).min(1).max(6),
  credentials: z.array(CredentialItemSchema).min(1).max(6),
  contact: z.object({
    headline: safeText(10, 100, "Headline kontak"),
    subline: safeText(20, 260, "Subline kontak"),
    email: z.string().trim().email("Format email tidak valid"),
    linkedin: httpsUrlSchema,
    location: safeText(3, 80, "Lokasi"),
  }),
});

export const ProjectStatusSchema = z.enum(["live", "beta", "wip", "archived"]);
export const ThemeVariantSchema = z.enum([
  "obsidian",
  "alabaster",
  "terminal",
  "signal",
]);

export const ProjectSectionKeySchema = z.enum([
  "problem",
  "approach",
  "stack",
  "outcome",
  "status",
]);

export const ProjectLinkSchema = z.object({
  label: safeText(1, 40, "Label tautan"),
  url: httpsUrlSchema,
  type: z.enum(["primary", "repo", "case-study", "other"]),
});

export const ProjectCoverSchema = z.object({
  src: z
    .string()
    .trim()
    .refine((v) => v.startsWith("/images/projects/"), {
      message: "Path cover wajib diawali /images/projects/",
    }),
  alt: safeText(4, 160, "Alt text cover"),
});

export const ProjectSectionSchema = z.object({
  key: ProjectSectionKeySchema,
  title: safeText(2, 60, "Judul section"),
  body: z
    .array(safeText(10, 400, "Paragraf section"))
    .min(1, "Section wajib memiliki minimal 1 paragraf")
    .max(5, "Section maksimal 5 paragraf"),
});

export const ProjectSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-)"
      )
      .min(2)
      .max(60),
    title: safeText(1, 60, "Judul project"),
    subtitle: safeText(1, 120, "Subjudul project"),
    summary: safeText(1, 240, "Ringkasan project"),
    status: ProjectStatusSchema,
    themeVariant: ThemeVariantSchema,
    featured: z.boolean().default(false),
    order: z
      .number()
      .int("Order harus bilangan bulat")
      .min(0, "Order minimal 0")
      .max(999, "Order maksimal 999"),
    published: z.boolean().default(false),
    categoryLabel: safeText(1, 32, "Label kategori").optional(),
    mark: safeText(1, 6, "Inisial mark").optional(),
    tags: z
      .array(safeText(1, 24, "Tag"))
      .max(6, "Maksimal 6 tag")
      .refine((arr) => new Set(arr).size === arr.length, {
        message: "Tag tidak boleh duplikat",
      }),
    role: z.array(safeText(1, 40, "Role")).max(4, "Maksimal 4 role"),
    stack: z.array(safeText(1, 40, "Stack")).max(8, "Maksimal 8 stack"),
    url: httpsUrlSchema.optional(),
    links: z
      .array(ProjectLinkSchema)
      .max(4, "Maksimal 4 tautan")
      .refine((arr) => new Set(arr.map((l) => l.url)).size === arr.length, {
        message: "URL tautan dalam satu project tidak boleh duplikat",
      })
      .default([]),
    cover: ProjectCoverSchema.optional(),
    sections: z
      .array(ProjectSectionSchema)
      .max(5, "Maksimal 5 section per project")
      .refine((arr) => new Set(arr.map((s) => s.key)).size === arr.length, {
        message: "Key section dalam satu project harus unik",
      })
      .default([]),
    createdAt: z.string().datetime().optional(),
    updatedAt: z.string().datetime().optional(),
  })
  .superRefine((proj, ctx) => {
    if (proj.published) {
      if (!proj.sections || proj.sections.length < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["sections"],
          message:
            "Project dengan published=true wajib memiliki minimal 1 section",
        });
      }
      if (!proj.summary || proj.summary.trim().length < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["summary"],
          message: "Project dengan published=true wajib memiliki summary",
        });
      }
    }
  });

export const PortfolioSchema = z
  .object({
    schemaVersion: z.literal(2),
    site: SiteSchema,
    projects: z.array(ProjectSchema),
  })
  .superRefine((data, ctx) => {
    const slugs = new Set<string>();
    const orders = new Set<number>();

    data.projects.forEach((p, index) => {
      if (slugs.has(p.slug)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["projects", index, "slug"],
          message: `Slug "${p.slug}" duplikat`,
        });
      }
      slugs.add(p.slug);

      if (orders.has(p.order)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["projects", index, "order"],
          message: `Order ${p.order} duplikat — setiap project harus memiliki urutan unik`,
        });
      }
      orders.add(p.order);
    });
  });

export type PortfolioData = z.infer<typeof PortfolioSchema>;
export type SiteData = z.infer<typeof SiteSchema>;
export type ProjectData = z.infer<typeof ProjectSchema>;
export type ProjectSectionData = z.infer<typeof ProjectSectionSchema>;
export type ProjectLinkData = z.infer<typeof ProjectLinkSchema>;
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;
export type ThemeVariant = z.infer<typeof ThemeVariantSchema>;
