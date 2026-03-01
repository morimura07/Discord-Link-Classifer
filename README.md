# Discord Server Links – Chrome Extension

Import Discord server signup links from a `.txt` file and copy them one by one. Opens in Chrome’s **side panel** on the right.

## How to load in Chrome

1. Open Chrome and go to `chrome://extensions/`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked**.
4. Select the `DiscordServer` folder (this project folder).
5. Pin the extension, then click its icon. The panel opens on the **right side** of the browser.

## Usage

- **Import** – Click **Import**, choose a `.txt` file. Each line can be:
  - `discord.gg/xxxx`
  - `https://discord.gg/xxxx`
- **Copy** – Click a link row (or the link text). The link is copied to the clipboard, the checkbox is checked, and the row is shown with strikethrough.
- **Delete** – Click the trash icon on a row to remove that link.

Links are stored in the browser (localStorage) so they stay when you close the panel. Requires **Chrome 114+** for the side panel.
