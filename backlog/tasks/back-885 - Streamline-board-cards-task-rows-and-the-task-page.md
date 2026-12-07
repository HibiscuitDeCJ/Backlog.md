---
id: BACK-885
title: Streamline board cards, task rows and the task page
status: To Do
assignee: []
created_date: '2026-12-07T14:54:55Z'
labels: []
dependencies:
  - BACK-884.2
type: enhancement
ordinal: 467000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Board cards, task list rows and the task page show many kinds of metadata at once, so the title and the few fields people scan for compete with everything else. The goal is a calmer, denser layout in the spirit of Linear: fewer always-visible fields, aligned columns, and properties beside the content instead of stacked above it. Builds on the redesign patterns from BACK-828. The concrete layout is proposed with before and after screenshots and approved before implementation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Board cards always show ID, title, priority, assignee and the open questions mark; other metadata appears only when it is set and in a compact form
- [ ] #2 Task list rows are one line high with right-aligned property columns that line up across rows
- [ ] #3 The task page shows the content in a main column and the properties in a fixed-width side panel on desktop
- [ ] #4 Narrow screens keep a usable single-column layout
- [ ] #5 No information is removed from the product: everything hidden from cards and rows is still on the task page
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run check:types passes when TypeScript touched
- [ ] #2 bun run check . passes when formatting/linting touched
- [ ] #3 bun test (or scoped test) passes
- [ ] #4 Before and after screenshots of board, list and task page approved by the requester before implementation
- [ ] #5 Rendered desktop and narrow-screen screenshots reviewed
<!-- DOD:END -->
