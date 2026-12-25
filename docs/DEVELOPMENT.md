# NWL starter — development only

This independent starter is not a migration of an existing design and does not contain actual league records. Open `index.html` in a browser after downloading the branch. No build tools, packages, credentials or paid services are required.

## Collaborative workflow
- Coordinate page and feature changes through issues; use feature branches and pull requests.
- Review one another's changes before merging. Do not publish or enable deployment without owner approval.
- Do not add personal data, private league messages, credentials, internal records or unapproved content to this public repository.
- Existing external prototypes are references only; obtain approval before importing assets.

## Proposed next steps
1. Reconcile the design with the approved prototype and accessibility requirements.
2. Specify a data adapter for Sleeper: league configuration, roster mapping, standings and error states. Use synthetic fixtures before live requests.
3. Define keeper rules and historical statistics using commissioner-confirmed requirements; do not invent official records.
4. Independently check mobile layout, keyboard navigation, data ordering, privacy, and portability.

## Acceptance checks (pending browser verification)
- Open the page without external requests; verify stylesheet and script load.
- Test both standings sort choices and tie ordering; check that synthetic labeling is visible.
- Verify layout at 320px and desktop widths; navigate with keyboard.
- Confirm that source contains no real league data, tokens, trackers or external scripts.

The starter is not a production release. The noindex meta tag is not access control.
