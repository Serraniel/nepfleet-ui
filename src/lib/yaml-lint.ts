// SPDX-License-Identifier: AGPL-3.0-or-later
// Checks YAML as it is typed: syntax errors from the parser, and, for files
// NepFleet has a JSON Schema for, what the schema refuses, placed on the
// key or value it is about.
import { Validator, type OutputUnit, type Schema } from '@cfworker/json-schema';
import { isMap, isPair, isScalar, isSeq, parseDocument, type Document, type Node } from 'yaml';

export interface Problem {
	from: number;
	to: number;
	severity: 'error' | 'warning';
	message: string;
}

/** Which schema a file in a stack's or fleet's folder is read with. */
export function schemaFor(path: string): 'stack' | 'fleet' | 'host' | 'template' | null {
	const base = path.split('/').pop() ?? '';
	if (base === 'stack.yaml') return 'stack';
	if (path === 'fleet.yaml') return 'fleet';
	if (base === 'template.yaml') return 'template';
	if (/^hosts\/[^/]+\.ya?ml$/.test(path)) return 'host';
	return null;
}

/** Whether the file is YAML, so worth checking at all. */
export function isYAML(path: string): boolean {
	return /\.ya?ml$/i.test(path);
}

// Errors about a child: the child's own error says what is wrong.
const wrappers = new Set([
	'properties',
	'additionalProperties',
	'patternProperties',
	'unevaluatedProperties',
	'items',
	'prefixItems',
	'unevaluatedItems',
	'allOf',
	'$ref',
	'$dynamicRef'
]);

const validators = new WeakMap<object, Validator>();

export function lintYAML(text: string, schema?: Schema | null): Problem[] {
	const doc = parseDocument(text, { prettyErrors: false, uniqueKeys: true });
	const out: Problem[] = [];
	for (const e of doc.errors) out.push(fromYAMLError(e.pos, e.message, 'error', text));
	for (const w of doc.warnings) out.push(fromYAMLError(w.pos, w.message, 'warning', text));
	if (doc.errors.length > 0 || !schema || typeof schema !== 'object') return out;
	let v = validators.get(schema);
	if (!v) {
		v = new Validator(schema, '2020-12', false);
		validators.set(schema, v);
	}
	const data: unknown = doc.toJS();
	// An empty file is a draft, not an error.
	if (data === null || data === undefined) return out;
	const seen = new Set<string>();
	for (const e of v.validate(data).errors) {
		if (wrappers.has(e.keyword)) continue;
		const p = schemaProblem(doc, e, text.length);
		const key = `${p.from}:${p.to}:${p.message}`;
		if (seen.has(key)) continue;
		seen.add(key);
		out.push(p);
	}
	return out;
}

function fromYAMLError(
	pos: [number, number],
	message: string,
	severity: 'error' | 'warning',
	text: string
): Problem {
	const from = Math.min(pos[0], text.length);
	const to = Math.max(from, Math.min(pos[1], text.length));
	// The parser's own message, first line: the rest repeats the source.
	return { from, to, severity, message: message.split('\n')[0] ?? message };
}

/** The path of a JSON pointer like #/spec/tasks/0. */
export function pointerPath(pointer: string): (string | number)[] {
	const p = pointer.replace(/^#/, '');
	if (p === '' || p === '/') return [];
	return p
		.slice(1)
		.split('/')
		.map((s) => s.replace(/~1/g, '/').replace(/~0/g, '~'))
		.map((s) => (/^\d+$/.test(s) ? Number(s) : s));
}

function range(n: unknown): [number, number] | null {
	const r = (n as { range?: [number, number, number] } | null)?.range;
	return r ? [r[0], r[1]] : null;
}

/** The node at path, and the key node naming it when it is in a map. */
function locate(doc: Document, path: (string | number)[]): { node?: Node; key?: Node } {
	let node: unknown = doc.contents;
	let key: Node | undefined;
	for (const seg of path) {
		if (isMap(node)) {
			const pair = node.items.find(
				(p) => isPair(p) && isScalar(p.key) && String(p.key.value) === String(seg)
			);
			if (!pair) return { node: node as Node, key };
			key = pair.key as Node;
			node = pair.value;
		} else if (isSeq(node) && typeof seg === 'number') {
			key = undefined;
			node = node.items[seg];
		} else {
			return { node: node as Node, key };
		}
	}
	return { node: (node ?? undefined) as Node | undefined, key };
}

function schemaProblem(doc: Document, e: OutputUnit, end: number): Problem {
	const path = pointerPath(e.instanceLocation);
	const field = path.length ? String(path[path.length - 1]) : '';
	const { node, key } = locate(doc, path);
	let message = e.error;
	let at = range(node) ?? [0, Math.min(end, 1)];
	switch (e.keyword) {
		case 'false':
			// additionalProperties: false
			message = `unknown field "${field}"`;
			at = range(key) ?? at;
			break;
		case 'enum': {
			const m = /\[(.*)\]/.exec(e.error);
			const options = (m?.[1] ?? '')
				.split(',')
				.map((s) => s.trim().replace(/^"|"$/g, ''))
				.filter((s) => s !== '');
			message = options.length ? `${field || 'value'}: one of ${options.join(', ')}` : e.error;
			break;
		}
		case 'required': {
			const m = /property "([^"]+)"/.exec(e.error);
			message = m ? `missing "${m[1]}"` : e.error;
			at = range(key) ?? at;
			break;
		}
		case 'type': {
			const m = /Expected "([^"]+)"/.exec(e.error);
			const want =
				m?.[1] === 'array'
					? 'a list'
					: m?.[1] === 'object'
						? 'a map'
						: `a ${m?.[1] ?? 'other type'}`;
			message = `${field || 'value'}: must be ${want}`;
			break;
		}
		default:
			message = field ? `${field}: ${e.error}` : e.error;
	}
	return { from: at[0], to: Math.max(at[0], at[1]), severity: 'error', message };
}
