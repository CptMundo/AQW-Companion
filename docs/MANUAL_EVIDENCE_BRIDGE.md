# Manual Evidence Bridge V1/V2
Manual class submissions are pinned to the current Class Data Engine request ID and fingerprint, exact source, date and provenance. Reuses E2/E3 scope and observation IDs; duplicate, conflicting, stale, unsupported and unreviewed claims cannot be applied. Each batch accepts up to 100 observations. Existing recipe/category rules unchanged.
The candidate overlay only fills missing exact-identity skill profiles and editorial role labels; no cross-variant copying, rank claims, artwork download, live transport or publishing. Skill icons remain absent until separately cleared. Artwork requests are review-only until rights and exact identity are established. No credentials, scraping or gameplay automation.
Pilot: Warrior (Class), https://aqwwiki.wikidot.com/warrior-class, consulted 2026-12-12, source attribution CC BY-SA 3.0 unless otherwise stated; original factual summaries, no image reuse. Assistant documentary review authorizes isolated validation only, not publication. Seven skill/passive entries and one editorial Tank label. The candidate is written under review_output only, with per-field before/after, full unchanged unrelated class rows and skills, rollback and zero production changes. This branch includes the Warrior profile for owner review. CI reconstructs it from the empty baseline and requires byte-identical output. Replay counts are historical, not new additions.
Run node scripts/manual_evidence_bridge.cjs --test and node scripts/manual_evidence_bridge.cjs review_output/manual-evidence. Artifact is not a deployed file. After inspection, adapt candidate into a separate PR, re-run exact-head release CI, obtain owner merge approval. Next: artwork rights review, durable evidence intake and Quality Center/publisher integration.

## Independent batch review

Keep the Warrior pilot unchanged. In data/class_evidence_batches.json, pending accepts an ordered array of manifests. The original single manifest and null still work. To add a second batch, wrap the existing object in an array and append the new manifest. Preserve its predecessor's contents. Use [] for an empty queue.

Each manifest has schema 1, a unique lowercase id (letters, digits and hyphens, 1–64 characters), expectedCandidates, submissions and reviews. Use current class-evidence.json requests. Each batch contains 1–100 observations, all requiring valid reviews. The integrated and pending arrays together hold up to 100 manifests plus the separate pilot. A repeated request or a stale, unreviewed or conflicting observation blocks the combined candidate.

Run the following commands from the repository root using fresh output directories.

    node scripts/manual_evidence_bridge.cjs --test
    node scripts/manual_evidence_bridge.cjs review_output/all
    node scripts/manual_evidence_bridge.cjs review_output/one --only endgame-20261212

The default CI run validates every pending batch in order. The last command isolates a single id on the tracked baseline and excludes every other pending batch. Its result cannot certify the remaining queue. The report records per-batch counts, hashes and individual changes. The Quality Center lists pending ids and field counts. The publisher validates the hash chain and limits separately for each batch. The class handoff is advisory only.

To withdraw an unintegrated batch, remove its manifest and replay the entire queue. For a separately approved integration PR, append only the selected manifests to integrated in review order, remove them from pending, and use the exact matching candidate for js/class-index.js. For one batch use the isolated output. For the whole queue use the combined output. Re-run CI, verify the remaining queue and revert ledger and runtime together for rollback. No automatic publication.
