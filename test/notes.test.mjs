// The rules for notes.md: https://github.com/WebArtWork/waw-llm-qwen#notes-about-weaknesses
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

/** What is wrong with the text of a notes.md. */
export function problems(text) {
	const lines = text.split(/\r?\n/).filter((line) => line.trim());
	return [
		...(lines.length > 10 ? [`${lines.length} notes, at most 10`] : []),
		...([...text].length > 1200 ? [`${[...text].length} characters, at most 1,200`] : []),
		...(text.includes('\u2014') ? ['an em dash'] : []),
		...(text.includes('"""') ? ['""" would end the instructions'] : []),
		...lines.filter((line) => !/^- \S/.test(line)).map((line) => `not a note that starts with "- ": ${line}`),
	];
}

test('every version has a notes.md that follows the rules', () => {
	const versions = new URL('../versions/', import.meta.url);
	for (const version of readdirSync(versions)) {
		const file = new URL(`${version}/notes.md`, versions);
		assert.ok(existsSync(file), `${version} has no notes.md`);
		assert.deepEqual(problems(readFileSync(file, 'utf8')), [], version);
	}
});

test('the check refuses what does not follow them', () => {
	assert.deepEqual(problems(''), []);
	assert.deepEqual(problems('- One habit.\n- Another one.\n'), []);
	assert.equal(problems('- x\n'.repeat(11)).length, 1);
	assert.equal(problems(`- ${'x'.repeat(1200)}`).length, 1);
	for (const text of ['- a \u2014 b', '- a """ b', '# Title', '-no space', '  - inside']) assert.equal(problems(text).length, 1, text);
});
