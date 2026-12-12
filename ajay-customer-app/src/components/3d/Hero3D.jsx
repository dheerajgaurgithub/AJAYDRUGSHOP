import { lazy, Suspense } from 'react'
import { Truck } from 'lucide-react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const HeroScene = lazy(() => import('./HeroScene'))

function StaticFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex h-40 w-40 items-center justify-center rounded-full border border-green-200 bg-green-50 text-green-700">
        <Truck size={64} />
      </div>
    </div>
  )
}

export default function Hero3D() {
  const reduced = useReducedMotion()

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {reduced ? (
        <StaticFallback />
      ) : (
        <Suspense fallback={<StaticFallback />}>
          <HeroScene />
        </Suspense>
      )}
    </div>
  )
}