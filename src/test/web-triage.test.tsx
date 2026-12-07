import { describe, expect, it } from "bun:test";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import type { Task } from "../types/index.ts";
import SideNavigation from "../web/components/SideNavigation";
import StatusMark from "../web/components/StatusMark";
import TriagePage from "../web/components/TriagePage";
import { ThemeProvider } from "../web/contexts/ThemeContext";

const storage = new Map<string, string>();
globalThis.localStorage = {
	getItem: (key) => storage.get(key) ?? null,
	setItem: (key, value) => storage.set(key, value),
	removeItem: (key) => storage.delete(key),
	clear: () => storage.clear(),
	key: (index) => [...storage.keys()][index] ?? null,
	get length() {
		return storage.size;
	},
} as Storage;
storage.set("backlog-theme", "light");

const statuses = ["To Do", "In Progress", "Done"];

function makeTask(id: string, status: string, extra: Partial<Task> = {}): Task {
	return {
		id,
		title: `Task ${id}`,
		status,
		assignee: [],
		labels: [],
		dependencies: [],
		createdDate: "2026-12-07 10:00",
		rawContent: "",
		...extra,
	};
}

/** The text a reader sees in server-rendered markup. */
const visibleText = (html: string): string => {
	let text = "";
	new HTMLRewriter()
		.onDocument({
			text(chunk) {
				text += chunk.text;
			},
		})
		.transform(html);
	return text;
};

describe("browser Triage inbox", () => {
	it("lists the sidebar's Triage entry with its count, linking to the Triage page", () => {
		const html = renderToString(
			<ThemeProvider>
				<MemoryRouter initialEntries={["/tasks"]}>
					<SideNavigation taskCount={5} triageCount={2} docs={[]} decisions={[]} onRetry={async () => {}} />
				</MemoryRouter>
			</ThemeProvider>,
		);
		expect(html).toContain('href="/triage"');
		expect(visibleText(html)).toContain("Triage2");
	});

	it("shows only active Triage tasks, each with Accept into the first status and Archive", () => {
		const html = renderToString(
			<MemoryRouter initialEntries={["/triage"]}>
				<TriagePage
					tasks={[
						makeTask("TASK-1", "Triage", { title: "Reported crash" }),
						makeTask("TASK-2", "To Do", { title: "Accepted work" }),
						makeTask("TASK-3", "triage", { title: "Old report", source: "archived" }),
					]}
					statuses={statuses}
					isLoading={false}
					onRefreshData={async () => {}}
				/>
			</MemoryRouter>,
		);
		const text = visibleText(html);
		expect(text).toContain("Reported crash");
		expect(text).not.toContain("Accepted work");
		expect(text).not.toContain("Old report");
		expect(text).toContain("Accept TASK-1 into To Do");
		expect(text).toContain("Archive TASK-1");
	});

	it("says so when nothing waits for triage", () => {
		const html = renderToString(
			<MemoryRouter initialEntries={["/triage"]}>
				<TriagePage tasks={[]} statuses={statuses} isLoading={false} onRefreshData={async () => {}} />
			</MemoryRouter>,
		);
		expect(visibleText(html)).toContain("Nothing waits for triage");
	});

	it("draws Triage apart from the first status and from a status that is not configured", () => {
		const mark = (status: string, configured = statuses) =>
			renderToString(<StatusMark status={status} statuses={configured} decorative />);
		const triage = mark("Triage");
		expect(triage).not.toBe(mark("To Do"));
		expect(triage).not.toBe(mark("Draft"));
		// The same mark whether or not the project configures Triage itself.
		expect(mark("triage", ["Triage", ...statuses])).toBe(triage);
	});
});
