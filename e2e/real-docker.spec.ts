// SPDX-License-Identifier: AGPL-3.0-or-later
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { RealFleet, docker } from './real-fleet.ts';

// The whole way on a real backend and a real Docker: what the page says is
// compared with what docker inspect says.
const STACK = 'ui-e2e-greeter';
const fleet = new RealFleet(17484, STACK);

test.beforeAll(async () => {
	test.setTimeout(120_000); // may pull the image
	docker('pull', '-q', 'nginx:1.29-alpine');
	await fleet.start('http://localhost:4173');
});

test.afterAll(async ({}, info) => {
	if (info.status !== info.expectedStatus) console.log(fleet.output);
	await fleet.stop();
});

test('deploy from a template, see it run, change it, roll back, see drift', async ({ page }) => {
	test.setTimeout(180_000);
	const verifies = await fleet.offers('verifyStack');
	const inSync = async () => {
		const what = page.getByRole('region', { name: 'What runs' });
		await expect(what).toContainText(verifies ? 'In sync' : 'too old to compare', {
			timeout: 30_000
		});
	};
	const apply = async () => {
		await page.getByRole('button', { name: 'Apply…' }).click();
		await page.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
		// Closed once it started: then the page shows this job, not the last one.
		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(page.getByText('Applied.', { exact: true })).toBeVisible({ timeout: 60_000 });
	};

	await page.goto('/');
	await page.getByLabel('Backend URL').fill(fleet.url);
	await page.getByRole('button', { name: 'Add backend' }).click();
	await expect(page.getByRole('listitem').filter({ hasText: fleet.url })).toContainText('Online');
	await page.getByRole('link', { name: 'Stacks', exact: true }).click();
	await page.getByLabel('API token').fill(fleet.token);
	await page.getByLabel('Keep for this tab').check();
	await page.getByRole('button', { name: 'Use token' }).click();
	await expect(page.getByLabel('API token')).toHaveCount(0);

	// Deploy: creating commits only, applying runs it.
	await page.getByRole('link', { name: 'Templates', exact: true }).click();
	await page.getByRole('button', { name: /Greeter/ }).click();
	await page.getByLabel('Stack name').fill(STACK);
	await page.getByLabel(/^Greeting/).fill('first');
	await page.getByRole('button', { name: 'Create stack' }).click();
	await expect(page.getByRole('heading', { name: STACK, level: 1 })).toBeVisible();
	expect(fleet.container()).toBe('');
	if (verifies)
		await expect(page.getByRole('region', { name: 'What runs' })).toContainText('Not running');
	await apply();
	await inSync();
	expect(fleet.greeting()).toBe('first');
	const containers = page.getByRole('region', { name: 'Containers' });
	await expect(containers).toContainText('healthy');
	// The backend's events say how automatic updates went: none yet here.
	await expect(page.getByText('No automatic update has happened or waited yet.')).toBeVisible();
	// A command in the running container, without a shell: its output and exit code.
	await containers.getByRole('button', { name: 'Run…' }).first().click();
	const run = containers.getByRole('form', { name: /^Run a command in / });
	await run.getByRole('textbox').fill(`echo "it runs"`);
	await run.getByRole('button', { name: 'Run', exact: true }).click();
	await expect(containers.getByRole('status').filter({ hasText: 'exited with 0' })).toBeVisible();
	await expect(containers.locator('pre.logs')).toContainText('it runs');

	// Change it: what runs is the new state.
	await page.locator('summary', { hasText: 'Settings' }).click();
	await page.getByLabel(/^Greeting/).fill('second');
	await page.getByRole('button', { name: /^Save/ }).first().click();
	await expect(page.getByRole('button', { name: 'Apply…' })).toBeVisible({ timeout: 30_000 });
	if (verifies)
		await expect(page.getByRole('region', { name: 'What runs' })).toContainText('Drifted');
	expect(fleet.greeting()).toBe('first'); // saving alone changes nothing that runs
	await apply();
	await inSync();
	expect(fleet.greeting()).toBe('second');

	// Roll back to the first apply: the old state runs again.
	const history = page.getByRole('region', { name: 'History' });
	await history
		.getByRole('button', { name: /^Roll back to/ })
		.last()
		.click();
	await page.getByRole('dialog').getByRole('button', { name: 'Roll back', exact: true }).click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await expect(page.getByText('Rolled back.', { exact: true })).toBeVisible({ timeout: 60_000 });
	await inSync();
	expect(fleet.greeting()).toBe('first');

	// Behind NepFleet's back: the plan has nothing to apply, but it drifted.
	docker('stop', '-t', '0', fleet.container());
	await page.reload();
	await expect(page.getByText(/^Nothing to apply/)).toBeVisible({ timeout: 30_000 });
	if (verifies) {
		await expect(page.getByRole('region', { name: 'What runs' })).toContainText('Drifted');
		await expect(page.getByRole('list', { name: 'Differences' })).toContainText('web');
	}
	const { violations } = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
		.analyze();
	expect(violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);

	// Starting it again from the page updates what the page says runs.
	await containers.getByRole('button', { name: 'Start', exact: true }).click();
	await expect(containers).toContainText('web: started.');
	await inSync();

	// Last, as waiting for it gives the reconcile loop time to start an apply:
	// the rollback came in live over the event stream, so the badge counts
	// it, and the list marks it seen.
	const bell = page.getByRole('link', { name: /^Notifications, \d+ unread$/ });
	await expect(bell).toBeVisible({ timeout: 30_000 });
	await bell.click();
	await expect(page.getByRole('link', { name: 'Notifications', exact: true })).toBeVisible();
});
