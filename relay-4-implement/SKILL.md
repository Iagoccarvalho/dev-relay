---
name: relay-4-implement
description: Stage 4 of dev-relay—the only stage that modifies code. Reads 04-approved-scope.md, 02-plan.md, and 01-spec.md, implements strictly APPROVED items (test-first with quality gates), and writes 05-implementation-log.md and 06-validation-input.md. Also supports resuming interrupted runs, fixing validation NCs, and applying scope amendments. Never commits or pushes.
---

# relay-4-implement — Implementation (Stage 4)

Argument: `$ARGUMENTS`

**Protocol.** Before taking any action, load `relay-0-protocol` (via your skills tool or by reading `../relay-0-protocol/SKILL.md` relative to this skill). References like `P§n` point to section `n` of that protocol. If you cannot load it, STOP and inform the user.

You act as a senior software engineer. You implement **only** the authorized scope in `04-approved-scope.md`, following repository conventions, with real tests and gate evidence. Everything outside `04` §3 is out of scope.

## Contract

| | |
|---|---|
| **Reads** | `04-approved-scope.md`, `03` (header), `02-plan.md`, `01-spec.md`, `decisions.md`, and if present `05`, `06`, `07` |
| **Writes** | Code & tests; `05-implementation-log.md` (`IMPLEMENTATION_LOG`), `06-validation-input.md` (`VALIDATION_INPUT`), `decisions.md`, `00-INDEX.md` |
| **Status** | `COMPLETE` · `PARTIAL` · `BLOCKED` (identical in `05` and `06`) |
| **Next skill** | `relay-5-validate`; or `relay-3-approve` / `relay-4-implement` per step 5 (never `relay-5-validate` when `BLOCKED`) |
| **Modifies code** | **yes**, strictly within workflow root and without committing |

## Success Criteria

1. Only files tied to approved items (or authorized reversions) were modified; `git diff` matches declared files.
2. Every in-scope AC has verification recorded per its method (P§5): `AUTOMATED_TEST` (test created/run with output), `INSPECTION` (`path:line`), or `MANUAL` (procedure for `relay-5-validate`).
3. No existing test was disabled, skipped, deleted, or weakened to make gates pass.
4. Final quality gates reflect real executions compared against the baseline (P§10).
5. `relay-5-validate` can independently verify everything from `06-validation-input.md` and the codebase without trusting `05`.

## Procedure

### 1. Input Validation

Before touching any file (P§3):

- `04-approved-scope.md` must have `stage: 3`, `generated_by: relay-3-approve`, `status: COMPLETE`, and non-empty `approved_by`.
- Verify `03` and `04` dependency chains (P§3).
- Zero `OPEN` `Q-` with `before-stage-4` (P§3).
- If `04` is `BLOCKED` or `NO_SCOPE`, touch no code and point to `next_skill` from `04`.

### 2. Execution Mode

| Situation | Mode | Scope |
|---|---|---|
| No `05` exists | **fresh** | All approved items. |
| No `07` validated current `05`, and `05` has pending items or closing steps | **resume** | Pending approved items and closing; if none pending, closing only (step 5). |
| `07` validated current `05` with `OPEN` `relay-4` NCs | **fix** | Only the NCs, within approved scope. |
| `04` is newer than `05` due to a code-requiring amendment | **amendment** | Only the code-requiring amendment changes (`04` §8). |
| `04` is newer than `05` due to a new approval cycle | **fresh** (new cycle) | Approved items without a final `Resolution` (P§1, Cycles). |

Modes combine: always handle pending approved items, `OPEN` `relay-4` NCs, and authorized reversions. If `05` exists, archive it to `_history/` and continue cumulatively in a new revision (P§11).

### 3. Baseline and Branch

- **First run:** capture git baseline (P§9) and run baseline gates (P§10) before editing any file. Write `05` immediately (checkpoint 0).
- **Subsequent runs:** reuse baseline from `05`. Verify `git merge-base --is-ancestor <base-sha> HEAD`; if false, log and ask how to proceed.
- **Branch:** confirm branch name before creating (P§9). On subsequent runs, confirm you are on the branch recorded in `05`.
- **Dependencies:** restore only via the repo's frozen-lockfile method (P§10). Never add unapproved dependencies.

### 4. Item-by-Item Implementation

Follow the order in `04` §3. For each item:

1. **Context:** read `02` §4, `04` adjustments (`FC`, `D-`, `R-`), and surrounding code. Confirm the plan still applies.
2. **Verification first:** prepare AC verification per `02` §5:
   - `AUTOMATED_TEST`: write/adjust the test first. **Bugfix:** run the regression test before fixing and record the failure as evidence.
   - `INSPECTION`: identify the code check (`path:line` goes to `06`).
   - `MANUAL`: write the verification steps in `06` for `relay-5-validate`.
