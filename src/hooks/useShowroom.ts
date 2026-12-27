import { useState, useEffect, useCallback } from 'react';
import type { Language, ThemeMode, ViewMode, MDCMessagePayload, MDCIncomingAction } from '../types/showroom';
import { ROOMS, UI_TRANSLATIONS } from '../data/rooms';
import { GALLERY_PAGE_ID, resolveRoomGalleryUrl } from '../utils/galleryUrl';

// Allowed origins for iframe postMessage communication
const ALLOWED_ORIGINS = [
  'https://salla.sa',
  'https://mdc.sa',
  'https://showroom.mdc.sa',
  'http://localhost:5173',
  'http://localhost:3000'
];

function isTrustedOrigin(origin: string): boolean {
  if (!origin) return false;
  if (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    origin === window.location.origin
  ) {
    return true;
  }
  if (ALLOWED_ORIGINS.some((allowed) => origin.startsWith(allowed))) {
    return true;
  }
  try {
    const parsed = new URL(origin);
    if (parsed.protocol === 'https:' && parsed.hostname.endsWith('.salla.sa')) {
      return true;
    }
    if (document.referrer && new URL(document.referrer).origin === origin) {
      return true;
    }
  } catch {
    // Ignore invalid origin
  }
  return false;
}

export function useShowroom() {
  // Check URL query parameters for embed mode and initial language
  const [isEmbedded, setIsEmbedded] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('embed') === '1' || window.self !== window.top;
  });

  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'ar';
    const params = new URLSearchParams(window.location.search);
    const langParam = params.get('lang');
    if (langParam === 'en' || langParam === 'ar') return langParam;
    return 'ar'; // Default to Arabic for Saudi Arabia e-commerce audience
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light';
    const params = new URLSearchParams(window.location.search);
    return params.get('theme') === 'dark' ? 'dark' : 'light';
  });

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [hoveredRoomId, setHoveredRoomId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('floorplan');
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [resetCameraCount, setResetCameraCount] = useState<number>(0);
  const [zoomTrigger, setZoomTrigger] = useState<{ type: 'in' | 'out'; count: number }>({ type: 'in', count: 0 });

  // Update HTML document direction and lang attribute
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  // Update HTML document theme class and attribute
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Send message to parent window if embedded
  const sendMessageToParent = useCallback((payload: MDCMessagePayload) => {
    if (typeof window === 'undefined') return;
    try {
      if (window.parent && window.parent !== window) {
        // Send to parent window; in production can filter by document.referrer or wildcard if origin is dynamic
        const targetOrigin = document.referrer ? new URL(document.referrer).origin : '*';
        window.parent.postMessage(payload, targetOrigin);
      }
    } catch {
      // Fallback
      window.postMessage(payload, '*');
    }
  }, []);

  // Post showroom ready event on mount
  useEffect(() => {
    sendMessageToParent({ type: 'MDC_SHOWROOM_READY' });
  }, [sendMessageToParent]);

  // Set language with postMessage notification
  const setLanguage = useCallback((newLang: Language) => {
    setLanguageState(newLang);
    sendMessageToParent({ type: 'MDC_LANGUAGE_CHANGED', language: newLang });
  }, [sendMessageToParent]);

  const navigateWhoAmIGallery = useCallback(() => {
    setAutoRotate(false);
    const localGalleryPath = window.location.pathname.indexOf('/mdc-html/') !== -1
      ? '../gallery.html'
      : '/mdc-html/gallery.html';
    const target = resolveRoomGalleryUrl('who-am-i', language, theme, localGalleryPath);

    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      try {
        window.parent.postMessage(
          {
            type: 'MDC_OPEN_GALLERY',
            roomId: 'children-room',
            room: 'who-am-i',
            pageId: GALLERY_PAGE_ID,
            lang: language
          } satisfies MDCMessagePayload,
          '*'
        );
      } catch {
        // Ignore postMessage failure; fallback timer handles navigation
      }

      if (target.isExternalStore) {
        window.setTimeout(() => {
          try {
            if (window.top && window.top !== window) {
              window.top.location.href = target.url;
              return;
            }
          } catch {
            // Top navigation blocked by sandboxed iframe
          }
          window.location.href = target.url;
        }, 200);
        return;
      }
    }

    window.location.href = target.url;
  }, [language, theme]);

  // Select room
  const selectRoom = useCallback((roomId: string | null) => {
    if (roomId === 'children-room' || roomId === 'who-am-i') {
      navigateWhoAmIGallery();
      return;
    }
    setSelectedRoomId(roomId);
    if (roomId) {
      sendMessageToParent({ type: 'MDC_ROOM_SELECTED', roomId });
      // If auto-rotate was active, pause it on user interaction
      setAutoRotate(false);
    }
  }, [navigateWhoAmIGallery, sendMessageToParent]);

  // Open room exploration
  const openRoom = useCallback((roomId: string) => {
    if (roomId === 'children-room' || roomId === 'who-am-i') {
      navigateWhoAmIGallery();
      return;
    }
    setSelectedRoomId(roomId);
    setViewMode('room-detail');
    setAutoRotate(false);
    sendMessageToParent({ type: 'MDC_ROOM_OPENED', roomId });
  }, [navigateWhoAmIGallery, sendMessageToParent]);

  // Back to floor plan view
  const backToFloorPlan = useCallback(() => {
    setViewMode('floorplan');
    sendMessageToParent({ type: 'MDC_BACK_TO_FLOOR_PLAN' });
  }, [sendMessageToParent]);

  // Reset camera view
  const resetView = useCallback(() => {
    setSelectedRoomId(null);
    setViewMode('floorplan');
    setResetCameraCount((c) => c + 1);
  }, []);

  // Zoom in / Zoom out triggers
  const zoomIn = useCallback(() => {
    setZoomTrigger((z) => ({ type: 'in', count: z.count + 1 }));
  }, []);

  const zoomOut = useCallback(() => {
    setZoomTrigger((z) => ({ type: 'out', count: z.count + 1 }));
  }, []);

  // Handle incoming postMessage events from parent
  useEffect(() => {
    const handleIncomingMessage = (event: MessageEvent) => {
      // Validate origin if not localhost or matching allowed list
      if (!isTrustedOrigin(event.origin)) {
        // Silently ignore messages from untrusted origins
        return;
      }

      const data = event.data as MDCIncomingAction;
      if (!data || typeof data !== 'object') return;

      switch (data.type) {
        case 'OPEN_ROOM':
          if (data.roomId && ROOMS.some((r) => r.id === data.roomId)) {
            openRoom(data.roomId);
          }
          break;
        case 'BACK_TO_FLOOR_PLAN':
          backToFloorPlan();
          break;
        case 'CHANGE_LANGUAGE':
          if (data.language === 'en' || data.language === 'ar') {
            setLanguage(data.language);
          }
          break;
        case 'CHANGE_THEME':
          if (data.theme === 'dark' || data.theme === 'light') {
            setThemeState(data.theme);
          }
          break;
        case 'RESET_VIEW':
          resetView();
          break;
      }
    };

    window.addEventListener('message', handleIncomingMessage);
    return () => window.removeEventListener('message', handleIncomingMessage);
  }, [openRoom, backToFloorPlan, setLanguage, resetView]);

  const selectedRoom = ROOMS.find((r) => r.id === selectedRoomId) || null;
  const t = UI_TRANSLATIONS[language];

  return {
    language,
    setLanguage,
    theme,
    setTheme: setThemeState,
    selectedRoomId,
    selectedRoom,
    hoveredRoomId,
    setHoveredRoomId,
    viewMode,
    selectRoom,
    openRoom,
    backToFloorPlan,
    autoRotate,
    setAutoRotate,
    showLabels,
    setShowLabels,
    resetView,
    resetCameraCount,
    zoomIn,
    zoomOut,
    zoomTrigger,
    isEmbedded,
    setIsEmbedded,
    t
  };
}
