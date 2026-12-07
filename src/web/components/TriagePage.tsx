import { useRef, useState } from "react";
import type { Task } from "../../types";
import { sortTasks } from "../../utils/task-sorting.ts";
import { isTriageStatus } from "../../utils/terminal-status.ts";
import { useBrowserAccess } from "../contexts/BrowserAccessContext";
import { readMovedFailureState } from "../lib/api";
import { APP_PAGES } from "../lib/app-pages";
import { taskLinkLabel } from "../lib/task-links.ts";
import { PageHeader } from "./PageHeader";
import PriorityBars from "./PriorityBars";
import StatusMark from "./StatusMark";
import TaskLastChange from "./TaskLastChange";
import TaskLink, { isTaskOpeningClick, useOpenTask } from "./TaskLink";
import { ROW_LAYOUTS, ROW_PADDING } from "./TaskList";
import TaskTags from "./TaskTags";

interface TriagePageProps {
	/** The tasks App holds; the page shows those in the built-in Triage status that are not archived. */
	tasks: Task[];
	/** The configured statuses in workflow order. Accept moves a task into the first of them that is not Triage. */
	statuses: string[];
	/** The configured priorities, highest first. */
	priorities?: string[];
	/** The configured projects. A task's project is shown only while projects are configured. */
	projects?: string[];
	isLoading: boolean;
	loadError?: Error | null;
	dateFormat?: string;
	/** Reads the tasks again once a task has been accepted or archived. */
	onRefreshData: () => Promise<void>;
}

type TriageAction = "accept" | "archive";

/**
 * The Triage page: every task in the built-in Triage status, in the look of the Drafts page, the way Matt Pocock's
 * triage flow reads an inbox. Each row accepts the task into the first workflow status or archives it (wontfix); the
 * other outcomes, type, assignee and open questions, are set on the task itself, so the page needs no fields of its own.
 * Triage tasks are part of the task data App holds, so the page reads nothing itself.
 */
export default function TriagePage({
	tasks,
	statuses,
	priorities,
	projects,
	isLoading,
	loadError,
	dateFormat,
	onRefreshData,
}: TriagePageProps) {
	const { apiClient, canWrite } = useBrowserAccess();
	const openTask = useOpenTask();
	const [actionError, setActionError] = useState<string | null>(null);
	// One action at a time: actionInFlight turns away a second click before any render, and busy dims every button.
	const actionInFlight = useRef(false);
	const [busy, setBusy] = useState(false);
	const acceptButtons = useRef(new Map<string, HTMLButtonElement>());
	const pageHeading = useRef<HTMLDivElement>(null);

	const acceptStatus = statuses.find((status) => !isTriageStatus(status));
	const triageTasks = sortTasks(
		tasks.filter((task) => task.source !== "archived" && isTriageStatus(task.status)),
		"priority",
		priorities,
	);

	const act = async (task: Task, action: TriageAction) => {
		if (actionInFlight.current) return;
		if (action === "accept" && !acceptStatus) return;
		actionInFlight.current = true;
		setBusy(true);
		setActionError(null);
		// Once the task has left the list, keyboard focus moves to the row after it, the row before it when it was the
		// last, or the page when no task is left, as on the Drafts page.
		const index = triageTasks.findIndex((item) => item.id === task.id);
		const neighbor = triageTasks[index + 1] ?? triageTasks[index - 1];
		try {
			if (action === "accept") await apiClient.updateTask(task.id, { status: acceptStatus });
			else await apiClient.archiveTask(task.id);
		} catch (error) {
			// An archive that moved the file but failed to commit it still took the task out of Triage.
			if (!(action === "archive" && readMovedFailureState(error, "archiveState"))) {
				setActionError(error instanceof Error ? error.message : `Failed to ${action} ${task.id}`);
				actionInFlight.current = false;
				setBusy(false);
				return;
			}
			setActionError(`${task.id} was archived, but committing the change failed. Check the repository.`);
		}
		await onRefreshData();
		(neighbor ? acceptButtons.current.get(neighbor.id) : pageHeading.current)?.focus();
		actionInFlight.current = false;
		setBusy(false);
	};

	const rememberAcceptButton = (id: string) => (button: HTMLButtonElement | null) => {
		if (button) acceptButtons.current.set(id, button);
		else acceptButtons.current.delete(id);
	};

	// IDs are drawn in the mono face, so a width in ch of the longest ID lines up the rows, as in TaskList.
	const idWidth = `${Math.max(0, ...triageTasks.map((task) => task.id.length))}ch`;

	return (
		<>
			<div ref={pageHeading} tabIndex={-1} className="focus:outline-none">
				<PageHeader
					title={APP_PAGES.triage.label}
					count={isLoading || loadError ? undefined : triageTasks.length}
				/>
			</div>
			{loadError ? (
				<div role="alert" className="panel-gutter py-10 text-center text-sm">
					<p className="text-blocked">{loadError.message}</p>
				</div>
			) : isLoading ? (
				<p role="status" className="panel-gutter py-10 text-center text-sm text-ink-2">
					Loading tasks…
				</p>
			) : (
				<>
					{actionError && (
						<p role="alert" className="border-b border-line-soft panel-gutter py-2.5 text-sm text-blocked">
							{actionError}
						</p>
					)}
					{triageTasks.length === 0 ? (
						<p className="panel-gutter py-10 text-center text-sm text-ink-2">Nothing waits for triage</p>
					) : (
						// As in TaskList: role="list" because Safari's VoiceOver drops the list semantics of a list without
						// bullets, and relative keeps the rows' screen-reader-only labels inside the list.
						<ul role="list" className="relative @container">
							{triageTasks.map((task) => (
								<li key={task.id} className="border-t border-line-soft first:border-t-0">
									<div
										onClick={(event) => {
											if (isTaskOpeningClick(event)) openTask(task);
										}}
										className={`grid cursor-pointer items-start gap-x-2.5 gap-y-1 panel-gutter transition-colors duration-200 hover:bg-hover ${ROW_PADDING} ${ROW_LAYOUTS.topLevel.grid}`}
									>
										<span className="flex h-5 items-center">
											<PriorityBars priority={task.priority} priorities={priorities} />
										</span>
										<span className="font-mono text-xs leading-5 font-medium text-ink-3" style={{ width: idWidth }}>
											{task.id}
										</span>
										<span className="flex h-5 items-center">
											<StatusMark status={task.status} statuses={statuses} />
										</span>
										<div className="flex min-w-0">
											<TaskLink
												task={task}
												title={task.title}
												aria-label={taskLinkLabel(task)}
												className="min-w-0 max-w-fit rounded-[4px] text-left text-sm font-medium text-ink wrap-anywhere focus-ring lg:text-[0.8125rem]/5 @5xl:truncate"
											>
												{task.title}
											</TaskLink>
										</div>
										<TriageRowDetails
											task={task}
											projects={projects}
											dateFormat={dateFormat}
											acceptStatus={canWrite ? acceptStatus : undefined}
											canArchive={canWrite}
											busy={busy}
											acceptButtonRef={rememberAcceptButton(task.id)}
											onAct={act}
										/>
									</div>
								</li>
							))}
						</ul>
					)}
				</>
			)}
		</>
	);
}

