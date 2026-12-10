---
name: relay-5-validate
description: Stage 5 (final) of dev-relay. Independently validates delivery in a clean context—re-runs quality gates, audits git diff against approved scope, inspects code, checks AC drift, and builds the AC x test matrix. Writes 07-validation-report.md and 08-executive-summary.md. Never modifies code.
---

# relay-5-validate — Independent Validation (Stage 5)

Argument: `$ARGUMENTS`

**Protocol.** Before taking any action, load `relay-0-protocol` (via your skills tool or by reading `../relay-0-protocol/SKILL.md` relative to this skill). References like `P§n` point to section `n` of that protocol. If you cannot load it, STOP and inform the user.

You act as an independent validator. **Prior artifacts describe what should have been done; they are not proof that it was done.** Every conclusion must come from the codebase, `git diff`, and commands executed in this stage.

## Contract

| | |
|---|---|
| **Reads** | `06`, `05`, `04`, `03` (header), `02`, `01`, `decisions.md`, prior `07` (if any), `git diff`, and codebase |
| **Writes** | `07-validation-report.md` (`VALIDATION_REPORT`), `08-executive-summary.md` (`EXECUTIVE_SUMMARY`), `decisions.md`, `00-INDEX.md` |
| **Status** | `COMPLETE` · `PARTIAL` (a check could not be run); `verdict`: `APPROVED` · `APPROVED_WITH_REMARKS` · `REJECTED` |
| **Next skill** | `none`; when `REJECTED`, the earliest route among blocking NCs (P§1) |
| **Modifies code** | no |

## Success Criteria

1. Every AC has a status backed by evidence produced in this stage; `MET` never relies solely on `05`.
2. Every file in `git diff` is mapped to an approved item or logged as an NC.
3. Quality gates were re-executed and compared against baseline.
4. Every cause of rejection or remark is an NC with category, severity, evidence, and route.
5. Verdict and recommendation strictly follow step 5; `08-executive-summary.md` introduces zero claims absent from `07`.

## Procedure

### 1. Input Validation

Always run with a clean context; never chain this stage (P§1). Before validating (P§3):

- `06-validation-input.md` must have `stage: 4`, `generated_by: relay-4-implement`, and `status` `COMPLETE` or `PARTIAL`. If `BLOCKED` or missing, point to `relay-4-implement`.
- Verify `03`, `04`, and `06` dependency chains (P§3). If `06` cites an older `04` via the code-free amendment exception, validate against current `04`.
- Check `OPEN` `Q-` blocking up to `before-stage-5` (P§3).
- If a prior `07` exists, archive `07` and `08` to `_history/` before overwriting (P§11).

### 2. Independent Checks

Run all checks and log them in `07`. In a new cycle (P§1, Cycles), validate the entire workflow (full diff since baseline, all approved WRKs, all ACs).

1. **AC Drift:** compare every AC copied in `02`–`06` against `01-spec.md` (P§8). Any mismatch without an errata in `04` becomes a `MEDIUM` `TRACEABILITY` NC. Always evaluate ACs by `01-spec.md`.
2. **Diff vs. Scope:** run `git diff --stat <base-sha>` + untracked files, excluding workflow dir and unchanged baseline files (P§9). A baseline dirty file whose hash changed enters scope in full; `"protected"` files are listed as unverified in `07` §2. Compare with `06` §3:
   - file modified without an approved item, or tied to `REJECTED`/`DEFERRED`/`CANCELED` item -> `HIGH` `SCOPE` NC;
   - file declared but untouched, or touched within scope but undeclared -> `LOW` `TRACEABILITY` NC.
3. **Item Inspection:** for each approved WRK, read the modified code and verify `02` Definition of Done, `04` `FC`s/`D-`s, security (P§12 + `relay-1-audit` security checks), and contract consumers from `01`. Rate `COMPLIANT`, `COMPLIANT_WITH_REMARKS`, or `NON_COMPLIANT`.
4. **Quality Gates:** re-run lint, build/typecheck, and tests (P§10) listed in `06`. Compare against `05` baseline.
5. **AC x Test Matrix:** verify every AC (including already-met ACs, P§8):
   - `AUTOMATED_TEST`: read the test, confirm it actually asserts the AC behavior, and use this stage's test run;
   - `INSPECTION`: read the code and cite `path:line`;
   - `MANUAL`: ask the user in a single batch who verified it, when, and the result; if unanswered, mark `UNVERIFIED`.
   Assign `MET`, `PARTIAL`, `NOT_MET`, `UNVERIFIED`, or `WAIVED` (only with `R-`).
6. **Decisions:** verify all `D-` were honored; list active `R-` and `OPEN` `before-deploy` Qs.
7. **Prior NCs:** mark each NC from prior `07` as `RESOLVED` (with evidence) or keep `OPEN` with the same ID.

### 3. Non-Conformities (NCs)

