# Scanner_Test_QR

A lightweight web tool to generate and test **multiple QR codes** for scanner validation.

## Features

- Paste multiple QR values (one per line)
- Generate all QRs instantly
- Live single QR viewer with Previous/Next navigation
- Auto-cycle mode to rotate QRs after a chosen interval
- Shuffle order for random scanner testing
- Full-screen viewer mode
- Download current input list as `.txt`
- Download a full data ZIP (`qr-inputs.txt` + QR PNG files)

## How to use

1. Open `index.html` in any modern browser.
2. Enter QR values (one value per line).
3. Click **Generate**.
4. Use:
   - **Start Auto Cycle** for timed switching
   - **Prev/Next** for manual switching
   - **Full Screen Viewer** for testing on large display

## Deploy / upload to website

This is a static tool. Upload these files to your hosting root:

- `index.html`
- `styles.css`
- `app.js`

No backend is required.
