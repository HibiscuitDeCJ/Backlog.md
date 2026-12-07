---
updated_date: '2026-12-07T15:24:29Z'
title: Make Triage a built-in status like Draft
id: decision-2
date: '2026-12-07T14:54:22Z'
status: proposed
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Projects want somewhere to hold submitted work before a maintainer decides whether it will be done. Matt Pocock's triage flow (an unlabeled issue goes to needs-triage, then to needs-info, ready-for-agent, ready-for-human or wontfix) is the reference workflow.
Today the first configured status means not started: readiness (isReady, task list --ready) and the status ring treat it that way. Putting Triage first in the configured statuses would make every To Do task count as started and never ready.
Draft is already a built-in status outside the configured statuses, so Backlog.md has a proven shape for a status that sits before the workflow. A draft has no task ID and is hidden from lists and search; submitted work needs a real ID and must be visible.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Triage is a built-in status, specified like Draft: always available, not part of the configured statuses, no configuration key, and backlog init is unchanged. If a project already lists Triage in its statuses, that entry is the same status.
Flow: Draft -> Submit (draft promote <id> --status Triage, which assigns a task ID) -> Triage -> Accept (task edit <id> -s with a workflow status) or Decline (task archive <id>). A task can also be created directly in Triage.
Triage outcomes map onto independent fields, with no labels and no cross-field rules:
- needs-triage: status Triage
- needs-info: an open task question (task ask); the task stays in Triage
- ready-for-agent / ready-for-human: the assignee
- bug / enhancement: the task type
- wontfix: archive
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Projects that never use Triage see no change. Because Triage is outside the configured statuses, readiness, the first-status rule and board columns need no new rule: Triage tasks are never ready and never form a board column.
Every surface that lists selectable statuses adds Triage the same way it adds Draft. The browser shows Triage as its own page, like Drafts.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Put Triage first in the configured statuses: breaks readiness and the status ring for every project that adds it.
Name a configured status with a triage_status key: works, but makes a rare workflow a configuration concern and adds a rule every first-status caller must follow.
Reuse drafts as the triage inbox: drafts have no task ID and are hidden from lists, search and JSON watch.
Keep triage labels next to the status: creates rules that tie labels to status and lets them disagree.
<!-- SECTION:ALTERNATIVES:END -->

