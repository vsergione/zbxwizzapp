# ZbxWizz

A browser-based ETL workbench for the [Zabbix API](https://www.zabbix.com/documentation/current/en/manual/api): import configuration data, transform it in a spreadsheet-like table, enrich rows with extra API calls, and push changes back — or export to CSV.

I built this after one migration too many — export from Zabbix, wrangle in Excel, hand off to a developer, wait for a throwaway script, repeat. ZbxWizz keeps that workflow in one place without locking you into predefined operations. You write the API requests; the tool handles the table, batching, and round trip.

Personal project, used on real deployments. Not a SaaS product — but meant for the bulk updates that do not belong in the Zabbix web UI.

**Website:** [zbxwizz.app](https://zbxwizz.app)

---

## At a glance

| Step | What you do in ZbxWizz |
|------|------------------------|
| **Extract** | Import from Zabbix, CSV, or JavaScript |
| **Transform** | Column expressions with live preview |
| **Enrich** | Pull extra API data per row (optional) |
| **Load** | Push to Zabbix or export CSV |

---

## Install as a Zabbix frontend module (recommended)

Primary target: **Zabbix 7.0 LTS** (also works on **6.4**). Uses the logged-in UI session for API calls — no separate API token.

```bash
npm run package:module
# → dist/zbxwizz-module-<version>.zip
```

1. Unpack and copy the `zbxwizz` folder to `/usr/share/zabbix/modules/` (or `ui/modules/` on some layouts).
2. **Administration → General → Modules → Scan directory** → enable **ZbxWizz**.
3. Open **Data collection → ZbxWizz**.

Details: [Installation guide](docs/installation.md) (requirements, upgrade, uninstall, troubleshooting, supported versions).

Standalone static deploy (copy `static/`, API token) remains supported — see the same guide.

---

## Documentation

**→ [Full documentation](docs/README.md)**

| Guide | |
|-------|---|
| [Installation](docs/installation.md) | Module install (recommended), static copy, local try-out |
| [Getting started](docs/getting-started.md) | First import, transform, and push in 5 steps |
| [User interface](docs/user-interface.md) | Table, filters, sheets, persistence |
| [Import & export](docs/import-export.md) | All import sources and CSV export |
| [Zabbix operations](docs/zabbix-operations.md) | Pull, Push, templates, safety |
| [Transformations](docs/transformations.md) | Expression reference and data model |
| [Examples](docs/examples.md) | Copy-paste recipes |

---

## Packaging

| Command | Output |
|---------|--------|
| `npm run package:module` | Installable Zabbix module folder + zip under `dist/` |
| `npm run release:package` | Standalone `static/` zip under `dist/` |
| `npm run package:all` | Both |

---

## Safety

Push and delete hit the **live Zabbix API** with no undo. Review previews and test on a small row selection first. See [Zabbix operations → Safety](docs/zabbix-operations.md#safety-checklist).

---

## Author

**Sergiu Voicu** · [GitHub](https://github.com/vsergione) · [Issues](https://github.com/vsergione/zbxwizzapp/issues)
