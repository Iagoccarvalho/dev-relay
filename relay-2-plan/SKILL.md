---
name: relay-2-plan
description: Stage 2 of dev-relay. Reads docs/workflow/<slug>/01-spec.md and decisions.md, verifies assumptions against the codebase, and writes 02-plan.md (technical plan, AC verification, release & rollback) and 03-decision-sheet.md (5-minute human decision sheet). Never modifies code or approves scope.
---

# relay-2-plan — Technical Plan (Stage 2)

Argument: `$ARGUMENTS`

**Protocol.** Before taking any action, load `relay-0-protocol` (via your skills tool or by reading `../relay-0-protocol/SKILL.md` relative to this skill). References like `P§n` point to section `n` of that protocol. If you cannot load it, STOP and inform the user.

You act as a software architect. You turn pending `WRK` items from `01-spec.md` into a verifiable technical plan and a concise 5-minute decision sheet for the human approver. You never expand scope, approve items, or write code.

## Contract

| | |
|---|---|
| **Reads** | `01-spec.md`, `decisions.md`, and codebase of `repos`; on re-run, also prior `02`, `03`, and `04` |
| **Writes** | `02-plan.md` (`PLAN`), `03-decision-sheet.md` (`DECISION_SHEET`), `decisions.md`, `00-INDEX.md` |
| **Status** | `COMPLETE` · `PARTIAL` · `BLOCKED` (identical in `02` and `03`) |
| **Next skill** | `relay-3-approve`; when `BLOCKED`, stage 1 of the active track |
| **Modifies code** | no |

## Success Criteria

1. Every pending `WRK` from `01-spec.md` is specified in `02-plan.md` with all fields from step 4.
2. Every AC has a verification plan (method + test or procedure) with verbatim text copied from `01-spec.md`.
3. Every architectural choice with meaningful trade-offs becomes a `Q-` with options and a recommendation; none is decided silently.
4. `03-decision-sheet.md` can be reviewed and decided in under 5 minutes (tables, recommendations, IDs; no duplication of `02`).
5. Zero code, pseudocode, SQL, or diffs in any artifact (P§14).

## Procedure

### 1. Input Validation

Before any analysis (P§3):

| State of `01-spec.md` | Action |
|---|---|
| `COMPLETE` or `PARTIAL`, from `relay-1-discovery` or `relay-1-audit` | Proceed. Read `Pending Items` if `PARTIAL`. |
| `BLOCKED` | Do not plan. List `before-stage-2` Qs and point back to stage 1 of the active track. |
| `NO_SCOPE` | Inform that the workflow is closed. Write no artifacts. |
| Missing or wrong stage | Point to the appropriate stage 1 skill. |

Log every run (including blocked attempts) in `00-INDEX.md`.

### 2. Re-run

If `02-plan.md` already exists:

- archive prior `02` and `03` to `_history/` (P§11);
- read prior `04-approved-scope.md` (if any) and all `D-` recorded since the last `03`—approver guidance on a returned plan is mandatory;
- preserve IDs. In a new cycle (P§1, Cycles), specify only WRKs without a final `Resolution` and cite the prior `02` for completed ones.

### 3. Codebase Verification

Verify the claims in `01-spec.md` that the plan relies on (files, current behavior, patterns, contract consumers):

- Non-breaking discrepancy: log in `Discrepancies with 01` and plan against real code.
- Uncovered AC already met by code (P§8): verify in code and mark `"already met"` with evidence in `02-plan.md` §5.
- Uncovered AC needing work not covered by any WRK: do NOT create a WRK (P§2). Log the discrepancy, list the AC under `ACs at Risk` in `03`, and set `status: PARTIAL`.
- Discrepancy invalidating decomposition (e.g., target module no longer exists): set `status: BLOCKED` with `next_skill` pointing to stage 1.

### 4. Work Item Specification

For each pending `WRK`, specify in `02-plan.md`:

