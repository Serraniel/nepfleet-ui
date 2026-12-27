<script lang="ts">
	// A code editor for a stack's files: YAML highlighting, and problems from
	// lintYAML (syntax, and the server's JSON Schema for files that have one)
	// underlined as you type. Other files get the editor without checks.
	import { onDestroy, onMount } from 'svelte';
	import { basicSetup } from 'codemirror';
	import { EditorView } from '@codemirror/view';
	import { Compartment, EditorState } from '@codemirror/state';
	import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
	import { tags } from '@lezer/highlight';
	import { yaml } from '@codemirror/lang-yaml';
	import { linter, lintGutter, type Diagnostic } from '@codemirror/lint';
	import type { Schema } from '@cfworker/json-schema';
	import { isYAML, lintYAML, type Problem } from '#lib/yaml-lint.ts';

	type Props = {
		value: string;
		path: string;
		/** The JSON Schema for this file, when it has one. */
		schema?: Schema | null;
		label: string;
		/** The problems found, for a summary next to the editor. */
		problems?: Problem[];
	};
	let {
		value = $bindable(),
		path,
		schema = null,
		label,
		problems = $bindable([])
	}: Props = $props();

	let host: HTMLDivElement;
	let view: EditorView | undefined;
	const language = new Compartment();
	const checks = new Compartment();

	function check(text: string): Diagnostic[] {
		if (!isYAML(path)) {
			problems = [];
			return [];
		}
		let found: Problem[];
		try {
			found = lintYAML(text, schema);
		} catch (e) {
			// A schema the validator can't use: check the YAML alone.
			console.warn('nepfleet: schema check failed:', e);
			found = lintYAML(text, null);
		}
		problems = found;
		return found.map((p) => ({ ...p }));
	}

	// Colours from the app's theme, so light and dark both read well
	// (CodeMirror's own default is made for light backgrounds).
	const highlight = HighlightStyle.define([
		{ tag: [tags.propertyName, tags.definition(tags.propertyName)], color: 'var(--accent)' },
		{ tag: [tags.string, tags.special(tags.string)], color: 'var(--text)' },
		{ tag: [tags.number, tags.bool, tags.null, tags.atom], color: 'var(--ok)' },
		{ tag: [tags.keyword, tags.meta, tags.labelName], color: 'var(--warn)' },
		{ tag: [tags.comment, tags.lineComment], color: 'var(--muted)', fontStyle: 'italic' },
		{
			tag: [tags.punctuation, tags.separator, tags.squareBracket, tags.brace],
			color: 'var(--muted)'
		},
		{ tag: tags.invalid, color: 'var(--err)' }
	]);

	const extensions = () => [
		syntaxHighlighting(highlight),
		language.of(isYAML(path) ? yaml() : []),
		checks.of(
			isYAML(path)
				? [linter((v) => check(v.state.doc.toString()), { delay: 300 }), lintGutter()]
				: []
		),
		indentUnit.of('  '),
		EditorState.tabSize.of(2),
		EditorView.contentAttributes.of({ 'aria-label': label, spellcheck: 'false' }),
		EditorView.updateListener.of((u) => {
			if (u.docChanged) value = u.state.doc.toString();
		}),
		EditorView.theme({
			'&': {
				minHeight: '28rem',
				border: '1px solid var(--border)',
				borderRadius: 'var(--radius, 0.4rem)',
				background: 'var(--bg, transparent)',
				color: 'var(--text, inherit)',
				fontSize: '0.9em'
			},
			'.cm-scroller': { fontFamily: 'var(--mono, monospace)', lineHeight: '1.4' },
			'.cm-gutters': {
				background: 'var(--surface, transparent)',
				color: 'var(--muted, inherit)',
				border: 'none'
			},
			'.cm-activeLine, .cm-activeLineGutter': { background: 'var(--surface-2, transparent)' },
			'&.cm-focused': { outline: '2px solid var(--accent, currentColor)' }
		})
	];

	onMount(() => {
		view = new EditorView({
			parent: host,
			state: EditorState.create({ doc: value, extensions: [basicSetup, ...extensions()] })
		});
		if (!isYAML(path)) problems = [];
	});
	onDestroy(() => view?.destroy());

	// Another file, or the file reloaded: replace the text.
	$effect(() => {
		const v = value;
		if (view && v !== view.state.doc.toString()) {
			view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: v } });
		}
	});
	// Another file or schema: other language and checks.
	$effect(() => {
		const yamlFile = isYAML(path);
		void schema;
		view?.dispatch({
			effects: [
				language.reconfigure(yamlFile ? yaml() : []),
				checks.reconfigure(
					yamlFile
						? [linter((v) => check(v.state.doc.toString()), { delay: 300 }), lintGutter()]
						: []
				)
			]
		});
		if (!yamlFile) problems = [];
	});
</script>

<div bind:this={host} class="host"></div>

<style>
	.host {
		width: 100%;
	}
</style>
