# Improvement Log

- World: `hollow-letter-world`
- Started: `2026-03-17T03:48:24.134Z`
- Template: `WebXR-JP/xrift-test-world`

## Current Hypothesis

- The main hook is:
Navigating the inside of one iconic letter is memorable enough to carry replay if route states change traversal efficiency.
- The biggest current risk is:
Players may get disoriented in similar-looking tunnels and drop before reaching the crown cavity.
- The next proof point is:
A 5-player test where at least 3 players clear all switches and reach the crown cavity in one session.

## Iterations

| Date | Change | Result | Next Step |
| --- | --- | --- | --- |
| 2026-03-17 | Initial scaffold | Pending | Replace default room with letter-interior blockout |
| 2026-03-17 | Defined v1 concept and route-gate loop | Planned | Implement spawn chamber, 3 switches, and 1 unlock shortcut |

## Findings

- Single-shape worlds can still feel large if vertical reveal moments are staged.
- Shared route state should be explicit; hidden state changes create confusion in multiplayer.

## Backlog

- [ ] Block out letter interior with simple collision-safe cuboids
- [ ] Add SpawnPoint-safe chamber with clear first objective sign
- [ ] Implement 3 `Interactable` switches with `useInstanceState`
- [ ] Add shortcut gate that opens after all switches are active
- [ ] Add crown cavity visual landmark and one social TagBoard
- [ ] Add replay Portal with alternate approach angle
- [ ] Run first multiplayer navigation test and capture confusion points
