---
id: BACK-884.1
title: Add the built-in Triage status to the model and the CLI
status: In Progress
assignee:
  - '@HibiscuitDeCJ'
created_date: '2026-12-07T14:54:40Z'
updated_date: '2026-12-07T15:36:03Z'
labels: []
dependencies: []
parent_task_id: BACK-884
type: feature
ordinal: 465000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The shared model and the canonical CLI need the built-in Triage status before any view can show it (decision-2). Draft is the model: a built-in status outside the configured statuses that every status list adds.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Triage is accepted as a status on task create and edit in every project without configuration, and backlog init is unchanged
- [x] #2 A project that lists Triage in its statuses keeps working and treats it as the same status
- [x] #3 draft promote <id> --status Triage submits a draft: it becomes a task with a task ID in status Triage
- [x] #4 Tasks in Triage are never ready, are not a board column, and appear in task list and search
- [x] #5 Status lists in help, completions and the task wizard offer Triage wherever they offer Draft
- [x] #6 CLI instructions describe the flow Draft, Submit, Triage, Accept or Decline, and map needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix and bug or enhancement to Backlog fields
- [x] #7 Tests cover status validation, submitting a draft, and readiness of Triage tasks
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run check:types passes when TypeScript touched
- [ ] #2 bun run check . passes when formatting/linting touched
- [ ] #3 bun test (or scoped test) passes
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Shared model: TRIAGE_STATUS constant and withTriageStatus() in src/utils/terminal-status.ts; getTaskStatuses() in src/utils/status.ts is the list a task can take (Triage plus configured statuses) and is used for status validation on create, edit and filters. A configured Triage entry is the same status.
2. Submit: draft promote gets -s/--status; Core.promoteDraft takes an optional target status, validated like any task status and refusing Draft.
3. Readiness and the first-status rule are unchanged because Triage is outside the configured statuses. Board grouping skips an unconfigured Triage so it never forms a column. Shared list sections put Triage first.
4. Help, completions and the task wizard list Triage next to Draft.
5. Docs: CLI-INSTRUCTIONS.md Triage Workflow with the outcome mapping, the shipped CLI overview, ADVANCED-CONFIG.md statuses row.
6. Tests: src/test/cli-triage-status.test.ts. Checks: check:types, Biome on changed files, full test suite compared with main.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented: TRIAGE_STATUS and withTriageStatus (src/utils/terminal-status.ts); getTaskStatuses used for status validation, filters, task edit, completions, help and MCP enums; draft promote --status; board grouping skips unconfigured Triage; list sections put Triage first. Docs: CLI-INSTRUCTIONS.md Triage Workflow, shipped CLI overview, ADVANCED-CONFIG.md. Tests: src/test/cli-triage-status.test.ts; help and status error expectations updated for the added Triage value. Groma CLI is not installed on this machine, so groma agent-instructions was not run.
<!-- SECTION:NOTES:END -->
