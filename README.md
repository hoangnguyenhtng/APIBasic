# Facebook Bid Manager

Node.js bid tracking and dashboard prototype using Meta webhooks, message parsing, SQLite and CSV export.

Integration prototype; requires an authorized Meta app and page configuration.

[Original detailed guide](README.vi.md)

## Key features

- Parse incoming Messenger bid messages.
- Track and display ranked bids in a dashboard.
- Persist history and export CSV; notification integration is documented.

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

From the repository root, use an isolated development environment and the commands appropriate for your platform.

```bash
npm install
# Copy .env.example to .env and configure authorized development values.
npm start
```

This PR fixes invalid JSON caused by a trailing comma in package.json, and excludes local secrets/dependencies from future commits. The existing lockfile contains a dependency not listed in the manifest, so regenerate and review the lockfile after dependency installation. A tracked .env is removed from the proposed branch, not from Git history. Existing node_modules require separate reviewed cleanup.

## Validation and maintenance

The README describes the existing files and documentation. Runtime behavior, dependencies and deployment readiness need to be verified in the target environment before relying on this project.
