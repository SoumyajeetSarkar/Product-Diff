# Product Diff

**Follow a user action through two versions of a product and see where the results change.**

Product Diff is a working checkout prototype for engineers, QA testers and product managers. One map shows the existing path and the changes proposed by a sample pull request. Run both versions with the same input, pause at a service, and inspect what happened to the order.

## Try it in a minute

1. [Run the app locally](docs/getting-started.md). Leave **Compare** and **Valid coupon** selected.
2. Press **Place order**. Follow the two markers from the checkout screen to the order API. The proposed change takes a detour through a coupon service.
3. Select **Coupon service** to see the amount change. The original total is ¥1,500. The proposed total is ¥1,200.
4. Choose **Coupon outage** and press **Place order** again. Main still reaches the receipt. The proposed version stops before payment.

The review question is whether customers should be able to continue at full price when the coupon service is unavailable. The prototype makes that decision visible before a reviewer has to read the code.

## What you can try today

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
