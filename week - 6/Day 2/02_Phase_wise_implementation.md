# Phase-wise Implementation

## Phase 1: Branding and Page Shell

Built the initial branded application shell with a professional two-column layout and a friendly ready state.

- Added the organization name, product name, AI-assisted review badge, logo, footer, copyright year, disclaimer, and version.
- Added CSS variables for the configured brand colours and a responsive desktop/tablet/mobile layout.
- Added the placeholder logo with automatic hiding when the image is unavailable.
- Added initial JavaScript for branding and footer values.
- No n8n request or form interaction was implemented in this phase.

**Files changed**

- `index.html`
- `styles.css`
- `app.js`
- `config.js`
- `assets/logo.png`

## Phase 2: Form and Validation

Built the complete review form and local validation flow without connecting to n8n.

- Added the required GitHub file-link field with support for GitHub blob and raw links.
- Added automatic conversion from GitHub blob links to `raw.githubusercontent.com` links.
- Added Bugs, Security, Performance, Readability, and Best practices focus checkboxes.
- Added default Bugs selection and validation requiring at least one focus area.
- Added optional instructions with a live 500-character limit counter.
- Added inline validation messages, keyboard focus handling, Review Code, and Reset actions.

**Files changed**

- `index.html`
- `styles.css`
- `app.js`

## Phase 3: Connect to n8n and Show Results

Connected the validated form to the configured n8n webhook and added the complete request/result lifecycle.

- Sent the required JSON payload with `Content-Type: application/json`.
- Added a five-minute `AbortController` timeout and request cancellation.
- Added loading status messages, a spinner, elapsed-time timer, and disabled buttons during requests.
- Added clear errors for unavailable n8n, inactive workflow, rate limits, workflow failures, timeout, empty/invalid responses, and cancellation.
- Added safe markdown rendering for headings, bold text, inline code, code blocks, bullet/numbered lists, and tables.
- Added Copy and `.md` Download actions with a review summary and elapsed time.

**Files changed**

- `index.html`
- `styles.css`
- `app.js`

## Phase 4: Responsive Design, Polish, and Final Checks

Completed responsive polish, accessibility enhancements, and final application checks.

- Added desktop, tablet, mobile, and narrow-mobile layouts.
- Added keyboard-friendly focus outlines, accessible labels, and live result updates.
- Added a light/dark theme switch.
- Added a five-item in-memory Recent reviews list that resets on page refresh.
- Removed unused Phase 2 data attributes and verified there are no external libraries, CDN links, or persistent storage dependencies.
- Verified JavaScript syntax, configuration values, required markup, CSS structure, and the safe markdown renderer.

**Files changed**

- `index.html`
- `styles.css`
- `app.js`