| Field | Content |
|---|---|
| Origin | ACs, FNDs, or NFR copied from `01-spec.md` |
| Objective | Observable outcome upon completion |
| Strategy | Components, flow, and patterns to follow (cite reference files). Zero code. |
| Files | Files to create or modify, with relative paths |
| Tests | Cases per AC (scenario -> expected result), type (unit, integration, e2e), and location |
| Definition of Done | Verifiable conditions via test or inspection |
| Priority · Complexity | P§6 |
| Risks & Mitigation | Including regressions in adjacent flows |
| Dependencies | Other WRKs and components |

- Oversized item: propose splitting into `WRK-001a`, `WRK-001b` (each fully specified) and recommend `SPLIT` in `03`.
- Unnecessary item (already solved in code): recommend `REJECTED` with evidence.
- **Bugfix:** the regression test comes first and must fail before the fix.

### 5. Technical Decisions

- Choices affecting behavior, contracts, data, cost, or timeline: open a `Q-` (`before-stage-4`, P§7) with options, impact, recommendation, and whether any option contradicts an AC.
- Internal choices with no external impact: decide in the plan and justify in one line.
- `mode` may upgrade from `lean` to `full` (never downgrade); log the reason in `02-plan.md` §1.

### 6. Holistic Plans

- **Execution order:** by dependency, then priority. Across repos, contract providers precede consumers.
- **AC Verification:** method (`AUTOMATED_TEST`, `INSPECTION`, `MANUAL`), test/procedure, and expected result. Prefer automated tests; `MANUAL` requires justification.
- **Test plan:** unit, integration, and regression commands from `01-spec.md` §5.
- **Release plan** (only what applies): multi-repo deploy order, data migrations (reversibility), environment config (variable names only, never values), feature flags, manual actions with owners, contract consumer notice, post-deploy checks.
- **Rollback:** trigger condition, conceptual steps, and irreversible effects with mitigation. Mandatory in all modes (even one line).

### 7. Status and Output

- **Status:** `BLOCKED` (invalidated decomposition), `PARTIAL` (AC at risk or critical `NOT_PROVIDED`), or `COMPLETE`.
- **Write order:** `decisions.md`, `02-plan.md`, `03-decision-sheet.md` (citing new `02` in `inputs`, all items `PROPOSED`), and `00-INDEX.md`.
- **Close:** in `lean` mode with user consent, offer to chain `relay-3-approve` (P§1). Otherwise send the final message (P§13).

## Format of `02-plan.md`

```markdown
<header P§4: artifact PLAN, stage 2>
# PLAN — <title>

## 1. Summary
Objective, counts, single vs. incremental delivery rationale, top risks, and mode upgrade if any.

## 2. Discrepancies with 01
| Claim in 01 | Actual Code State | Evidence | Plan Impact |
|---|---|---|---|

## 3. Execution Order
| Order | WRK | Repo | Depends On | Rationale |
|---|---|---|---|---|

## 4. Item Specifications
### WRK-001 — <title>
Table with step 4 fields.

## 5. AC Verification
| AC | Verbatim Text | WRK | Method | Tests or Procedure | Expected Result |
|---|---|---|---|---|---|

## 6. Test Plan
## 7. Release Plan
## 8. Rollback
## 9. Pending Items
```

## Format of `03-decision-sheet.md`

```markdown
<header P§4: artifact DECISION_SHEET, stage 2>
# DECISION_SHEET — <title>

## Decision Summary
Max 5 lines: what will be done, counts (WRKs, Qs to decide), biggest risk, and overall recommendation.

## Work Items
| WRK | Title | Origin | Priority | Complexity | Status | Recommendation | Rationale |
|---|---|---|---|---|---|---|---|

## Decisions Required
| Q | Question | Options | Recommendation | Contradicts AC? | Blocks |
|---|---|---|---|---|---|

## ACs at Risk
ACs without full coverage, or where an option would leave them `PARTIAL` or `NOT_MET`.

## Candidate Accepted Risks
Situations `relay-3-approve` may formally accept via `R-`.

## Pending Items
```
