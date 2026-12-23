# See what a pull request changes for customers

## Local comparison

Run two [terminal commands](getting-started.md) to make a product map from a Git project and compare a branch or PR. Open the generated HTML directly on your computer. Review changed files, search for detected actions or API paths and explore which callers may be affected. No hosted application or external analysis service is required. These links are inferred from code.

## Optional checkout example

A developer adds coupon support. The checkout page looks almost identical, yet a new service can now prevent an order from completing. Product Diff puts that change on a map that a developer, tester and product manager can review together.

## Three questions for a review

**Where did the experience change?** Start in Compare. The map keeps shared services in the same position, so a new branch is easy to spot. Select Main or PR #482 to isolate one version.

**What happens to this order?** Press Place order. Follow the markers through the services and inspect the amounts at each step. With a valid coupon, the customer saves ¥300. With an outage, the proposed checkout ends without a charge.

**Is that outcome intentional?** Ask a product owner to choose the expected behavior. A tester can then turn the answer into a regression case. For example, should the user be offered a retry or a chance to explicitly accept the full price?

## Who can use it

| Reviewer | Start here |
| --- | --- |
| Engineer | Select Order API and compare its outgoing routes. |
| QA tester | Replay the outage and check that payment and order creation are skipped. |
| Product manager | Compare the final receipt totals and decide what the customer should see on failure. |

## Scope of the checkout example

This is a guided example with one checkout, one sample change and two scenarios. No account, card details or production data are required to run it locally. Recent sample traces stay in your browser. Animation speed is for readability and cannot be used to measure application performance.

The longer-term goal is to keep a map for each repository, highlight only the changes introduced by a pull request and let reviewers trace those changes back to source code and recorded events.
