---
description: "Task list for US7 cloud deployment automation"
---

# Tasks: Cloud Deployment (US7)

**Input**: Design documents from `/specs/007-cloud-deployment/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Execute smoke deployment verifying `$web` upload and endpoint output after implementation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US7)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish workspace scaffolding for deployment tooling.

- [X] T001 Create deployment tooling folder structure (scripts/deploy/, scripts/deploy/lib/, scripts/deploy/templates/) and seed `scripts/deploy/README.md`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core assets required before implementing the user story.

**⚠️ CRITICAL**: Complete before beginning user story work.

- [X] T002 Define Azure Storage static website Bicep template with parameters and outputs in `scripts/deploy/templates/storage-static-website.bicep`.
- [X] T003 [P] Author prerequisite check helper verifying az login, CLI versions, and Node tooling in `scripts/deploy/lib/prerequisites.sh`.
- [X] T004 [P] Implement Azure Storage helper utilities for blob uploads and MIME detection in `scripts/deploy/lib/azure_storage.sh`.

---

## Phase 3: User Story 7 – Deployment on Azure Storage Account (Priority: P7) 🎯 MVP

**Goal**: Provide a bash deployment workflow that provisions the storage account via Bicep, publishes the static export and media assets, and reports the website endpoint.

**Independent Test**: Run `./scripts/deploy/deploy.sh --resource-group <RG> --location <LOC> --storage-account <NAME>` against a test subscription; verify script exits 0, prints the static endpoint, and `az storage blob list --container-name '$web'` shows the uploaded asset set.

### Implementation for User Story 7

- [X] T005 [US7] Implement deployment orchestrator covering build/export, prerequisite checks, Bicep deployment, blob uploads, and endpoint verification in `scripts/deploy/deploy.sh`.
- [X] T006 [P] [US7] Add npm script entry (`deploy:azure`) invoking the orchestrator with pass-through flags in `package.json`.
- [X] T007 [US7] Align CLI contract documentation with final flags and outputs in `specs/007-cloud-deployment/contracts/deployment-cli.openapi.yaml`.
- [X] T008 [US7] Document prerequisites, parameters, and verification workflow for the deploy script in `README.TXT`.
- [X] T009 [US7] Sync deployment instructions with final behavior in `specs/007-cloud-deployment/quickstart.md`.

**Checkpoint**: Deployment script executes end-to-end, provisioning and uploading assets while producing the expected verification output.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Hardening and supporting assets shared across environments.

- [X] T010 Enhance operator troubleshooting and cleanup guidance in `scripts/deploy/README.md`.
- [X] T011 [P] Provide CI-friendly environment example documenting dry-run usage in `scripts/deploy/examples/dry-run.md`.

---

## Dependencies & Execution Order

### Phase Dependencies
- **Setup (Phase 1)** → prerequisite for Foundational and subsequent phases.
- **Foundational (Phase 2)** → must complete before User Story 7 tasks begin.
- **User Story 7 (Phase 3)** → depends on foundational scripts and templates.
- **Polish (Phase 4)** → begins after User Story 7 achieves MVP status.

### User Story Dependencies
- **US7** depends on Foundational assets; no other story dependencies.

### Within User Story 7
- Implement orchestrator (T005) before documenting npm entry (T006) and docs (T008, T009).
- Contract alignment (T007) should occur after finalizing CLI behavior.

---

## Parallel Opportunities
- Foundational helpers (T003, T004) can progress in parallel once folder scaffolding exists.
- After T005 finalizes CLI behavior, npm wiring (T006) and documentation updates (T008, T009) can run concurrently.
- Polish tasks (T010, T011) can run simultaneously once MVP is validated, as they touch separate files.

---

## Implementation Strategy

### MVP First
1. Complete Phase 1 (T001) and Phase 2 (T002–T004) to unlock deployment work.
2. Build the orchestrator (T005) and validate against acceptance criteria.
3. Wire npm entry (T006) to simplify operator usage.
4. Update contract and docs (T007–T009) once script behavior is stable.

### Incremental Delivery
- Deliver MVP after T005 with manual invocation; subsequent tasks add convenience and documentation.
- Polish tasks (T010–T011) enhance usability without blocking deployment capability.

### Parallel Team Strategy
- Assign helper script work (T003–T004) in parallel to accelerate Phase 2 completion.
- Post-MVP, one contributor can focus on documentation (T008–T009) while another handles polish artifacts (T010–T011).
