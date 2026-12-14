import fs from "node:fs";
import path from "node:path";
import { PortfolioSchema } from "../lib/schema";

const filePath = path.join(process.cwd(), "content", "portfolio.json");

function main() {
  if (!fs.existsSync(filePath)) {
    console.error(`❌ File tidak ditemukan: ${filePath}`);
    process.exit(1);
  }

  let rawJson: unknown;
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    rawJson = JSON.parse(content);
  } catch (err) {
    console.error("❌ Gagal mem-parsing content/portfolio.json:", err);
    process.exit(1);
  }

  const parsed = PortfolioSchema.safeParse(rawJson);
  if (!parsed.success) {
    console.error("❌ Validasi content/portfolio.json gagal:");
    for (const issue of parsed.error.issues) {
      const p = issue.path.join(".") || "(root)";
      console.error(`  - [${p}] ${issue.message}`);
    }
    process.exit(1);
  }

  const publishedCount = parsed.data.projects.filter((p) => p.published).length;
  console.log(
    `✓ content/portfolio.json valid (schema v${parsed.data.schemaVersion}, ${parsed.data.projects.length} projects, ${publishedCount} published)`
  );
}

main();
