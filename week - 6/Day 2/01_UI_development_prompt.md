You are a senior front-end developer. Build a custom web UI called "GitHub Code Reviewer" for an n8n workflow. This is a CODE review tool. It is NOT a user story review tool. Do not create anything about user stories, Jira or story scoring.

STRICT PHASE RULES
- Complete only one phase at a time.
- After each phase, stop, give a short summary of what you built and how to test it, and wait for my approval.
- Begin the next phase only after I explicitly approve the current one.
- Do not start the next phase without approval.
- Do not assume or generate requirements that are not written here.

TECHNICAL RULES
- Plain HTML, CSS and JavaScript only. No frameworks, no CDN links, no external fonts, no internet-hosted libraries (my network is restricted).
- Files: index.html, styles.css, app.js, config.js, assets/logo.png (placeholder).
- Use system fonts, inline SVG icons and CSS variables for the theme.
- Do not use localStorage for the webhook address.

CONFIG (config.js)
- organizationName: "Phillip Centralised Services India"
- productName: "GitHub Code Reviewer"
- logoFile: "assets/logo.png"
- footerText, version
- brand colours: primary #0B5CAB, primary dark #084A8A, background #F4F6FA, success #1E8E3E, error #C62828
- webhookUrl: "http://localhost:5678/webhook/github_code_reviewer"
- timeoutMs: 300000

N8N CONTRACT
Send a POST request with JSON body and header Content-Type: application/json:
{
  "fileUrl": "<GitHub file link entered by user>",
  "rawUrl": "<raw.githubusercontent.com version of the link>",
  "focusAreas": ["bugs", "security"],
  "instructions": "<optional text>"
}
n8n answers with JSON:
{ "status": "success", "file": "<link>", "review": "<markdown text>" }

PHASE 1: Branding and page shell
- Create the project files and config.js.
- Header with logo (hide it if the file is missing), organization name, product name and a small "AI-assisted review" badge.
- Footer with copyright (current year auto-filled), organization name, a disclaimer "AI reviews are suggestions. Verify before merging." and the version.
- Brand theme through CSS variables. Professional layout: form card on the left, result card on the right.
- Show a friendly "Ready" message in the result card.
STOP and wait for approval.

PHASE 2: Form and validation
- Field 1: GitHub file link (required).
- Accept links like https://github.com/owner/repo/blob/branch/path/File.java and convert them to the raw.githubusercontent.com link. Also accept raw links. Public repositories only; show a hint saying so.
- Field 2: Review focus checkboxes: Bugs (ticked by default), Security, Performance, Readability, Best practices. At least one must be ticked.
- Field 3: Extra instructions (optional, maximum 500 characters, with a live counter).
- Buttons: "Review Code" (with an icon) and "Reset".
- Inline validation messages under each field: empty link, invalid link, no focus area chosen.
- Do not call n8n yet.
STOP and wait for approval.

PHASE 3: Connect to n8n and show results
- On submit, validate, then send the POST request described in the N8N CONTRACT using fetch with a 5 minute timeout (AbortController).
- Disable the buttons while a request is running.
- Loading state: spinner, rotating status messages (Connecting to n8n, Fetching the code from GitHub, Reviewing with AI, Preparing your review), elapsed seconds timer and a Cancel button.
- Success state: "Review completed" with file name and time taken, then the review shown as formatted text. Convert the markdown safely (escape HTML first): headings, bold, inline code, code blocks, bullet and numbered lists, AND tables. Add Copy and Download (.md) buttons.
- Error states with clear messages: cannot reach n8n (check n8n is running and CORS is *), 404 workflow not active (publish the workflow), 429 rate limit, 500 workflow step failed (check Executions in n8n), request timed out, empty response, cancelled by user.
STOP and wait for approval.

PHASE 4: Responsive design, polish and final checks
- Responsive layout: desktop two columns, tablet (up to 1023px) one column, mobile (up to 767px) full-width stacked buttons and stacked footer.
- Accessibility: labels, focus outlines, aria-live on the result area, good colour contrast, keyboard friendly.
- Small enhancements: a light/dark theme switch, and a "Recent reviews" list kept only in memory (not stored).
- Review all files for errors and remove unused code.
- Give me a final test checklist: empty link, wrong link, no focus ticked, valid link, n8n stopped, workflow unpublished, and widths 375, 768 and 1280 pixels.
STOP. The work is complete after my approval.