# T04 Incident Model

The canonical incident is a provider timeout after a paid order is persisted as
cancelled but before refund acceptance. A defect incorrectly marks the refund
attempt terminal, so retry processing ignores it. Across conditions the evidence
contains the same order, trace, timeline, provider timeout, and missing completed
refund. Presentation may differ, but facts may not.

