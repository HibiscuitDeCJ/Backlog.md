---
id: BACK-884.2
title: Show Triage as an inbox in the browser
status: To Do
assignee: []
created_date: '2026-12-07T14:54:44Z'
updated_date: '2026-12-07T15:09:24Z'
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
- [ ] #1 The sidebar shows a Triage entry with the number of tasks in Triage
- [ ] #2 The Triage page lists those tasks, and each row can accept the task into the default status or archive it
- [ ] #3 A draft can be submitted to Triage from the Drafts page
- [ ] #4 On the Tasks list the Triage group comes first and starts collapsed; the board shows no Triage column
- [ ] #5 The status mark for Triage differs from the marks for workflow statuses and for a status that is not configured
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run check:types passes when TypeScript touched
- [ ] #2 bun run check . passes when formatting/linting touched
- [ ] #3 bun test (or scoped test) passes
- [ ] #4 Rendered desktop and narrow-screen screenshots reviewed
<!-- DOD:END -->
