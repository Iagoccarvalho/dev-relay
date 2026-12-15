# Changelog

All notable changes to `dev-relay` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Brazilian Portuguese README (`README.pt-BR.md`), language selectors, and the initial Café Grão case-study prompt documentation.
- Café Grão UI/UX modernization case study ([`examples/cafe-grao-ui-modernization/`](examples/cafe-grao-ui-modernization/)).
- GitHub Actions workflow to validate all skills on pushes and pull requests to `main`, with manual dispatch support.

## [1.0.0] - 2026-12-10

### Added
- Initial open-source release of `dev-relay` (protocol `relay/1`).
- Shared protocol (`relay-0-protocol`) defining stateless disk-based handoffs, canonical IDs, state vocabulary, scales, git baseline rules, quality gates, and security guardrails.
- Dual-track Stage 1:
  - `relay-1-discovery` (`new-demand` track): codebase-first inspection + interactive "grill me" interview to turn any prompt or issue into frozen, verifiable Acceptance Criteria.
  - `relay-1-audit` (`code-audit` track): evidence-backed review of existing branches, PRs, or diffs against requirements.
- `relay-2-plan`: technical planning without code + 5-minute decision sheet.
- `relay-3-approve`: mandatory human approval gate with scope amendment support.
- `relay-4-implement`: test-first implementation strictly within approved scope, with git baseline tracking and quality gates.
- `relay-5-validate`: clean-context independent validation, AC drift detection, diff-vs-scope audit, and executive summary.
- Zero-dependency validator script (`scripts/validate-skills.mjs`).
