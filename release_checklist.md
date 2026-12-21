# Release checklist

## Code

- [ ] All tests pass (Tasks 2, 3 and 4).
- [ ] No console.log left in src/; logger used everywhere.
- [ ] No secrets in Git history (search for "key", "token", "password").

## Product

- [ ] Full journey works on a phone.
- [ ] Every state has a next step: loading, empty, error, success.
- [ ] Text is plain and consistent ("internship", not "listing" in one place and "job" in another).

## Operations

- [ ] /api/health and /api/ready answer 200 on the live URL.
- [ ] Health check path set on the host.
- [ ] Smoke test passes after deploy.
- [ ] You know how to roll back.

## Quality

- [ ] Lighthouse accessibility 95+ on all three pages.
- [ ] No critical or serious axe issues left.
- [ ] Performance budget met or the gap explained.

## Docs

- [ ] README: what, live URL, setup, env vars, seed, test, deploy, decisions, limits.
- [ ] Two-minute walkthrough recorded and linked.
