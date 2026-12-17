# Release checklist

1. Review permissions, bundled license notices and vendor hashes. Update manifest version, public name and changelog together.
2. Run the checks in CONTRIBUTING.md. Test a clean unpacked installation in Chrome. Use a dummy conversation and confirm the selected answer, full chat, quiz markers and both image layouts.
3. Test image import, page order, rotation, annotations and a downloaded copy of a sample PDF.
4. Run `python scripts/package.py`. It writes a ZIP under dist/ and prints its SHA-256 digest. Extract it and confirm manifest.json is at the ZIP root.
5. After review, create a matching version tag and attach the tested ZIP and digest to a GitHub release. The workflow only creates a build artifact. It does not publish releases.
