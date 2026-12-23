# Testing and release delivery

The [GitHub Actions workflow](../.github/workflows/ci-cd.yml) runs on pull requests, pushes to main, pushes of tags beginning with v and manual dispatch. Pull request jobs have read-only repository permissions. A newer commit cancels an older run for the same PR.

## Verification

Run `npm run check` from the repository root. CI runs that command on Node.js 22 and 24. There are no packages to install.

- `flow.test.js` checks the graph patch, route sequence, amounts, failure isolation and method handling.
- `worker.test.js` builds the Worker, checks its HTML and script syntax, and exercises repeated requests against the packaged endpoint.
- `cli.test.js` creates a temporary Git fixture, exercises both commands, checks the cache and tests PR fetches against a local remote. CI sets PRODUCT_DIFF_CHROME to run a headless Chrome check of report controls. The checkout simulator browser checks remain manual. Use the checklist in [getting started](getting-started.md) before a release.

The Node 24 job uploads the Worker and license as a tarball alongside a SHA-256 checksum. Download the product-diff-worker artifact from a successful run within 14 days.

## Publish a release

After reviewing a passing main commit, select an unused version. For example, to publish version 0.1.0 from the current commit, run the following commands.

```sh
git tag -a v0.1.0 -m "Checkout sandbox"
git push origin v0.1.0
```

The tag triggers both verification jobs again. Only after both pass can the release job verify the checksum and create a GitHub Release using the built archive. Only that job has contents write permission. It uses the built-in token. No external provider credentials are required.

This pipeline delivers a versioned Worker package. It does not update a live production service. A hosting target, environment and rollout policy remain open decisions. Do not place deployment tokens in source files.

## Recovery

If checks fail, inspect the first failing step and reproduce it using the same Node major version. Fix the issue on a branch and publish a new version. To recover a previous build, download both assets from a known good release and run `sha256sum --check SHA256SUMS` in their directory before extracting the archive.
