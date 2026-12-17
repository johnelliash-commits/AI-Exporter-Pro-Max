# Contributing

Start with a small reproducible example. Use made-up conversations and diagrams. Keep private chats, exported PDFs, account identifiers, credentials and browser profiles out of commits and issues.

## Local checks

Use Node.js 22.12 or newer and Python 3.11 or 3.12. Run these commands from the repository root in a virtual environment.

```sh
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
python scripts/package.py
python scripts/test.py
```

On a Linux host without browser libraries, Playwright also supports `python -m playwright install --with-deps chromium`. To use a compatible local Chromium executable, set AI_EXPORTER_PRO_MAX_CHROMIUM to its absolute path. Browser tests use local HTML and synthetic media. Test dependencies are separate from the extension.

## Pull requests

1. Create a branch and explain how to reproduce the problem.
2. Keep changes focused. Add a regression fixture where practical. Include Hindi and English content when changing text layout.
3. Run both scripts. Manually load extension/ in Chrome when changing permissions, popup behavior or content scripts.
4. Describe what you verified and any remaining gaps. Include only synthetic or redacted screenshots.
5. Update the changelog and privacy documentation if behavior changes. Contributions must be compatible with the project license.

For vendor updates, fetch the official npm archives linked in the notices. Verify the distribution files, review license changes, replace the bundled assets, update vendor.sha256 and run all checks.
