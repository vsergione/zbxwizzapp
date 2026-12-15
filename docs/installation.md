# Installation

ZbxWizz can run as a **native Zabbix frontend module** (recommended) or as a **standalone static app** copied into the web root. There is no database and no server-side runtime beyond the Zabbix UI itself.

All JavaScript and CSS dependencies are bundled under `static/` (and, for the module build, under `assets/app/`). You do not need Node.js or npm on the Zabbix server.

---

## Supported Zabbix versions

| Zabbix | Module (session auth) | Standalone (API token) |
|--------|------------------------|-------------------------|
| **7.0 LTS** | Supported (primary target) | Supported |
| **6.4** | Supported (cookie/session API auth) | Supported |
| **6.0 LTS** | Not supported for session mode | Supported |

The module uses the Zabbix UI `zbx_session` cookie to call `api_jsonrpc.php` (no separate API token). That cookie-based API auth was introduced in Zabbix 6.4. For 6.0, use the standalone copy with an API token.

---

## Option 1 — Native Zabbix frontend module (recommended)

Install into the Zabbix `modules` directory, enable under **Administration → General → Modules**, and open **Data collection → ZbxWizz**. API calls reuse the logged-in user's session and permissions.

### Requirements

- Zabbix frontend **7.0 LTS** (or 6.4+)
- Web server user must be able to read the module files
- A non-guest Zabbix user (Admin works out of the box)

### Build the module package (from source)

```bash
git clone https://github.com/vsergione/zbxwizzapp.git
cd zbxwizzapp
npm run package:module
```

This writes:

- `dist/zbxwizz-module-<version>/` — installable folder
- `dist/zbxwizz-module-<version>.zip` — same contents, GitHub release–friendly

Or download the `zbxwizz-module-*.zip` asset from a [GitHub release](https://github.com/vsergione/zbxwizzapp/releases).

### Install steps

1. Unpack so you have a single folder named `zbxwizz` containing `manifest.json`.

2. Copy it into the Zabbix modules directory:

   ```bash
   # Package / typical paths
   sudo cp -a zbxwizz /usr/share/zabbix/modules/

   # Source / Docker UI layout (if your tree uses ui/modules)
   # sudo cp -a zbxwizz /usr/share/zabbix/ui/modules/
   ```

3. Permissions (readable by the web server):

   ```bash
   sudo find /usr/share/zabbix/modules/zbxwizz -type d -exec chmod 755 {} \;
   sudo find /usr/share/zabbix/modules/zbxwizz -type f -exec chmod 644 {} \;
   ```

4. In the Zabbix UI: **Administration → General → Modules → Scan directory**.

5. Find **ZbxWizz** and click **Disabled** to enable it.

6. Open **Data collection → ZbxWizz**. The workbench loads inside the Zabbix page; the logo should turn bright red when the session API connection succeeds (no token dialog required).

### Upgrade

1. Export your workspace if needed (**Environment → Save**). Request templates live in browser `localStorage`.
2. Replace `/usr/share/zabbix/modules/zbxwizz` with the new module folder (or unzip over it).
3. **Administration → General → Modules → Scan directory** (picks up the new version string).
4. Confirm the module stays **Enabled**, then hard-refresh the browser.

### Uninstall

1. **Administration → General → Modules** → disable **ZbxWizz**.
2. Remove the files: `sudo rm -rf /usr/share/zabbix/modules/zbxwizz`
3. **Scan directory** again so Zabbix drops the missing module from the list.

---

## Option 2 — Static copy on the Zabbix frontend

Serving the `static/` folder from the same web root as the Zabbix UI:

- API calls are **same-origin** — no CORS browser extensions
- Use a **relative API URL** (`api_jsonrpc.php`) plus an **API token**

### Steps

1. Clone or download the repository:

   ```bash
   git clone https://github.com/vsergione/zbxwizzapp.git
   ```

2. Copy the `static/` folder into your Zabbix web root:

   ```bash
   sudo cp -r zbxwizzapp/static /usr/share/zabbix/zbxwizz
   ```

   | Platform | Typical web root |
   |----------|------------------|
   | RHEL / Alma / Rocky (package) | `/usr/share/zabbix/` |
   | Debian / Ubuntu (package) | `/usr/share/zabbix/` |
   | Manual install / Docker | wherever the Zabbix UI is served from |

3. Set permissions:

   ```bash
   sudo find /usr/share/zabbix/zbxwizz -type d -exec chmod 755 {} \;
   sudo find /usr/share/zabbix/zbxwizz -type f -exec chmod 644 {} \;
   ```

4. Open `https://your-zabbix-server/zbxwizz/`

5. Configure the API connection (Zabbix icon, top right):

   | Field | Value |
   |-------|-------|
   | API URL | `api_jsonrpc.php` |
   | Token | from *Users → API tokens* |

   When the connection succeeds, the Zabbix logo turns from pale red to bright red.

### Upgrading (static)

Replace the folder contents with the new version. Before upgrading, export your workspace if you rely on saved data (**Environment → Save**).

---

## Option 3 — Local try-out

Useful for evaluation or offline table work (without live API access).

```bash
git clone https://github.com/vsergione/zbxwizzapp.git
cd zbxwizzapp/static
python3 -m http.server 8080
```

Open `http://localhost:8080/`.

### Limitations when not on the Zabbix frontend

| Issue | Workaround |
|-------|------------|
| Cross-origin API calls | CORS browser extension, or use full API URL with server-side CORS headers |
| Some Zabbix + HTTP/2 setups | Disable HTTP/2 in the browser for that site |
| Opening `file://` directly | Avoid — use a local HTTP server instead |

For day-to-day use against a live Zabbix instance, prefer **Option 1**.

---

## First launch

On first visit (standalone) you will see a disclaimer screen. Click **Red pill** to enter. Your choice is remembered in localStorage. In module mode the disclaimer is skipped after the first acceptance in that browser.

---

## Troubleshooting

**Module does not appear after Scan directory**

- Confirm `manifest.json` is at `modules/zbxwizz/manifest.json` (not nested an extra level)
- Check web-server read permissions on the module tree
- Confirm Zabbix version is 6.4+ / 7.0 for this module package

**Menu item missing after enable**

- Hard-refresh the UI; confirm the module status is **Enabled**
- Sign in as a non-guest user with access to **Data collection**

**Zabbix icon stays pale red (module)**

- You must be logged into the Zabbix UI (session cookie `zbx_session`)
- Open browser developer tools → Network → failed `api_jsonrpc.php` calls
- Check the Zabbix web/PHP error log
- Confirm the iframe URL loads (`modules/zbxwizz/assets/workbench/index.html`)
- Stock Zabbix nginx denies URLs containing `/app/` or `/vendor/`; the packaged module uses `workbench/` and `thirdparty/` for that reason

**Zabbix icon stays pale red (standalone)**

- Check API URL and token
- Open Network tab for failed `api_jsonrpc.php` requests
- Verify the token user has permission for the operations you intend to run

**Blank icons in the toolbar**

- Ensure `assets/vendor/font-awesome/` (or `assets/app/assets/vendor/font-awesome/` in the module) was copied completely, including fonts

**JSONEditor shows broken icons**

- Ensure `assets/css/img/jsoneditor-icons.svg` exists under the app assets path

**404 when opening `/zbxwizz/` (standalone)**

- Confirm files are under the correct web root and the path matches your URL prefix (e.g. `/zabbix/zbxwizz/` if Zabbix is in a subdirectory)
