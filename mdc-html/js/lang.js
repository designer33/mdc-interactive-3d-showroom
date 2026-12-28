(function () {
  var BOOTSTRAP_LTR = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css';
  var BOOTSTRAP_RTL = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.rtl.min.css';

  var ROOM_NAMES = {
    'living-room': { en: 'Living Rooms', ar: 'غرف المعيشة' },
    'kids-area': { en: 'Kids', ar: 'الأطفال والألعاب' },
    'dining-room': { en: 'Dining Rooms', ar: 'غرف الطعام' },
    'bedroom': { en: 'Bedrooms', ar: 'غرف النوم' },
    'children-room': { en: 'Who am i', ar: 'من أنا' },
    'meeting-room': { en: 'Workspaces', ar: 'مساحات العمل' },
    'promotions': { en: 'Promotions', ar: 'العروض' },
    'home-decor': { en: 'Home Decor', ar: 'ديكور المنزل' },
    'cleaning-storage': { en: 'Cleaning & Storage', ar: 'التنظيف والتخزين' },
    'bathrooms': { en: 'Bathrooms', ar: 'الحمام' },
    'bathroom': { en: 'Bathrooms', ar: 'الحمام' },
    'bedding-textiles': { en: 'Bedding & Home Textiles', ar: 'المفارش والمنسوجات المنزلية' },
    'rugs': { en: 'Rugs', ar: 'السجاد' },
    'tableware-cookware': { en: 'Tableware & Cookware', ar: 'الطبخ وتناول الطعام' },
    'outdoor': { en: 'Outdoor Furniture', ar: 'الأثاث الخارجي' },
    'lighting': { en: 'Lighting', ar: 'الإضاءة' },
    'restaurant': { en: 'Restaurant', ar: 'المطعم' },
    'play-area': { en: 'Play Area', ar: 'منطقة اللعب' },
    'checkout': { en: 'Checkout', ar: 'الكاشير' },
    'customization': { en: 'Customization', ar: 'التخصيص' },
    'home-improvement': { en: 'Home Improvement', ar: 'تحسين المنزل' },
    'home-appliance': { en: 'Home Appliance', ar: 'الأجهزة المنزلية' },
    'prayer-room': { en: 'Prayer Room', ar: 'المصلى' },
    'workspace': { en: 'Workspaces', ar: 'مساحات العمل' },
    'garden': { en: 'Garden', ar: 'الحديقة' }
  };

  var ROOM_IMAGES = {
    'living-room': 'images/living-room.jpeg',
    'kids-area': 'images/kids.jpeg',
    'dining-room': 'images/dining-room.jpeg',
    'bedroom': 'images/bedroom.jpeg',
    'bathrooms': 'images/bedroom.jpeg',
    'bathroom': 'images/bedroom.jpeg',
    'meeting-room': 'images/workspace.jpg',
    'workspace': 'images/workspace.jpg'
  };

  var TRANSLATIONS = {
    en: {
      page_title_home: 'MDC - Home Furnishings',
      page_title_details: 'Room Details - MDC - Home Furnishings',
      promo_1: 'Get 10 - 15% off with MDC Friday Offer',
      promo_2: 'Enjoy 10–15% OFF this Friday with MDC!',
      promo_3: 'Make Your Friday Special – Save 10–15% with MDC!',
      nav_home: 'Home',
      nav_gallery: 'Gallery',
      nav_categories: 'Categories',
      nav_about: 'About MDC',
      nav_new_arrivals: 'New Arrivals',
      nav_new_badge: 'New',
      hero_eyebrow: 'MAKE YOUR SPACE SPECIAL',
      hero_title: 'Your Home. Your Style. Your Story.',
      hero_desc: 'Discover furniture that brings comfort, elegance, and personality to every corner of your home.',
      hero_btn_explore: 'Get Started',
      hero_btn_shop: 'Shop by Room',
      showroom_eyebrow: 'Interactive 3D Showroom',
      showroom_title: 'Explore Our Store Layout',
      showroom_desc: 'Navigate the 3D floor plan, click any room to inspect its furniture collection, or use the controls to zoom and rotate.',
      breadcrumb_store: 'Store Layout',
      back_to_showroom: 'Back to Showroom',
      details_products_title: 'Area Categories',
      shop_by_category: 'Shop by category',
      view_all: 'View all',
      jeddah_showroom: 'Jeddah showroom',
      expand_map: 'Expand map',
      collapse_map: 'Collapse map',
      close_map: 'Close',
      explore_rooms: 'Explore rooms',
      filter_all: 'All',
      shop_the_room: 'Shop the room',
      store_map: 'Store map',
      shop_by_room: 'Shop by room',
      floor_plan: 'Floor plan',
      view_room: 'View room',
      room_word: 'Room',
      product_fancy_chair: 'Fancy Chair',
      product_classic_sofa: 'Classic Sofa',
      product_antique_chair: 'Antique Chair',
      product_modern_sofa: 'Modern Sofa',
      product_comfort_sofa: 'Comfort Sofa',
      product_wooden_sidetable: 'Wooden Sidetable',
      details_settings_title: 'Showroom',
      style_art_deco: 'Art Deco',
      style_modern: 'Modern',
      style_classic: 'Classic'
    },
    ar: {
      page_title_home: 'MDC - مفروشات المنزل',
      page_title_details: 'تفاصيل الغرفة - MDC - مفروشات المنزل',
      promo_1: 'احصل على خصم 10 - 15% مع عرض الجمعة من MDC',
      promo_2: 'استمتع بخصم 10–15% هذا الجمعة مع MDC!',
      promo_3: 'اجعل جمعتك مميزة – وفر 10–15% مع MDC!',
      nav_home: 'الرئيسية',
      nav_gallery: 'المعرض',
      nav_categories: 'الفئات',
      nav_about: 'عن MDC',
      nav_new_arrivals: 'وصل حديثاً',
      nav_new_badge: 'جديد',
      hero_eyebrow: 'اجعل مساحتك مميزة',
      hero_title: 'منزلك. أسلوبك. حكايتك.',
      hero_desc: 'اكتشف أثاثاً يجمع بين الراحة والأناقة واللمسة الشخصية في كل زاوية من زوايا منزلك.',
      hero_btn_explore: 'ابدأ الآن',
      hero_btn_shop: 'تسوق حسب الغرفة',
      showroom_eyebrow: 'المعرض التفاعلي ثلاثي الأبعاد',
      showroom_title: 'استكشف مخطط المعرض',
      showroom_desc: 'تنقل في المخطط ثلاثي الأبعاد، واضغط على أي غرفة لاستعراض تشكيلتها أو استخدم أدوات التكبير والتدوير.',
      breadcrumb_store: 'مخطط المعرض',
      back_to_showroom: 'العودة إلى المعرض',
      details_products_title: 'فئات المنطقة',
      shop_by_category: 'تسوق حسب الفئة',
      view_all: 'عرض الكل',
      jeddah_showroom: 'معرض جدة',
      expand_map: 'تكبير الخريطة',
      collapse_map: 'طي الخريطة',
      close_map: 'إغلاق',
      explore_rooms: 'استكشف الغرف',
      filter_all: 'الكل',
      shop_the_room: 'تسوق الغرفة',
      store_map: 'خريطة المعرض',
      shop_by_room: 'تسوق حسب الغرفة',
      floor_plan: 'مخطط الطابق',
      view_room: 'عرض الغرفة',
      room_word: 'غرفة',
      product_fancy_chair: 'كرسي أنيق',
      product_classic_sofa: 'كنبة كلاسيكية',
      product_antique_chair: 'كرسي أنتيك',
      product_modern_sofa: 'كنبة عصرية',
      product_comfort_sofa: 'كنبة مريحة',
      product_wooden_sidetable: 'طاولة جانبية خشبية',
      details_settings_title: 'المعرض',
      style_art_deco: 'آرت ديكو',
      style_modern: 'مودرن',
      style_classic: 'كلاسيك'
    }
  };

  function getSelectedRoomId() {
    var params = new URLSearchParams(window.location.search);
    var room = params.get('room');
    return room ? room : 'living-room';
  }

  function formatRoomSlug(slug) {
    return String(slug || '')
      .split(/[-_]+/)
      .filter(Boolean)
      .map(function (word) {
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(' ');
  }

  function applyLanguage(lang, syncIframe) {
    var isRtl = lang === 'ar';
    var dict = TRANSLATIONS[lang] || TRANSLATIONS.en;

    document.documentElement.lang = isRtl ? 'ar' : 'en';
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';

    var bsLink = document.getElementById('bootstrapCss');
    if (bsLink) {
      var targetHref = isRtl ? BOOTSTRAP_RTL : BOOTSTRAP_LTR;
      if (bsLink.getAttribute('href') !== targetHref) {
        bsLink.setAttribute('href', targetHref);
      }
    }

    var elements = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < elements.length; i++) {
      var el = elements[i];
      var key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    }

    var roomId = getSelectedRoomId();
    var roomEntry = ROOM_NAMES[roomId];
    var roomLabel = roomEntry
      ? (roomEntry[lang] || roomEntry.en)
      : formatRoomSlug(roomId);
    var roomTitleEls = document.querySelectorAll('[data-room-title]');
    for (var j = 0; j < roomTitleEls.length; j++) {
      roomTitleEls[j].textContent = roomLabel;
    }

    var roomImageSrc = ROOM_IMAGES[roomId] || 'images/map.png';
    var roomImageEls = document.querySelectorAll('[data-room-image]');
    for (var k = 0; k < roomImageEls.length; k++) {
      if (roomImageEls[k].getAttribute('src') !== roomImageSrc) {
        roomImageEls[k].setAttribute('src', roomImageSrc);
      }
      roomImageEls[k].setAttribute('alt', roomLabel);
    }

    var isDetailsPage = !!document.querySelector('.room-detail');
    document.title = isDetailsPage
      ? roomLabel + ' - ' + (isRtl ? 'MDC - مفروشات المنزل' : 'MDC - Home Furnishings')
      : dict.page_title_home;

    var toggleBtn = document.getElementById('langToggleBtn');
    if (toggleBtn) {
      toggleBtn.setAttribute('title', isRtl ? 'Switch to English' : 'التبديل إلى العربية');
      toggleBtn.setAttribute('aria-label', isRtl ? 'Switch to English' : 'التبديل إلى العربية');
    }

    if (syncIframe) {
      var iframe = document.getElementById('mdcShowroomIframe');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({ type: 'CHANGE_LANGUAGE', language: lang }, '*');
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var params = new URLSearchParams(window.location.search);
    var paramLang = params.get('lang');
    var savedLang = localStorage.getItem('mdc_lang');
    var currentLang = (paramLang === 'ar' || paramLang === 'en')
      ? paramLang
      : (savedLang === 'ar' ? 'ar' : 'en');

    // Ensure showroom iframe boots in the saved language
    var iframe = document.getElementById('mdcShowroomIframe');
    if (iframe) {
      var baseSrc = 'showroom/index.html?embed=1&lang=' + currentLang;
      if (iframe.getAttribute('src') !== baseSrc) {
        iframe.setAttribute('src', baseSrc);
      }
    }

    applyLanguage(currentLang, false);

    var toggleBtn = document.getElementById('langToggleBtn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function (e) {
        e.preventDefault();
        currentLang = currentLang === 'ar' ? 'en' : 'ar';
        localStorage.setItem('mdc_lang', currentLang);
        applyLanguage(currentLang, true);
      });
    }

    var backBtn = document.getElementById('embedBackBtn');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'MDC_BACK_TO_SHOWROOM' }, '*');
        } else {
          window.location.href = 'index.html#storeLayout';
        }
      });
    }

    if (params.get('theme') === 'dark') {
      document.documentElement.classList.add('dark-mode');
    }

    window.addEventListener('message', function (event) {
      if (!event.data || typeof event.data !== 'object') return;
      if (event.data.type === 'CHANGE_THEME') {
        document.documentElement.classList.toggle('dark-mode', event.data.theme === 'dark');
      } else if (event.data.type === 'CHANGE_LANGUAGE') {
        if (event.data.language === 'ar' || event.data.language === 'en') {
          currentLang = event.data.language;
          localStorage.setItem('mdc_lang', currentLang);
          applyLanguage(currentLang, true);
        }
      }
    });
  });
})();
