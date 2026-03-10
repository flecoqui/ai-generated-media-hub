# Implementation Plan: Modern Media Hub Experience

**Branch**: `001-build-media-hub` | **Date**: 2025-10-17 | **Spec**: specs/001-build-media-hub/spec.md
**Input**: Feature specification from `/specs/001-build-media-hub/spec.md`

## Summary

Deliver a statically-exported Next.js 14 media hub that surfaces photo, audio, video, radio, and TV content from the hierarchical `public/content` dataset, now extended with User Story 8 to add a persistent settings menu for language (11 locales including Chinese Traditional, Japanese, Korean, Tamoul, Georgian) and theme switching (blue, green, grey, orange, purple) that instantly recolors control accents across the UI.

## Technical Context

**Language/Version**: TypeScript 5.x with Next.js 14 (React 18) on Node.js 18 LTS  
**Primary Dependencies**: Next.js app router, Bootstrap 5, React Icons, Playwright, Jest, React Testing Library  
**Storage**: Static JSON and media assets under `public/content` (no runtime database)  
**Testing**: Jest + React Testing Library for units, Playwright for end-to-end regression per user story  
**Target Platform**: Static site export hosted on Azure Storage static website (desktop and mobile browsers)  
**Project Type**: Web single-project repo (Next.js app directory)  
**Performance Goals**: Media playback starts within ~3 seconds (per spec success criteria); maintain responsive 60fps UI interactions  
**Constraints**: Must remain compatible with `output: "export"`, icon-only controls, uniform tile sizing, persistent theme/language preferences  
**Scale/Scope**: Mock dataset of 20 photos, 50 audios (artist/album/tracks), 50 videos (genre/movies), 10 radios, 10 TV channels plus new settings experience

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- The constitution at `.specify/memory/constitution.md` contains only scaffolding without enforceable rules. No additional gates identified. Proceeding while noting that a future constitution update may introduce constraints.

## Project Structure

### Documentation (this feature)

```
specs/001-build-media-hub/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md
```

### Source Code (repository root)

```
app/
├── (media)/
│   ├── [...slug]/
│   ├── audios/[[...slug]]/
│   ├── photos/[[...slug]]/
│   ├── radios/[[...slug]]/
│   ├── tvchannels/[[...slug]]/
│   └── videos/[[...slug]]/
├── components/
├── globals.css
├── layout.tsx
└── page.tsx

content/
└── media/ (source assets)

public/
└── content/ (exported datasets and media)

tests/
└── e2e/

specs/
└── 001-build-media-hub/
```

**Structure Decision**: Single Next.js app-directory project with co-located feature routes and shared components; documentation and specs live under `specs/001-build-media-hub`; Playwright/Jest tests in `tests` per repository convention.

## Complexity Tracking

*No constitution violations identified; table intentionally left blank.*

