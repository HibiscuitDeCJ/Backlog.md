# Backlog.md

Backlog.md keeps a project's work as Markdown records that humans and agents read and change through the same commands.

## Records

**Task**:
A committed unit of work with a stable ID, kept in Markdown and moved through the **Workflow**.
_Avoid_: Ticket, card, issue (once accepted)

**Draft**:
A **Task** its author has not finished writing; it has no task ID and stays out of the **Workflow** until it is promoted.
_Avoid_: Pre-triage issue, idea

## Workflow

**Workflow**:
The configured, ordered list of **Statuses** a **Task** moves through.

**Status**:
A **Task**'s position in the **Workflow**; it says nothing about the task's type, assignee, or open questions.
_Avoid_: State, column, stage

**Triage**:
The built-in **Status**, like Draft, for submitted **Tasks** that wait for a maintainer to decide whether the work will be done; it is not part of the configured **Workflow**.
_Avoid_: Backlog, Inbox, needs-triage

**Submit**:
Moving a **Draft** into **Triage**, which gives it a task ID.
_Avoid_: Promote (when the target is Triage)

**Accept**:
Moving a **Task** out of **Triage** into a **Status** of the **Workflow**.
_Avoid_: Approve, promote

**Decline**:
Archiving a **Task** from **Triage** because the work will not be done.
_Avoid_: Reject, wontfix, close
