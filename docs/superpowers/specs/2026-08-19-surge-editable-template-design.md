# Editable Surge Subscription Template Design

## Goal

Make Surge a first-class editable subscription template without changing existing subscription URLs, node generation, response-rule matching, or supported proxy behavior.

## Architecture

Surge templates use the existing `subscription_templates.template_yaml` text column. The content is plain Surge configuration text rather than YAML, but it continues to travel through the existing `encodedTemplateYaml` API field so no schema migration or new public field is required.

The default template contains two explicit placeholders:

- `{{ REMNAWAVE_PROXY_LINES }}` injects generated `[Proxy]` entries.
- `{{ REMNAWAVE_PROXY_NAMES }}` injects the comma-separated proxy names used by policy groups.

The proxy generator remains the only component allowed to render credentials, addresses, ports, TLS parameters, and transport parameters. Templates can arrange Surge sections, general settings, policy groups, and rules, but cannot alter how individual proxy lines are escaped.

## Backend Behavior

- Seed a reserved `Default` SURGE template on every startup, following existing template seeding behavior.
- Permit named SURGE templates to be created and stored in `template_yaml`.
- Treat SURGE as a text template for update validation, encoding, cache invalidation, and lookup.
- Require exactly one proxy-lines placeholder and at least one proxy-names placeholder before accepting an update.
- Render the selected response-rule template, falling back to `Default` through the existing repository lookup.
- Preserve the current behavior of returning an empty subscription when no supported visible proxies exist.
- Keep the default rendered output byte-compatible in structure with the existing generated configuration.

## Frontend Behavior

- Add Surge to desktop and mobile template navigation with the existing official-looking Surge logo asset.
- Show Default and custom Surge templates in the standard template grid.
- Use Monaco plaintext mode so Surge syntax is not incorrectly parsed as YAML.
- Reuse existing save, rename, create, delete, cache refresh, and response-rule template-selection flows.
- Add a focused compatibility contract that accepts SURGE template records even while the published upstream `@remnawave/backend-contract` package does not include SURGE.
- Do not patch `node_modules` or publish a private contract package.

## Safety And Compatibility

- No database migration is required.
- Existing users, hosts, response rules, and subscription links remain unchanged.
- The default seed is idempotent and never overwrites an edited existing Default template.
- Invalid templates are rejected at write time with a specific 400 error.
- Existing generator escaping and protocol filtering remain unchanged.
- Production images are built locally and transferred or pulled; no production host performs compilation.

## Verification

- Backend unit tests cover placeholder validation, rendering, default seeding contract, custom-template selection wiring, and unchanged proxy escaping.
- Frontend tests cover runtime schema acceptance, navigation, plaintext editor selection, icon mapping, and update wiring.
- Full backend/frontend tests, type checks, and production builds must pass.
- Local end-to-end rendering must produce a valid four-section Surge configuration from a customized template.
- Production verification must prove the Surge template appears, can be fetched and updated without content loss, and the public subscription still renders all expected proxies.
