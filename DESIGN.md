---
version: alpha
name: IRIS Design System
description: Apple-inspired "Academic Finder & Notes" design tokens, materials, and UI engineering conventions for IRIS.
colors:
  bg-canvas: "#f5f5f7"
  bg-sidebar: "#ececee"
  bg-surface: "#ffffff"
  bg-viewer: "#e8e8ed"
  text-primary: "#1d1d1f"
  text-secondary: "#424245"
  text-muted: "#6e6e73"
  text-tertiary: "#86868b"
  accent-primary: "#0071e3"
  accent-primary-hover: "#0077ed"
  status-approved: "#187d29"
  status-warning: "#b25000"
  status-danger: "#c91c13"
typography:
  sans:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', system-ui, sans-serif"
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
rounded:
  sm: "0.5rem"
  md: "0.625rem"
  lg: "1rem"
  full: "9999px"
---

## Overview

IRIS (IUT Repository and Information System) follows an Apple-inspired **Academic Finder & Notes** design language: a macOS source-list sidebar + translucent toolbar on desktop, an iOS Large Title + bottom tab bar on mobile, and a Preview + Inspector layout for reading official university documents.

## Colors

- **Primary Interactive Accent**: Apple System Blue (`#0071e3` light / `#0a84ff` dark) for primary actions, active links, and focus rings.
- **Neutral Surfaces**: Layered Apple system neutrals (`#f5f5f7` canvas, `#ececee` source-list sidebar, `#ffffff` grouped cards, `#e8e8ed` document surround in light mode; `#000000` canvas, `#161618` sidebar, `#1c1c1e` grouped cards, `#0d0d0f` document surround in dark mode).
- **Hairline Borders**: Subtle `rgba(0,0,0,0.08)` in light mode and `rgba(255,255,255,0.1)` in dark mode.
- **Semantic Status**: Green (`#28cd41` / `#30d158` tint) for `APPROVED`, Amber (`#ff9500` / `#ff9f0a` tint) for `PENDING_REVIEW` and upcoming deadlines, Red (`#ff3b30` / `#ff453a` tint) for `REJECTED` and validation errors — always paired with icons and text labels.

## Themes

| Token | Light Mode | Dark Mode |
| --- | --- | --- |
| Canvas | `#f5f5f7` | `#000000` |
| Source-List Sidebar | `#ececee` (85%) | `#161618` (95%) |
| Elevated Surface | `#ffffff` | `#1c1c1e` |
| Document Surround | `#e8e8ed` | `#0d0d0f` |
| Primary Text | `#1d1d1f` | `#f5f5f7` |
| Secondary Text | `#6e6e73` | `#98989d` |
| Primary Accent | `#0071e3` | `#0a84ff` |

## Typography

- Native Apple / system font stack (`-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif`).
- Large page titles use `-0.024em` tracking and `text-balance`; body copy uses `text-pretty`; dates, counts, file sizes, confidence scores, and zoom levels use `tabular-nums`.
- Inputs on touch devices (`@media (pointer: coarse)`) enforce `16px` minimum font size to prevent iOS Safari auto-zoom.

## Layout & Materials

- **Desktop (`lg:`)**: `256px` sticky source-list sidebar (`Library` + `Departments` + `@iut-dhaka.edu` account pill) + sticky translucent top toolbar (`backdrop-blur-xl backdrop-saturate-180`).
- **Mobile (`< lg`)**: Sticky translucent top bar, `viewport-fit=cover` safe-area padding, and fixed translucent bottom tab bar (`Archive`, `Deadlines`, `Upload`).
- **Notice Detail**: `minmax(0,1fr)` Preview-style `DocumentViewer` + `340px` Settings-style grouped `NoticeMetadataSidebar`.

## Iconography & Motion

- **Icons**: Lucide React standardized at `strokeWidth={1.75}` (`2` for primary chevrons/plus/close) across all surfaces.
- **Motion**: `150ms` `cubic-bezier(0.23, 1, 0.32, 1)` transitions, `active:scale-[0.97]` only on action buttons, `220ms` `scale(0.96)` sheet entrance, and full `@media (prefers-reduced-motion: reduce)` support.
