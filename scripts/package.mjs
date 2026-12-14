// Prepara la cartella da caricare via FTP sull'hosting Apache + PHP: release/public_html
//
//   npm run package                                  (password iniziale generata a caso)
//   ADMIN_PASSWORD=... npm run package               (password scelta)
//   SITE_URL=https://www.dominio.it npm run package  (indirizzo per sitemap e anteprime)
//
// Le credenziali iniziali valgono solo per il primo accesso: poi la password si cambia dal pannello.
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const release = join(root, "release");
const dest = join(release, "public_html");

const user = process.env.ADMIN_USER || "admin";
const generated = !process.env.ADMIN_PASSWORD;
const password = process.env.ADMIN_PASSWORD || randomBytes(12).toString("base64url");
if (password.length < 10) {
  console.error("ADMIN_PASSWORD deve avere almeno 10 caratteri.");
  process.exit(1);
}

console.log("› Build del sito (radice del dominio, pannello reale)…");
execSync("npm run build", {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_BASE_PATH: "", NEXT_PUBLIC_ADMIN_DEMO: "" },
});

console.log("› Composizione di release/public_html…");
rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(join(root, "out"), dest, { recursive: true });
cpSync(join(root, "php", "api"), join(dest, "api"), { recursive: true });
cpSync(join(root, "php", "root.htaccess"), join(dest, ".htaccess"));
cpSync(join(root, "data", "seed.json"), join(dest, "api", "seed.json"));
// Il catalogo pubblicato e le foto caricate nascono sul server: non devono mai essere sovrascritti
rmSync(join(dest, "content"), { recursive: true, force: true });

const iterations = 210000;
const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, iterations, 32, "sha256");
const php = (s) => `'${String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
writeFileSync(
  join(dest, "api", "config.php"),
  `<?php
// Generato da scripts/package.mjs il ${new Date().toISOString()}
return [
    'admin_user' => ${php(user)},
    'admin_initial_hash' => ${php(`pbkdf2$sha256$${iterations}$${salt.toString("base64")}$${hash.toString("base64")}`)},
    'data_dir' => '',
    'site_url' => ${php(process.env.SITE_URL || "")},
];
`,
);

writeFileSync(
  join(release, "CREDENZIALI.txt"),
  `Pannello: <dominio>/admin/
Nome utente: ${user}
Password iniziale: ${generated ? password : "(quella indicata in ADMIN_PASSWORD)"}

Valida solo per il primo accesso: dopo, la password è quella salvata dal pannello.
Non caricare questo file sull'hosting.
`,
);

if (!existsSync(join(dest, "index.html"))) {
  console.error("Build incompleta: manca index.html");
  process.exit(1);
}
console.log(`\n✓ Pronto: ${dest}`);
console.log(`  Credenziali iniziali in ${join(release, "CREDENZIALI.txt")}`);