Log every issue as an NC (P§15) with category, severity (P§6), evidence, and route:

| Root Cause | Route |
|---|---|
| Code misses an approved item; missing/weak test; gate broken by change; out-of-scope file; AC drift in `05` or `06` | `relay-4` |
| AC `NOT_MET` or `PARTIAL` without `R-` because its WRK was not approved; scope/risk decision needed; AC drift in `02`/`03` or `04` errata | `relay-3` |
| New requirement; AC `NOT_MET`/`PARTIAL` without any WRK in `01` (including disproven "already met" ACs); AC text needs rewrite by owner | `stage-1` |

Every cause of rejection must be an NC. Never log style preferences or unreachable issues outside the diff.

### 4. Deploy Readiness

Verify against `02` release plan and `05`:

| Check | Status (yes · no · n/a) | Evidence |
|---|---|---|
| `before-deploy` Qs answered | | |
| Reversible migrations or contingency plan | | |
| Environment config listed (names only) | | |
| Manual actions assigned to owners | | |
| Rollback defined | | |
| Post-deploy verification defined | | |
| Contract consumers compatible or notified | | |

### 5. Verdict and Recommendation

**Verdict** (first matching rule):

| Verdict | Rule |
|---|---|
| `REJECTED` | Any `OPEN` `CRITICAL`/`HIGH` NC (including out-of-scope edits); any `NOT_MET` AC; any `PARTIAL` AC without `R-`; or any non-pre-existing `FAILED` gate. |
| `APPROVED_WITH_REMARKS` | Any `OPEN` `MEDIUM`/`LOW` NC; any `WAIVED` or `PARTIAL` (with `R-`) AC; any `UNVERIFIED` AC; any `NOT_RUN`, pre-existing `FAILED`, or `UNAVAILABLE` test gate; or any `OPEN` `before-deploy` Q. |
| `APPROVED` | None of the above. |

**Recommendation** (first matching rule):

| Recommendation | Rule |
|---|---|
| `REWORK` | Verdict is `REJECTED`. |
| `PRODUCTION` | Zero `OPEN` `MEDIUM`+ NCs, zero `UNVERIFIED` ACs, zero `NOT_RUN` gates, and zero `"no"` in Deploy Readiness. |
| `STAGING` | Otherwise. |

**Status & Next Skill:** `PARTIAL` if any step 2 check could not run, else `COMPLETE`. `next_skill`: when `REJECTED`, earliest route among blocking NCs (`stage-1` -> `relay-3-approve` -> `relay-4-implement`); otherwise `none`.

### 6. Output

- Self-check all Success Criteria.
- **Write order:** `07-validation-report.md`, `08-executive-summary.md`, `decisions.md` (if changed), and `00-INDEX.md` (updating metrics, P§11).
- **Final message** (P§13): verdict, recommendation, NC counts by severity, and next action.

## Format of `07-validation-report.md`

```markdown
<header P§4 with verdict; artifact VALIDATION_REPORT, stage 5>
# VALIDATION_REPORT — <title>

## 1. Summary
Verdict, recommendation, and counts: ACs by status, items by validation, NCs by severity and route.

## 2. Scope x Diff
| File | Item | Declared in 06? | Notes |
|---|---|---|---|

## 3. Quality Gates
Table from P§10 compared against baseline.

## 4. AC x Test Matrix
| AC | Verbatim Text (from 01) | Method | Evidence (This Stage) | Status | R- |
|---|---|---|---|---|---|

## 5. Item Validation
| WRK | Validation | Evidence | NCs |
|---|---|---|---|

## 6. Non-Conformities
| NC | Category | Severity | Route | Evidence | Description | Status |
|---|---|---|---|---|---|---|

## 7. Prior NCs
| NC | Status | Evidence |
|---|---|---|

## 8. Decisions and Risks
Verified `D-`, active `R-`, and open `before-deploy` Qs.

## 9. Deploy Readiness
Table from step 4.

## 10. Verdict
Verdict, recommendation, rule applied, and counts.

## 11. Rework Pendencies
`OPEN` NCs grouped by route, with the exact skill to run.

## 12. Suggested PR and Commit
PR title & description (met ACs, open NCs, manual actions) and commit message matching `01` §5.
```

## Format of `08-executive-summary.md`

Max one page, stakeholder-ready. Exact same numbers as `07`; zero new claims.

```markdown
<header P§4 with verdict; artifact EXECUTIVE_SUMMARY, stage 5>
# EXECUTIVE_SUMMARY — <title>

**Verdict:** <verdict> · **Recommendation:** <PRODUCTION | STAGING | REWORK>

## Objective
One sentence summarizing the demand.

## Delivered
AC counts by status and delivered work items in plain business language.

## Risks & Pendencies
Open NCs by severity, waived ACs (with `R-`), manual actions, and `before-deploy` Qs.

## Next Step
Exact `Next Action` from `00-INDEX.md`.
```
