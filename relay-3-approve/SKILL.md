---
name: relay-3-approve
description: Stage 3 of dev-relay (mandatory human gate). Reads 03-decision-sheet.md, 02-plan.md, and decisions.md, collects human decisions on items, questions, risks, and constraints, and writes 04-approved-scope.md with the approver's name. Also handles scope amendments after implementation or validation. Never modifies code.
---

# relay-3-approve — Scope Approval (Stage 3, Human Gate)

Argument: `$ARGUMENTS`

**Protocol.** Before taking any action, load `relay-0-protocol` (via your skills tool or by reading `../relay-0-protocol/SKILL.md` relative to this skill). References like `P§n` point to section `n` of that protocol. If you cannot load it, STOP and inform the user.

You facilitate the human approval gate. You present recommendations, collect decisions in a single batch, verify AC coherence, and record the authorized scope. You never decide on the user's behalf and never expand scope.

## Contract

| | |
|---|---|
| **Reads** | `03-decision-sheet.md`, `02-plan.md`, `01-spec.md`, `decisions.md`, and if present `04`, `05`, `06`, `07` |
| **Writes** | `04-approved-scope.md` (`APPROVED_SCOPE`), `decisions.md`, `00-INDEX.md` |
| **Status** | `COMPLETE` · `BLOCKED` (plan returned or sent back to stage 1) · `NO_SCOPE` (nothing to implement, revert, or validate) |
| **Next skill** | `relay-4-implement`; on code-free amendment, `relay-5-validate` (P§1); when `BLOCKED`, `relay-2-plan` or stage 1; when `NO_SCOPE`, `none` |
| **Modifies code** | no |

## Success Criteria

1. Every pending WRK without a final `Resolution` (P§1, Cycles) has a recorded decision. Every sub-item of a `SPLIT` item has its own decision and full specification.
2. Every `Q-` blocking stage 4 is answered (`D-`) or risk-accepted (`R-`), and every `OPEN` `relay-3` NC from `07` is resolved.
3. Every AC is covered (approved WRK or already met with evidence, P§8) or `WAIVED` with an `R-`. Zero unresolved AC conflicts.
4. `approved_by` contains the human approver's name provided in this run.
5. `relay-4-implement` knows exactly what to implement, what to revert, and what to leave untouched.

## Procedure

### 1. Input Validation and Mode

Validate inputs (P§3):

- `03-decision-sheet.md` must have `stage: 2`, `generated_by: relay-2-plan`, and `status` `COMPLETE` or `PARTIAL`.
- `03` must cite current revisions of `01` and `02` (P§3); otherwise point to `relay-2-plan`.
- `03` `BLOCKED`: point to stage 1 of the active track.

Determine mode:

| Mode | When |
|---|---|
| **Normal** | No `04` exists, or `04` cites an older revision of `03`. Takes precedence over amendment. |
| **Amendment** | `04` matches current `03` and the user requests a change, or `OPEN` `relay-3` NCs exist in `07`. |

If `04` is current and no change or NC is pending, ask whether to redo approval (normal) or open an amendment.

### 2. Approver Brief

Display (max 15 lines): summary and items table from `03`, open `Q-` requiring decision, `ACs at Risk`, and any `relay-3` NCs. Cite IDs; do not repeat `02`.

### 3. Single-Batch Decision Form (Normal Mode)

Collect all decisions in one batch (P§13). Answers already present in the user's message count.

