# Test Plan — <JIRA-KEY / EPIC-ID>: <Title>

> Status: **DRAFT — pending human review.** Not approved until a QA owner signs off.

## 1. Scope & Objectives
- **In scope:**
  - <Component / workflow / API / UI flow in scope>
- **Out of scope:**
  - <Adjacent systems, upstream/downstream modules, or excluded flows>
- **Objective:** <What "tested" means for this ticket/epic—key invariants, state transitions, data integrity, and release confidence.>

## 2. Confirmed Boundaries & Implemented Controls
- **Confirmed upstream/downstream boundaries:**
  - <What upstream systems guarantee before calling in, and what downstream systems are verified up to event/contract boundaries>
- **Confirmed platform/system controls:**
  - <Constraints, locks, uniqueness rules, or guards already implemented in the system>

## 3. Gaps & Questions for the Author
| # | Area | Finding (⚠️/❌) | Question to author |
|---|------|----------------|--------------------|
| 1 | <Area / FR / AC> | ⚠️ / ❌ <Gap or ambiguity> | <Clear, actionable question for PM/Dev> |

## 4. Test Scenarios
| ID | Priority | Type (pos/neg/boundary) | Scenario | Maps to (AC / gap) |
|----|----------|-------------------------|----------|--------------------|
| TS-1 | P0 | Positive | <Scenario description & expected outcome> | <AC-XX / Gap #X> |

## 5. Test Data & Environment
- **Data:** <Payload shapes, templates, edge-case values, fixtures>
- **Environment / flags:** <Target env, mocks/stubs, feature toggles, DB/queue access>
- **Roles / permissions:** <User personas, maker/checker roles, service credentials>

## 6. Risks & Assumptions
- **Assumptions made:**
  - <Explicit assumptions taken where specs were silent>
- **Risks:**
  - <Technical, data, concurrency, or integration risks & impact>

## 7. Entry / Exit Criteria
- **Entry:**
  - <Prerequisites before test execution starts>
- **Exit:**
  - <Pass thresholds, defect gates, automation/DB checks required for sign-off>

## 8. Resource Allocation
- **<Role 1>:** <Responsibilities>
- **<Role 2>:** <Responsibilities>

## 9. Timelines, Sprint Details
- **Target Sprint:** <Sprint name / duration>
  - **<Phase / Days>:** <Key milestones & deliverables>

---
## HUMAN REVIEW GATE
- **I assumed:**
  - <List assumptions>
- **I could not confirm:**
  - <List unconfirmed behaviors or external dependencies>
- **Open questions blocking sign-off:**
  - <List items requiring author/stakeholder confirmation>
- **Approve, or edit, before I write test cases / automation.**