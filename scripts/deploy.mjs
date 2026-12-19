// Builds the card and puts it straight into the SommerLab Home Assistant for live testing, without a release.
// It overwrites the copy the Marketplace installed (the next Marketplace update replaces it again).
// Needs the SSH alias "ha" (Advanced SSH add-on). The Lovelace resource gets a new ?v= so browsers reload it.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const SSH_HOST = 'ha';
const TARGET_DIR = '/config/www/community/room-light-card';
const RESOURCE_PATH = '/local/community/room-light-card/room-light-card.js';
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const bundlePath = join(repoRoot, 'dist', 'room-light-card.js');

function ssh(remoteCommand, input) {
  const result = spawnSync('ssh', [SSH_HOST, remoteCommand], { input, encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`ssh failed (${result.status}): ${result.stderr}`);
  }
  return result.stdout;
}

/** Runs WebSocket commands through scripts/ha_ws.py inside the SSH add-on. */
function websocket(commands) {
  const script = readFileSync(join(repoRoot, 'scripts', 'ha_ws.py'), 'utf8');
  const output = ssh(`. /etc/profile.d/homeassistant.sh; python3 - '${JSON.stringify(commands)}'`, script);
  const results = JSON.parse(output);
  const failed = results.find((result) => !result.success);
  if (failed) {
    throw new Error(`WebSocket command failed: ${JSON.stringify(failed.error)}`);
  }
  return results.map((result) => result.result);
}

function updateResource(version) {
  const [resources] = websocket([{ type: 'lovelace/resources' }]);
  const url = `${RESOURCE_PATH}?v=${version}`;
  const existing = resources.find((resource) => resource.url.startsWith(RESOURCE_PATH));
  if (existing) {
    websocket([{ type: 'lovelace/resources/update', resource_id: existing.id, res_type: 'module', url }]);
  }
  else {
    websocket([{ type: 'lovelace/resources/create', res_type: 'module', url }]);
  }
  return url;
}

await build({
  entryPoints: [join(repoRoot, 'src', 'room-light-card.js')],
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2021',
  outfile: bundlePath,
});
// HA serves the .gz next to the file when the browser accepts it, so it has to be renewed as well.
const target = `${TARGET_DIR}/room-light-card.js`;
const upload = `sudo mkdir -p ${TARGET_DIR} && sudo tee ${target} >/dev/null && sudo gzip -kf ${target}`;
ssh(upload, readFileSync(bundlePath));
const url = updateResource(Date.now());
console.log(`Deployed ${url} – reload the dashboard page.`);
