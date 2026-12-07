---
id: BACK-884.2
title: Show Triage as an inbox in the browser
status: In Progress
assignee:
  - '@HibiscuitDeCJ'
created_date: '2026-12-07T14:54:44Z'
updated_date: '2026-12-07T15:56:55Z'
labels: []
dependencies:
  - BACK-884.1
parent_task_id: BACK-884
type: feature
ordinal: 466000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
People who triage in the browser need to find untriaged work without it crowding the board, and act on it in place, the same way drafts have their own page (decision-2). Depends on the built-in Triage status from the CLI subtask.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The sidebar shows a Triage entry with the number of tasks in Triage
- [x] #2 The Triage page lists those tasks, and each row can accept the task into the default status or archive it
- [x] #3 A draft can be submitted to Triage from the Drafts page
- [x] #4 On the Tasks list the Triage group comes first and starts collapsed; the board shows no Triage column
- [x] #5 The status mark for Triage differs from the marks for workflow statuses and for a status that is not configured
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bun run check:types passes when TypeScript touched
- [x] #2 bun run check . passes when formatting/linting touched
- [x] #3 bun test (or scoped test) passes
- [x] #4 Rendered desktop and narrow-screen screenshots reviewed
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
- New /triage page (TriagePage.tsx) reads Triage tasks from the task data App already holds. Accept moves a task into the first configured status that is not Triage through the task update endpoint; Archive uses the archive endpoint (wontfix). The server needs only the /triage page path.
- Drafts page: Submit to Triage sends the draft's status as Triage to the task update endpoint, which promotes it with a new task ID (the same path as draft promote --status Triage).
- Sidebar: Triage entry with the count of active Triage tasks, after Needs feedback.
- Tasks list: the Triage group stays first and starts collapsed unless the Status filter selects Triage; the Status filter and the task page's Status field offer Triage. The board keeps only configured columns.
- StatusMark: Triage is a ring around a dot in the waiting-for-a-person color, distinct from the empty ring of the first status and the dashed ring of Draft or unconfigured statuses.
- Checked against a demo project in headless Edge at 1440px and 390px; Accept, Archive and Submit to Triage were clicked in the real UI.
- Groma skipped: no groma command on this machine; the architecture graph is generated in CI.
<!-- SECTION:NOTES:END -->