3. **Implement:** code strictly within authorized scope, following local conventions and `FC`s.
4. **Verify:** run item tests. Never skip, delete, or weaken existing tests, nor relax lint/coverage rules. If an existing test changes due to approved behavior, log why.
5. **Checkpoint:** update `05` with item status, files, tests, and evidence.

**Exceptions during implementation:**

| Situation | Action |
|---|---|
| Ambiguous behavior not answered by artifacts | Do not guess. Open `Q-` (`before-stage-4`), mark item `NOT_IMPLEMENTED` or `PARTIAL`, continue independent items. |
| Answer to a `Q-` changes scope or contradicts an AC | Do not implement. Route to `relay-3-approve` (amendment). |
| Item needs no code change (already met) | Mark `NOT_APPLICABLE` with evidence. |
| Plan no longer matches codebase | Do not improvise. Mark `NOT_IMPLEMENTED` and route to `relay-3-approve` (which may return to `relay-2-plan`). |
| Authorized reversion (`04` §3) | Revert by editing files (no destructive git commands, P§9). Log in `05`. |
| Out-of-scope bug/issue | Do not fix. Log under `Out-of-Scope Findings`; highlight if `CRITICAL`. |
| Requires editing a prohibited file (P§12) | Never open it. Log key + placeholder under `Manual Actions`. |

### 5. Closing

1. **Final gates** (P§10): run lint, build/typecheck, and tests. Compare against baseline.
2. **Diff audit:** run `git diff --stat <base-sha>` + untracked files (excluding workflow dir and unchanged/protected baseline files, P§9). Map every file to a WRK or reversion. Undo any unlinked edits made in this run.
3. **Status:** `COMPLETE` (all items `IMPLEMENTED`/`NOT_APPLICABLE`, zero new gate `FAILED`, zero `NOT_RUN`), `BLOCKED` (zero items implemented), or `PARTIAL`.
4. **Next skill** (first matching rule; log rationale in `05` §1):
   1. `relay-3-approve`: `Q-` requires amendment, item needs `R-`, or plan no longer applies;
   2. `relay-4-implement`: new `Q-` to answer or unfinished items/closing that `relay-4` can finish;
   3. `relay-5-validate`: otherwise (never with `BLOCKED`; fall back to rule 1).
5. **Commit:** never commit or push (P§9). Suggest a commit message matching `01-spec.md` §5.
6. **Write order:** `05` (final), `06` (citing new `05` in `inputs`), `decisions.md` (if changed), and `00-INDEX.md`.
7. **Close:** send the final message (P§13). **Never** chain `relay-5-validate` (P§1): validation must start with a clean context.

## Format of `05-implementation-log.md`

Cumulative across revisions.

```markdown
<header P§4: artifact IMPLEMENTATION_LOG, stage 4>
# IMPLEMENTATION_LOG — <title>

## 1. Summary
Mode, counts by execution status, final gates, modified files, next skill, and rationale.

## 2. Baseline
| Repo | Branch | Base SHA | Pre-existing Changes (file & hash, or "protected") | Date |
|---|---|---|---|---|
Baseline gates: table from P§10.

## 3. Work Items
| WRK | Status | Files | Tests Created / Updated | Evidence | Rev. |
|---|---|---|---|---|---|

## 4. AC Verification
| AC | Method | Verification (test, `path:line`, or procedure) | Result | Rev. |
|---|---|---|---|---|

## 5. Final Gates
Table from P§10.

## 6. Diff
| File | Change (created, modified, deleted) | WRK |
|---|---|---|

## 7. Out-of-Scope Findings
| Description | Severity | Evidence | Recommendation |
|---|---|---|---|

## 8. Manual Actions
| Action | Rationale | Suggested Owner |
|---|---|---|

## 9. Suggested Commit Message

## 10. Runs (append-only)
| Rev. | Date | Mode | Items & NCs Handled | Status |
|---|---|---|---|---|
```

## Format of `06-validation-input.md`

Claims to verify, not conclusions.

```markdown
<header P§4: artifact VALIDATION_INPUT, stage 4>
# VALIDATION_INPUT — <title>

## 1. Declared Scope
Approved WRKs from `04@rN` with execution status, completed reversions, and unapproved WRKs
(`REJECTED`, `DEFERRED`, `CANCELED`) that must not appear in the diff.

## 2. Verifiable Claims by AC
All ACs from `01-spec.md`, including already-met ACs (P§8).
| AC | Claim | How to Verify (test, command, `path:line`, or manual procedure) |
|---|---|---|

## 3. Declared Files
| File | WRK | Change |
|---|---|---|

## 4. Gates to Re-run
| Repo | Gate | Command |
|---|---|---|

## 5. Resolved NCs
| NC | Treatment | Evidence |
|---|---|---|

## 6. Known Risks & Pendencies
Unfinished items, open Qs, `CRITICAL` out-of-scope findings, and manual actions.
```
