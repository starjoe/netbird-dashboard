import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const target = join(process.argv[2], "licenses");
mkdirSync(target, { recursive: true });
// A previous export or dev build can leave the retired generator's terms here.
rmSync(join(target, "GPL-2.0-only.txt"), { force: true });
for (const [source, name] of [
  ["LICENSE", "AGPL-3.0.txt"],
  ["node_modules/@noble/curves/LICENSE", "noble-curves-MIT.txt"],
  ["node_modules/@noble/hashes/LICENSE", "noble-hashes-MIT.txt"],
  ["AUTHORS", "AUTHORS.txt"],
  ["NETSTAR-NOTICE.md", "NOTICE.txt"],
  ["src/utils/wireguard.ts", "wireguard.ts.txt"],
  ["src/assets/netstar.png", "netstar.png"],
]) {
  copyFileSync(source, join(target, name));
}
const terms = execFileSync(process.execPath, ["docker/third-party-licenses.mjs"], {
  maxBuffer: 32 * 1024 * 1024,
});
writeFileSync(join(target, "THIRD-PARTY.txt"), terms);

let page = readFileSync("docker/licenses.html", "utf8");
for (const [component, archive] of [
  ["dashboard", process.env.NETSTAR_SOURCE_ARCHIVE],
  ["server", process.env.NETSTAR_SERVER_SOURCE_ARCHIVE],
]) {
  const filename = `${component}-source.tar.gz`;
  const destination = join(target, filename);
  if (archive) {
    copyFileSync(archive, destination);
    page = page.replace(
      `https://github.com/starjoe/netstar-${component}/tree/selfhost-traffic`,
      filename,
    );
  } else {
    // Next.js can copy an earlier dev build from public/ into out/.
    rmSync(destination, { force: true });
  }
}
writeFileSync(join(target, "index.html"), page);
