import { Suspense, useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { EffectComposer, Bloom, Vignette, SMAA } from '@react-three/postprocessing'
import { Perf } from 'r3f-perf'
import { palette } from './core/palette'
import { InkEffect } from './core/ink'
import { GradeEffect } from './core/grade'
import { InteractionDriver } from './core/interact'
import { useWorld } from './core/store'
import { World } from './world/World'
import { Colliders } from './world/Colliders'
import { Character } from './world/Character'
import { CameraRig } from './world/CameraRig'
import { Ambient } from './world/Ambient'
import { Event } from './world/Event'
import { Hud } from './ui/Hud'
import { BRAND } from './brand.config'

function Effects() {
  const inkOn = useWorld((s) => s.inkOn)
  const gradeOn = useWorld((s) => s.gradeOn)
  const ink = useMemo(() => new InkEffect(), [])
  const grade = useMemo(() => new GradeEffect(), [])

  const children = [
    ...(inkOn ? [<primitive key="ink" object={ink} />] : []),
    ...(gradeOn
      ? [
          <primitive key="grade" object={grade} />,
          <Bloom key="bloom" luminanceThreshold={0.85} intensity={0.6} mipmapBlur />,
          <Vignette key="vignette" offset={0.18} darkness={0.18} />,
        ]
      : []),
    <SMAA key="smaa" />,
  ]

  return <EffectComposer multisampling={0}>{children}</EffectComposer>
}

export default function App() {
  const [fontsReady, setFontsReady] = useState(false)
  const setReducedMotion = useWorld((s) => s.setReducedMotion)

  useEffect(() => {
    let mounted = true
    // The whole world typesets itself at runtime: wait for the two brand
    // fonts before drawing a single canvas texture.
    Promise.all([
      document.fonts.load(`600 64px "${BRAND.fonts.display}"`),
      document.fonts.load(`italic 64px "${BRAND.fonts.display}"`),
      document.fonts.load(`600 64px "${BRAND.fonts.body}"`),
      document.fonts.load(`400 32px "${BRAND.fonts.body}"`),
    ])
      .catch(() => undefined)
      .then(() => {
        if (mounted) setFontsReady(true)
      })
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [setReducedMotion])

  const showPerf = import.meta.env.DEV && new URLSearchParams(window.location.search).has('perf')

  return (
    <div className="app" style={{ background: palette.ink }}>
      {fontsReady ? (
        <Canvas
          shadows
          flat
          dpr={[1, 1.75]}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          camera={{ fov: 42, near: 0.4, far: 600, position: [0, 9.6, 56] }}
        >
          <color attach="background" args={[palette.skyHorizon]} />
          <CameraRig />
          <World />
          <Ambient />
          <Event />
          <Effects />
          <Suspense fallback={null}>
            <Physics gravity={[0, -9.81, 0]}>
              <Colliders />
              <Character />
            </Physics>
            <InteractionDriver />
          </Suspense>
          {showPerf && <Perf position="bottom-left" />}
        </Canvas>
      ) : (
        <div className="loading" role="status">
          <p className="loading-word">{BRAND.wordmark}</p>
          <p className="loading-line">{BRAND.tagline}</p>
        </div>
      )}
      <Hud />
    </div>
  )
}
