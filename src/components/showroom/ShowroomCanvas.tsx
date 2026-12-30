import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { FloorPlanModel } from './FloorPlanModel';
import { RoomHotspots, RoomLabelProjector } from './RoomHotspots';
import { CameraController } from './CameraController';
import { LoadingScreen } from './LoadingScreen';
import { FLOOR_PLAN_CONFIG } from '../../data/rooms';
import type { Language, ThemeMode } from '../../types/showroom';

const CanvasResizeSync: React.FC<{ resetCameraCount: number }> = ({ resetCameraCount }) => {
  const { gl, size, setSize, invalidate } = useThree();
  const sizeRef = useRef(size);
  sizeRef.current = size;

  useEffect(() => {
    const host = gl.domElement.parentElement;
    if (!host) return;

    const sync = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (width > 0 && height > 0 && (sizeRef.current.width !== width || sizeRef.current.height !== height)) {
        setSize(width, height, Math.round(rect.top), Math.round(rect.left));
        invalidate();
      }
    };

    const rafId = window.requestAnimationFrame(sync);
    const timers = [120, 400, 900].map((ms) => window.setTimeout(sync, ms));

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(sync);
      ro.observe(host);
    }

    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);
    window.addEventListener('pageshow', sync);
    document.addEventListener('visibilitychange', sync);
    const vv = window.visualViewport;
    if (vv) vv.addEventListener('resize', sync);

    return () => {
      window.cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      if (ro) ro.disconnect();
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
      window.removeEventListener('pageshow', sync);
      document.removeEventListener('visibilitychange', sync);
      if (vv) vv.removeEventListener('resize', sync);
    };
  }, [gl, setSize, invalidate, resetCameraCount]);

  return null;
};

interface ShowroomCanvasProps {
  selectedRoomId: string | null;
  hoveredRoomId: string | null;
  language: Language;
  theme?: ThemeMode;
  autoRotate: boolean;
  showLabels: boolean;
  resetCameraCount: number;
  zoomTrigger: { type: 'in' | 'out'; count: number };
  onSelectRoom: (roomId: string) => void;
  onHoverRoom: (roomId: string | null) => void;
  onUserInteraction: () => void;
  modelError?: string | null;
  onRetry?: () => void;
}

export const ShowroomCanvas: React.FC<ShowroomCanvasProps> = ({
  selectedRoomId,
  hoveredRoomId,
  language,
  theme = 'light',
  autoRotate,
  showLabels,
  resetCameraCount,
  zoomTrigger,
  onSelectRoom,
  onHoverRoom,
  onUserInteraction,
  modelError,
  onRetry
}) => {
  const labelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const bgColor = theme === 'dark' ? '#454545' : '#F8F8F8';

  return (
    <div
      style={{ backgroundColor: bgColor }}
      className="relative w-full h-full overflow-hidden"
      onPointerLeave={() => {
        document.body.style.cursor = 'auto';
        onHoverRoom(null);
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        resize={{ scroll: true, debounce: { scroll: 50, resize: 0 } }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance'
        }}
        camera={{
          position: FLOOR_PLAN_CONFIG.defaultCameraPosition,
          fov: 42,
          near: 0.5,
          far: 1000
        }}
        className="w-full h-full touch-none select-none"
      >
        <CanvasResizeSync resetCameraCount={resetCameraCount} />
        {/* Architectural Lighting Setup */}
        <color attach="background" args={[bgColor]} />
        <ambientLight intensity={0.9} color="#ffffff" />
        <directionalLight
          position={[120, 150, 80]}
          intensity={1.5}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={10}
          shadow-camera-far={500}
          shadow-camera-left={-180}
          shadow-camera-right={180}
          shadow-camera-top={180}
          shadow-camera-bottom={-180}
          shadow-bias={-0.0002}
        />
        <hemisphereLight
          args={['#ffffff', '#e8eef2', 0.6]}
          position={[0, 50, 0]}
        />
        <directionalLight
          position={[-60, 80, -60]}
          intensity={0.5}
          color="#fffaed"
        />

        {/* 3D Scene Components inside Suspense */}
        <Suspense fallback={null}>
          <FloorPlanModel
            selectedRoomId={selectedRoomId}
            hoveredRoomId={hoveredRoomId}
            onSelectRoom={onSelectRoom}
            onHoverRoom={onHoverRoom}
          />
          <RoomLabelProjector labelRefs={labelRefs} showLabels={showLabels} />
        </Suspense>

        {/* Camera and Navigation Controller */}
        <CameraController
          selectedRoomId={selectedRoomId}
          autoRotate={autoRotate}
          onUserInteraction={onUserInteraction}
          resetTrigger={resetCameraCount}
          zoomTrigger={zoomTrigger}
        />
      </Canvas>

      {/* Projected 3D Room Tooltip Badges */}
      <RoomHotspots
        selectedRoomId={selectedRoomId}
        hoveredRoomId={hoveredRoomId}
        language={language}
        showLabels={showLabels}
        labelRefs={labelRefs}
        onSelectRoom={onSelectRoom}
        onHoverRoom={onHoverRoom}
      />

      {/* Model Loading Screen Overlay */}
      <LoadingScreen
        error={modelError}
        onRetry={onRetry}
        isArabic={language === 'ar'}
        isDark={theme === 'dark'}
      />
    </div>
  );
};
