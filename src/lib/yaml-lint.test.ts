// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Schema } from '@cfworker/json-schema';
import { describe, expect, it } from 'vitest';
import { isYAML, lintYAML, pointerPath, schemaFor } from './yaml-lint.ts';

// A small schema shaped like the generated ones.
const schema: Schema = {
	$schema: 'https://json-schema.org/draft/2020-12/schema',
	type: 'object',
	required: ['apiVersion', 'spec'],
	additionalProperties: false,
	properties: {
		apiVersion: { type: 'string' },
		spec: {
			type: 'object',
			required: ['target'],
			additionalProperties: false,
			properties: {
				target: { type: 'string' },
				mode: { enum: ['', 'compose', 'swarm'] },
				snapshotExclude: { type: 'array', items: { type: 'string' } }
			}
		}
	}
};

const at = (text: string, from: number, to: number) => text.slice(from, to);

describe('lintYAML', () => {
	it('places syntax errors', () => {
		const text = 'a: 1\nb: [1, 2\n';
		const p = lintYAML(text);
		expect(p.length).toBeGreaterThan(0);
		expect(p[0]?.severity).toBe('error');
		expect(p[0]?.from).toBeGreaterThanOrEqual(5);
	});

	it('finds duplicate keys', () => {
		expect(lintYAML('a: 1\na: 2\n').some((p) => /unique|duplicate/i.test(p.message))).toBe(true);
	});

	it('passes a valid file, and an empty one', () => {
		expect(lintYAML('apiVersion: v1\nspec:\n  target: local\n  mode: swarm\n', schema)).toEqual([]);
		expect(lintYAML('', schema)).toEqual([]);
		expect(lintYAML('# just a comment\n', schema)).toEqual([]);
	});

	it('names unknown fields on their key', () => {
		const text = 'apiVersion: v1\nspec:\n  target: local\n  bogus: 1\n';
		const p = lintYAML(text, schema);
		expect(p).toHaveLength(1);
		expect(p[0]?.message).toBe('unknown field "bogus"');
		expect(at(text, p[0]!.from, p[0]!.to)).toBe('bogus');
	});

	it('lists the allowed values on the value', () => {
		const text = 'apiVersion: v1\nspec:\n  target: local\n  mode: compose2\n';
		const p = lintYAML(text, schema);
		expect(p.map((x) => x.message)).toEqual(['mode: one of compose, swarm']);
		expect(at(text, p[0]!.from, p[0]!.to)).toBe('compose2');
	});

	it('says what is missing and what type is expected', () => {
		const text = 'apiVersion: v1\nspec:\n  snapshotExclude: /data\n';
		const msgs = lintYAML(text, schema).map((x) => x.message);
		expect(msgs).toContain('missing "target"');
		expect(msgs).toContain('snapshotExclude: must be a list');
	});

	it('checks a whole stack.yaml as typed in the editor', () => {
		const text =
			'apiVersion: nepfleet/v1alpha1\nkind: Stack\nmetadata: { name: web }\nspec:\n  target: local\n  bogus: 1\n  mode: compose2';
		const msgs = lintYAML(text, schema).map((x) => x.message);
		expect(msgs).toEqual(
			expect.arrayContaining(['unknown field "bogus"', 'mode: one of compose, swarm'])
		);
	});

	it('skips the schema while the YAML is broken', () => {
		const p = lintYAML('apiVersion: [\n', schema);
		expect(p.every((x) => !x.message.includes('missing'))).toBe(true);
	});
});

describe('helpers', () => {
	it('decodes JSON pointers', () => {
		expect(pointerPath('#')).toEqual([]);
		expect(pointerPath('#/spec/tasks/0/at')).toEqual(['spec', 'tasks', 0, 'at']);
		expect(pointerPath('#/a~1b/c~0d')).toEqual(['a/b', 'c~d']);
	});

	it('picks the schema by path', () => {
		expect(schemaFor('stack.yaml')).toBe('stack');
		expect(schemaFor('stacks/web/stack.yaml')).toBe('stack');
		expect(schemaFor('fleet.yaml')).toBe('fleet');
		expect(schemaFor('hosts/nas.yaml')).toBe('host');
		expect(schemaFor('compose.yaml')).toBeNull();
		expect(schemaFor('files/app.yaml')).toBeNull();
		expect(isYAML('files/x.YML')).toBe(true);
		expect(isYAML('files/x.json')).toBe(false);
	});
});
