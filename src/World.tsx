import { Text } from '@react-three/drei'
import { RigidBody } from '@react-three/rapier'
import {
  EntryLogBoard,
  Interactable,
  Mirror,
  SpawnPoint,
  TagBoard,
  useInstanceState,
  useTeleport,
} from '@xrift/world-components'
import { useEffect } from 'react'

export interface WorldProps {
  position?: [number, number, number]
  scale?: number
}

type SwitchKey = 'x' | 'r' | 'f'

interface RouteState {
  switches: Record<SwitchKey, boolean>
  crownOpen: boolean
  returnShortcutOpen: boolean
}

interface SolidBoxProps {
  position: [number, number, number]
  size: [number, number, number]
  color: string
  rotation?: [number, number, number]
}

interface RoomShellProps {
  centerX: number
  accentColor: string
  label: string
  scale: number
}

interface SwitchPedestalProps {
  switchKey: SwitchKey
  label: string
  position: [number, number, number]
  color: string
  routeState: RouteState
  setRouteState: (state: RouteState | ((prevState: RouteState) => RouteState)) => void
}

interface TeleportPadProps {
  position: [number, number, number]
  destination: [number, number, number]
  label: string
  color: string
  enabled?: boolean
  yaw?: number
}

const INITIAL_ROUTE_STATE: RouteState = {
  switches: { x: false, r: false, f: false },
  crownOpen: false,
  returnShortcutOpen: false,
}

const LETTER_CENTERS: Record<'X' | 'R' | 'I' | 'F' | 'T', number> = {
  X: -36,
  R: -18,
  I: 0,
  F: 18,
  T: 36,
}

const LETTER_COLORS: Record<'X' | 'R' | 'I' | 'F' | 'T', string> = {
  X: '#f43f5e',
  R: '#3b82f6',
  I: '#22c55e',
  F: '#f97316',
  T: '#a855f7',
}

const TAGS = [
  { id: 'switch-x', label: 'X Switch', color: '#f43f5e' },
  { id: 'switch-r', label: 'R Switch', color: '#3b82f6' },
  { id: 'switch-f', label: 'F Switch', color: '#f97316' },
  { id: 'crown-room', label: 'Crown Room', color: '#a855f7' },
  { id: 'shortcut', label: 'Shortcut', color: '#06b6d4' },
]

const SolidBox = ({ position, size, color, rotation = [0, 0, 0] }: SolidBoxProps) => (
  <RigidBody type="fixed" colliders="cuboid">
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.65} metalness={0.15} />
    </mesh>
  </RigidBody>
)

const RoomShell = ({ centerX, accentColor, label, scale }: RoomShellProps) => {
  const roomWidth = 14 * scale
  const roomDepth = 12 * scale
  const roomHeight = 5 * scale
  const wallThickness = 1 * scale
  const doorGap = 4 * scale
  const sideSegmentDepth = (roomDepth - doorGap) / 2

  return (
    <group position={[centerX, 0, 0]}>
      <SolidBox
        position={[0, roomHeight + 0.25 * scale, 0]}
        size={[roomWidth, 0.5 * scale, roomDepth]}
        color="#111827"
      />
      <SolidBox
        position={[0, roomHeight / 2, roomDepth / 2]}
        size={[roomWidth, roomHeight, wallThickness]}
        color={accentColor}
      />
      <SolidBox
        position={[0, roomHeight / 2, -roomDepth / 2]}
        size={[roomWidth, roomHeight, wallThickness]}
        color={accentColor}
      />
      <SolidBox
        position={[-roomWidth / 2, roomHeight / 2, roomDepth / 4 + doorGap / 4]}
        size={[wallThickness, roomHeight, sideSegmentDepth]}
        color={accentColor}
      />
      <SolidBox
        position={[-roomWidth / 2, roomHeight / 2, -roomDepth / 4 - doorGap / 4]}
        size={[wallThickness, roomHeight, sideSegmentDepth]}
        color={accentColor}
      />
      <SolidBox
        position={[roomWidth / 2, roomHeight / 2, roomDepth / 4 + doorGap / 4]}
        size={[wallThickness, roomHeight, sideSegmentDepth]}
        color={accentColor}
      />
      <SolidBox
        position={[roomWidth / 2, roomHeight / 2, -roomDepth / 4 - doorGap / 4]}
        size={[wallThickness, roomHeight, sideSegmentDepth]}
        color={accentColor}
      />
      <Text position={[0, roomHeight + 1.3 * scale, 0]} fontSize={0.9 * scale} color={accentColor} anchorX="center">
        {label}
      </Text>
    </group>
  )
}

