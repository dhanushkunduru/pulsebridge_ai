import { lazy, Suspense } from 'react';

const SpatialScene = lazy(() => import('./SpatialCanvasScene.jsx'));

export default function SpatialCanvas3D({ theme = 'light' }) {
  return (
    <Suspense fallback={<div className="spatial-fallback is-visible" aria-hidden="true" />}>
      <SpatialScene theme={theme} />
    </Suspense>
  );
}
