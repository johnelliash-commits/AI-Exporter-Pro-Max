<p align="center">
  <img src="extension/icons/icon256.png" alt="AI Exporter Pro Max logo" width="104" height="104">
</p>
<h1 align="center">AI Exporter Pro Max</h1>
<p align="center"><strong>Turn AI conversations into study notes you can print, annotate and keep.</strong></p>
<p align="center">Desktop Chrome · Manifest V3 · MIT license · No API key required</p>

<p align="center">
  <a href="https://github.com/johnelliash-commits/AI-Exporter-Pro-Max/archive/refs/heads/main.zip"><img src="docs/assets/download.svg" width="305" alt="Download for Chrome – current source ZIP"></a>
</p>
<p align="center">
  <a href="#install">Installation</a> ·
  <a href="docs/HINDI.md">हिंदी गाइड</a> ·
  <a href="https://github.com/johnelliash-commits/AI-Exporter-Pro-Max/releases/download/v5.3.0/AI-Exporter-Pro-Max-GitHub-5.3.0.zip">v5.3.0 release ZIP</a> ·
  <a href="PRIVACY.md">Privacy</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

## What you can do

| Task | Tools |
| --- | --- |
| Save a conversation | Export one reply, all loaded answers, a selection or the full chat. |
| Prepare a study sheet | Preview equations, quiz markers, tables and flow diagrams. Switch between side-by-side and stacked figures. |
| Assemble a PDF | Combine pictures and PDFs, reorder pages, add text, highlight or draw. |

## Install

1. [Download the latest source ZIP](https://github.com/johnelliash-commits/AI-Exporter-Pro-Max/archive/refs/heads/main.zip) and extract it. Disable older copies first.
2. In desktop Chrome, open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked**. Open the extracted project and select **extension**, the folder containing `manifest.json`.
4. Pin the extension and refresh the chat tab. Keep the extracted folder in place.

The download button tracks the current main branch. The versioned release link preserves the original 5.3.0 source package. Both use the **extension** subfolder. No build step is required.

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
