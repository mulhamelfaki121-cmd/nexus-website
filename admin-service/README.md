# NEXUS admin service

Password-only admin for the NEXUS website: lists `downloads/`, uploads a file to the
repository, sets the product page each file appears on, deletes files.

The GitHub token is read only from the environment (`GITHUB_TOKEN`); nothing in this
folder or in the browser holds a credential.

Environment:
- `GITHUB_TOKEN` — fine-grained token, Contents read and write on `mulhamelfaki121-cmd/nexus-website`
- `ADMIN_PASSWORD` — the password that opens the panel (compared with scrypt, never stored in a page)
- optional `GH_OWNER`, `GH_REPO`, `GH_BRANCH`

Run: `node server.js` (listens on `$PORT`). Setup notes at `/setup`.
