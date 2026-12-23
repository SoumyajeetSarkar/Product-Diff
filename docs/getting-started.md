# Getting started

Install Git and Node.js 22 or newer with npm. Run commands from the Product-Diff clone, even when you are reviewing another project. No package installation is required.

```sh
git clone https://github.com/SoumyajeetSarkar/Product-Diff.git
cd Product-Diff
npm run index
```

## 1. Create the baseline

Enter the path to any local Git checkout. Relative paths start at the tool directory. Paste paths containing spaces without surrounding quotes in the prompt. Press Enter to use the suggested path. Choose a numbered branch or type a ref. The tool lists up to 15 suggestions and also accepts full remote-tracking names such as origin/main, tags and commit IDs.

The output lists the exact commit, JSON index location and a browser link to the baseline HTML. Opening the file works offline.

## 2. Compare changes

```sh
npm run diff
```

Confirm the project and parent branch. For the other revision choose a feature branch, a remote-tracking name, a commit, a GitHub PR number such as #42 or a GitHub PR URL. If only the current branch tip is available, accept the suggested previous-to-current comparison for a quick demo. For diverged branches, choose PR to examine changes since the common ancestor, or tip to compare both snapshots directly.

Numbered PRs require a GitHub remote named origin by default. The prompt asks before fetching. Git uses your existing credentials. The PR head is fetched into the local object database without switching branches. Select the actual PR base yourself. If Git cannot access the remote, choose an already fetched branch. No network is needed for complete local clones and local refs.

Open the printed file path or file URL. Select **Changes** for direct changes and **Impacted** for unchanged files that may depend on them. Search within the active filter. Choose **All** to search the whole project. Choose a file, then a neighboring file or **Follow path**. This highlights a possible dependency path. It does not replay measured events.

## Repeatable commands

Try these immediately in a full clone of this tool. The second example compares the latest commit with its parent.

```sh
npm run index -- --repo . --base main
npm run diff -- --repo . --base HEAD~1 --head HEAD --out ./reports
```

Examples for another checkout, assuming the named refs exist.

```sh
npm run diff -- --repo ../store --base main --head feature/coupons
npm run diff -- --repo ../store --base origin/main --head '#42' --merge-base --remote origin
```

Supplying both refs compares their tips unless --merge-base is set. An explicit PR argument authorizes the Git fetch. Quote #42 to keep the shell from treating it as a comment. A first diff indexes missing commits automatically. Run either command with `-- --help` to review options.

## Files and cleanup

The default location is ~/.product-diff under your home folder. A folder derived from the absolute project path holds versioned JSON indexes, settings and a reports directory. HTML file names include short commit IDs. Repeating a comparison replaces its report. Set PRODUCT_DIFF_HOME to move the whole cache. Use --out to choose a report directory, remembered per project. Delete the cache to forget paths and indexes. Custom output folders must be cleaned separately.

Reports include filenames, Git object IDs, extracted UI text and dependency hints. Keep them private when reviewing private code. Only committed content is compared. For missing branches, fetch them in the target repo first. A shallow clone may lack the parent or merge base. For no changes, inspect the printed commit IDs.

## Optional simulated checkout

The simulator is independent of the generated reports. Start it from the tool folder.

```sh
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
