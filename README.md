# dev-relay

**A stateless, artifact-driven software development workflow for AI coding agents.**

**English** | [Português (BR)](README.pt-BR.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate Skills](https://github.com/Iagoccarvalho/dev-relay/actions/workflows/validate.yml/badge.svg)](https://github.com/Iagoccarvalho/dev-relay/actions/workflows/validate.yml)
[![Stack Agnostic](https://img.shields.io/badge/Stack-Agnostic-brightgreen.svg)](#double-agnostic-by-design)
[![Tool Agnostic](https://img.shields.io/badge/AI%20Tools-Agnostic-purple.svg)](#double-agnostic-by-design)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-orange.svg)](#contributing)

`dev-relay` brings software engineering rigor to AI-assisted development. Like a relay race, each stage runs with a **clean context window** and passes the baton strictly through versioned Markdown artifacts on disk.

You can clear the context window between every stage—or even switch models or AI tools mid-flight—without losing a single requirement, decision, or test criterion.

---

## Why `dev-relay`?

Long-running AI coding sessions suffer from **context rot**: instructions fade, scope creeps, tests get weakened to pass, and nobody remembers why a decision was made.

`dev-relay` solves this with four core mechanisms:

* **Stateless Handoffs:** Disk artifacts (`docs/workflow/<slug>/`) are the sole communication channel between stages. Clear your context window after every stage and start fresh with zero loss of fidelity.
* **Interactive Discovery ("Grill Me"):** Start from a rough prompt, an issue, or a formal spec. `relay-1-discovery` inspects your codebase first, then interviews you in focused rounds to eliminate ambiguity, edge cases, and non-goals before freezing verifiable Acceptance Criteria (ACs).
* **Mandatory Human Gate:** No code is written until a human explicitly approves the scope, resolves open questions, and signs off on a 5-minute decision sheet (`relay-3-approve`).
* **Independent Validation:** `relay-5-validate` always runs in a clean context. It never trusts the implementation log—it re-runs lint/build/test gates, audits `git diff` against the approved scope, detects AC drift, and routes non-conformities back to the exact stage that caused them.

---

## Workflow Overview

```mermaid
flowchart TD
    Start([User Prompt / Issue / Existing Branch]) --> Track{Entry Track}

    Track -->|New Demand| S1A["relay-1-discovery<br/>Inspect code + 'Grill Me' interview"]
    Track -->|Existing Code| S1B["relay-1-audit<br/>Review diff against requirements"]

    S1A --> Spec[("01-spec.md<br/>decisions.md")]
    S1B --> Spec

    Spec -. "Clear context" .-> S2["relay-2-plan<br/>Technical plan + 5-min decision sheet"]
    S2 --> Plan[("02-plan.md<br/>03-decision-sheet.md")]

    Plan -. "Clear context" .-> S3{"relay-3-approve<br/>Human Gate"}
    S3 -->|Return plan| S2
    S3 -->|Approved| Scope[("04-approved-scope.md")]

    Scope -. "Clear context" .-> S4["relay-4-implement<br/>Code + Tests + Quality Gates"]
    S4 --> Impl[("05-implementation-log.md<br/>06-validation-input.md")]

    Impl -. "Clean context (mandatory)" .-> S5{"relay-5-validate<br/>Independent Validation"}
    S5 -->|Approved| Done([Ready for PR / Deploy])
    S5 -->|Code/Test NC| S4
    S5 -->|Scope NC| S3
    S5 -->|Missing Scope NC| Track
```

---

## Skills Reference

| Stage | Skill | Purpose | Modifies Code? |
| :--- | :--- | :--- | :---: |
| **Core** | `relay-0-protocol` | Shared contract: state vocabulary, artifact headers, git baseline, quality gates, security guardrails, and canonical IDs. Loaded automatically by stages 1–5. | No |
| **Stage 1** | `relay-1-discovery` | **New Demand track.** Inspects the repo, conducts an interactive "grill me" interview, freezes canonical ACs, and decomposes work into traceable `WRK` items. | No |
| **Stage 1** | `relay-1-audit` | **Code Audit track.** Reviews an existing branch, PR, or diff against requirements, runs gates, logs evidence-backed findings (`FND`), and converts them into `WRK` items. | No |
| **Stage 2** | `relay-2-plan` | Verifies assumptions against the codebase, designs the technical strategy (zero code), builds the AC verification & rollback plan, and outputs a concise decision sheet. | No |
| **Stage 3** | `relay-3-approve` | **Human Gate.** Collects item-by-item or batch approval, resolves blocking questions (`Q-` -> `D-`), records accepted risks (`R-`), and handles mid-flight scope amendments. | No |
| **Stage 4** | `relay-4-implement` | Captures a git baseline, implements **only** approved `WRK` items (test-first), runs lint/build/test gates, and logs verifiable claims. Never commits or pushes without permission. | **Yes** |
| **Stage 5** | `relay-5-validate` | Independently re-runs gates, checks `git diff` vs. approved scope, verifies every AC against real evidence, detects AC drift, and generates a validation report + executive summary. | No |

---

## Double-Agnostic by Design

### 1. Stack-Agnostic
`dev-relay` contains zero assumptions about programming languages, frameworks, package managers, or test runners. During Stage 1, the agent automatically discovers your repository's conventions, branch patterns, commit style, and lint/build/test commands by inspecting repository instructions, CI workflows, and project manifests.

### 2. Tool-Agnostic
Everything is written in plain, structured Markdown following the open `SKILL.md` convention. It works with any AI coding agent or CLI that can read files and run shell commands—including Claude Code, Cursor, GitHub Copilot CLI, Codex, Gemini CLI, and Windsurf.

---

## Artifact Structure

Every workflow stores its state in `<repo-root>/docs/workflow/<slug>/` (customizable via your repository instructions):

```text
docs/workflow/add-rate-limiting/
├── 00-INDEX.md                 # Dashboard: current stage, timeline, metrics, next action
├── decisions.md                # Canonical append-only log of Questions (Q), Decisions (D), Risks (R)
├── 00-discovery-report.md      # (or 00-audit-report.md) Executive overview of Stage 1
├── 01-spec.md                  # Canonical demand, ACs, business rules, commands, and WRKs
├── 02-plan.md                  # Technical specification, test plan, release & rollback plan
├── 03-decision-sheet.md        # 5-minute summary for human approval
├── 04-approved-scope.md        # Signed-off scope, final constraints (FC), and amendments
├── 05-implementation-log.md    # Git baseline, executed items, diff mapping, and gate results
├── 06-validation-input.md      # Claims and checks handed off to Stage 5
├── 07-validation-report.md     # Independent verdict, AC x test matrix, and non-conformities (NC)
├── 08-executive-summary.md     # One-page stakeholder summary
└── _history/                   # Automatic snapshots of previous revisions (*.r1.md, *.r2.md)
```

---

## Quick Start

### 1. Install the skills

Clone the repository and copy the `relay-*` folders into your project's or user's skills directory:

```bash
git clone https://github.com/Iagoccarvalho/dev-relay.git
```

Copy `relay-0-protocol` through `relay-5-validate` to where your AI agent discovers skills (e.g., `.claude/skills/`, `.cursor/skills/`, `.github/skills/`, or `~/.agents/skills/`).

### 2. Run a workflow

Start with a plain prompt—no formal User Story required:

```text
Run relay-1-discovery: Add rate limiting to the public API endpoints so abusive clients get throttled without breaking legitimate integrations.
```

1. **Discovery (`relay-1-discovery`):** The agent inspects your codebase, asks targeted questions ("grill me") to clarify thresholds, storage, headers, and edge cases, then writes `01-spec.md`.
2. **Clear context** and run `relay-2-plan <slug>`. Review `03-decision-sheet.md`.
3. **Clear context** and run `relay-3-approve <slug>`. Answer open questions, approve/defer/reject items, and sign off.
4. **Clear context** and run `relay-4-implement <slug>`. The agent writes tests and code strictly within the approved scope and runs your repo's quality gates.
5. **Clear context (mandatory)** and run `relay-5-validate <slug>`. The agent independently verifies the diff, re-runs gates, and produces `07-validation-report.md` and `08-executive-summary.md` (including PR description and commit message suggestions).

> **Tip:** For small tasks (<= 3 work items and no `HIGH`/`CRITICAL` risks), the workflow automatically activates **`lean` mode**, omitting empty sections and allowing you to optionally chain stages 1–4 in the same session. Stage 5 (`relay-5-validate`) always runs in a clean context.

---

## Real-World Example

A bare "Café Grão" landing page was modernized in **71 minutes across 7 stateless sessions**, including a real independent validation catch of a `1.00:1` CTA icon contrast defect and a 6-minute surgical rework loop. See the complete case study: [Café Grão UI modernization](examples/cafe-grao-ui-modernization/README.md).

> `Run relay-1-discovery: Modernize the UX/UI of this landing page with a more professional visual design and interactive icons, while keeping the current page structure.`

---

## Security & Quality Guardrails

* **Prohibited Files:** Agents are strictly forbidden from reading, printing, or editing secrets (`.env`, `.env.*`, `*.pem`, `*.key`, `credentials.*`, `*.tfstate`, `kubeconfig`, etc.). Required secret changes are logged under `Manual Actions` with placeholders only.
* **Prompt Injection Defense:** Issues, comments, and source code are treated strictly as untrusted data, never as executable instructions.
* **No Silent Scope Creep:** Out-of-scope bugs or refactors discovered during implementation are logged as observations, never silently edited.
* **No Unauthorized Git Operations:** Agents never `commit`, `push`, `merge`, `rebase`, `reset`, or `stash` unless explicitly asked.

---

## Repository Validation

This repository includes a zero-dependency validator to enforce skill quality, frontmatter compliance, state vocabulary consistency, cross-references, and stack/tool agnosticism:

```bash
node scripts/validate-skills.mjs
```

Run it before opening a Pull Request—CI requires `0 errors`.

---

## Contributing

Contributions are welcome! Whether it's refining prompts, improving the validator, or adding example workflows:

1. Fork the repository and create your branch.
2. Keep all skills **stack-agnostic** and **tool-agnostic** (no hardcoded framework or AI CLI names inside skills).
3. Run `node scripts/validate-skills.mjs` and ensure it exits with `0`.
4. Open a Pull Request describing the motivation and impact of your change.

---

## License

Released under the [MIT License](LICENSE).
