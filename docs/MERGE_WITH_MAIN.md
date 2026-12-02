# Merging with `main`

This page records how `performance-refactoring` was brought up to date with `main` (done 2026-12-02), why the plain merge conflicted, and the rule that keeps it from happening again.

## Rule: always merge pull requests with "Create a merge commit"

**On GitHub, merge every pull request with "Create a merge commit". Do not use "Rebase and merge" or "Squash and merge".**

Both of those write new commits to `main` with new hashes. Git then no longer sees that `main` and the branch share that work: the common base stays old, and the next merge conflicts in every file both sides carry, even when the content is the same. That is what happened here. It applies to PR #2 (`performance-refactoring` into `main`) and to every later one.

## What happened

An earlier dry run (`git merge-tree`) against `origin/main` at `9707949` (the rename of the Stitch mockups) was clean. By the time the branch was pushed, `origin/main` had moved on to `a474d1d`:

| Commits on `origin/main` since `3d3f36f` | What |
|---|---|
| `9707949` | Move the Stitch mockups from `stitch_ecoride_uiux/` to `design/stitch-mockups/` (38 pure renames) |
| 33 commits, `ba628e0` to `70af650` | **Replayed copies** of this branch's commits up to Phase 2E-8, on top of the rename: identical patches (`git cherry`, `git range-diff`), new hashes |
| `e8f48c0` | Move `PHASE_1_REFACTORING_REPORT.md` into `docs/` (already done on this branch, identical file) |
| `1fcc9b2`, `a474d1d` | Point `CLAUDE.md` at the new mockup path, then revert it (no net change) |

All of these are the project owner's own commits or copies of this branch's commits; no other work was involved.

Because of the new hashes, git's common base was still `3d3f36f`, and a plain merge conflicted in 50 files (45 add/add, 5 content). In every one of them, `main`'s version was identical to this branch's own Phase 2E-8 version (`23f4ed9`): `main` had nothing the branch lacked.

## How it was resolved

1. The result was simulated first: `git merge-tree --write-tree -X ours HEAD origin/main` finished without conflicts and differed from the branch by the 38 renames only (tree `a165692`).
2. `git merge --no-ff -X ours origin/main` on `performance-refactoring` (merge commit `eb3db3a`). A rebase was not used: it would have rewritten published history and needed a force push.
3. Proof that nothing was lost or brought back:
   - the merged tree is exactly the simulated one, `a165692`;
   - `git diff -M HEAD^1 HEAD` shows the 38 renames (similarity 100%) and nothing else.
4. The mockup path in [CLAUDE.md](../CLAUDE.md) was updated to `design/stitch-mockups/`.

`-X ours` was right **only** because of the check above (every conflicted file on `main` was an older version of this branch's own file). Do not use it for a merge that contains someone else's changes: resolve those file by file.

## Before pushing, every time

1. Scan the tracked files for secrets (no `.env`, keys or tokens).
2. `git fetch` and look at what moved on `origin/main`. If it holds changes the branch does not have, list them before merging.
3. Run `npm run typecheck`, `npm run lint`, `npm run test:smoke`, `npm run perf`, an Android export, and check the parity golden.
4. Push the working branch only, without force. `main` changes only through a pull request.

## Things to remember

- `.gitattributes` (`* text=auto eol=lf`) makes every checkout use LF, whatever `core.autocrlf` says, so teammates on Windows get the same bytes as the repository.
- The design mockups in `design/stitch-mockups/` are reference material only. No code or test reads them.
