# Machine Maintenance Digital Logbook

**Machine Maintenance Digital Logbook** is a portable local-first workspace for equipment assets, inspections, maintenance tasks, faults, notes, configurable measurements, image attachment metadata, timeline history, filters, and report exports.

> **Safety and data boundary:** A logbook does not authorize machine operation or maintenance. Follow approved procedures and qualified-personnel requirements. The app stores only selected photo **metadata**—name, image MIME type, size, date, and note—not image bytes. The bundled records are clearly labeled simulated training data.

| Layer | Local behavior |
|---|---|
| Asset registry | Uses unique asset IDs, machine details, statuses, locations, and notes. |
| Measurement configuration | Lets each asset define custom keys, labels, units, and optional min/max validation. The demo includes voltage, current, temperature, vibration, runtime, and pressure. |
| History | Stores inspection, maintenance, fault, and note entries chronologically with filterable status/type. |
| Attachments | Captures browser-local photo metadata only; no binary photo storage or upload. |
| Reports | Exports versioned JSON, flattened CSV history, and a local summary HTML file. |

## Local Linux and Windows use

Install **Node.js 22+** and pnpm. This is a portable local application, not a hosted service or native installer, and has no public website URL.

| Task | Linux / macOS shell | Windows PowerShell or Command Prompt |
|---|---|---|
| Generate safe simulated demo | `./run-local.sh demo --out reports/demo` | `run-local.cmd demo --out reports\demo` |
| Serve local logbook | `./run-local.sh serve reports/demo --port=4071` | `run-local.cmd serve reports\demo --port=4071` |

The report server binds only to `127.0.0.1`; open the printed URL on the same computer. Browser edits remain in the tab until you export JSON deliberately.

## Validation

```bash
pnpm install
pnpm test
pnpm check
pnpm demo
```

Tests cover asset/record CRUD, measurement validation, chronological sorting, report generation, and image attachment metadata.

## License

MIT.

## Live Render Demo

A responsive, synthetic/demo report is available at [https://machine-logbook-a949.onrender.com](https://machine-logbook-a949.onrender.com). The hosted view is read-only and preserves the repository's documented local-first boundaries.

<!-- render-live-url:https://machine-logbook-a949.onrender.com -->

<!-- clear-use-guide -->
## Clear use guide

### Install

Use Node.js 22 or newer, clone this repository, and install its dependencies:

```bash
git clone https://github.com/nandurpm/machine-logbook.git
cd machine-logbook
pnpm install
```

### Open it locally

Start the local web/report server:

```bash
pnpm start
```

Then open the URL printed by the terminal. The production report hosts use http://localhost:4080 unless a different PORT value is set. To choose another port, use PORT=5050 pnpm start on Linux/macOS or set PORT=5050 && pnpm start in Windows Command Prompt.


### Use the hosted version

**Live URL:** [https://machine-logbook-a949.onrender.com](https://machine-logbook-a949.onrender.com)

The hosted version is a browser-friendly report or application view. It runs on Render’s free tier, so the first request after inactivity can take longer while the instance starts.

### Windows and Linux

The same Node.js commands work in Windows PowerShell, Windows Command Prompt, and a Linux terminal. Use the platform-specific port command above only when you need a non-default local port.

### Important scope

This project follows its existing local-first and read-only boundaries. Demo/report content is generated or supplied through the documented local workflow; a hosted page does not provide hidden access to your device, private files, hardware, accounts, or network.

## Project structure

| Path | Responsibility |
|---|---|
| [`notes/`](notes/README.md) | Contains design verification notes and screenshots that support maintainers but are not loaded by the application at runtime. |
| [`src/`](src/README.md) | Contains the production implementation of Machine Maintenance Digital Logbook: command handling, domain rules, storage, reports, and local serving as applicable. |
| [`tests/`](tests/README.md) | Contains automated regression tests for Machine Maintenance Digital Logbook's public behavior and important safety constraints. |

Important root files include `package.json` for supported commands, `run-local.sh` and `run-local.cmd` where present for platform launchers, and this README as the primary developer entry point.

## Documentation map

- [`notes/README.md`](notes/README.md) — Contains design verification notes and screenshots that support maintainers but are not loaded by the application at runtime.
- [`src/README.md`](src/README.md) — Contains the production implementation of Machine Maintenance Digital Logbook: command handling, domain rules, storage, reports, and local serving as applicable.
- [`tests/README.md`](tests/README.md) — Contains automated regression tests for Machine Maintenance Digital Logbook's public behavior and important safety constraints.

