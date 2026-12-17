# AI Exporter Pro Max

AI Exporter Pro Max is a Manifest V3 Chrome extension for saving study conversations as PDFs and combining images with existing PDFs. Preview the content before printing, keep figures beside each other or stack them, and annotate a separate copy of your document.

**Version 5.3.0** · [Install](#install) · [हिंदी गाइड](docs/HINDI.md) · [Contribute](CONTRIBUTING.md) · [Privacy](PRIVACY.md)

## Install

1. Download the source ZIP and extract it. Disable any older AI Exporter Pro Max installation.
2. Open `chrome://extensions` in desktop Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the **extension** directory containing `manifest.json`. If using a packaged release, select the extracted directory containing the manifest directly.
4. Reload the chat. Keep the extracted folder on your computer.

No build or API key is required to load the extension.

## Save a conversation

Use **Convert to PDF** beside a detected answer, **Full chat to PDF** for the loaded conversation or the extension popup for **Last answer**, **All answers only**, **Selected text** and **Pick an answer**. Check which messages appear before saving.

Choose **Side by side** or **Stacked**, then select an image size. Use **Print / Save PDF** and select **Save as PDF**. For colored diagrams, enable background graphics. The preview also offers clipboard export.

| Site | Access |
| --- | --- |
| ChatGPT and Claude | Automatic controls on domains listed in the manifest, plus the popup |
| Gemini and other ordinary webpages | Try Selected text from the popup. Automatic detection varies |

## Edit a document

Open **Edit PDF or combine images**. Choose files, move or remove pages, rotate pages, and add pen marks, highlights or text. Save to a new file. Rotation is applied at export.

## Known limits

- Only messages mounted in the page can be captured. Inferred message boundaries may omit text or include extra page elements.
- Site changes, missing fonts, remote images and interactive graphics can affect results. Check the preview and saved PDF.
- Overlays do not securely erase text. The editor does not replace original paragraphs or perform OCR. Keep originals, especially for forms and signed documents.
- Browser test fixtures simulate pages locally. They do not certify compatibility with live services.

## Development

| Path | Purpose |
| --- | --- |
| extension/manifest.json | Permissions, popup and automatic sites |
| extension/scan.js and chat.js | Identify messages and attach controls |
| extension/notes.js | Build the preview, copy and print |
| extension/editor.js | Render PDF pages and save changes |
| tests/ | Synthetic chat, print and editor checks |
| scripts/ | Package and test commands |

See [contribution instructions](CONTRIBUTING.md) and the [release checklist](docs/RELEASING.md). Report sensitive issues through [security reporting](SECURITY.md).

## Licensing

Original AI Exporter Pro Max code is available under the [MIT license](LICENSE). Bundled dependencies retain their [own licenses](extension/THIRD_PARTY_NOTICES.md). AI Exporter Pro Max is independent of the named AI services.
