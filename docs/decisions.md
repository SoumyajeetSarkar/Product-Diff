# Product creation and decision log

## 2026-12-23 · Product question

Can a reviewer identify an unintended product change faster by following an interaction than by opening a list of changed files? The proposed workflow starts with the user action, follows the system path and ends at an observable outcome. A future reviewer should be able to drill into source evidence at any step.

## Why this prototype

| Decision | Reason | Revisit when |
| --- | --- | --- |
| Use a single checkout with an outage | A discount shows intended value. An outage exposes an unintended dependency. | A second journey needs shared components. |
| Keep one base and a small patch | Shared nodes can stay in place across views. | Real changes require stable identities across moves and deletes. |
| Execute on the server and replay locally | Repeated inspection requires no repeated payment simulation. | Real traces need concurrent events, clocks and span relationships. |
| Start with JavaScript, SVG and Node | One repository can run without installing packages. | Profiling shows that analysis, storage or rendering needs another implementation. |
| Keep AI out of the example | Totals and control flow can be checked deterministically. | An inferred connection or explanation adds measurable reviewer value. |

## Validation plan

Give engineers the same two changes in a traditional diff and in the map, alternating the order across reviewers. Measure time to correctly explain the discount and outage. Record missed outcomes, false alarms and which evidence they needed. A faster incorrect review is a failure.

## Commercial assumptions to test

Early planning assumed a standard run with 4 vCPUs, 8 GB of memory and two minutes of execution. A rough budget of $0.12 per PR included repeat runs, inference and operational allowances. This is an unmeasured planning assumption for a future managed product. The current sandbox has no model calls or isolated builds.

A candidate team plan of $199 for 250 standard PRs gives $0.796 revenue per included PR at full use. At $0.12 per PR, $169 remains before payment fees, shared infrastructure, support and labor. This is not a profit forecast or a published price. Before committing to pricing, measure build time, reruns, stored artifacts and support effort across small, typical and unusually large PRs.

## How to record future decisions

Append the date, question, evidence, decision, trade-off and condition for revisiting it. Link the relevant PR and tests. Promote confirmed behavior to the business logic document and user-visible changes to the changelog.
