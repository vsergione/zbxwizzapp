#!/usr/bin/env node
/**
 * Build an installable Zabbix frontend module folder + zip.
 *
 * Usage:
 *   node scripts/package-module.mjs
 *   npm run package:module
 *
 * Outputs:
 *   dist/zbxwizz-module-<version>/
 *   dist/zbxwizz-module-<version>.zip
 *
 * Note: the static app is placed under assets/workbench/ and vendored libs under
 * assets/thirdparty/ because stock Zabbix nginx configs deny URLs containing
 * "/app/" or "/vendor/".
 */

import { execSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VERSION_FILE = join(ROOT, 'VERSION');
const MODULE_SRC = join(ROOT, 'zabbix-module', 'zbxwizz');
const STATIC_DIR = join(ROOT, 'static');
const DIST_DIR = join(ROOT, 'dist');

function die(msg) {
  console.error(`Error: ${msg}`);
  process.exit(1);
}

function readVersion() {
  if (!existsSync(VERSION_FILE)) die(`Missing ${VERSION_FILE}`);
  return readFileSync(VERSION_FILE, 'utf8').trim();
}

function syncManifestVersion(moduleDir, version) {
  const manifestPath = join(moduleDir, 'manifest.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  manifest.version = version;
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 4) + '\n', 'utf8');
}

function walkFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkFiles(p, out);
    else out.push(p);
  }
  return out;
}

function rewriteVendorReferences(workbenchDir) {
  const exts = new Set(['.html', '.js', '.css', '.md', '.json', '.map']);
  for (const file of walkFiles(workbenchDir)) {
    const ext = file.slice(file.lastIndexOf('.'));
    if (!exts.has(ext)) continue;
    const before = readFileSync(file, 'utf8');
    if (!before.includes('assets/vendor') && !before.includes('assets\\/vendor')) continue;
    const after = before
      .replaceAll('assets/vendor', 'assets/thirdparty')
      .replaceAll('assets\\/vendor', 'assets\\/thirdparty');
    if (after !== before) writeFileSync(file, after, 'utf8');
  }
}

function main() {
  const version = readVersion();
  const outName = `zbxwizz-module-${version}`;
  const outDir = join(DIST_DIR, outName);
  const outZip = join(DIST_DIR, `${outName}.zip`);

  if (!existsSync(MODULE_SRC)) die(`Module source missing: ${MODULE_SRC}`);
  if (!existsSync(STATIC_DIR)) die(`static/ missing: ${STATIC_DIR}`);

  mkdirSync(DIST_DIR, { recursive: true });
  rmSync(outDir, { recursive: true, force: true });
  if (existsSync(outZip)) rmSync(outZip);

  console.log(`Building ${outName} …`);
  cpSync(MODULE_SRC, outDir, { recursive: true });

  const workbenchDir = join(outDir, 'assets', 'workbench');
  mkdirSync(workbenchDir, { recursive: true });

  // Copy the static app; skip tooling / packaging noise.
  const skip = new Set([
    'node_modules',
    'package.json',
    'package-lock.json',
    'scripts',
    'zbxwizz.zip',
    '.gitignore',
    'todo.txt',
    'features.drawio',
    '.$features.drawio.bkp',
    'presentation.md',
    'script.md',
    'testdata',
    'data',
  ]);

  for (const entry of readdirSync(STATIC_DIR)) {
    if (skip.has(entry)) continue;
    cpSync(join(STATIC_DIR, entry), join(workbenchDir, entry), { recursive: true });
  }

  const vendorDir = join(workbenchDir, 'assets', 'vendor');
  const thirdpartyDir = join(workbenchDir, 'assets', 'thirdparty');
  if (existsSync(vendorDir)) {
    renameSync(vendorDir, thirdpartyDir);
    rewriteVendorReferences(workbenchDir);
    console.log('Renamed assets/vendor → assets/thirdparty (Zabbix nginx deny rule)');
  }

  syncManifestVersion(outDir, version);

  // Zip with installable folder name "zbxwizz".
  const stageName = 'zbxwizz';
  const stageDir = join(DIST_DIR, `.stage-${outName}`);
  rmSync(stageDir, { recursive: true, force: true });
  mkdirSync(stageDir, { recursive: true });
  cpSync(outDir, join(stageDir, stageName), { recursive: true });

  const zipResult = spawnSync(
    'zip',
    ['-r', outZip, stageName, '-x', '*/node_modules/*', '*/.git/*'],
    { cwd: stageDir, stdio: 'inherit' }
  );
  rmSync(stageDir, { recursive: true, force: true });

  if (zipResult.status !== 0) die('zip failed');

  const size = execSync(`du -h "${outZip}" | cut -f1`, { encoding: 'utf8' }).trim();
  console.log(`Created ${outDir}`);
  console.log(`Created ${outZip} (${size})`);
  console.log('');
  console.log('Install: copy the zbxwizz folder into your Zabbix modules directory, then');
  console.log('Administration → General → Modules → Scan directory → Enable.');
}

main();
