import React, { useMemo, useEffect, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ROOMS } from '../../data/rooms';

interface FloorLabelReplacement {
  text: string;
  x: number;
  z: number;
  height: number;
  removeBox: { minX: number; maxX: number; minZ: number; maxZ: number };
}

const FLOOR_LABEL_REPLACEMENTS: FloorLabelReplacement[] = [
  {
    text: 'Living Rooms',
    x: 32.6,
    z: -75.2,
    height: 3.6,
    removeBox: { minX: 26.2, maxX: 39.0, minZ: -77.8, maxZ: -72.6 }
  },
  {
    text: 'Who am i',
    x: 74.5,
    z: -136.3,
    height: 2.5,
    removeBox: { minX: 67.2, maxX: 81.8, minZ: -138.0, maxZ: -134.6 }
  },
  {
    text: 'Bedrooms',
    x: 57.3,
    z: -74.1,
    height: 3.4,
    removeBox: { minX: 48.0, maxX: 66.5, minZ: -76.3, maxZ: -72.0 }
  },
  {
    text: 'Dining Rooms',
    x: 62.5,
    z: -40.7,
    height: 3.5,
    removeBox: { minX: 55.8, maxX: 69.3, minZ: -43.2, maxZ: -38.2 }
  }
];

function stripTextClusters(geometry: THREE.BufferGeometry, boxes: FloorLabelReplacement['removeBox'][]) {
  const pos = geometry.attributes.position;
  const idx = geometry.index;
  if (!pos || !idx) return true;

  const newIndices: number[] = [];
  for (let t = 0; t < idx.count; t += 3) {
    const a = idx.getX(t);
    const b = idx.getX(t + 1);
    const c = idx.getX(t + 2);
    const cx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3;
    const cz = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;

    const shouldRemove = boxes.some(
      (box) => cx >= box.minX && cx <= box.maxX && cz >= box.minZ && cz <= box.maxZ
    );
    if (!shouldRemove) {
      newIndices.push(a, b, c);
    }
  }

  geometry.setIndex(newIndices);
  return newIndices.length > 0;
}

function createFloorTextMesh(label: FloorLabelReplacement): THREE.Mesh | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '700 132px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(42, 46, 52, 0.72)';
  ctx.fillText(label.text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const planeWidth = label.height * (canvas.width / canvas.height);
  const geometry = new THREE.PlaneGeometry(planeWidth, label.height);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(label.x, 4.74, label.z);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 3;
  mesh.raycast = () => {};
  mesh.userData.isFloorTextLabel = true;
  return mesh;
}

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
            // (and tint grey-exported newly activated zones with their light room color)
            const configureZoneMat = (mat: THREE.Material) => {
              const std = mat as THREE.MeshStandardMaterial;
              const matName = (std.name || '').toLowerCase();
              if (matName.includes('graphite') || matName.includes('m05')) {
                std.color?.set(room.color);
                std.opacity = 0.45;
              }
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
          const isNamedFloorText =
            Boolean(mesh.name) &&
            !/^Geom3D(_\d*|__\d+)?$/i.test(mesh.name) &&
            !nameLower.includes('overviewdwg');
          const isFloorText = isNamedFloorText || isDarkBorder;

          const configureDeactivatedMat = (mat: THREE.Material) => {
            const std = mat as THREE.MeshStandardMaterial;
            const matName = (std.name || '').toLowerCase();

            if (isFloorText) {
              // Keep exported 3D room text crisp and readable against colored and grey zones
              std.color?.set('#2a2e34');
              std.roughness = 0.85;
              std.metalness = 0;
              std.transparent = true;
              std.opacity = 0.9;
              std.depthWrite = false;
              std.side = THREE.DoubleSide;
            } else if (matName.includes('graphite') || matName.includes('m05')) {
              std.color?.set('#8f959e');
              std.roughness = 0.95;
              std.metalness = 0;
              std.transparent = true;
              std.opacity = 0.46;
              std.depthWrite = false;
              std.side = THREE.DoubleSide;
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

          if (isGreyZone || isFloorText) {
            mesh.castShadow = false;
            mesh.receiveShadow = false;
            mesh.renderOrder = isFloorText ? 3 : 1;
          }

          if (isFloorText && !mesh.userData.liftedFloorText) {
            mesh.userData.liftedFloorText = true;
            mesh.position.y += 1.5;
          }

          if (isDarkBorder && mesh.geometry) {
            // Remove old 3D text clusters so updated room labels render cleanly on the floor
            mesh.geometry = mesh.geometry.clone();
            const hasRemaining = stripTextClusters(
              mesh.geometry,
              FLOOR_LABEL_REPLACEMENTS.map((r) => r.removeBox)
            );
            if (!hasRemaining) {
              mesh.visible = false;
            }
          }

          // Add subtle deactivated edge outlines to non-instanced white architectural meshes
          const isInstanced = (mesh as THREE.InstancedMesh).isInstancedMesh;
          if (
            !isInstanced &&
            !isGreyZone &&
            !isFloorText &&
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

    // Remove any previously injected floor text labels and add updated ones
    const existingLabels = clonedScene.children.filter((c) => c.userData?.isFloorTextLabel);
    existingLabels.forEach((c) => clonedScene.remove(c));

    FLOOR_LABEL_REPLACEMENTS.forEach((label) => {
      const textMesh = createFloorTextMesh(label);
      if (textMesh) clonedScene.add(textMesh);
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
