# Case Study: Modernizing "Café Grão" with `dev-relay`

This case study documents a real end-to-end execution of `dev-relay` (`protocol: relay/1`) taking a bare, unstyled single-page app ("Café Grão") to a responsive, accessible, dual-theme landing page with interactive icons and automated tests—in **~71 minutes** across **7 stateless sessions** and **1 real rework loop**.

---

## Initial Prompt

> `Run relay-1-discovery: Modernize the UX/UI of this landing page with a more professional visual design and interactive icons, while keeping the current page structure.`

---

## Before &amp; After

| Before (Unstyled Baseline) | After — Light Theme | After — Dark Theme |
| :---: | :---: | :---: |
| ![Before](assets/before.png) | ![After Light](assets/after-light.png) | ![After Dark](assets/after-dark.png) |

---

## Execution at a Glance

| Metric | Result |
| :--- | :--- |
| **Workflow Slug** | `ui-ux-modernization` |
| **Track / Mode** | `new-demand` / `full` (7 WRKs) |
| **Total Duration** | 1h 11m (`14:36` → `15:47`) |
| **Acceptance Criteria** | **9/9 `MET`** (`0 WAIVED`, `0 PARTIAL`) |
| **Work Items** | **7/7 `COMPLIANT`** (`WRK-001`–`WRK-007`) |
| **Rework Loops** | **1** (`relay-5-validate` r1 → `relay-4-implement` r2 → `relay-5-validate` r2) |
| **Final Verdict** | **`APPROVED`** · Recommendation: **`PRODUCTION`** |

> **Notable constraint (`KC01`):** The target project was **not even a Git repository**. `dev-relay` detected this during Stage 1 and automatically switched to manual file-baseline tracking per `P§9`, proving the workflow adapts cleanly to real-world constraints.

---

## Stage-by-Stage Walkthrough

### Stage 1 — `relay-1-discovery` (`14:36`, `COMPLETE`)
Before asking a single question, the agent inspected the codebase and discovered:
* A minimal single-page app with 6 lines of plain CSS and no test runner.
* `public/icons.svg` containing **6 unused, off-brand template symbols** (`bluesky`, `discord`, `github`, `documentation`, `social`, `x`).
* Existing lint and build/typecheck commands.

Through **two focused "grill me" interview rounds**, the agent locked down 10 decisions (`D-01`–`D-10`), froze **9 verbatim Acceptance Criteria (`AC01`–`AC09`)**, defined explicit non-goals (no backend, no new sections, placeholder social `href="#"`), and decomposed the work into **7 traceable `WRK` items**.

### Stage 2 — `relay-2-plan` (`14:46`, `COMPLETE`)
Reading only `01-spec.md` and `decisions.md` in a clean context, the agent:
* Specified all 7 WRKs in dependency order (`WRK-001` → `WRK-007`) with **zero code**.
* Pre-computed a **WCAG 2.1 AA color palette** for both light and dark themes to de-risk contrast upfront.
* Surfaced **`Q-11` (`before-stage-4`)**: whether to prevent a Flash of Incorrect Theme (FOIT) using an inline `&lt;head&gt;` script in `index.html` (Option A) or accept a brief flash after mount (Option B).
* Produced a concise 5-minute `03-decision-sheet.md`.

### Stage 3 — `relay-3-approve` (`14:49`, `COMPLETE` — Human Gate)
The human approver reviewed `03-decision-sheet.md`, approved all 7 WRKs (`WRK-001`–`WRK-007`), resolved `Q-11` as **Option A** (`D-11`, adding `index.html` to `WRK-004`'s authorized scope), and signed off on `04-approved-scope.md`.

### Stage 4 — `relay-4-implement` r1 (`15:27`, `COMPLETE`)
In a fresh context, the agent captured a manual baseline, ran baseline gates, and implemented all 7 WRKs:
* Added the icon library and cleaned `public/icons.svg` (`WRK-001`).
* Applied the coffee palette, Fraunces + Nunito Sans webfonts, and light/dark CSS tokens (`WRK-002`).
* Integrated interactive icons across all content locations (`WRK-003`). When the icon library turned out not to ship brand glyphs, the agent opened **`Q-12`** and recorded the user's choice (`D-12`: generic stand-ins with accurate platform `aria-label`s) instead of silently improvising.
* Built the `localStorage`-persisted theme toggle + FOIT-safe inline script (`WRK-004`), responsive breakpoints (`WRK-005`), focus-visible styles (`WRK-006`), and a minimal automated test setup with a toggle regression test (`WRK-007`).
* All 4 gates passed (`lint`, `typecheck`, `bundle`, `tests: 1/1`).

---

### The Catch — `relay-5-validate` r1 (`15:33`, `REJECTED`)

This is where `dev-relay`'s **mandatory clean-context validation** paid off.

Even though `05-implementation-log.md` reported `9/9 ACs MET` and all 4 automated gates passed, `relay-5-validate` refused to trust the implementation log and independently audited the CSS rules:

* **`NC-01` (`HIGH`, routed to `relay-4`):** The CTA button background (`--color-brand`) and the CTA icon foreground (`color: var(--color-brand)`) resolved to the **exact same color** in both themes (`#6F4518` in light, `#E3B873` in dark) — a **1.00:1 contrast ratio**, rendering the CTA icon invisible and failing `AC06` (`NOT_MET`).
* **`NC-02` (`LOW`, routed to `relay-4`):** Manual verification records (verifier, date, result) were missing for `AC02` (hover/focus interactions) and `AC05` (visual responsive review).

Verdict: **`REJECTED`** · Recommendation: **`REWORK`** · Routed strictly to `relay-4-implement`.

---

### The Rework Loop — `relay-4-implement` r2 (`15:39`) → `relay-5-validate` r2 (`15:47`, `APPROVED`)

1. **`relay-4-implement` r2 (`fix` mode):** Touched **only `src/App.css`** (setting the CTA icon foreground to `var(--color-bg)` on default, hover, and focus), recorded the user's manual checks for `AC02`/`AC05`, and re-ran all 4 gates clean.
2. **`relay-5-validate` r2 (clean context):**
   * Re-ran all 4 quality gates (`PASSED`).
   * Independently recomputed CTA icon contrast: **7.58:1 (light)** and **9.56:1 (dark)** — resolving `NC-01`.
   * Confirmed manual checks directly with the user — resolving `NC-02`.
   * Final result: **9/9 ACs `MET`**, **7/7 WRKs `COMPLIANT`**, **0 open NCs**, **`APPROVED` for `PRODUCTION`**.

---

## Key Takeaways

1. **Clean-context validation catches what self-review misses:** The implementing agent believed `AC06` was met because its token table looked right on paper; the independent validator caught the actual CSS specificity collision (`1.00:1` contrast) immediately.
2. **Surgical rework without context rot:** Fixing `NC-01` required editing a single file (`src/App.css`) in 6 minutes because the non-conformity report pointed to the exact lines and root cause.
3. **Full audit trail:** Every trade-off (`Q-11` FOIT script, `Q-12` icon stand-ins) is permanently documented in `decisions.md`, not buried in a discarded chat window.
