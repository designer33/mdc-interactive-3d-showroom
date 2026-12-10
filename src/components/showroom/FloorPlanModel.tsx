import React, { useMemo, useEffect, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ROOMS } from '../../data/rooms';

interface FloorPlanModelProps {
  selectedRoomId: string | null;
  hoveredRoomId: string | null;
  onSelectRoom: (roomId: string) => void;
  onHoverRoom: (roomId: string | null) => void;
}

export const FloorPlanModel: React.FC<FloorPlanModelProps> = ({
  selectedRoomId,
  hoveredRoomId,
  onSelectRoom,
  onHoverRoom
}) => {
  const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/Map.glb`);
  const clonedScene = useMemo(() => scene.clone(true), [scene]);
  const roomMeshesRef = useRef<Map<string, THREE.Mesh[]>>(new Map());

  // Traverse the cloned scene, configure shadows and catalog room meshes
  useEffect(() => {
    const roomMap = new Map<string, THREE.Mesh[]>();
    ROOMS.forEach((r) => roomMap.set(r.id, []));

    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        // Ensure materials are cloned so highlighting does not mutate shared cache
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) => m.clone());
        } else if (mesh.material) {
          mesh.material = mesh.material.clone();
        }

        const nameLower = (mesh.name || '').toLowerCase();
        const parentNameLower = (mesh.parent?.name || '').toLowerCase();
        const matNamesLower = Array.isArray(mesh.material)
          ? mesh.material.map((m) => (m.name || '').toLowerCase()).join(' ')
          : ((mesh.material as THREE.Material | undefined)?.name || '').toLowerCase();

        // Check if mesh belongs to any room (by node name, parent name, or material name)
        let matchedRoom = false;
        for (const room of ROOMS) {
          const isMatch = room.meshKeywords.some(
            (kw) =>
              nameLower.includes(kw) ||
              parentNameLower.includes(kw) ||
              matNamesLower.includes(kw)
          );

          if (isMatch) {
            matchedRoom = true;
            mesh.castShadow = false;
            mesh.receiveShadow = false;
            mesh.renderOrder = 2;
            mesh.userData.roomId = room.id;
            mesh.userData.roomColor = room.color;

            // Preserve the GLB zone material color/opacity while ensuring clean transparency
            const configureZoneMat = (mat: THREE.Material) => {
              const std = mat as THREE.MeshStandardMaterial;
              std.transparent = true;
              if (std.opacity >= 0.99) std.opacity = 0.45;
              std.depthWrite = false;
              std.side = THREE.DoubleSide;
              return std;
            };

            if (Array.isArray(mesh.material)) {
              mesh.material = mesh.material.map(configureZoneMat);
            } else if (mesh.material) {
              mesh.material = configureZoneMat(mesh.material);
            }

            mesh.userData.originalMaterial = mesh.material;
            const list = roomMap.get(room.id) || [];
            list.push(mesh);
            roomMap.set(room.id, list);
            break;
          }
        }

        if (!matchedRoom) {
          // Disable all raycasting on white, grey, and non-room areas so hover/click have zero effect
          mesh.raycast = () => {};

          const isGreyZone =
            matNamesLower.includes('graphite') || matNamesLower.includes('m05');
          const isDarkBorder =
            matNamesLower.includes('m08') || matNamesLower.includes('m09');

          const configureDeactivatedMat = (mat: THREE.Material) => {
            const std = mat as THREE.MeshStandardMaterial;
            const matName = (std.name || '').toLowerCase();

            if (matName.includes('graphite') || matName.includes('m05')) {
              std.color?.set('#8f959e');
              std.roughness = 0.95;
              std.metalness = 0;
              std.transparent = true;
              std.opacity = 0.46;
              std.depthWrite = false;
              std.side = THREE.DoubleSide;
            } else if (matName.includes('m08') || matName.includes('m09')) {
              std.transparent = true;
              std.opacity = 0.35;
              std.roughness = 0.95;
              std.metalness = 0;
            } else if (
              !matName ||
              matName.includes('<auto>') ||
              (std.color && std.color.r > 0.85 && std.color.g > 0.85 && std.color.b > 0.85 && std.opacity >= 0.99)
            ) {
              // Muted deactivated off-white for white architectural/shelf areas
              std.color?.set('#d8dce2');
              std.roughness = 0.92;
              std.metalness = 0;
            } else if (std.transparent || std.opacity < 0.99) {
              std.transparent = true;
              std.depthWrite = false;
              std.side = THREE.DoubleSide;
            }

            return std;
          };

          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map(configureDeactivatedMat);
          } else if (mesh.material) {
            mesh.material = configureDeactivatedMat(mesh.material);
          }

          if (isGreyZone) {
            mesh.castShadow = false;
            mesh.receiveShadow = false;
            mesh.renderOrder = 1;
          }

          // Add subtle deactivated edge outlines to non-instanced white architectural meshes
          const isInstanced = (mesh as THREE.InstancedMesh).isInstancedMesh;
          if (
            !isInstanced &&
            !isGreyZone &&
            !isDarkBorder &&
            !mesh.userData.hasEdges &&
            mesh.geometry
          ) {
            mesh.userData.hasEdges = true;
            const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 28);
            const edgesMat = new THREE.LineBasicMaterial({
              color: 0x8b9099,
              transparent: true,
              opacity: 0.22
            });
            const edges = new THREE.LineSegments(edgesGeo, edgesMat);
            edges.raycast = () => {};
            mesh.add(edges);
          }
        }
      }
    });

    roomMeshesRef.current = roomMap;
  }, [clonedScene]);

  // Apply hover and selected highlights smoothly
  useEffect(() => {
    roomMeshesRef.current.forEach((meshes, roomId) => {
      const isSelected = selectedRoomId === roomId;
      const isHovered = hoveredRoomId === roomId;
      const room = ROOMS.find((r) => r.id === roomId);

      meshes.forEach((mesh) => {
        if (!mesh.userData.originalMaterial) return;

        if (isSelected || isHovered) {
          // Highlight with room brand color accent
          const colorHex = isSelected ? '#FFB531' : room?.color || '#FFB531';
          const emissiveColor = new THREE.Color(colorHex);
          
          if (!mesh.userData.highlightMaterial) {
            mesh.userData.highlightMaterial = new THREE.MeshStandardMaterial({
              color: new THREE.Color(colorHex),
              roughness: 0.3,
              metalness: 0.1,
              emissive: emissiveColor,
              emissiveIntensity: isSelected ? 0.35 : 0.2,
              transparent: true,
              opacity: isSelected ? 0.7 : 0.6,
              depthWrite: false,
              side: THREE.DoubleSide
            });
          } else {
            mesh.userData.highlightMaterial.color.set(colorHex);
            mesh.userData.highlightMaterial.emissive.set(colorHex);
            mesh.userData.highlightMaterial.emissiveIntensity = isSelected ? 0.35 : 0.2;
            mesh.userData.highlightMaterial.opacity = isSelected ? 0.7 : 0.6;
          }

          mesh.material = mesh.userData.highlightMaterial;
        } else {
          // Restore default translucent colored zone material
          mesh.material = mesh.userData.originalMaterial;
        }
      });
    });
  }, [selectedRoomId, hoveredRoomId]);

  return (
    <primitive
      object={clonedScene}
      onPointerOver={(e: any) => {
        let target = e.object;
        while (target && !target.userData?.roomId && target !== clonedScene) {
          target = target.parent;
        }
        if (target?.userData?.roomId) {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHoverRoom(target.userData.roomId);
        } else {
          document.body.style.cursor = 'auto';
          onHoverRoom(null);
        }
      }}
      onPointerMove={(e: any) => {
        let target = e.object;
        while (target && !target.userData?.roomId && target !== clonedScene) {
          target = target.parent;
        }
        if (target?.userData?.roomId) {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHoverRoom(target.userData.roomId);
        } else {
          document.body.style.cursor = 'auto';
          onHoverRoom(null);
        }
      }}
      onPointerOut={(e: any) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onHoverRoom(null);
      }}
      onClick={(e: any) => {
        let target = e.object;
        while (target && !target.userData?.roomId && target !== clonedScene) {
          target = target.parent;
        }
        if (target?.userData?.roomId) {
          e.stopPropagation();
          onSelectRoom(target.userData.roomId);
        }
      }}
    />
  );
};

useGLTF.preload(`${import.meta.env.BASE_URL}models/Map.glb`);
