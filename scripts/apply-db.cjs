const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(process.cwd(), ".env.local") });
const { neon } = require("@neondatabase/serverless");

const FILES = [
  "database/schema.sql",
  "database/migrations/2026-12-29-custom-auth-roles-venny.sql",
];

function splitStatements(sqlText) {
  const cleaned = sqlText
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");

  const statements = [];
  let current = "";
  let inSingle = false;
  let inDollar = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (ch === "$" && next === "$") {
      inDollar = !inDollar;
      current += "$$";
      i++;
      continue;
    }

    if (!inDollar && ch === "'") {
      inSingle = !inSingle;
      current += ch;
      continue;
    }

    if (!inSingle && !inDollar && ch === ";") {
      const trimmed = current.trim();
      if (trimmed) statements.push(trimmed);
      current = "";
      continue;
    }

    current += ch;
  }

  const tail = current.trim();
  if (tail) statements.push(tail);
  return statements;
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("HATA: .env.local icinde DATABASE_URL bulunamadi.");
    process.exit(1);
  }

  const sql = neon(url);

  for (const relPath of FILES) {
    const fullPath = path.join(process.cwd(), relPath);
    const content = fs.readFileSync(fullPath, "utf8");
    const statements = splitStatements(content);
    let applied = 0;
    let skipped = 0;

    for (const stmt of statements) {
      try {
        await sql.query(stmt);
        applied++;
      } catch (err) {
        const msg = String(err && err.message ? err.message : err);
        if (/already exists|duplicate/i.test(msg)) {
          skipped++;
        } else {
          console.error(`HATA (${relPath}):`, msg);
          process.exit(1);
        }
      }
    }

    console.log(`Tamam: ${relPath} (${applied} calistirildi, ${skipped} zaten vardi)`);
  }

  console.log("Tum veritabani tablolari basariyla hazirlandi.");
}

main().catch((err) => {
  console.error("Beklenmeyen hata:", err);
  process.exit(1);
});