const SwitchPedestal = ({
  switchKey,
  label,
  position,
  color,
  routeState,
  setRouteState,
}: SwitchPedestalProps) => {
  const active = routeState.switches[switchKey]

  return (
    <group position={position}>
      <Interactable
        id={`route-switch-${switchKey}`}
        enabled={!active}
        interactionText={active ? `${label} already active` : `Activate ${label}`}
        onInteract={() => {
          setRouteState((prevState) => {
            if (prevState.switches[switchKey]) return prevState

            const nextSwitches = {
              ...prevState.switches,
              [switchKey]: true,
            }
            const allOn = nextSwitches.x && nextSwitches.r && nextSwitches.f

            return {
              ...prevState,
              switches: nextSwitches,
              crownOpen: prevState.crownOpen || allOn,
              returnShortcutOpen: prevState.returnShortcutOpen || allOn,
            }
          })
        }}
      >
        <RigidBody type="fixed" colliders="cuboid">
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.4, 1.2, 1.4]} />
            <meshStandardMaterial color={active ? '#22c55e' : color} emissive={active ? '#14532d' : '#111827'} />
          </mesh>
        </RigidBody>
      </Interactable>
      <Text position={[0, 1.2, 0]} fontSize={0.32} color="white" anchorX="center">
        {active ? `${label}: ON` : label}
      </Text>
    </group>
  )
}

const TeleportPad = ({
  position,
  destination,
  label,
  color,
  enabled = true,
  yaw,
}: TeleportPadProps) => {
  const { teleport } = useTeleport()

  return (
    <group position={position}>
      {enabled && (
        <RigidBody
          type="fixed"
          sensor
          onIntersectionEnter={() => {
            teleport({ position: destination, yaw })
          }}
        >
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[1.4, 1.4, 0.8, 24]} />
            <meshBasicMaterial visible={false} />
          </mesh>
        </RigidBody>
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.4, 32]} />
        <meshStandardMaterial
          color={enabled ? color : '#4b5563'}
          emissive={enabled ? color : '#1f2937'}
          emissiveIntensity={enabled ? 0.55 : 0.2}
          transparent
          opacity={enabled ? 0.85 : 0.45}
        />
      </mesh>
      <Text position={[0, 1.1, 0]} fontSize={0.28} color="white" anchorX="center" maxWidth={4}>
        {enabled ? label : `${label} (Locked)`}
      </Text>
    </group>
  )
}

