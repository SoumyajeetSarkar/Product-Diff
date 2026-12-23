# Roadmap

The first milestone proves that a reviewer can follow a changed checkout. Local indexing and HTML comparisons now work on committed revisions. Next steps are better link accuracy and source-level evidence.

| Stage | Work | Acceptance check |
| --- | --- | --- |
| 0 · Sandbox, complete | Paired execution, sparse patch, service inspector, playback and failure mode | Both scenarios match the [business rules](business-logic.md) in tests and in the browser. |
| 1 · Import a real change, partial | Read two authorized TypeScript revisions. Identify routes, UI handlers, fetch calls and server endpoints. Attach source ranges. | A reviewer can follow one button to an API in both revisions and open the relevant code. Unsupported dynamic links are labeled unknown. |
| 2 · Incremental snapshots, partial | Persist baseline records and deltas keyed by repository and commit. Add reverse dependencies and invalidation. | Editing one handler reuses unrelated nodes. Incremental output matches a clean re-index on the same fixture, including deletions and renames. |
| 3 · Runtime evidence | Replay one recorded journey with Playwright and correlate server spans using OpenTelemetry in an isolated test environment. | Both versions use matching fixtures. The map differentiates observed calls, inferred edges and skipped paths. |
| 4 · Product comparison | Add screenshots, aligned layouts and role-specific comparisons. | The reviewer can identify a changed outcome even when both screens look identical. |
| 5 · Team pilot | Add GitHub checks, scoped access, retention controls, cost limits and review feedback. | An authorized team can open a private report for the exact PR revision and remove all retained artifacts. |

## First candidate pilot

Use an authorized course platform repository. Start with read-only inspection of a course preview or access decision using synthetic guest, free and paid identities. Choose two revisions with an understood behavior change. Record expected outcomes before comparing them. Keep source and test artifacts outside this repository. No production payment, enrollment or database writes are needed.

## Near-term maintenance

- Generate paths and layout from graph data. Remove hard-coded coordinates and duplicate basket amounts.
- Validate malformed requests, missing targets and cycles. Version the trace cache by graph revision.
- Add automated browser smoke tests for compare, pause, seek and replay. Check narrow screens and keyboard access.
- Capture time to first useful result, peak memory and cost per PR including repeated pushes. Use [the decision log](decisions.md) to record findings.
