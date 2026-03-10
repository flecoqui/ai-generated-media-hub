````markdown
# Research Log: Modern Media Hub Experience

## Findings

- **Decision**: Adopt Next.js 14 static export with the app directory for site generation
  - **Rationale**: Supports static generation of all pages from local JSON, aligns with requirement for static site hosting on Azure Storage, and provides built-in image optimization and routing for responsive layouts
  - **Alternatives considered**: Gatsby (longer build times for frequent asset updates), raw React SPA with custom routing (would require additional tooling for static export and routing conventions)

- **Decision**: Use Bootstrap 5 utility classes with custom CSS variables for blue, icon-focused UI
  - **Rationale**: Bootstrap delivers responsive grid and layout primitives out of the box, reducing custom CSS while allowing simple theming for color consistency and icon button styling
  - **Alternatives considered**: Tailwind CSS (increases build-time configuration overhead and conflicts with requirement to stick to Bootstrap), bespoke CSS (slower to iterate and harder to keep consistent across components)

- **Decision**: Render media using native HTML5 `<audio>` and `<video>` elements with custom control layers
  - **Rationale**: Native media elements guarantee codec support (H.264/H.265, AAC, etc.), expose progress and duration events needed for UI requirements, and allow replacing default controls with icon-only buttons accessible via ARIA labels
  - **Alternatives considered**: Third-party players like Video.js or Plyr (heavier bundles and conflicting styling requirements), WebAssembly-based players (overkill for provided formats)

- **Decision**: Load folder data via incremental static regeneration that reads `content.json` files from `public/content`
  - **Rationale**: Ensures static pages stay in sync with mock data without a runtime backend, and allows redeploying with updated JSON to refresh the tree structure
  - **Alternatives considered**: Client-side fetch to `/content` JSON (would delay rendering and reduce SEO), runtime API routes (contradicts static-site requirement)

- **Decision**: Implement testing split between Jest/React Testing Library for component logic and Playwright for media playback flows
  - **Rationale**: Unit tests guard data parsing and UI state, while Playwright validates full navigation, carousel behavior, and media controls across desktop/mobile viewports like end users
  - **Alternatives considered**: Cypress-only testing (less efficient for unit-level assertions), no automated testing (fails success criteria and quality expectations)

- **Decision**: Package Azure deployment via Bash script invoking `az` CLI with supporting Bicep template
  - **Rationale**: Aligns with requirement for three parameters, ensures idempotent provisioning, and scales to CI/CD integration while keeping infrastructure as code
  - **Alternatives considered**: Manual portal deployment (error-prone and non-repeatable), ARM templates without script (harder for developers to execute with consistent parameters)
````
