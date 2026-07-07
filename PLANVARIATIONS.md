# Plan Variations

This file records every **deviation from the documented implementation plan** (`docs/implementation-plan/`) that occurs during a code substep. A variation is logged by the orchestrator **only** when a substep could not be completed as planned and the implementation differs from the substep file's Goal/Files/Test plan.

After a variation is logged, a **review sub-agent** updates affected **unstarted** substep files to reflect the new reality, and those doc changes are committed before the next code substep proceeds.

## Format

```
### PV-<NNN> — <substep id> — <short title>
- **Date:** YYYY-MM-DD
- **Substep:** phase-XX/NN-name
- **What changed:** <concrete description of how the implementation differs from the plan>
- **Why:** <reason — tool constraint, unexpected dependency, better approach, etc.>
- **Affected downstream substeps:** <list of unstarted substep ids that need updating>
- **Disposition:** <what the review sub-agent changed in those substep files, and the doc commit hash>
```

## Log

_(No variations yet. Implementation has not started.)_
