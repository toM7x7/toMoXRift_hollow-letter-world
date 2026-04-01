# Hollow Letter World

Connected XRIFT word world where players spawn inside the structure, unlock route switches, and reach the final crown chamber.

## Current State

- Traversable `X -> R -> I -> F -> T` layout
- Shared route progression with `x / r / f` switches
- Crown and shortcut unlock flow
- Replay portal and in-world social boards

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run typecheck
npm run build
```

## Upload To XRift

```bash
xrift login
xrift upload world
```

## Project Notes

- Design/spec: [WORLD_SPEC.md](./WORLD_SPEC.md)
- Iteration log: [IMPROVEMENT_LOG.md](./IMPROVEMENT_LOG.md)
- XRift config: [xrift.json](./xrift.json)

## GitHub Setup

Create the remote repository first, then attach and push:

```bash
git remote add origin git@github.com:<your-account>/hollow-letter-world.git
git push -u origin main
```