export const World = ({ position = [0, 0, 0], scale = 1 }: WorldProps) => {
  const [routeState, setRouteState] = useInstanceState<RouteState>('hollow-letter-route-state', INITIAL_ROUTE_STATE)

  const allSwitchesOn = routeState.switches.x && routeState.switches.r && routeState.switches.f

  useEffect(() => {
    if (!allSwitchesOn) return
    if (routeState.crownOpen && routeState.returnShortcutOpen) return

    setRouteState((prevState) => ({
      ...prevState,
      crownOpen: true,
      returnShortcutOpen: true,
    }))
  }, [allSwitchesOn, routeState.crownOpen, routeState.returnShortcutOpen, setRouteState])

  return (
    <group position={position} scale={scale}>
      <color attach="background" args={['#090f1f']} />

      <group position={[LETTER_CENTERS.X - 4 * scale, 0, 0]}>
        <SpawnPoint />
      </group>

      <ambientLight intensity={0.35} />
      <directionalLight
        position={[16, 22, 10]}
        intensity={1.1}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={180}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />

      <SolidBox position={[0, -0.5 * scale, 0]} size={[130 * scale, 1 * scale, 42 * scale]} color="#0f172a" />
      <SolidBox position={[0, 3 * scale, 21 * scale]} size={[130 * scale, 6 * scale, 1 * scale]} color="#1f2937" />
      <SolidBox position={[0, 3 * scale, -21 * scale]} size={[130 * scale, 6 * scale, 1 * scale]} color="#1f2937" />
      <SolidBox position={[-65 * scale, 3 * scale, 0]} size={[1 * scale, 6 * scale, 42 * scale]} color="#1f2937" />
      <SolidBox position={[65 * scale, 3 * scale, 0]} size={[1 * scale, 6 * scale, 42 * scale]} color="#1f2937" />
      <SolidBox position={[0, 0.15 * scale, 0]} size={[98 * scale, 0.3 * scale, 6 * scale]} color="#334155" />

      <RoomShell centerX={LETTER_CENTERS.X * scale} accentColor={LETTER_COLORS.X} label="X" scale={scale} />
      <RoomShell centerX={LETTER_CENTERS.R * scale} accentColor={LETTER_COLORS.R} label="R" scale={scale} />
      <RoomShell centerX={LETTER_CENTERS.I * scale} accentColor={LETTER_COLORS.I} label="I" scale={scale} />
      <RoomShell centerX={LETTER_CENTERS.F * scale} accentColor={LETTER_COLORS.F} label="F" scale={scale} />
      <RoomShell centerX={LETTER_CENTERS.T * scale} accentColor={LETTER_COLORS.T} label="T" scale={scale} />

      <SolidBox position={[-27 * scale, 2 * scale, 2.5 * scale]} size={[4 * scale, 4 * scale, 1 * scale]} color="#475569" />
      <SolidBox position={[-27 * scale, 2 * scale, -2.5 * scale]} size={[4 * scale, 4 * scale, 1 * scale]} color="#475569" />
      <SolidBox position={[-9 * scale, 2 * scale, 2.5 * scale]} size={[4 * scale, 4 * scale, 1 * scale]} color="#475569" />
      <SolidBox position={[-9 * scale, 2 * scale, -2.5 * scale]} size={[4 * scale, 4 * scale, 1 * scale]} color="#475569" />
      <SolidBox position={[9 * scale, 2 * scale, 2.5 * scale]} size={[4 * scale, 4 * scale, 1 * scale]} color="#475569" />
      <SolidBox position={[9 * scale, 2 * scale, -2.5 * scale]} size={[4 * scale, 4 * scale, 1 * scale]} color="#475569" />
      <SolidBox position={[27 * scale, 2 * scale, 2.5 * scale]} size={[4 * scale, 4 * scale, 1 * scale]} color="#475569" />
      <SolidBox position={[27 * scale, 2 * scale, -2.5 * scale]} size={[4 * scale, 4 * scale, 1 * scale]} color="#475569" />

      <SolidBox
        position={[LETTER_CENTERS.X * scale, 2.5 * scale, 0]}
        size={[1 * scale, 4.5 * scale, 10 * scale]}
        color="#be123c"
        rotation={[0, 0.6, 0]}
      />
      <SolidBox
        position={[LETTER_CENTERS.X * scale, 2.5 * scale, 0]}
        size={[1 * scale, 4.5 * scale, 10 * scale]}
        color="#be123c"
        rotation={[0, -0.6, 0]}
      />

      <SolidBox position={[LETTER_CENTERS.R * scale - 3 * scale, 2.5 * scale, 0]} size={[1 * scale, 4.5 * scale, 8 * scale]} color="#1d4ed8" />
      <SolidBox position={[LETTER_CENTERS.R * scale + 1.5 * scale, 2.5 * scale, 3 * scale]} size={[4 * scale, 4.5 * scale, 1 * scale]} color="#1d4ed8" />
      <SolidBox position={[LETTER_CENTERS.R * scale + 1.5 * scale, 2.5 * scale, 0.5 * scale]} size={[4 * scale, 4.5 * scale, 1 * scale]} color="#1d4ed8" />
      <SolidBox
        position={[LETTER_CENTERS.R * scale + 1 * scale, 2.5 * scale, -2.5 * scale]}
        size={[1 * scale, 4.5 * scale, 4 * scale]}
        color="#1d4ed8"
        rotation={[0, -0.45, 0]}
      />

      <SolidBox position={[LETTER_CENTERS.I * scale, 2.5 * scale, 3.5 * scale]} size={[9 * scale, 4.5 * scale, 1 * scale]} color="#15803d" />
      <SolidBox position={[LETTER_CENTERS.I * scale, 2.5 * scale, -3.5 * scale]} size={[9 * scale, 4.5 * scale, 1 * scale]} color="#15803d" />

      <SolidBox position={[LETTER_CENTERS.F * scale - 3 * scale, 2.5 * scale, 0]} size={[1 * scale, 4.5 * scale, 8 * scale]} color="#ea580c" />
      <SolidBox position={[LETTER_CENTERS.F * scale + 1 * scale, 2.5 * scale, 3 * scale]} size={[5 * scale, 4.5 * scale, 1 * scale]} color="#ea580c" />
      <SolidBox position={[LETTER_CENTERS.F * scale + 0.5 * scale, 2.5 * scale, 0.3 * scale]} size={[4 * scale, 4.5 * scale, 1 * scale]} color="#ea580c" />

      <SolidBox position={[LETTER_CENTERS.T * scale, 2.5 * scale, 3.4 * scale]} size={[10 * scale, 4.5 * scale, 1 * scale]} color="#7e22ce" />
      <SolidBox position={[LETTER_CENTERS.T * scale, 2.5 * scale, 0]} size={[1.2 * scale, 4.5 * scale, 7 * scale]} color="#7e22ce" />

      <SwitchPedestal
        switchKey="x"
        label="X Switch"
        position={[LETTER_CENTERS.X * scale - 2.5 * scale, 0.6 * scale, 1.7 * scale]}
        color={LETTER_COLORS.X}
        routeState={routeState}
        setRouteState={setRouteState}
      />
      <SwitchPedestal
        switchKey="r"
        label="R Switch"
        position={[LETTER_CENTERS.R * scale + 2.5 * scale, 0.6 * scale, -1.8 * scale]}
        color={LETTER_COLORS.R}
        routeState={routeState}
        setRouteState={setRouteState}
      />
      <SwitchPedestal
        switchKey="f"
        label="F Switch"
        position={[LETTER_CENTERS.F * scale + 1.6 * scale, 0.6 * scale, 1.8 * scale]}
        color={LETTER_COLORS.F}
        routeState={routeState}
        setRouteState={setRouteState}
      />

      {!routeState.crownOpen && (
        <SolidBox
          position={[LETTER_CENTERS.T * scale - 5 * scale, 1.8 * scale, 0]}
          size={[1 * scale, 3.6 * scale, 4 * scale]}
          color="#6b7280"
        />
      )}

      {!routeState.returnShortcutOpen && (
        <SolidBox
          position={[LETTER_CENTERS.T * scale - 1.5 * scale, 1.8 * scale, -5 * scale]}
          size={[1 * scale, 3.6 * scale, 3 * scale]}
          color="#6b7280"
        />
      )}

      {Array.from({ length: 7 }, (_, index) => (
        <SolidBox
          key={`t-step-${index}`}
          position={[
            (LETTER_CENTERS.T - 4.2 + index * 1.2) * scale,
            (0.25 + index * 0.5) * scale,
            0,
          ]}
          size={[1.1 * scale, 0.5 * scale, 3 * scale]}
          color="#4338ca"
        />
      ))}

      <SolidBox
        position={[(LETTER_CENTERS.T + 5) * scale, 4.1 * scale, 0]}
        size={[7 * scale, 0.6 * scale, 7 * scale]}
        color="#312e81"
      />
      <SolidBox
        position={[(LETTER_CENTERS.T + 5) * scale, 5.5 * scale, 3.2 * scale]}
        size={[7 * scale, 2.2 * scale, 0.8 * scale]}
        color="#5b21b6"
      />

      {routeState.crownOpen && (
        <Mirror
          position={[(LETTER_CENTERS.T + 8.2) * scale, 5 * scale, 0]}
          rotation={[0, Math.PI / 2, 0]}
          size={[3.2 * scale, 2 * scale]}
        />
      )}

      <TagBoard
        instanceStateKey="hollow-letter-route-tags"
        tags={TAGS}
        title="Route Notes"
        position={[LETTER_CENTERS.I * scale, 2.6 * scale, -7 * scale]}
        rotation={[0, 0, 0]}
        scale={0.95 * scale}
      />
      <EntryLogBoard
        stateNamespace="hollow-letter-entry-log"
        position={[LETTER_CENTERS.I * scale, 2.1 * scale, -11 * scale]}
        rotation={[0, 0, 0]}
        scale={0.95 * scale}
      />

      <Interactable
        id="route-reset-console"
        interactionText="Reset XRIFT route state"
        onInteract={() => {
          setRouteState({
            switches: { x: false, r: false, f: false },
            crownOpen: false,
            returnShortcutOpen: false,
          })
        }}
      >
        <RigidBody type="fixed" colliders="cuboid">
          <mesh position={[(LETTER_CENTERS.X - 5) * scale, 0.6 * scale, -2.2 * scale]} castShadow receiveShadow>
            <boxGeometry args={[1.4 * scale, 1.2 * scale, 1.4 * scale]} />
            <meshStandardMaterial color="#0ea5e9" />
          </mesh>
        </RigidBody>
      </Interactable>
      <Text
        position={[(LETTER_CENTERS.X - 5) * scale, 1.8 * scale, -2.2 * scale]}
        fontSize={0.25 * scale}
        color="#dbeafe"
        anchorX="center"
      >
        Reset Route
      </Text>

      <TeleportPad
        position={[(LETTER_CENTERS.T + 1.2) * scale, 0.05 * scale, -5 * scale]}
        destination={[(LETTER_CENTERS.X - 1) * scale, 0.2 * scale, -2 * scale]}
        label="Shortcut to X"
        color="#06b6d4"
        enabled={routeState.returnShortcutOpen}
        yaw={90}
      />
      <TeleportPad
        position={[(LETTER_CENTERS.T + 5) * scale, 4.45 * scale, -1.6 * scale]}
        destination={[(LETTER_CENTERS.X - 4) * scale, 0.2 * scale, 0]}
        label="Replay Portal"
        color="#8b5cf6"
        enabled={routeState.crownOpen}
        yaw={90}
      />

      <Text
        position={[(LETTER_CENTERS.X - 3.8) * scale, 3.2 * scale, 0]}
        fontSize={0.35 * scale}
        color="#f8fafc"
        anchorX="left"
        maxWidth={12 * scale}
      >
        {'Traverse X -> R -> I -> F -> T\nActivate X / R / F switches to unlock the T crown.'}
      </Text>

      <Text
        position={[(LETTER_CENTERS.I - 1.5) * scale, 4.5 * scale, 0]}
        fontSize={0.3 * scale}
        color="#e2e8f0"
        anchorX="center"
      >
        {`Progress: X ${routeState.switches.x ? 'ON' : 'OFF'} | R ${routeState.switches.r ? 'ON' : 'OFF'} | F ${routeState.switches.f ? 'ON' : 'OFF'}`}
      </Text>

      <Text
        position={[(LETTER_CENTERS.T + 4.9) * scale, 6.2 * scale, 0]}
        fontSize={0.42 * scale}
        color={routeState.crownOpen ? '#e9d5ff' : '#9ca3af'}
        anchorX="center"
      >
        {routeState.crownOpen ? 'T Crown: OPEN' : 'T Crown: LOCKED'}
      </Text>
    </group>
  )
}