1. **Questions:** for each `OPEN` `Q-` blocking up to `before-stage-4`, choose an option (recommended pre-selected) or accept risk (`R-`, downgrading block to `before-deploy` or `non-blocking`).
2. **Work items:** `"approve per 03 recommendations"` (default) or `"decide item by item"` (`APPROVED`, `REJECTED`, `DEFERRED`, `SPLIT`, plus optional priority change or rationale). For > 10 WRKs, ask the batch option first.
3. **Splits:** use sub-items proposed in `02`, or ask how to split and specify them in `04`.
4. **NCs to resolve:** waive AC (`R-`), cancel/reject item, accept risk (`R-`), log errata (step 5), return plan to `relay-2-plan`, or return to stage 1.
5. **Final Constraints (`FC`):** free text; each becomes `FC01`, `FC02`… (e.g., "do not change public API", "no new dependencies").
6. **Return plan:** if the approver wants a different strategy, log guidance as `D-` and return to `relay-2-plan`.
7. **Approver name:** mandatory; never write `04` without it.

### 4. Pre-Write Coherence Checks

Ask a follow-up round ONLY for failed checks:

| Check | If failed |
|---|---|
| AC without approved WRK and not already met by code (P§8) | Require AC waiver (`R-`) or revised decision. |
| Unapproved item (`REJECTED`, `DEFERRED`, `CANCELED`) already has code in `05` | Authorize explicit code reversion in `04` §3, or revise decision. |
| Answer/option contradicts an AC | Flag conflict; require `R-` waiver or different option. |
| Approved item depends on unapproved item | Approve dependency or defer dependent. |
| `before-stage-4` Q still `OPEN` | Answer (`D-`) or accept risk (`R-`). |
| Unconfirmed `ACD` (derived AC) | Confirm (`D-`) or discard (rejecting WRKs that depended solely on it). |

### 5. Amendment Mode

Used when `04` is already approved and scope must adjust before or after implementation:

- **Allowed:** cancel approved item (`CANCELED`), change item decision, waive AC (`R-`), answer `Q-` or accept risk, add/remove `FC`, change priority, or record an AC drift errata (P§8).
- **Not allowed:** new scope (return to stage 1) or unspecified WRK (return to `relay-2-plan`).
- Log every change in `Amendments` and explicitly mark whether it `Requires code?` (newly approved item or authorized reversion).

### 6. Status and Output

- **Status:** `BLOCKED` (returned to `relay-2-plan` or stage 1), `NO_SCOPE` (zero approved items and no `05` exists -> `next_skill: none`), or `COMPLETE` (`next_skill: relay-5-validate` if amendment requires no code, else `relay-4-implement`).
- Set `approved_by` and `approved_at` (system clock).
- Archive prior `04` to `_history/` (P§11).
- **Write order:** `decisions.md`, `04-approved-scope.md` (below), and `00-INDEX.md`.
- **Close:** in `lean` mode with user consent, offer to chain `relay-4-implement` (P§1). Otherwise send the final message (P§13).

## Format of `04-approved-scope.md`

```markdown
<header P§4 + approved_by and approved_at; artifact APPROVED_SCOPE, stage 3>
# APPROVED_SCOPE — <title>

## 1. Approval Summary
Counts by decision, approver, mode (normal or amendment), and next skill.

## 2. Item Decisions
| WRK | Title | Recommendation (03) | Decision | Final Priority | Rationale / Log |
|---|---|---|---|---|---|

## 3. Authorized Scope
Execution order and, for each `APPROVED` WRK, reference to `02-plan.md` §4 plus stage 3 adjustments (`FC`, `D-`).
Sub-items of `SPLIT` items are fully specified here.
Reversions: each unapproved item with existing code in `05`, with explicit authorization to revert those files.
Everything not listed here is out of scope for implementation.

## 4. Final Constraints
| FC | Constraint |
|---|---|

## 5. Applied Decisions and Risks
IDs of `D-` and `R-` that implementation and validation must honor (one line each).

## 6. AC Coverage
| AC | Approved WRKs | Status (covered, already met with evidence, or `WAIVED` with R-) |
|---|---|---|

## 7. Resolved NCs
| NC | Revision of 07 | Resolution | Record (D-/R-) |
|---|---|---|---|

## 8. Amendments (append-only)
| Date | Approver | Change | Rationale | Requires code? |
|---|---|---|---|---|
```
