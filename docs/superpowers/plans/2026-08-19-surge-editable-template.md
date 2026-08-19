# Editable Surge Subscription Template Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add safe, editable Surge subscription templates to the Remnawave backend and dashboard while preserving current subscriptions.

**Architecture:** Store Surge plaintext in the existing template text field, validate two explicit injection placeholders, and let the existing Surge generator inject sanitized proxy data into the selected template. Extend the dashboard through a local compatibility contract until the upstream published contract includes SURGE.

**Tech Stack:** TypeScript, NestJS, Prisma, Redis cache, React, Mantine, Monaco, Zod, Node test runner, Rspack, Vite.

**Spec:** `docs/superpowers/specs/2026-08-19-surge-editable-template-design.md`

## Global Constraints

- Existing subscription URLs and generated proxy-line semantics must remain unchanged.
- `Default` is idempotently seeded and never overwritten when already present.
- Both injection placeholders are mandatory; proxy lines may appear exactly once.
- Do not patch `node_modules`, publish secrets, compile on production hosts, or change home networking.
- Every repository receives a verified local checkpoint commit and private GitLab push before deployment.

---

### Task 1: Backend Template Rendering Contract

**Files:**

- Create: `src/modules/subscription-template/generators/surge-template.renderer.ts`
- Modify: `src/modules/subscription-template/constants/default-templates.ts`
- Test: `test/surge-editable-template.test.mjs`

**Interfaces:**

- Produces: `validateSurgeTemplate(template: string): boolean`
- Produces: `renderSurgeTemplate(template: string, proxyLines: string[], proxyNames: string[]): string`

- [ ] Write tests requiring the two placeholders, rejecting duplicate proxy-line placeholders, and rendering all proxy lines and names.
- [ ] Run `node --test test/surge-editable-template.test.mjs` and confirm failure because the renderer does not exist.
- [ ] Implement the default template, validation, and deterministic renderer.
- [ ] Re-run the test and confirm it passes.

### Task 2: Backend Persistence And Selection

**Files:**

- Modify: `prisma/seed/seeders/4_seed-subscription-template.ts`
- Modify: `src/modules/subscription-template/subscription-template.service.ts`
- Modify: `src/modules/subscription-template/generators/surge.generator.service.ts`
- Modify: `src/modules/subscription-template/render-templates.service.ts`
- Modify: `libs/contract/constants/errors/errors.ts`
- Test: `test/surge-editable-template.test.mjs`

**Interfaces:**

- Consumes: validated Surge text templates from Task 1.
- Produces: cached raw template lookup and `generateConfig(hosts, overrideTemplateName?)`.

- [ ] Extend tests to require seeding, creation, update validation, cache lookup, and override-template wiring.
- [ ] Run the test and confirm those assertions fail against current source.
- [ ] Add SURGE seeding, text-template handling, specific validation error, cached raw lookup, and selected-template rendering.
- [ ] Run backend focused tests and production build.

### Task 3: Frontend Runtime Contract

**Files:**

- Create: `src/shared/api/compat/surge-subscription-template-contract.ts`
- Modify: `src/shared/api/hooks/subscription-template/subscription-template.query.hooks.ts`
- Modify: `src/shared/api/hooks/subscription-template/subscription-template.mutation.hooks.ts`
- Test: `test/surge-editable-template-ui.test.mjs`

**Interfaces:**

- Produces: `SUBSCRIPTION_TEMPLATE_TYPE_COMPAT`, `TSubscriptionTemplateTypeCompat`, compatible template schemas and inferred types.

- [ ] Write runtime tests proving SURGE list, detail, create, and update payloads parse without weakening existing schemas.
- [ ] Run the test and confirm failure because the compatibility module does not exist.
- [ ] Implement the compatibility schemas and wire all template API hooks to them.
- [ ] Re-run the test and confirm it passes.

### Task 4: Frontend Navigation And Editor

**Files:**

- Modify: `src/app/layouts/dashboard/main-layout/menu-sections/desktop-menu-sections.ts`
- Modify: `src/app/layouts/dashboard/main-layout/menu-sections/mobile-menu-sections.ts`
- Modify: `src/pages/dashboard/templates/**`
- Modify: `src/widgets/dashboard/templates/**`
- Modify: `src/features/dashboard/subscription-templates/**`
- Modify: `src/features/ui/dashboard/templates/**`
- Modify: `src/shared/ui/get-core-logo-from-type.tsx`
- Modify: `src/shared/ui/logos/index.ts`
- Create or restore: `src/shared/ui/logos/surge-logo.tsx`
- Test: `test/surge-editable-template-ui.test.mjs`

**Interfaces:**

- Consumes: compatible template types and schemas from Task 3.
- Produces: desktop/mobile Surge navigation, template grid, plaintext editor, and save/create actions.

- [ ] Add source-level tests for both menus, Surge route handling, plaintext mode, icon selection, and compatible template types.
- [ ] Run the test and confirm the missing UI assertions fail.
- [ ] Implement the UI using existing component patterns and the Surge logo.
- [ ] Run frontend tests, type checking, and production build.

### Task 5: End-To-End Verification And Delivery

**Files:**

- Modify only files required by defects discovered during verification.

**Interfaces:**

- Consumes: completed backend and frontend feature branches.
- Produces: reproducible build artifacts, checkpoint commits/tags, and verified production behavior.

- [ ] Run all focused and existing backend/frontend tests, checks, type checks, and builds.
- [ ] Build production images locally and render a customized Surge configuration through the real backend path.
- [ ] Inspect diffs and tracked files for credentials, private keys, `.env`, databases, caches, and build artifacts.
- [ ] Commit and tag backend/frontend checkpoints, then push branches and tags to the approved private GitLab remotes.
- [ ] Back up production database/configuration, deploy locally built artifacts with rollback protection, and run health checks.
- [ ] Verify the live template menu, fetch/update round trip, response-rule selection, public Surge config structure, proxy count, and real proxy egress.
