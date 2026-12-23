# Product Diff

**Compare two Git revisions in a standalone HTML product map.** Pick a repository and a parent branch, then compare a feature branch, commit or GitHub PR. Follow a possible path from a UI label to a changed service, inspect its dependencies and see which other files could be affected.

## Start here

Use Node.js 22+, npm and Git. Clone this tool once. You do not need a database, server, API key or npm install.

```sh
git clone https://github.com/SoumyajeetSarkar/Product-Diff.git
cd Product-Diff
npm run index
npm run diff
```

1. **Index** asks for your project's local folder and base branch. Press Enter to accept a suggested value. It creates a cached JSON snapshot and a standalone product map.
2. **Diff** remembers the folder. Select a parent and a comparison branch by number or type their names. A PR number like #42 or a GitHub PR URL also works with a configured Git remote and network access.
3. Open the printed HTML file in your browser. Select a changed file, switch between Before, Compare and After, or follow an inferred path to another file. The report needs no network connection.

Only committed revisions are read. No checkout or target application execution is required. Local and previously fetched branches work offline. The report shows static relationships and UI/API hints. It cannot verify what runs in production. Review generated files before sharing them because they can include internal names and UI text.

See the [terminal walkthrough](docs/getting-started.md) for a first comparison on this repository, automation flags and output locations.

## Optional checkout simulator

A separate sample app demonstrates how runtime comparison could work. Start it with `npm run dev` and open [localhost:5173](http://127.0.0.1:5173).

### Try the example

1. Leave **Compare** and **Valid coupon** selected.
2. Press **Place order**. Follow the two markers from the checkout screen to the order API. The proposed change takes a detour through a coupon service.
3. Select **Coupon service** to see the amount change. The original total is ¥1,500. The proposed total is ¥1,200.
4. Choose **Coupon outage** and press **Place order** again. Main still reaches the receipt. The proposed version stops before payment.

The review question is whether customers should be able to continue at full price when the coupon service is unavailable. The prototype makes that decision visible before a reviewer has to read the code.

### Simulator controls

- Switch among **Main**, **Compare** and **PR #482**. Green marks additions, purple marks a modified node, and a dashed red line marks the previous route.
- Pause an animation, change playback speed or select an execution step to inspect the trace.
- See both the possible routes and the path taken on a particular run.

This sandbox uses a predefined example. PR #482 is fictional. The server runs both flows in memory. It makes no payments and writes no real orders. Automatic GitHub analysis and live distributed tracing are planned.

## Project guide

| Document | What it covers |
| --- | --- |
| [Product overview](docs/product.md) | Customer use cases and boundaries of the demo |
| [Getting started](docs/getting-started.md) | Local setup, tests and a first change |
| [Business logic](docs/business-logic.md) | Rules, execution paths, expected outcomes and open decisions |
| [Testing and releases](docs/delivery.md) | CI checks, delivery artifacts and recovery |
| [Architecture](docs/architecture.md) | Graph format, API contract and proposed incremental indexing |
| [Roadmap](docs/roadmap.md) | Next milestones and acceptance criteria |
| [Decision log](docs/decisions.md) | Why the prototype works this way and what to measure |
| [Changelog](CHANGELOG.md) | Verified progress and known limitations |

[MIT license](LICENSE)
