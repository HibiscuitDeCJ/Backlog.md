import { TRIAGE_STATUS } from "../constants/index.ts";
import type { Task } from "../types/index.ts";

export function getTerminalStatus(statuses: readonly string[]): string | null {
	if (statuses.length === 0) return null;
	const terminalStatus = statuses[statuses.length - 1];
	return terminalStatus && terminalStatus.trim().length > 0 ? terminalStatus : null;
}

function normalizeStatusForComparison(status: string | null | undefined): string {
	return (status ?? "").trim().toLowerCase();
}

/** True for the built-in Triage status, in any spelling, whether or not the project also configures it. */
export function isTriageStatus(status: string | null | undefined): boolean {
	return normalizeStatusForComparison(status) === normalizeStatusForComparison(TRIAGE_STATUS);
}

/**
 * The statuses a task can take: the built-in Triage status, unless the project already configures it,
 * followed by the configured workflow statuses.
 */
export function withTriageStatus(statuses: readonly string[]): string[] {
	const configuresTriage = statuses.some(isTriageStatus);
	return configuresTriage ? [...statuses] : [TRIAGE_STATUS, ...statuses];
}

/** Group existing task records under the current spelling of their configured column. */
export function createStatusResolver(statuses: readonly string[]): (status: string) => string {
	const names = new Map(statuses.map((status) => [normalizeStatusForComparison(status), status]));
	return (status) => names.get(normalizeStatusForComparison(status)) ?? status;
}

/** Count the supplied tasks under the project's configured column names and in their configured order. */
export function countTasksByStatus(
	tasks: readonly Pick<Task, "status">[],
	statuses: readonly string[],
): Map<string, number> {
	const resolveStatus = createStatusResolver(statuses);
	const counts = new Map<string, number>(statuses.map((status) => [status, 0]));
	for (const task of tasks) {
		const status = resolveStatus(task.status);
		counts.set(status, (counts.get(status) ?? 0) + 1);
	}
	return counts;
}

/** The first configured column holds work that has not started yet. */
export function isInitialStatus(status: string, statuses: readonly string[]): boolean {
	const first = statuses[0];
	return !!first?.trim() && normalizeStatusForComparison(status) === normalizeStatusForComparison(first);
}

export function isTerminalStatus(status: string | null | undefined, statuses: readonly string[]): boolean {
	const terminalStatus = getTerminalStatus(statuses);
	return (
		terminalStatus !== null && normalizeStatusForComparison(status) === normalizeStatusForComparison(terminalStatus)
	);
}
