// SPDX-License-Identifier: AGPL-3.0-or-later
import { type ChildProcess, execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const NEPFLEET = process.env.NEPFLEET_BIN ?? 'nepfleet';
const IMAGE = 'nginx:1.29-alpine';

/** docker's output, trimmed. */
export function docker(...args: string[]): string {
	return execFileSync('docker', args, { encoding: 'utf8' }).trim();
}

/**
 * A fleet in a temporary directory with one template source, `local`, whose
 * template `greeter` is a web server that answers with its GREETING, and
 * `nepfleet serve` for it: stacks really run on this machine's Docker.
 */
export class RealFleet {
	readonly url: string;
	token = '';
	private readonly dir = mkdtempSync(join(tmpdir(), 'nepfleet-ui-e2e-'));
	private readonly env: NodeJS.ProcessEnv;
	private server?: ChildProcess;
	private log = '';

	constructor(
		private readonly port: number,
		private readonly stack: string
	) {
		this.url = `http://127.0.0.1:${port}`;
		this.env = {
			...process.env,
			SOPS_AGE_KEY_FILE: join(this.dir, 'key.txt'),
			NEPFLEET_STATE: join(this.dir, 'state'),
			XDG_CACHE_HOME: join(this.dir, 'cache'), // where template sources are cloned
			GIT_AUTHOR_NAME: 'e2e',
			GIT_AUTHOR_EMAIL: 'e2e@example.invalid',
			GIT_COMMITTER_NAME: 'e2e',
			GIT_COMMITTER_EMAIL: 'e2e@example.invalid'
		};
	}

	private get fleet() {
		return join(this.dir, 'fleet');
	}

	private run(cwd: string, cmd: string, ...args: string[]): string {
		return execFileSync(cmd, args, { cwd, env: this.env, encoding: 'utf8' }).trim();
	}

	private commit(cwd: string, message: string) {
		this.run(cwd, 'git', 'add', '-A');
		this.run(cwd, 'git', '-c', 'commit.gpgsign=false', 'commit', '-qm', message);
	}

	async start(uiOrigin: string) {
		const templates = join(this.dir, 'templates');
		const greeter = join(templates, 'apps', 'greeter');
		mkdirSync(greeter, { recursive: true });
		writeFileSync(
			join(greeter, 'template.yaml'),
			`apiVersion: nepfleet/v1alpha1
kind: Template
metadata: {name: greeter, title: Greeter, description: Answers with its greeting., tier: app, category: test}
spec:
  version: 1.0.0
  compose: compose.yaml
  images: [{name: nginx, track: minor}]
  supports: {swarm: false, arm64: true, autoUpdate: true}
  inputs:
    - {name: GREETING, type: string, title: Greeting, required: true}
`
		);
		writeFileSync(
			join(greeter, 'compose.yaml'),
			`services:
  web:
    image: ${IMAGE}
    restart: unless-stopped
    environment: {GREETING: "\${GREETING}"}
    healthcheck: {test: ["CMD", "true"], interval: 1s, retries: 3}
`
		);
		this.run(templates, 'git', 'init', '-qb', 'main');
		this.commit(templates, 'greeter');

		this.run(this.dir, 'age-keygen', '-o', 'key.txt');
		this.run(this.dir, NEPFLEET, 'init', 'fleet');
		this.run(this.fleet, 'git', 'config', 'commit.gpgsign', 'false');
		const file = join(this.fleet, 'fleet.yaml');
		const key = this.run(this.dir, 'age-keygen', '-y', 'key.txt');
		writeFileSync(
			file,
			readFileSync(file, 'utf8')
				.replace('name: official', 'name: local')
				.replace(/url: \S+/, `url: file://${templates}`)
				.replace('age: []', `age: ["${key}"]`)
		);
		this.commit(this.fleet, 'init');
		const created = this.run(this.fleet, NEPFLEET, 'token', 'create', '--name=e2e', '--scope=edit');
		this.token = /nft_\S+/.exec(created)?.[0] ?? '';
		if (!this.token) throw new Error('no token in: ' + created);

		// No reconcile loop: a test looks at the drift it would repair.
		this.server = spawn(
			NEPFLEET,
			[
				'serve',
				`--listen=127.0.0.1:${this.port}`,
				'--name=real-docker',
				`--allowed-origins=${uiOrigin}`,
				'--reconcile=0',
				'--updates=0',
				'--allow-exec'
			],
			{ cwd: this.fleet, env: this.env }
		);
		this.server.stderr?.on('data', (d: Buffer) => (this.log += d.toString()));
		for (let i = 0; i < 100; i++) {
			if (
				await fetch(this.url + '/healthz').then(
					(r) => r.ok,
					() => false
				)
			)
				return;
			await new Promise((r) => setTimeout(r, 100));
		}
		throw new Error('nepfleet serve did not start:\n' + this.log);
	}

	/** Whether this nepfleet has the operation: CI's is its main branch. */
	async offers(operationId: string): Promise<boolean> {
		const doc = await fetch(this.url + '/api/v1/openapi.yaml').then((r) => r.text());
		return doc.includes(`operationId: ${operationId}\n`);
	}

	/** The stack's one container. */
	container(): string {
		return docker('ps', '-aq', '--filter', `label=com.docker.compose.project=${this.stack}`);
	}

	/** GREETING in the container that exists now. */
	greeting(): string {
		const env = docker('inspect', '-f', '{{json .Config.Env}}', this.container());
		return (JSON.parse(env) as string[]).find((e) => e.startsWith('GREETING='))?.slice(9) ?? '';
	}

	/** What the server logged, for a failed test. */
	get output(): string {
		return this.log;
	}

	/** After the server is gone: a running apply would bring the stack back. */
	async stop() {
		const s = this.server;
		if (s && s.exitCode === null) {
			const gone = new Promise((r) => s.once('exit', r));
			s.kill();
			await gone;
		}
		docker('compose', '-p', this.stack, 'down', '-v', '-t', '0');
		rmSync(this.dir, { recursive: true, force: true });
	}
}
