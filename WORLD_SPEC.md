# INSIDE LETTER

- Slug: `hollow-letter-world`
- Template: `WebXR-JP/xrift-test-world`
- Created: `2026-03-17T03:48:24.133Z`
- Blueprint: `../../blueprints/hollow-letter-world.md`

## XRift Metadata

- Title: `INSIDE LETTER`
- Description: `Spawn inside a giant hollow letter maze and unlock hidden routes`

## Concept Snapshot

INSIDE LETTER is a traversal-focused social world where the entire playable area is the inside of one giant hollow character. The first pass targets one letter with strong internal topology (candidate: `A`), not a full word. Players start inside the structure and discover unlock-based shortcuts.

## Build Scope (First Pass)

- Single letter geometry with thick walls and enclosed corridors.
- One guaranteed spawn chamber inside the geometry.
- Three interactable switch nodes that unlock one high-value shortcut.
- One observation cavity at a higher level to reward successful navigation.
- One portal for replay loop from a different entry orientation.

## Practical Implementation Notes (xrift-test-world Scaffold)

- Replace the default box-room walls with custom corridor blocks that trace the letter silhouette.
- Keep collision simple using `RigidBody` cuboids for all v1 walls/floors/ceilings.
- Use `SpawnPoint` in a protected chamber to avoid immediate falls or clipping.
- Use `Interactable` + `useInstanceState` for switch/door synchronization.
- Use `Portal` for quick replay and route-reset behavior.
- Use `TagBoard` in the social pocket to collect route hints from players.
- Use `Mirror` sparingly in the crown cavity to amplify scale perception.

## Spatial Plan

- Zone 1 - Spawn Stem:
Low-pressure starter zone with one visible locked gate and one tutorial prompt.
- Zone 2 - Branch Corridors:
Two branches with different risk profiles (safe/long vs short/tight).
- Zone 3 - Switch Rooms:
Three rooms where players trigger route state changes.
- Zone 4 - Crown Cavity:
High chamber with skylight and social visibility to lower routes.
- Zone 5 - Replay Portal:
Return point that rotates approach angle for second-run optimization.

## Core Loop

1. Spawn inside the stem chamber.
2. Learn route objective from nearby signboard.
3. Clear switch rooms and open shortcut.
4. Reach crown cavity as completion marker.
5. Replay via portal and attempt faster route.

## Test Checklist

- Can new players orient themselves within 30 seconds?
- Are switch states readable and reliable in multiplayer?
- Is there any dead-end that feels unfair instead of challenging?
- Does second-run behavior emerge naturally without extra tutorial text?

## Risks

- Top risk: interior corridors can feel visually repetitive and confusing.
- Secondary risk: collision seams in tight tunnels can trap movement.
- Mitigation: color zoning, landmark lights, and minimum corridor width standards.

## Open Decisions

- Final letter form for v1 (`A`, `R`, or `G`).
- Global vs local state for route unlocks.
- Whether to support timed challenge mode in v1 or defer to v2.
