// SPDX-License-Identifier: AGPL-3.0-or-later
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page, type Route } from '@playwright/test';

// A stand-in backend with one stack whose files are edited. It serves a small
// stack.yaml schema, as servers with GET /api/v1/schemas do; withSchema false
// is an older server without that route.
const BACKEND = 'http://127.0.0.1:17993';

const stackYAML =
	'apiVersion: nepfleet/v1alpha1\nkind: Stack\nmetadata: { name: web }\nspec:\n  target: local\n';
const schema = {
	$schema: 'https://json-schema.org/draft/2020-12/schema',
	type: 'object',
	additionalProperties: false,
	required: ['apiVersion', 'kind', 'spec'],
	properties: {
		apiVersion: { type: 'string' },
		kind: { type: 'string' },
		metadata: { type: 'object' },
		spec: {
			type: 'object',
			additionalProperties: false,
			required: ['target'],
			properties: { target: { type: 'string' }, mode: { enum: ['', 'compose', 'swarm'] } }
		}
	}
};

async function serve(page: Page, withSchema = true) {
	await page.addInitScript((url) => {
		localStorage.setItem('nepfleet-backends', JSON.stringify([{ id: 'b1', url }]));
		sessionStorage.setItem('nepfleet-token-b1', 'session');
	}, BACKEND);
	const saved: Record<string, string>[] = [];
	await page.route(BACKEND + '/**', async (route: Route) => {
		const req = route.request();
		const cors = {
			'Access-Control-Allow-Origin': new URL(page.url()).origin,
			'Access-Control-Allow-Credentials': 'true',
			'Access-Control-Allow-Headers': 'Content-Type, Accept',
			'Access-Control-Allow-Methods': 'GET, POST, PUT'
		};
		if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
		const path = new URL(req.url()).pathname;
		const json = (body: unknown, status = 200) =>
			route.fulfill({
				status,
				headers: cors,
				contentType: 'application/json',
				body: JSON.stringify(body)
			});
		if (path === '/api/v1/info') return json({ name: 'vps', version: '1', apiVersion: 'v1' });
		if (path === '/api/v1/auth/status') return json({ signedIn: true, name: 'admin' });
		if (path === '/api/v1/schemas/stack.schema.json')
			return withSchema
				? json(schema)
				: route.fulfill({ status: 404, headers: cors, body: '404 page not found' });
		if (path === '/api/v1/stacks/web/files' && req.method() === 'GET')
			return json([
				{ path: 'stack.yaml', content: stackYAML, revision: 'r1' },
				{
					path: 'compose.yaml',
					content: 'services:\n  app:\n    image: nginx:1.29\n',
					revision: 'r2'
				}
			]);
		if (path === '/api/v1/stacks/web/files' && req.method() === 'PUT') {
			saved.push((req.postDataJSON() as { files: Record<string, string> }).files);
			return json({ commit: 'abcdef1234567' });
		}
		if (path === '/api/v1/stacks/web/secrets') return json({ keys: [] });
		return json({}, 404);
	});
	return saved;
}

const editor = (page: Page) => page.getByRole('textbox', { name: 'stack.yaml' });

test('the editor checks stack.yaml against the server schema as you type', async ({ page }) => {
	const saved = await serve(page);
	await page.goto('/stacks/b1/web/edit');
	await expect(editor(page)).toContainText('target: local');
	await expect(page.getByText(/problem/)).toHaveCount(0);

	// An unknown field and a mode that doesn't exist, typed at the end.
	await editor(page).click();
	await page.keyboard.press('ControlOrMeta+End');
	await page.keyboard.type('  bogus: 1\n');
	// The editor keeps the indentation of the line before.
	await page.keyboard.type('mode: compose2');
	await expect(editor(page)).toContainText('  mode: compose2');
	const summary = page.getByRole('status').filter({ hasText: 'problem' });
	await expect(summary).toContainText('unknown field "bogus"');
	await expect(summary).toContainText('mode: one of compose, swarm');
	await expect(page.locator('.cm-lintRange-error')).toHaveCount(2);

	// A YAML error is found too.
	await page.keyboard.type('\n  x: [1,');
	await expect(summary).toContainText(/1 problem|problems/);

	expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);

	// Saving still sends what was typed: the server has the last word.
	await page.getByRole('button', { name: /Save 1 file/ }).click();
	await expect(page.getByText('Saved as')).toBeVisible();
	expect(saved[0]?.['stack.yaml']).toContain('bogus: 1');
});

test('without a schema from the server, only the YAML is checked', async ({ page }) => {
	await serve(page, false);
	await page.goto('/stacks/b1/web/edit');
	await editor(page).click();
	await page.keyboard.press('ControlOrMeta+End');
	await page.keyboard.type('  bogus: 1\n');
	await expect(page.locator('.cm-lintRange-error')).toHaveCount(0);
	await page.keyboard.type('  y: [');
	await expect(page.getByRole('status').filter({ hasText: 'problem' })).toBeVisible();

	// compose.yaml: highlighted, checked for YAML only.
	await page.getByRole('button', { name: 'compose.yaml' }).click();
	await expect(page.getByRole('textbox', { name: 'compose.yaml' })).toContainText('nginx:1.29');
});
