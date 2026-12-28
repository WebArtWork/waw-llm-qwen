// Runs the real setup scripts with a stand-in for Ollama that keeps the settings it is given.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const windows = process.platform === 'win32';
const VERSION = '3.5-4b';
const NOTES = '- Search the file before you report a missing import.\n- Кома: "лапки", $HOME, 100% and C:\\new stay as they are.\n';
const has = (command) => spawnSync(command, command === 'sh' ? ['-c', 'true'] : ['-NoProfile', '-Command', 'exit 0']).status === 0;

function install(t, command, args, notes, brokenAwk = false) {
	const folder = mkdtempSync(join(tmpdir(), 'waw-llm-'));
	t.after(() => rmSync(folder, { recursive: true, force: true }));
	for (const file of ['setup.sh', 'setup.ps1', 'versions']) cpSync(join(root, file), join(folder, file), { recursive: true });
	if (notes === undefined) rmSync(join(folder, 'versions', VERSION, 'notes.md'));
	else writeFileSync(join(folder, 'versions', VERSION, 'notes.md'), notes);
	const bin = join(folder, 'bin');
	mkdirSync(bin);
	const { weights } = JSON.parse(readFileSync(join(folder, 'versions', VERSION, 'version.json'), 'utf8'));
	writeFileSync(
		join(bin, 'ollama.mjs'),
		`import { copyFileSync } from 'node:fs';
const [command, ...rest] = process.argv.slice(2);
if (command === 'show') console.log('FROM /models/${weights}');
if (command === 'create') copyFileSync(rest[rest.indexOf('-f') + 1], ${JSON.stringify(join(folder, 'created'))});
`,
	);
	writeFileSync(join(bin, 'ollama'), `#!/bin/sh\nexec node "${join(bin, 'ollama.mjs').replaceAll('\\', '/')}" "$@"\n`);
	chmodSync(join(bin, 'ollama'), 0o755);
	writeFileSync(join(bin, 'ollama.cmd'), '@node "%~dp0ollama.mjs" %*\r\n');
	if (brokenAwk) {
		writeFileSync(join(bin, 'awk'), '#!/bin/sh\necho FROM half\nexit 2\n');
		chmodSync(join(bin, 'awk'), 0o755);
	}
	const PATH = `${bin}${delimiter}${process.env.PATH ?? process.env.Path}`;
	const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => name.toUpperCase() !== 'PATH'));
	const result = spawnSync(command, args, { cwd: folder, env: { ...env, PATH }, encoding: 'utf8' });
	if (brokenAwk) return { status: result.status, created: existsSync(join(folder, 'created')) };
	assert.equal(result.status, 0, result.stdout + result.stderr);
	assert.ok(existsSync(join(folder, 'created')), result.stdout);
	return readFileSync(join(folder, 'created'), 'utf8').trimEnd();
}

const plain = readFileSync(join(root, 'versions', VERSION, 'Modelfile'), 'utf8').replaceAll('\r\n', '\n').trimEnd();
const scripts = [
	['setup.sh', 'sh', ['setup.sh', VERSION]],
	['setup.ps1', windows ? 'powershell' : 'pwsh', ['-NoProfile', ...(windows ? ['-ExecutionPolicy', 'Bypass'] : []), '-File', 'setup.ps1', '-Version', VERSION]],
];
for (const [name, command, args] of scripts) {
	test(`${name} adds the notes to the instructions, and nothing when there are none`, { skip: !has(command) && `no ${command} here` }, (t) => {
		const withNotes = `${plain.slice(0, -3)}\n\nKnown weaknesses of this version:\n${NOTES.trimEnd()}"""`;
		assert.equal(install(t, command, args, NOTES), withNotes);
		assert.equal(install(t, command, args, NOTES.replaceAll('\n', '\r\n')), withNotes);
		assert.equal(install(t, command, args, ''), plain);
		assert.equal(install(t, command, args, undefined), plain);
	});
}

test('setup.sh creates nothing from half-written settings', { skip: windows || !has('sh') }, (t) => {
	// Git's sh on Windows puts its own awk first.
	assert.deepEqual(install(t, 'sh', ['setup.sh', VERSION], NOTES, true), { status: 1, created: false });
});
