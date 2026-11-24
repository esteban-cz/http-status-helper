<div align="center">
<table>
<tbody>
<td align="center">
<br>
<sub>
  
  [![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg?style=for-the-badge)](https://choosealicense.com/licenses/gpl-3.0/)&nbsp;&nbsp;&nbsp;
  ![Maintenance](https://img.shields.io/maintenance/yes/2026?style=for-the-badge)&nbsp;&nbsp;&nbsp;
  ![Extension Version](https://img.shields.io/github/package-json/v/esteban-cz/http-status-helper/main?style=for-the-badge&label=Version)&nbsp;&nbsp;&nbsp;
  ![GitHub last commit](https://img.shields.io/github/last-commit/esteban-cz/http-status-helper?style=for-the-badge)
  
</sub><br><br>
</td>
</tbody>
</table>
</div>

<br>

<div align="center">
  <p style="margin: 0 0 12px 0; font-size: 2.75rem;"><u><b>HTTP Status Helper</b></u></p>
  <img src="https://github.com/esteban-cz/http-status-helper/blob/main/assets/images/icon.png?raw=true" width="100" height="100" alt="HTTP Status Helper logo">
</div>

## Features

- Hover over a code such as `404` to see its name, a short explanation, and a documentation link.
- Run **HTTP Status: Search Codes** in the Command Palette. Search by number, name, or keyword, then insert the code, copy it, or open its documentation.
- Search familiar names such as **Unprocessable Entity** to find **422 Unprocessable Content**.

The catalog uses the [IANA HTTP Status Code Registry](https://www.iana.org/assignments/http-status-codes/) and links to [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status) or the relevant specification. The entry for `104` is marked as an IETF draft.

## Commands

| Command | Action |
| --- | --- |
| `HTTP Status: Search Codes` | Look up a code and choose what to do with it. |
| `HTTP Status: Insert Code` | Insert the numeric code at each cursor or replace the selected text. |
| `HTTP Status: Copy Code` | Copy the numeric code to the clipboard. |
| `HTTP Status: Open Docs` | Open the documentation for a code. |

## Status Code Sidebar

Open **HTTP Status Helper** from the Activity Bar to browse the catalog in numeric order. Use the search button to look up a code, select a row to open its documentation, or use the row’s insert and copy buttons.

## Settings

- `httpStatus.hover.enabledFiletypes`:
  - default: `["*"]` (enabled for all files)
  - supports language IDs like `javascript`, `typescript`
  - supports file extensions like `.js` or `ts`

---

## Release Notes

## v1.1.0

- Added searchable lookup and a clipboard action to the Command Palette and sidebar.
- Made **Insert Code** searchable in a single step.
- Added historical search names, refreshed documentation links, and added the draft `104` status.

## v1.0.2

- Added an Activity Bar view with all HTTP status codes sorted numerically
- Added sidebar actions to open documentation and insert a selected code
- Added status code 425 and updated renamed status code titles

## v1.0.1

- Added `httpStatus.hover.enabledFiletypes`

## v1.0.0

- Initial commit
- Created status code hover info
- Created inserting status codes command
