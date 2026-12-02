# Merging with `main` (plan, not yet done)

GitHub is on hold: nothing below has been fetched, merged or pushed. This page records what is known from the references already on disk and the steps to follow when work resumes.

## Where things stand (local references, checked 2026-12-02)

| Reference | Commit |
|---|---|
| local `main` | `3d3f36f` Add logout feature with confirmation modal |
| `origin/main` (as last fetched) | `9707949` Move Stitch design mockups into design/stitch-mockups |
| `performance-refactoring` (this branch) | 65 commits ahead of `main` |
| `origin/performance-refactoring` (as last fetched) | `23f4ed9` (Phase 2E-8): the later commits are not pushed |

`origin/main` is one commit ahead of local `main`: **38 pure renames** (similarity 100%) from `stitch_ecoride_uiux/` to `design/stitch-mockups/`, and nothing else. This branch changes none of the files under `stitch_ecoride_uiux/`.

## Dry run (read-only)

`git merge-tree --write-tree HEAD origin/main` was run against the commits on disk. It changes no branch, working file or remote (it only adds a few objects under `.git`).

- **Result: a clean merge, exit code 0, no conflicts.**
- The merged tree differs from this branch by exactly the 38 renames (`R100`). No `stitch_ecoride_uiux/` file is left and 38 files are under `design/stitch-mockups/`.
- Nothing else is needed for the merge itself. One line of text must follow it: [CLAUDE.md](../CLAUDE.md) still says `stitch_ecoride_uiux/<screen>/` (the Design reference bullet) and must say `design/stitch-mockups/<screen>/`.

## Steps when GitHub resumes

1. **Scan the tracked files for secrets** (no `.env`, keys or tokens). The last scan was clean; repeat it because the branch changed.
2. **`git fetch`** (read-only) and look at what moved on `origin/main` since `9707949`. If it moved further, repeat the dry run before going on.
3. On `performance-refactoring`, **`git merge origin/main`** (a merge, not a rebase, because the branch was already pushed once and a rebase would rewrite published history). Expect no conflicts and 38 renames in `git status`.
4. **Fix the path in `CLAUDE.md`** (above) and commit it with the merge or right after.
5. **Verify the merged result**: `npx jest --clearCache`, then `npm run typecheck`, `npm run lint`, `npm run test:smoke` (2 workers), `npm run perf`, an Android export, and the parity golden hash.
6. **Push `performance-refactoring` only**, as a fast-forward of what is on `origin`.
7. `main` stays untouched. Opening a pull request and merging into `main` are the team's decision and are not part of this plan.

## Things to remember

- `.gitattributes` (`* text=auto eol=lf`) makes every checkout use LF, whatever `core.autocrlf` says, so teammates on Windows get the same bytes as the repository.
- The design mockups are reference material only. No code or test reads them (the hygiene tests scan `src`, `__tests__`, `docs`, `perf` and the root config files).
