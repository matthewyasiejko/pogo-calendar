# Close a milestone

Paste this after you have tested the milestone and are happy with it.

```
I tested the milestone we just built and I approve it. Its number and name are in the prompt I gave you at the start of this session. If you are not sure which milestone this is, ask me before doing anything.

Please:
1. Run the full test suite and the type check once more and report the result.
2. Run the maintenance routine: update docs/milestones.md (status, tag, any deviations), docs/architecture.md if structure, the data model, or a service changed, docs/decisions.md with any new decisions and their reasons, docs/requirements.md if scope changed (move deferred items to "Not yet"), and the "Current state" section of AGENTS.md (last completed milestone, next milestone, known issues, new commands or conventions). Make sure the docs describe the code as it actually is.
3. Commit everything with the message "M{N}: {name}" and create the tag m{N}-done.
4. Push the commit and the tag to GitHub, wait for the deployment to finish, and tell me the address to open so I can confirm the hosted page works. If the deployment fails, tell me what went wrong and fix it in a follow-up commit before we move on.
5. Report the commit hash and confirm the working tree is clean.
Then stop. Do not begin the next milestone.
```

Notes for me:

- Milestone 0 and milestone 6 may have pushed already during the build. Pushing again is fine.
- Next steps: open a fresh agent session, paste the next prompt from this folder.
