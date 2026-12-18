// Fetches the pwsh-engine release tarball and extracts dist/ into
// frontend/public/pwsh-engine/.
//
// Environment variables:
//   PWSH_ENGINE_VERSION  release tag to fetch (default: v0.1.4)
//   PWSH_ENGINE_DIR      local pwsh-engine checkout/build to copy from
//                        instead of downloading (development override)
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dest = join(root, "frontend", "public", "pwsh-engine");
const version = process.env.PWSH_ENGINE_VERSION ?? "v0.1.4";
const localDir = process.env.PWSH_ENGINE_DIR;

// fs.cpSync crashes Node with STATUS_ACCESS_VIOLATION on Windows
// (observed with Node v22.23.4), so copy per file instead.
function copyTree(source, destination) {
  mkdirSync(destination, { recursive: true });
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const from = join(source, entry.name);
    const to = join(destination, entry.name);
    if (entry.isDirectory()) {
      copyTree(from, to);
    } else if (entry.isFile() || entry.isSymbolicLink()) {
      copyFileSync(from, to);
    }
  }
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });

if (localDir) {
  const dist = join(localDir, "dist");
  if (!existsSync(dist)) {
    throw new Error(`PWSH_ENGINE_DIR has no dist/: ${localDir} (build it first)`);
  }
  copyTree(dist, dest);
  console.log(`copied local engine from ${dist}`);
} else {
  const url = `https://github.com/m4tu71/pwsh-engine/releases/download/${version}/pwsh-engine-${version}.tar.gz`;
  const tarball = join(root, "frontend", "public", `pwsh-engine-${version}.tar.gz`);
  console.log(`downloading ${url}`);
  execFileSync("curl", ["-fL", "-o", tarball, url], { stdio: "inherit" });
  execFileSync("tar", ["--no-same-owner", "-xzf", tarball, "-C", dest, "--strip-components=2", "pwsh-engine/dist"], {
    stdio: "inherit",
  });
  rmSync(tarball, { force: true });
  console.log(`extracted pwsh-engine ${version} to ${dest}`);
}
