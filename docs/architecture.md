# Architecture

## Local product maps

The two CLI commands use only Node built-ins and the local Git executable. The source indexer and report renderer are separate from the optional Worker sandbox.

- **Index** resolves a ref to a full commit ID, enumerates its Git tree and reads selected blobs in batches. A versioned JSON snapshot stores filenames, blob IDs and extracted hints. The baseline HTML uses the same renderer as the comparison.
- **Compare** loads cached snapshots when available. It reuses matching source blobs from the baseline while parsing a new target. It recomputes dependency links for the whole snapshot because unchanged imports may resolve differently. Each cached commit still stores a full metadata snapshot.
- **Report** embeds the comparison data, CSS and browser code into one file. The dependency view uses direct neighbors. A bounded search looks for one possible path to nearby UI or request hints. No target code runs.

### Scope and limitations

The inventory includes tracked files of every type. Extraction covers common JavaScript, TypeScript, HTML, Vue and Svelte files up to 1 MiB, excluding selected generated and dependency folders. Heuristics recognize literal relative imports, common @/ aliases, selected Next.js API routes, basic router calls, UI labels, handlers, table names and literal request paths. Comments and strings can produce false positives. Computed paths, some framework conventions and custom aliases can leave gaps. The analysis has no proof that a handler calls a given endpoint.

Changed paths are compared by Git object ID. Mode-only edits are omitted and renames appear as removal plus addition. Unchanged dependents are found by walking reverse edges from both revisions. Counts are file counts. Paths with no detected links may still be affected.

## Optional checkout sandbox

```mermaid
flowchart TD
  G["flow.js · base and patch"] --> B["build.js"]
  H["index.html · canvas and controls"] --> B
  B --> W["Worker module"]
  W --> U["Browser · rendered map"]
  U -->|POST /api/order| A["Worker · paired runner"]
  A --> M["Baseline execution"]
  A --> P["Patched execution"]
  M --> T["Trace pair"]
  P --> T
  T --> R["Browser · replay and inspect"]
  R --> L["Local trace cache"]
```

The base and patch live in versioned source. Each node is keyed by a stable string ID and stores a tuple containing a label, detail, optional success target and optional failure target. The PR graph uses a shallow overlay. Unchanged nodes share their definitions. The patch can add or replace nodes. Removing a route currently requires replacing its source tuple. Node deletion is unsupported.

For example, main has the edge order-pay. The patch replaces the order tuple and adds coupon and error nodes. The resulting graph loses order-pay and gains order-coupon, coupon-pay and coupon-error. The canvas uses the union in Compare mode. Geometry is hand-authored. Moving dots follow SVG paths using the browser animation clock.

## API

Send `POST /api/order` with a JSON object such as `{"fault":true}`. The response is an array containing the main result followed by the PR result. Each result has this shape.

```ts
type OrderResult = {
  trace: Array<{
    id: string
    before: number
    total: number
    status: 'OK' | 'Unavailable'
  }>
  rows: Array<{ total: number }>
  charged: number
}
```

Other methods on this endpoint return 405. The server assumes well-formed JSON. The local development adapter is for trusted inputs. No external services are called. Both paths run to completion before animation begins. Sequence position drives playback, so concurrent markers do not indicate measured simultaneity.

The browser stores the most recent pair for each scenario in localStorage under `checkout0` and `checkout1`. The cache is optional and has no revision identifier. Only sample data belongs here. A changed graph can invalidate an older trace.

## Target design for repository analysis

| Concern | Proposed design |
| --- | --- |
| Baseline | Index a specific repository and commit into an immutable snapshot. Include analyzer version and configuration fingerprint. |
| Pull request | Compare merge base to head. Store additions, replacements and deletion markers. Reuse content addressed records for unchanged nodes. |
| Impact selection | Walk inverse dependencies from changed symbols to entry points and recorded journeys. Expand scope for shared configuration or uncertain matches. |
| Evidence | Keep observed traces, static references and inferred relationships distinct. Attach file paths, commit IDs and source ranges when available. |
| Replay | Compare equivalent fixtures, flags, identities and viewport sizes. Show blocked and untested states. Never infer latency from animation speed. |
| Merge | Verify the actual merge commit before promoting a snapshot. Recompute affected records after a rebase. Periodically compare incremental results with a clean build. |
| Isolation | Keep each repository and organization separate. Use disposable test environments and synthetic data. Remove secrets and personal data before retaining any trace. |

The prototype has no hosted repository ingestion, worker queue, persistent graph database, live distributed tracing or tenant model. The data above describes the proposed evolution.
