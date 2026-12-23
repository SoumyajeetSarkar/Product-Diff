# Getting started

Use Node.js 22 or newer and npm. The prototype has no third-party runtime or test packages, database, API keys or environment variables. The original development checks ran on Node.js 24.

## Run locally

```sh
git clone https://github.com/SoumyajeetSarkar/Product-Diff.git
cd Product-Diff
npm test
npm run dev
```

Open [localhost:5173](http://127.0.0.1:5173). The development server binds to loopback. To use another port, run `npm run dev -- --port 5174`. Restart the server after editing source files. There is no hot reload.

Opening index.html directly will not work. The build injects graph data and the page calls a server endpoint.

## Verify the server

In a second terminal, run both requests.

```sh
curl -s http://127.0.0.1:5173/api/order -H 'Content-Type: application/json' -d '{"fault":false}'
curl -s http://127.0.0.1:5173/api/order -H 'Content-Type: application/json' -d '{"fault":true}'
```

Read the two array entries in order, main then PR. Check the charged amounts against the [scenario table](business-logic.md). An empty rows array means the order was never written.

## Verify the interface

- Run both scenarios in Compare. Confirm the totals and the failure branch.
- Switch to Main. The coupon node disappears. Switch to PR #482. The direct order-to-payment edge disappears.
- Pause during replay, select a trace step, inspect a service, then resume.
- Reload the page and select the same scenario. The last trace should be available when browser storage is enabled.
- If a previous run looks stale after a code change, press Place order again. To remove the demo traces, clear the two local storage keys described in [architecture](architecture.md).

## Make a first change

Start with `flow.js`. To test a hypothetical retry screen, add a terminal retry node to the patch and change the coupon failure target. Update the expected outage trace in `flow.test.js`. In `index.html`, add the matching coordinates, path and icon under xy, lines and icons. Confirm that main still completes and neither payment nor order creation occurs on the PR outage path. Keep the graph acyclic.

## Build

`npm run build` writes a Worker-compatible ES module at `dist/server/index.js`. The local server uses the same module. Do not edit generated output. Running the build does not deploy anything.
