import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { $ } from "bun";
import { Core } from "../index.ts";
import { getTestCliPath } from "./test-cli.ts";
import { createUniqueTestDir, initializeFilesystemTestProject, safeCleanup } from "./test-utils.ts";

let TEST_DIR: string;

// Triage is a built-in status like Draft: every project accepts it without configuring it, and it stays
// outside the configured workflow, so it is never ready and never becomes a board column.
describe("CLI Triage status", () => {
	const cliPath = getTestCliPath();

	beforeEach(async () => {
		TEST_DIR = createUniqueTestDir("cli-triage");
		await mkdir(TEST_DIR, { recursive: true });
		await initializeFilesystemTestProject(new Core(TEST_DIR), "Triage Project");
	});

	afterEach(async () => {
		await safeCleanup(TEST_DIR);
	});

	it("accepts Triage without configuration and keeps it out of ready work and board columns", async () => {
		await $`bun ${cliPath} task create "Accepted work"`.cwd(TEST_DIR).quiet();
		const created = await $`bun ${cliPath} task create "Reported crash" -s triage`.cwd(TEST_DIR).quiet().nothrow();
		expect(created.exitCode).toBe(0);

		const list = await $`bun ${cliPath} task list --json`.cwd(TEST_DIR).quiet();
		const tasks = JSON.parse(list.stdout.toString()).tasks as Array<{
			title: string;
			status: string;
			isReady: boolean;
		}>;
		expect(tasks.find((task) => task.title === "Reported crash")).toMatchObject({ status: "Triage", isReady: false });
		expect(tasks.find((task) => task.title === "Accepted work")).toMatchObject({ status: "To Do", isReady: true });

		const plain = (await $`bun ${cliPath} task list --plain`.cwd(TEST_DIR).quiet()).stdout.toString();
		expect(plain.indexOf("Triage:")).toBeGreaterThanOrEqual(0);
		expect(plain.indexOf("Triage:")).toBeLessThan(plain.indexOf("To Do:"));

		await $`bun ${cliPath} board export board.md`.cwd(TEST_DIR).quiet();
		const board = await readFile(join(TEST_DIR, "board.md"), "utf8");
		expect(board).toContain("| To Do | In Progress | Done |");
		expect(board).not.toContain("Reported crash");
	});

	it("submits a draft to Triage with a task ID and refuses Draft as the target", async () => {
		await $`bun ${cliPath} draft create "Unwritten idea"`.cwd(TEST_DIR).quiet();

		const refused = await $`bun ${cliPath} draft promote 1 --status Draft`.cwd(TEST_DIR).quiet().nothrow();
		expect(refused.exitCode).toBe(1);

		const submitted = await $`bun ${cliPath} draft promote 1 --status Triage`.cwd(TEST_DIR).quiet().nothrow();
		expect(submitted.exitCode).toBe(0);

		const list = await $`bun ${cliPath} task list --status Triage --json`.cwd(TEST_DIR).quiet();
		const tasks = JSON.parse(list.stdout.toString()).tasks as Array<{ id: string; title: string }>;
		expect(tasks).toHaveLength(1);
		expect(tasks[0]?.title).toBe("Unwritten idea");
		expect(tasks[0]?.id).toMatch(/^TASK-\d+$/);

		const drafts = await $`bun ${cliPath} draft list --json`.cwd(TEST_DIR).quiet();
		expect(JSON.parse(drafts.stdout.toString()).drafts).toHaveLength(0);
	});
});
