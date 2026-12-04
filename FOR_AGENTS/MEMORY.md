# MEMORY.md

Agent memory layout. In this repository, agents keep durable cross-session
memory in **`goal-diary/`** (the agent work diary, appended after every
completed unit of work). There is no `FOR_AGENTS/memory/` mailbox tree.

## Durable notes

- `goal-diary/`: dated entries recording what was done, how, and why.
  Search it (grep over all fields) before re-deriving past decisions.

## Ad-hoc coordination

For orchestration-style multi-agent work, use plain directories under
`FOR_AGENTS/memory/` (create if needed):

- `FOR_AGENTS/memory/main/`: main-agent inbox and goals notes.
- `FOR_AGENTS/memory/subagent/`: subagent inbox and task notes.
- `FOR_AGENTS/memory/temp/`: compacted memory, filetree snapshots, issue reports.
