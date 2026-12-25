# Browser extension

Reads the structured data on the page you are viewing and checks it.

## Install

1. Run `npm run build` (copies the shared files into `extension/lib`).
2. Open `chrome://extensions` or `edge://extensions`, turn on Developer mode, choose Load unpacked and pick this folder.

## Permissions

- `activeTab`: access to the current tab only after you click the icon.
- `scripting`: to read that page's HTML.

No browsing history is collected and nothing is sent anywhere.
