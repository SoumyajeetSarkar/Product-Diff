# Business logic

## Rules for local Git reports

The user selects a parent and a target. A direct comparison uses both commit tips. A PR-style comparison replaces the starting snapshot with the common ancestor, so upstream-only work is excluded. The selected parent remains visible in the header.

Added and removed files exist on only one side. Modified files have different Git object IDs at the same path. Impacted files have identical content but depend directly or indirectly on changed files through a recognized link in either version. The tool reports possible effects without assigning a severity or automatically approving a change.

## What the optional checkout sandbox compares

The baseline checkout takes a payment directly after the order API. The sample PR redirects the order API through a coupon service. A new failure path now exists before payment. The UI always compares the same starting basket.

| Scenario | Version | Service sequence after checkout | Charge | Order rows |
| --- | --- | --- | ---: | ---: |
| Valid coupon | Main | Order API → payment → orders → receipt | ¥1,500 | 1 |
| Valid coupon | PR | Order API → coupon → payment → orders → receipt | ¥1,200 | 1 |
| Coupon outage | Main | Order API → payment → orders → receipt | ¥1,500 | 1 |
| Coupon outage | PR | Order API → coupon → checkout error | ¥0 | 0 |

## Rules implemented in flow.js

1. A bowl of ramen costs ¥1,300 and delivery costs ¥200. The simulation starts from a fixed ¥1,500 in integer yen.
2. Only the proposed version visits the coupon node. SAVE20 subtracts a fixed ¥300, equivalent to 20% of this particular basket including delivery. There is no general coupon calculation or code input.
3. Only the JSON boolean `true` selects an outage. This affects the coupon node alone. The coupon records Unavailable, leaves the amount unchanged and takes the error edge.
4. Visiting payment represents a successful simulated charge. Visiting orders appends one row to a request-local array. The current graph never changes the amount after payment.
5. A terminal error can have a ¥1,500 basket value and a ¥0 charge. The amount carried by a trace event represents the basket, not proof of payment.
6. Each run creates new arrays. Replaying the saved timeline has no server side effects. Pressing Place order again starts a new comparison.

## Review rules

The canvas includes every possible edge in the selected graph. A highlighted execution step indicates a visited node. A visible unvisited service is not evidence that it ran. Main and PR are display filters over the paired result. The sample server calculates both every time.

## Decisions still needed

- **Outage recovery.** Should the customer retry, cancel, or explicitly accept the original price? Keep the current stop-before-payment rule until the business owner decides.
- **Discount eligibility.** Define eligible items, delivery fees, rounding, expiry and stacking before supporting variable baskets.
- **Reliability.** Define duplicate submission behavior and recovery when a payment succeeds but the order write fails. Neither condition is modeled yet.
- **Review intent.** Let the PR author describe intended outcomes. Flag mismatches for review without assuming that every changed outcome is a defect.

See the [roadmap](roadmap.md) for engineering work and validation criteria.
