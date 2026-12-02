# IRIS — Permanent Frontend Design Philosophy & UI Engineering Standards

This repository implements **IRIS (IUT Repository and Information System)** for the Islamic University of Technology (IUT). The **IRIS Engineering Specification & Project Playbook** is the single source of truth for system architecture, API contracts, data models, and team ownership boundaries.

---

## 1. Design Philosophy

IRIS should feel like a calm, precise, Apple-inspired institutional software product (**Academic Finder & Notes** direction documented in `DESIGN.md`) — guided by Apple Human Interface Guidelines, modern web platform standards, and disciplined frontend engineering rather than generic SaaS templates.

### Core Principles
1. **Clarity over decoration**: Every element must earn its place. Establish strong visual hierarchy, avoid nested cards, decorative gradients, and gratuitous glassmorphism.
2. **Typography as a design tool**: Maintain a consistent type scale, intentional weights, readable line lengths, `text-balance` on headings, `text-pretty` on body text, and `tabular-nums` for dates, counts, and confidence scores.
3. **Systematic spacing & alignment**: Use consistent spacing tokens, predictable padding, and clean alignment across all screens.
4. **Restrained surfaces & materials**: Use subtle surface contrast and purposeful borders/shadows. Use translucency (`backdrop-filter`) only for functional floating chrome, never stacked translucent layers.
5. **Purposeful motion**: Animate only to explain transitions, show spatial relationships, or confirm feedback (`transform` and `opacity` only, `< 200–300ms`, `ease-out` for entrances/exits). Never animate keyboard-initiated or high-frequency actions. Always respect `prefers-reduced-motion`.
6. **Intentional interaction states**: Every interactive control must handle hover, `:active` press feedback (`scale(0.97)`), visible `:focus-visible` rings, disabled, loading (skeletons), empty, error, and success states.
7. **Mobile-first from 360px**: Adapt layouts for touch (adequate tap targets, safe-area awareness, logical content priority) rather than shrinking desktop layouts.
8. **Accessibility built-in**: Semantic HTML, ARIA attributes, keyboard navigation, `aria-live="polite"` for dynamic feedback, and status/deadline indicators that never rely on color alone.
9. **Intentional Light & Dark themes**: Design surface hierarchy, contrast, borders, and document preview surroundings intentionally for both themes.

---

## 2. Global Agent Skills (Do Not Copy Into Repo)

Global UI/design skills live on the developer's machine at `~/.gemini/antigravity/skills/` (never copy skill files into this repository). Always read the relevant `SKILL.md` before applying a skill, and select the smallest useful set (1–3 skills max):

| Task / Situation | Relevant Global Skills |
| --- | --- |
| Skill selection / routing | `ui-skills-root` |
| Designing a new screen | `prototype`, `apple-design`, `emil-design-eng` |
| Implementing polished UI / fixing spacing & type | `baseline-ui`, `emil-design-eng` |
| Reviewing an existing screen | `improve-ui`, `apple-design` |
| Adding or coordinating animations | `animate`, `choreograph` |
| Gestures & drag/sheet interactions | `gestures`, `apple-design` |
| Reviewing or optimizing animation performance | `review-animations`, `animation-performance`, `fixing-motion-performance` |
| Mobile web interaction audit | `mobile-native` |
| Stress-testing edge cases & long content | `break-ui`, `fix-layout-shift` |
| Accessibility audit & fixes | `fixing-accessibility` |
| Documenting design tokens | `create-design-md` |
| Choosing UI libraries | `pick-ui-library` |

---

## 3. Permanent Frontend Workflow

For every frontend screen or component task:
1. **Understand**: Inspect existing components, data models, API contracts, and pick 1–3 matching skills.
2. **Design reasoning**: Identify the user job, primary action, visual hierarchy, mobile adaptation, and accessibility needs.
3. **Implement**: Reuse existing React + Vite + Tailwind CSS + Lucide React + Axios patterns and design tokens.
4. **Design review**: Audit with `improve-ui`, `baseline-ui`, and `apple-design`.
5. **Stress-test**: Test long titles, missing metadata, empty states, 360px mobile width, and keyboard navigation (`break-ui`, `mobile-native`).
6. **Verify**: Run `npm run lint` and `npm run build` (and browser/unit checks where applicable) before reporting completion.
7. **Learn**: Internalize repeated design corrections without overfitting temporary preferences.

---

## 4. Strict Engineering Guardrails

- **Ownership**: Frontend work stays inside `frontend/`. Never modify `backend/` files during frontend tasks.
- **API & Data Contracts**: Never invent API endpoints, rename backend schema fields, or fake persistence when a backend endpoint does not exist.
- **Dependencies**: Do not upgrade, downgrade, or add packages without explicit justification and approval.
- **Continuity**: Preserve working Week 5 (Notice Archive, search, department filters), Week 6 (Upload Notice modal, validation, preview), and Notice Detail / Document Viewer functionality.

