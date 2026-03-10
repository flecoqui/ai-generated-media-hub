---
description: "Task list for Modern Media Hub Experience implementation"
---

# Tasks: Modern Media Hub Experience

**Input**: Design documents from `/specs/001-build-media-hub/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Playwright end-to-end specs are included per user story to validate navigation and media playback journeys.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and baseline tooling

- [ ] T001 Update Next.js static export and UI/testing dependencies in `package.json`
- [ ] T002 Configure static export output and path aliases in `next.config.mjs`
- [ ] T003 [P] Scaffold feature directories (`app/components/**`, `app/lib/`, `public/content/`, `scripts/deploy/`, `tests/e2e/`) at repository root
- [ ] T004 [P] Create Playwright project configuration supporting desktop/mobile browsers in `tests/e2e/playwright.config.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure required before any user story work begins

**⚠️ CRITICAL**: User story phases cannot start until this phase is complete.

- [ ] T005 Implement hierarchical content loader for `public/content/**/content.json` in `app/lib/content-loader.ts`
- [ ] T006 [P] Compile JSON schema validator using `contracts/content-json-schema.json` in `app/lib/content-validator.ts`
- [ ] T007 Define shared media type guards and helpers in `app/lib/media-types.ts`
- [ ] T008 [P] Build reusable `MediaGrid` component enforcing tile uniformity in `app/components/media-grid/MediaGrid.tsx`
- [ ] T009 [P] Create `IconActionButton` component with blue styling and ARIA labels in `app/components/common/IconActionButton.tsx`
- [ ] T010 Implement `ErrorFallback` component for graceful data failures in `app/components/common/ErrorFallback.tsx`

**Checkpoint**: Content loading, validation, reusable UI primitives, and error handling are in place.

---

## Phase 3: User Story 1 - Navigate Media Library (Priority: P1) 🎯 MVP

**Goal**: Enable visitors to reach any media category via top navigation or burger menu and browse hierarchical folders populated from `content.json`.

**Independent Test**: Launch the Playwright navigation journey to traverse from home into two levels of folders using both top bar and burger menu.

### Tasks

- [ ] T011 [P] [US1] Author navigation journey Playwright spec covering top and burger menus in `tests/e2e/navigation.spec.ts`
- [ ] T012 [US1] Implement home page category grid using `MediaGrid` in `app/page.tsx`
- [ ] T013 [US1] Create dynamic folder route with breadcrumbs and media tiles in `app/(media)/[...slug]/page.tsx`
- [ ] T014 [P] [US1] Build responsive navigation components in `app/components/navigation/TopNavBar.tsx` and `app/components/navigation/BurgerMenu.tsx`
- [ ] T015 [US1] Integrate navigation shell and mobile toggle within `app/layout.tsx`

**Checkpoint**: Users can navigate via top/burger menus and drill into folder hierarchies.

---

## Phase 4: User Story 2 - Photo Browsing (Priority: P2)

**Goal**: Allow users to open photos in full-screen and move through folders using carousel controls.

**Independent Test**: Execute Playwright photo carousel spec to open a folder, view a photo full-screen, and navigate forward/backward through all images.

### Tasks

- [ ] T016 [P] [US2] Add photo carousel Playwright spec validating full-screen transitions in `tests/e2e/photos.spec.ts`
- [ ] T017 [US2] Implement photo collection page with viewer triggers in `app/(media)/photos/[...slug]/page.tsx`
- [ ] T018 [P] [US2] Create `PhotoCard` component with fallback imagery in `app/components/media-grid/PhotoCard.tsx`
- [ ] T019 [US2] Build `PhotoViewer` overlay with carousel controls in `app/components/photos/PhotoViewer.tsx`
- [ ] T020 [P] [US2] Implement reusable carousel state hook in `app/components/photos/usePhotoCarousel.ts`

**Checkpoint**: Photo folders present cards and full-screen carousel navigation works across images.

---

## Phase 5: User Story 3 - Audio Playback (Priority: P3)

**Goal**: Provide audio playback with play/pause/stop/download controls, progress bar, and duration display.

**Independent Test**: Run Playwright audio spec to start a track, exercise controls, confirm progress bar updates, and download the media file.

### Tasks

- [ ] T021 [P] [US3] Add audio playback Playwright spec covering controls and download in `tests/e2e/audio.spec.ts`
- [ ] T022 [P] [US3] Create audio playback controller hook managing progress/duration in `app/components/audio/useAudioController.ts`
- [ ] T023 [US3] Build `AudioPanel` component with icon-only controls in `app/components/audio/AudioPanel.tsx`
- [ ] T024 [US3] Implement audio folder page integrating panels and metadata in `app/(media)/audios/[...slug]/page.tsx`
- [ ] T025 [P] [US3] Create reusable progress bar component for audio sessions in `app/components/audio/AudioProgressBar.tsx`

**Checkpoint**: Audio pages list tracks, controls respond correctly, and progress/duration displays update in real time.

---

## Phase 6: User Story 4 - Video On-Demand Playback (Priority: P4)

**Goal**: Support on-demand video playback with progress tracking, full-screen toggle, and download option.

**Independent Test**: Execute Playwright video spec to play a video, toggle full-screen, pause/stop, and download the file while verifying UI states.

### Tasks

- [ ] T026 [P] [US4] Add video playback Playwright spec validating controls in `tests/e2e/video.spec.ts`
- [ ] T027 [P] [US4] Create video playback controller hook handling buffering/full-screen in `app/components/video/useVideoController.ts`
- [ ] T028 [US4] Implement `VideoPanel` component with icon-only controls in `app/components/video/VideoPanel.tsx`
- [ ] T029 [US4] Implement video collection page with poster tiles and embedded panel in `app/(media)/videos/[...slug]/page.tsx`
- [ ] T030 [P] [US4] Provide full-screen utility helpers for video sessions in `app/components/video/fullscreen.ts`

**Checkpoint**: Video listings and playback meet control, fullscreen, and download requirements.

---

## Phase 7: User Story 5 - Radio Streaming (Priority: P5)

**Goal**: Stream live radio content with play/pause/stop controls and station branding.

**Independent Test**: Run Playwright radio spec to launch a stream, toggle pause/stop, and resume playback without page refresh.

### Tasks

- [ ] T031 [P] [US5] Add radio streaming Playwright spec focusing on live controls in `tests/e2e/radio.spec.ts`
- [ ] T032 [P] [US5] Create radio stream controller hook with buffering handling in `app/components/radio/useRadioController.ts`
- [ ] T033 [US5] Implement `RadioPanel` component with live status indicator in `app/components/radio/RadioPanel.tsx`
- [ ] T034 [US5] Implement radio listing page linking streams and artwork in `app/(media)/radios/[...slug]/page.tsx`

**Checkpoint**: Radio panels render station branding and live controls operate smoothly.

---

## Phase 8: User Story 6 - TV Channel Streaming (Priority: P6)

**Goal**: Deliver live TV streaming with play/pause/stop/full-screen controls and live status visuals.

**Independent Test**: Execute Playwright TV spec to start a live channel, toggle controls, enter/exit full-screen, and confirm live indicator behavior.

### Tasks

- [ ] T035 [P] [US6] Add TV streaming Playwright spec exercising live controls in `tests/e2e/tv.spec.ts`
- [ ] T036 [P] [US6] Create TV stream controller hook handling full-screen/live buffering in `app/components/tv/useTVController.ts`
- [ ] T037 [US6] Implement `TVPanel` component with live badge and fullscreen toggle in `app/components/tv/TVPanel.tsx`
- [ ] T038 [US6] Implement TV channel listing page surfacing panels in `app/(media)/tvchannels/[...slug]/page.tsx`

**Checkpoint**: TV channels stream reliably with live indicators and fullscreen support.

---

## Phase 9: User Story 7 - Cloud Deployment (Priority: P7)

**Goal**: Automate Azure Storage static site deployment using CLI script and supporting Bicep template.

**Independent Test**: Run `./scripts/deploy/deploy.sh --resource-group <rg> --location <region> --storage-account <name>` to provision/update the storage account and upload build artifacts, then load the static endpoint.

### Tasks

- [ ] T039 [P] [US7] Author storage account Bicep template with static website configuration in `scripts/deploy/storage-account.bicep`
- [ ] T040 [US7] Implement deployment script orchestrating build and upload flow in `scripts/deploy/deploy.sh`
- [ ] T041 [US7] Add deployment npm script and documentation updates in `package.json` and `README.TXT`
- [ ] T042 [P] [US7] Extend deployment verification steps in `specs/001-build-media-hub/quickstart.md`

**Checkpoint**: Automated Azure deployment completes with repeatable provisioning and documented verification steps.

---

## Phase 10: User Story 8 - Global Settings & Localization (Priority: P2)

**Goal**: Provide a settings menu that lets users select UI themes (blue, green, grey, orange, purple) and languages (English, French, German, Italian, Spanish, Portuguese, Chinese Traditional, Japanese, Korean, Tamoul, Georgian) with immediate UI updates and persistent preferences.

**Independent Test**: Run Playwright settings spec to open the settings menu, cycle through each theme and language, verify instantaneous UI updates, then reload to confirm restored preferences.

### Tasks

- [ ] T046 [P] [US8] Add settings Playwright spec covering theme/language persistence in `tests/e2e/settings.spec.ts`
- [ ] T047 [US8] Implement global settings provider with persistent storage in `app/components/settings/SettingsProvider.tsx`
- [ ] T048 [US8] Build settings menu UI with theme and language controls in `app/components/settings/SettingsMenu.tsx`
- [ ] T049 [P] [US8] Create translation resource files for supported locales in `app/translations/*.json`
- [ ] T050 [US8] Wire theme tokens and localized strings through shared components in `app/components/**` and `app/globals.css`
- [ ] T051 [P] [US8] Bootstrap saved preferences on load via `app/layout.tsx`

**Checkpoint**: Settings menu toggles theme/language instantly, persists selections, and UI reflects preferences across navigation.

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Accessibility, resilience, and documentation refinements spanning multiple stories.

- [ ] T052 [P] Integrate `ErrorFallback` and loading states across page shells in `app/layout.tsx` and `app/(media)/[...slug]/page.tsx`
- [ ] T053 [P] Document accessibility and keyboard support guidelines in `docs/accessibility.md`
- [ ] T054 Capture quickstart validation results and manual test notes in `specs/001-build-media-hub/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

1. **Setup (Phase 1)** → No prerequisites.
2. **Foundational (Phase 2)** → Depends on Phase 1; blocks all user stories.
3. **User Stories (Phases 3-10)** → Each depends on Foundational completion. Execute in priority order (P1 → P7 → P2 for settings) or in parallel once shared utilities exist.
4. **Polish (Phase 11)** → Begins after targeted user stories are feature-complete.

### User Story Dependencies

- **US1 (Navigation)** → Requires Foundational phase only.
- **US2 (Photo)** → Depends on US1 completion for navigation pathways.
- **US3 (Audio)** → Depends on Foundational; independent of US2 but benefits from navigation (US1).
- **US4 (Video)** → Depends on US1 and Foundational; independent of US2/US3.
- **US5 (Radio)** → Depends on US1 and Foundational; independent of US3/US4.
- **US6 (TV)** → Depends on US1 and Foundational; independent of US3/US5.
- **US7 (Deployment)** → Depends on Foundational; can proceed once build outputs exist (after US1-6 or as soon as MVP is stable).
- **US8 (Settings & Localization)** → Depends on Foundational plus navigation shell (US1) so the settings entry point is present; can run parallel to other media stories once shared providers exist.

### Within Each User Story

1. Write/verify Playwright spec (where marked [P])
2. Implement hooks/controllers
3. Build UI components
4. Integrate components into pages/routes
5. Confirm independent acceptance test passes

---

## Parallel Execution Examples

### User Story 1
- Run T011 (Playwright spec) while T014 (navigation components) progresses.
- Execute T012 (home page) in parallel with T013 (folder route) once MediaGrid is ready.

### User Story 3
- Develop T021 (Playwright spec) concurrently with T022 (audio controller hook).
- Build T023 (AudioPanel) in parallel with T025 (AudioProgressBar) before integrating via T024.

### User Story 7
- Craft T039 (Bicep) while T040 (deployment script) progresses, then finish documentation via T041 and T042.

### User Story 8
- Develop T046 (settings Playwright spec) while the settings provider (T047) is built.
- Build translation resources (T049) in parallel with theming integration tasks (T050) once the provider wiring begins.

---

## Implementation Strategy

### MVP First (User Story 1 Only)
1. Complete Phases 1 and 2 to establish tooling and data loading.
2. Deliver Phase 3 (US1) to unlock navigation and folder browsing.
3. Validate using `tests/e2e/navigation.spec.ts` and manual folder exploration.

### Incremental Delivery
1. Add photo carousel (US2) for media visuals.
2. Layer audio (US3) and video (US4) playback capabilities.
3. Expand to live streaming (US5 & US6).
4. Introduce global settings and localization (US8) to broaden audience reach.
5. Finish with deployment automation (US7) and polish.

### Parallel Team Strategy
- Developer A: Navigation (US1) then Photos (US2).
- Developer B: Audio (US3) then Video (US4).
- Developer C: Radio (US5), TV (US6), and Deployment (US7).
- Developer D: Settings & Localization (US8) integrating theme/language support across shared components.
- Team collaborates on Phase 11 polish items once story deliverables pass acceptance.
