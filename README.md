# Facebook Bid Manager

Node.js bid tracking and dashboard prototype using Meta webhooks, message parsing, SQLite and CSV export.

**Repository:** `facebook-bid-manager`  
**Technology:** Node.js, JavaScript, Meta webhooks, SQLite, dashboard and CSV export  
**Visibility:** Public  

Integration prototype; requires an authorized Meta app and page configuration.

[Original detailed guide](README.vi.md)

## Key features

- Parse incoming Messenger bid messages.
- Track and display ranked bids in a dashboard.
- Persist history and export CSV; notification integration is documented.

## Project workflow

Authorized webhook event → parse bid → persist/cache ranking → dashboard/export.

## Repository structure

| Path | Purpose |
| --- | --- |
| [`server.js`](server.js) | HTTP service and routes |
| [`bidProcessor.js`](bidProcessor.js) | Bid parsing and processing |
| [`metaAPI.js`](metaAPI.js) | Meta API integration |
| [`database.js`](database.js) | SQLite persistence |
| [`public/`](public/) | Dashboard static assets |
| [`.env.example`](.env.example) | Environment variable template |

## Getting started

Use the GitHub **Code** menu to copy the current clone URL, clone the repository, and open its root folder. Follow the environment and project-specific instructions below.

From the repository root, use an isolated development environment and the commands appropriate for your platform.

```bash
npm install
# Copy .env.example to .env and configure authorized development values.
npm start
```

The dependency manifest has been corrected, and local secrets/dependencies are excluded from future commits. The existing lockfile contains a dependency not listed in the manifest, so regenerate and review the lockfile after dependency installation. The tracked .env has been removed from this documentation branch, but historical commits may still expose old credentials. Review and rotate any previously committed secrets. Existing node_modules require separate reviewed cleanup.

## Verification checklist

Use a mock payload and isolated database, check valid/invalid/duplicate bids and CSV output. Test live webhooks only with approved credentials; do not reuse historical secrets.

These are recommended verification steps, not a claim that this README update executed builds, tests or device integration. Record the environment, inputs and observed results before relying on the project.

## License and attribution

No root-level license file was found during this review. Do not assume permission to redistribute; retain original credits and check licenses in nested projects, external libraries and assets.
