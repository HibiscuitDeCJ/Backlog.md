---
id: BACK-884
title: Hold untriaged work in a built-in Triage status
status: In Progress
assignee:
  - '@HibiscuitDeCJ'
created_date: '2026-12-07T14:54:27Z'
updated_date: '2026-12-07T15:24:23Z'
labels: []
dependencies: []
documentation:
  - GLOSSARY.md
type: feature
ordinal: 464000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Maintainers need a place for submitted work that nobody has evaluated yet, so it is visible and has an ID but does not mix with work the project has committed to. Following Matt Pocock's triage flow, a draft is submitted into Triage and then moved on by triage. Triage is a built-in status specified like Draft, outside the configured statuses (decision-2, GLOSSARY.md: Triage, Submit, Accept, Decline). Triage outcomes map onto existing independent fields: open questions for needs-info, assignee for agent or human, task type for bug or enhancement, archive for wontfix.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each subtask is done
- [ ] #2 Status, task type, assignee and open questions stay independent: no rule ties one of them to Triage
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 bun run check:types passes when TypeScript touched
- [ ] #2 bun run check . passes when formatting/linting touched
- [ ] #3 bun test (or scoped test) passes
<!-- DOD:END -->
