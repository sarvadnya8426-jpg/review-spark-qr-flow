# Add per-business review modes

## Build
- Keep each business in the existing `keywords` mode by default and add securely stored, language-specific pre-written reviews.
- Let owners choose the mode and see the pre-written review count; only admins can create, edit, or delete those reviews.
- Add an admin editor per business with English, Hindi, and Marathi tabs, while preserving existing admin controls.
- On `/r/:slug`, retain the current keyword experience unchanged and add the translated pre-written flow, copy/open behavior, event logging, reshuffle, and editable custom review.

## Technical approach
- Use an additive database migration with active-business public reads, owner read access for their own review count, and admin-only writes enforced by RLS; preserve existing business records and access rules.
- Continue using the browser database client and existing shared review-page copy/event patterns.
- Add focused tests for review-mode behavior and verify that an ordinary signed-in owner cannot write pre-written reviews.
