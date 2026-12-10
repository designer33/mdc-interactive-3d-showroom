import React from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ROOMS } from '../../data/rooms';
import type { Language } from '../../types/showroom';
import { Sparkles } from 'lucide-react';

interface RoomLabelProjectorProps {
  labelRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  showLabels: boolean;
}

const tempVec = new THREE.Vector3();
const tempDelta = new THREE.Vector3();
const tempCamDir = new THREE.Vector3();

/**
 * Projects each active room's 3D labelPos into 2D screen coordinates every frame
 * so tooltips never unmount during React 19 / Suspense transitions.
 */
export const RoomLabelProjector: React.FC<RoomLabelProjectorProps> = ({
  labelRefs,
  showLabels
}) => {
  const { camera, size } = useThree();

  useFrame(() => {
    camera.getWorldDirection(tempCamDir);
    const vFOV = ((camera as THREE.PerspectiveCamera).fov || 42) * (Math.PI / 180);

    for (const room of ROOMS) {
      const el = labelRefs.current[room.id];
      if (!el) continue;

      if (!showLabels) {
        el.style.display = 'none';
        continue;
      }

      tempVec.set(room.labelPos[0], room.labelPos[1], room.labelPos[2]);
      tempDelta.copy(tempVec).sub(camera.position);

      if (tempDelta.angleTo(tempCamDir) > Math.PI / 2) {
        el.style.display = 'none';
        continue;
      }

      const dist = tempVec.distanceTo(camera.position);
      const scaleFOV = 2 * Math.tan(vFOV / 2) * dist;
      const scale = Math.max(0.65, Math.min(1.15, 95 / Math.max(1, scaleFOV)));

      tempVec.project(camera);
      const x = (tempVec.x * 0.5 + 0.5) * size.width;
      const y = (-tempVec.y * 0.5 + 0.5) * size.height;

      el.style.display = 'block';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate3d(-50%, -50%, 0) scale(${scale.toFixed(3)})`;
      el.style.zIndex = String(Math.max(1, Math.round(100 - dist * 0.1)));
    }
  });

  return null;
};

interface RoomHotspotsProps {
  selectedRoomId: string | null;
  hoveredRoomId: string | null;
  language: Language;
  showLabels: boolean;
  labelRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  onSelectRoom: (roomId: string) => void;
  onHoverRoom: (roomId: string | null) => void;
}

export const RoomHotspots: React.FC<RoomHotspotsProps> = ({
  selectedRoomId,
  hoveredRoomId,
  language,
  showLabels,
  labelRefs,
  onSelectRoom,
  onHoverRoom
}) => {
  if (!showLabels) return null;

  return (
    <div
      className="absolute inset-0 z-10 pointer-events-none overflow-hidden"
      aria-label="Room tooltips"
    >
      {ROOMS.map((room) => {
        const isSelected = selectedRoomId === room.id;
        const isHovered = hoveredRoomId === room.id;
        const displayName = language === 'ar' ? room.nameAr : room.name;

        return (
          <div
            key={room.id}
            ref={(node) => {
              labelRefs.current[room.id] = node;
            }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              display: 'none',
              transformOrigin: 'center center',
              pointerEvents: 'auto'
            }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectRoom(room.id);
              }}
              onMouseEnter={() => onHoverRoom(room.id)}
              onMouseLeave={() => onHoverRoom(null)}
              dir={language === 'ar' ? 'rtl' : 'ltr'}
              translate="no"
              className={`notranslate group cursor-pointer select-none whitespace-nowrap rounded-full px-3.5 py-1.5 flex items-center gap-2 shadow-lg backdrop-blur-md transition-all duration-300 ${
                isSelected
                  ? 'bg-[#FFB531] text-black font-bold scale-110 ring-4 ring-[#EC6B1F]/30 border border-[#EC6B1F]'
                  : isHovered
                  ? 'bg-white/95 text-black font-semibold scale-105 border-2 shadow-xl ring-2'
                  : 'bg-white/85 hover:bg-white text-gray-800 font-medium border border-white/60 hover:scale-105'
              }`}
              style={{
                borderColor: isSelected ? '#EC6B1F' : isHovered ? room.color : 'rgba(255,255,255,0.7)',
                boxShadow: isSelected
                  ? '0 10px 25px -3px rgba(236, 107, 31, 0.4)'
                  : isHovered
                  ? `0 8px 20px -2px ${room.color}40`
                  : '0 4px 12px rgba(0, 0, 0, 0.1)'
              }}
            >
              {/* Glowing Accent Indicator */}
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-transform duration-300 group-hover:scale-125"
                style={{ backgroundColor: room.color }}
              />

              {/* Room Name */}
              <span className="text-xs tracking-wide">
                {displayName}
              </span>

              {/* Subtle Explore Icon */}
              {isSelected && (
                <Sparkles className="w-3 h-3 text-[#EC6B1F] animate-spin" style={{ animationDuration: '4s' }} />
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
};
