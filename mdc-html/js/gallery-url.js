(function (global) {
  var GALLERY_PAGE_ID = '1195646127';

  function getExternalParentUrl() {
    var params = new URLSearchParams(window.location.search);
    var explicit =
      params.get('storeBase') ||
      params.get('storeUrl') ||
      params.get('parentUrl') ||
      params.get('parentOrigin');
    var candidates = [];

    if (explicit) candidates.push(explicit);
    if (document.referrer) candidates.push(document.referrer);
    if (window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0) {
      candidates.push(window.location.ancestorOrigins[0]);
    }

    for (var i = 0; i < candidates.length; i++) {
      var raw = candidates[i];
      if (!raw) continue;
      try {
        var parsed = new URL(raw);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
        if (parsed.origin === window.location.origin) continue;
        return parsed;
      } catch (e) { }
    }
    return null;
  }

  function resolveStoreRoot(parentUrl) {
    var host = (parentUrl.hostname || '').toLowerCase();
    var segments = (parentUrl.pathname || '').split('/').filter(Boolean);

    if (host === 'salla.sa' || host.slice(-9) === '.salla.sa') {
      var first = segments[0] || '';
      if (first && !/^(en|ar|redirect|gallery|pages|-|store)$/i.test(first)) {
        return parentUrl.origin + '/' + first;
      }
      var slugParam = new URLSearchParams(window.location.search).get('storeSlug');
      if (slugParam) {
        return parentUrl.origin + '/' + slugParam.replace(/^\/+|\/+$/g, '');
      }
      return parentUrl.origin + '/MDCHomeFurnishing';
    }

    if (segments.length > 0 && new URLSearchParams(window.location.search).get('storeBase')) {
      return parentUrl.origin + '/' + segments.join('/');
    }

    return parentUrl.origin;
  }

  function resolveGalleryUrl(roomSlug, lang) {
    var useLang = lang === 'ar' ? 'ar' : 'en';
    var parentUrl = getExternalParentUrl();

    if (parentUrl) {
      var host = (parentUrl.hostname || '').toLowerCase();
      var isSallaHost = host === 'salla.sa' || host.slice(-9) === '.salla.sa';
      var storeRoot = resolveStoreRoot(parentUrl);
      var pageSegment = isSallaHost ? 'page-' + GALLERY_PAGE_ID : 'gallery/page-' + GALLERY_PAGE_ID;
      var query = new URLSearchParams();
      if (parentUrl.searchParams.get('preview') === 'true') {
        query.set('preview', 'true');
      }
      query.set('room', roomSlug);
      return {
        url: storeRoot + '/' + useLang + '/' + pageSegment + '?' + query.toString(),
        isExternalStore: true
      };
    }

    var localUrl = 'gallery.html?room=' + encodeURIComponent(roomSlug) + '&lang=' + encodeURIComponent(useLang);
    if (document.documentElement.classList.contains('dark-mode')) {
      localUrl += '&theme=dark';
    }
    return {
      url: localUrl,
      isExternalStore: false
    };
  }

  function navigateToGallery(roomId, roomSlug, styleKey, lang, replaceTop) {
    var useLang = lang === 'ar' ? 'ar' : 'en';
    var target = resolveGalleryUrl(roomSlug, useLang);

    if (window.parent && window.parent !== window) {
      try {
        window.parent.postMessage(
          {
            type: 'MDC_OPEN_GALLERY',
            roomId: roomId,
            room: roomSlug,
            style: styleKey || '',
            pageId: GALLERY_PAGE_ID,
            lang: useLang
          },
          '*'
        );
      } catch (err) { }

      if (target.isExternalStore) {
        setTimeout(function () {
          try {
            if (replaceTop) {
              (window.top || window).location.replace(target.url);
            } else {
              (window.top || window).location.href = target.url;
            }
          } catch (err) { }
        }, 200);
        return;
      }
    }

    if (replaceTop) {
      window.location.replace(target.url);
    } else {
      window.location.href = target.url;
    }
  }

  global.MDCGalleryUrl = {
    PAGE_ID: GALLERY_PAGE_ID,
    resolve: resolveGalleryUrl,
    navigate: navigateToGallery
  };
})(window);