/** The quiet buttons of a row, as Promote to task on the Drafts page. */
const ROW_ACTION =
	"inline-flex h-5 shrink-0 items-center whitespace-nowrap rounded-[6px] px-1.5 text-xs font-medium text-ink-2 transition-colors duration-200 hover:bg-line hover:text-ink focus-ring aria-disabled:opacity-50";

function TriageRowDetails({
	task,
	projects,
	dateFormat,
	acceptStatus,
	canArchive,
	busy,
	acceptButtonRef,
	onAct,
}: {
	task: Task;
	projects?: string[];
	dateFormat?: string;
	/** The status Accept moves the task into; no Accept without one or without write access. */
	acceptStatus?: string;
	canArchive: boolean;
	busy: boolean;
	acceptButtonRef: (button: HTMLButtonElement | null) => void;
	onAct: (task: Task, action: TriageAction) => void;
}) {
	const [firstAssignee, ...otherAssignees] = task.assignee;
	return (
		<div
			className={`flex flex-wrap items-center gap-x-3 gap-y-1 @5xl:min-h-5 @5xl:flex-nowrap @5xl:justify-end ${ROW_LAYOUTS.topLevel.details}`}
		>
			<div className="flex min-w-0 flex-wrap items-center gap-1.5 empty:hidden @5xl:flex-nowrap @5xl:justify-end">
				<TaskTags task={task} projects={projects} />
			</div>
			<span
				className="min-w-0 truncate font-mono text-xs text-ink-2 empty:hidden @5xl:w-[6.5rem] @5xl:empty:block"
				title={task.assignee.join(", ")}
			>
				{firstAssignee}
				{otherAssignees.length > 0 && <span className="text-ink-3"> +{otherAssignees.length}</span>}
			</span>
			<span className="whitespace-nowrap text-xs text-ink-3 @5xl:w-20 @5xl:text-right">
				<TaskLastChange task={task} dateFormat={dateFormat} />
			</span>
			{(acceptStatus || canArchive) && (
				<span className="ml-auto flex shrink-0 items-center gap-1">
					{acceptStatus && (
						<button
							ref={acceptButtonRef}
							type="button"
							aria-disabled={busy || undefined}
							title={`Move to ${acceptStatus}`}
							onClick={(event) => {
								// The click is the button's alone: on the row it would also open the task.
								event.stopPropagation();
								onAct(task, "accept");
							}}
							className={ROW_ACTION}
						>
							Accept
							<span className="sr-only"> {task.id} into {acceptStatus}</span>
						</button>
					)}
					{canArchive && (
						<button
							type="button"
							aria-disabled={busy || undefined}
							title="Archive: won't do"
							onClick={(event) => {
								event.stopPropagation();
								onAct(task, "archive");
							}}
							className={ROW_ACTION}
						>
							Archive
							<span className="sr-only"> {task.id}</span>
						</button>
					)}
				</span>
			)}
		</div>
	);
}
