/* ============================================================
   PATIALA TOURISM — script.js (Full Version)
   ============================================================ */
'use strict';

/* ─────────────────────────────────────────
   UTILITIES
───────────────────────────────────────── */
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function showToast(message, type = 'info', duration = 3200) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success:'fa-circle-check', error:'fa-circle-xmark', info:'fa-circle-info', warning:'fa-triangle-exclamation' };
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

/* ─────────────────────────────────────────
   1. LOADER — hides once video is ready (or after fallback delay)
───────────────────────────────────────── */
(function initLoader() {
  const loader = document.getElementById('loader');
  const video  = document.getElementById('heroBgVideo');

  function hideLoader() {
    loader.style.opacity = '0';
    loader.style.pointerEvents = 'none';
    setTimeout(() => { if (loader.parentNode) loader.remove(); }, 700);
  }

  // Hide once video can play
  if (video) {
    video.addEventListener('canplay', hideLoader, { once: true });
    // Fallback: hide after 3s regardless
    setTimeout(hideLoader, 3000);
  } else {
    // No video element — use original timing
    window.addEventListener('load', () => setTimeout(hideLoader, 1800));
  }
})();

/* ─────────────────────────────────────────
   1b. BACKGROUND VIDEO — play/pause + sound
───────────────────────────────────────── */
(function initVideoControls() {
  const video     = document.getElementById('heroBgVideo');
  const playBtn   = document.getElementById('videoToggleBtn');
  const playIcon  = document.getElementById('videoToggleIcon');
  const soundBtn  = document.getElementById('videoSoundBtn');
  const soundIcon = document.getElementById('videoSoundIcon');
  if (!video) return;

  // Browsers require videos to start muted for autoplay to work.
  // We start muted, then the user can click the sound button to unmute.
  video.muted = true;

  // Play only once: when it ends, stay on the last frame and show the play icon (press it to watch again)
  video.loop = false;
  const endImage = document.getElementById('heroEndImage');
  video.addEventListener('ended', () => {
    if (playIcon) playIcon.className = 'fa-solid fa-play';
    if (playBtn) playBtn.setAttribute('aria-label', 'Replay background video');
    if (endImage) endImage.classList.add('show');   // reveal the image once the video has finished
  });
  // Hide the image again whenever the video starts playing (e.g. replay)
  video.addEventListener('play', () => { if (endImage) endImage.classList.remove('show'); });

  // ── Play / Pause ──
  if (playBtn) {
    playBtn.addEventListener('click', () => {
      if (video.paused) {
        if (video.ended) video.currentTime = 0;
        video.play();
        playIcon.className = 'fa-solid fa-pause';
        playBtn.setAttribute('aria-label', 'Pause background video');
      } else {
        video.pause();
        playIcon.className = 'fa-solid fa-play';
        playBtn.setAttribute('aria-label', 'Play background video');
      }
    });
  }

  // ── Sound toggle ──
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      video.muted = !video.muted;
      if (video.muted) {
        soundIcon.className = 'fa-solid fa-volume-xmark';
        soundBtn.setAttribute('aria-label', 'Unmute video');
        showToast('🔇 Video muted', 'info', 1800);
      } else {
        soundIcon.className = 'fa-solid fa-volume-high';
        soundBtn.setAttribute('aria-label', 'Mute video');
        showToast('🔊 Sound on', 'success', 1800);
      }
    });
  }

  // Pause video when tab is hidden (battery/performance)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { video.pause(); }
    else if (!video.ended && playIcon && playIcon.classList.contains('fa-pause')) { video.play(); }
  });
})();

/* ─────────────────────────────────────────
   1c. MODAL — open / close
───────────────────────────────────────── */
(function initModal() {
  const overlay   = document.getElementById('aboutModal');
  const openBtn   = document.getElementById('openModalBtn');
  const closeBtn  = document.getElementById('closeModalBtn');
  const ctaBtn    = document.getElementById('modalExploreBtn');
  if (!overlay) return;

  function openModal() {
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (openBtn) openBtn.focus();
  }

  if (openBtn)  openBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (ctaBtn)   ctaBtn.addEventListener('click', closeModal);

  // Close on overlay backdrop click
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });
})();

/* ─────────────────────────────────────────
   1d. DYNAMIC TEXT — rotating hero taglines
───────────────────────────────────────── */
(function initDynamicText() {
  const taglineEl = document.getElementById('heroDynamicTagline');
  const subEl     = document.getElementById('heroDynamicSub');
  if (!taglineEl || !subEl) return;

  const taglines = [
    'The Royal City of Punjab',
    'जय पटियाला — Jai Patiala',
    'Heritage · Culture · Spirit',
  ];
  const subs = [
    'The Royal City of Punjab — Where Heritage Meets Heart',
    'Explore Forts, Flavours & Festivals',
    '260+ Years of Glorious Royal History',
    'Your Ultimate Patiala Travel Guide 2026',
  ];

  let idx = 0;
  // Start rotation after initial animation delay
  setTimeout(() => {
    setInterval(() => {
      idx = (idx + 1) % taglines.length;
      [taglineEl, subEl].forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(-8px)';
      });
      setTimeout(() => {
        taglineEl.textContent = taglines[idx];
        subEl.textContent     = subs[idx];
        [taglineEl, subEl].forEach(el => {
          el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
          el.style.opacity    = '1';
          el.style.transform  = 'none';
        });
      }, 450);
    }, 4500);
  }, 3500);
})();

/* ─────────────────────────────────────────
   1e. "EXPLORE NOW" SMOOTH SCROLL
───────────────────────────────────────── */
(function initExploreBtn() {
  const btn = document.getElementById('exploreNowBtn');
  if (!btn) return;
  btn.addEventListener('click', (e) => {
    const href   = btn.getAttribute('href');
    const target = href ? document.querySelector(href) : null;
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
})();

/* ─────────────────────────────────────────
   2. PROGRESS BAR (top + side %)
───────────────────────────────────────── */
const progressBarTop     = document.getElementById('progressBarTop');
const progressSidebarFill = document.getElementById('progressSidebarFill');
const progressPct        = document.getElementById('progressPct');

window.addEventListener('scroll', () => {
  const scrollTop  = window.scrollY;
  const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
  const pct        = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
  progressBarTop.style.width          = `${pct}%`;
  progressSidebarFill.style.height    = `${pct}%`;
  progressPct.textContent             = `${pct}%`;
  progressBarTop.setAttribute('aria-valuenow', pct);
});

/* ─────────────────────────────────────────
   3. BACK TO TOP
───────────────────────────────────────── */
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  backToTop.classList.toggle('show', window.scrollY > 400);
});
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ─────────────────────────────────────────
   4. DARK MODE
───────────────────────────────────────── */
const darkToggle = document.getElementById('darkToggle');
const savedTheme = localStorage.getItem('patiala_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
darkToggle.querySelector('i').className = savedTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';

darkToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('patiala_theme', next);
  darkToggle.querySelector('i').className = next === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  showToast(`${next === 'dark' ? '🌙 Dark' : '☀️ Light'} mode enabled`, 'info', 2000);
});

/* ─────────────────────────────────────────
   6. GLOBAL SEARCH
───────────────────────────────────────── */
const searchToggle  = document.getElementById('searchToggle');
const globalSearch  = document.getElementById('globalSearch');
const searchResults = document.getElementById('searchResults');

const SEARCH_INDEX = [
  { title: 'History of Patiala',        href: '#history',       desc: 'Founded in 1763, Phulkian dynasty, Baba Ala Singh' },
  { title: 'Places to Visit',            href: '#places',        desc: 'Qila Mubarak, Sheesh Mahal, Bahadurgarh Fort, Moti Bagh' },
  { title: 'Photo Gallery',              href: '#gallery',       desc: 'Photos of Patiala landmarks, culture, food' },
  { title: 'Interactive Map',            href: '#map',           desc: 'OpenStreetMap of Patiala with pinned locations' },
  { title: 'Weather Forecast',           href: '#weather',       desc: '7-day live weather for Patiala' },
  { title: 'Budget Tracker',             href: '#budget',        desc: 'Track trip expenses, daily budget, export CSV/PDF' },
  { title: 'Trip To-Do List',            href: '#todo',          desc: 'Plan your tasks, priority, done status' },
  { title: 'Travel Chat & Groups',       href: '#chat',          desc: 'Chat with tourists, create groups by email' },
  { title: 'Famous Food',                href: '#food',          desc: 'Lassi, Kulcha, Kebab, Sarson da Saag, Restaurants' },
  { title: 'Shopping Guide',             href: '#shopping',      desc: 'Phulkari, Patiala salwar, jewelry, juttis, souvenirs' },
  { title: 'Festivals & Events 2026',    href: '#festivals',     desc: 'Lohri, Holi, Baisakhi, Diwali, Gurpurab' },
  { title: 'Famous Personalities',       href: '#personalities', desc: 'Milkha Singh, Maharaja Bhupinder Singh, Bade Ghulam Ali Khan' },
  { title: 'English to Punjabi Translator', href: '#translator', desc: 'Translate English text to Punjabi language' },
  { title: 'Currency Converter',         href: '#currency',      desc: 'Convert USD, EUR, GBP, AED to Indian Rupees' },
  { title: 'Transport Facilities',       href: '#transport',     desc: 'Train, bus, flight, cab, auto booking links' },
  { title: 'Places to Stay',             href: '#stay',          desc: 'Hotels, lodges, guesthouses with price & rating filter' },
  { title: 'Patiala Quiz',               href: '#quiz',          desc: 'Test your knowledge about Patiala' },
  { title: 'Emergency Contacts',         href: '#emergency',     desc: 'Police 100, Ambulance 102, Fire 101, Tourist helpline' },
  { title: 'Share & QR Code',            href: '#qrcode',        desc: 'Generate QR code and share website' },
];

searchToggle.addEventListener('click', () => {
  globalSearch.classList.toggle('open');
  if (globalSearch.classList.contains('open')) globalSearch.focus();
  else { globalSearch.value = ''; searchResults.style.display = 'none'; }
});

globalSearch.addEventListener('input', () => {
  const q = globalSearch.value.trim().toLowerCase();
  if (!q) { searchResults.style.display = 'none'; return; }
  const results = SEARCH_INDEX.filter(item =>
    item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q)
  ).slice(0, 6);
  if (!results.length) { searchResults.innerHTML = '<div class="sr-no-result">No results found</div>'; searchResults.style.display = 'block'; return; }
  searchResults.innerHTML = results.map(r => `
    <a class="sr-item" href="${r.href}" role="option">
      <strong>${r.title}</strong>
      <span>${r.desc}</span>
    </a>`).join('');
  searchResults.style.display = 'block';
});

document.addEventListener('click', e => {
  if (!document.getElementById('navSearchWrap').contains(e.target)) {
    searchResults.style.display = 'none';
  }
});

searchResults.addEventListener('click', () => {
  searchResults.style.display = 'none';
  globalSearch.value = '';
  globalSearch.classList.remove('open');
});

/* ─────────────────────────────────────────
   7. MULTILINGUAL (EN / HI / PA)
───────────────────────────────────────── */
const I18N = {
  en: {
    nav_history:'History', nav_places:'Places', nav_gallery:'Gallery', nav_map:'Map',
    nav_weather:'Weather', nav_budget:'Budget', nav_todo:'To-Do', nav_chat:'Chat',
    nav_food:'Food', nav_shopping:'Shopping', nav_festivals:'Festivals', nav_people:'People',
    nav_translate:'Translate', nav_currency:'Currency', nav_transport:'Transport',
    nav_stay:'Stay', nav_quiz:'Quiz', nav_emergency:'Emergency', nav_qr:'Share',
    hero_welcome:'The Royal City of Punjab', hero_discover:'Discover',
    hero_sub:'The Royal City of Punjab — Where Heritage Meets Heart', hero_btn:'Begin the Journey',
    history_title:'History of Patiala', history_sub:'A legacy carved in gold and courage',
    places_title:'Places to Visit', places_sub:'Explore the jewels of the royal city',
    gallery_title:'Photo Gallery', gallery_sub:'Visual journey through Patiala — tap to enlarge, swipe to browse',
    map_title:'Interactive Map', map_sub:"Explore Patiala's landmarks on the map",
    weather_title:'Patiala Weather', weather_sub:'Live 7-day forecast — plan your visit wisely',
    budget_title:'Budget Tracker', budget_sub:'Plan your trip expenses smartly',
    todo_title:'Trip To-Do List', todo_sub:"Don't miss anything on your Patiala adventure",
    chat_title:'Travel Chat & Groups', chat_sub:'Connect with fellow tourists visiting Patiala',
    food_title:'Famous Food & Places', food_sub:'Taste the royal flavors of Patiala',
    shopping_title:'Shopping Guide', shopping_sub:"Take home the best of Patiala's craft, culture & style",
    festivals_title:'Festivals & Events 2026', festivals_sub:'Experience the spirit of Patiala',
    people_title:'Famous Personalities', people_sub:'Icons who made Patiala proud',
    translate_title:'English → Punjabi Translator', translate_sub:'Communicate with locals in their language',
    currency_title:'Currency Converter', currency_sub:'Convert your currency to Indian Rupees easily',
    transport_title:'Transport Facilities', transport_sub:'Getting to and around Patiala',
    stay_title:'Places to Stay', stay_sub:'Hotels, lodges & guesthouses in Patiala',
    quiz_title:'Quiz — How Well Do You Know Patiala?', quiz_sub:'Test your knowledge of the Royal City!',
    emergency_title:'Emergency Contacts', emergency_sub:'Important numbers to keep handy during your visit',
    qr_title:'Share This Website', qr_sub:'Generate a QR code to share Patiala Tourism',
  },
  hi: {
    nav_history:'इतिहास', nav_places:'स्थान', nav_gallery:'गैलरी', nav_map:'नक्शा',
    nav_weather:'मौसम', nav_budget:'बजट', nav_todo:'सूची', nav_chat:'चैट',
    nav_food:'खाना', nav_shopping:'खरीदारी', nav_festivals:'त्यौहार', nav_people:'हस्तियाँ',
    nav_translate:'अनुवाद', nav_currency:'मुद्रा', nav_transport:'परिवहन',
    nav_stay:'ठहरना', nav_quiz:'क्विज', nav_emergency:'आपातकाल', nav_qr:'साझा करें',
    hero_welcome:'स्वागत है — Welcome', hero_discover:'खोजें',
    hero_sub:'पंजाब का शाही शहर — जहाँ विरासत दिल से मिलती है', hero_btn:'यात्रा शुरू करें',
    history_title:'पटियाला का इतिहास', history_sub:'सोने और साहस में गढ़ी विरासत',
    places_title:'देखने योग्य स्थान', places_sub:'शाही शहर के रत्नों की खोज करें',
    gallery_title:'फ़ोटो गैलरी', gallery_sub:'पटियाला की दृश्य यात्रा',
    map_title:'इंटरैक्टिव नक्शा', map_sub:'पटियाला के स्थलों का नक्शे पर अन्वेषण करें',
    weather_title:'पटियाला मौसम', weather_sub:'7 दिन का लाइव पूर्वानुमान',
    budget_title:'बजट ट्रैकर', budget_sub:'अपने यात्रा खर्च की योजना बनाएं',
    todo_title:'यात्रा सूची', todo_sub:'पटियाला में कुछ भी न छूटे',
    chat_title:'यात्रा चैट और समूह', chat_sub:'पटियाला आने वाले पर्यटकों से जुड़ें',
    food_title:'प्रसिद्ध भोजन और स्थान', food_sub:'पटियाला के शाही स्वाद चखें',
    shopping_title:'खरीदारी गाइड', shopping_sub:'पटियाला की कला, संस्कृति और शैली',
    festivals_title:'त्यौहार और कार्यक्रम 2026', festivals_sub:'पटियाला की भावना का अनुभव करें',
    people_title:'प्रसिद्ध हस्तियाँ', people_sub:'जिन्होंने पटियाला को गौरवान्वित किया',
    translate_title:'अंग्रेज़ी → पंजाबी अनुवादक', translate_sub:'स्थानीय लोगों से उनकी भाषा में बात करें',
    currency_title:'मुद्रा परिवर्तक', currency_sub:'अपनी मुद्रा को भारतीय रुपए में बदलें',
    transport_title:'परिवहन सुविधाएं', transport_sub:'पटियाला आना और घूमना',
    stay_title:'ठहरने के स्थान', stay_sub:'पटियाला में होटल, लॉज और गेस्टहाउस',
    quiz_title:'क्विज — आप पटियाला को कितना जानते हैं?', quiz_sub:'शाही शहर के बारे में अपना ज्ञान परखें!',
    emergency_title:'आपातकालीन संपर्क', emergency_sub:'यात्रा के दौरान महत्वपूर्ण नंबर',
    qr_title:'वेबसाइट साझा करें', qr_sub:'QR कोड बनाएं और पटियाला टूरिज्म साझा करें',
  },
  pa: {
    nav_history:'ਇਤਿਹਾਸ', nav_places:'ਥਾਵਾਂ', nav_gallery:'ਗੈਲਰੀ', nav_map:'ਨਕਸ਼ਾ',
    nav_weather:'ਮੌਸਮ', nav_budget:'ਬਜਟ', nav_todo:'ਸੂਚੀ', nav_chat:'ਚੈਟ',
    nav_food:'ਖਾਣਾ', nav_shopping:'ਖਰੀਦਦਾਰੀ', nav_festivals:'ਤਿਉਹਾਰ', nav_people:'ਹਸਤੀਆਂ',
    nav_translate:'ਅਨੁਵਾਦ', nav_currency:'ਮੁਦਰਾ', nav_transport:'ਆਵਾਜਾਈ',
    nav_stay:'ਠਹਿਰਨਾ', nav_quiz:'ਕਵਿਜ਼', nav_emergency:'ਐਮਰਜੈਂਸੀ', nav_qr:'ਸਾਂਝਾ ਕਰੋ',
    hero_welcome:'The Royal City of Punjab', hero_discover:'ਖੋਜੋ',
    hero_sub:'ਪੰਜਾਬ ਦਾ ਸ਼ਾਹੀ ਸ਼ਹਿਰ — ਜਿੱਥੇ ਵਿਰਾਸਤ ਦਿਲ ਨਾਲ ਮਿਲਦੀ ਹੈ', hero_btn:'ਯਾਤਰਾ ਸ਼ੁਰੂ ਕਰੋ',
    history_title:'ਪਟਿਆਲਾ ਦਾ ਇਤਿਹਾਸ', history_sub:'ਸੋਨੇ ਅਤੇ ਹਿੰਮਤ ਵਿੱਚ ਉੱਕਰੀ ਵਿਰਾਸਤ',
    places_title:'ਦੇਖਣ ਵਾਲੀਆਂ ਥਾਵਾਂ', places_sub:'ਸ਼ਾਹੀ ਸ਼ਹਿਰ ਦੇ ਹੀਰਿਆਂ ਦੀ ਖੋਜ',
    gallery_title:'ਫ਼ੋਟੋ ਗੈਲਰੀ', gallery_sub:'ਪਟਿਆਲਾ ਦੀ ਦ੍ਰਿਸ਼ਟੀ ਯਾਤਰਾ',
    map_title:'ਇੰਟਰੈਕਟਿਵ ਨਕਸ਼ਾ', map_sub:'ਪਟਿਆਲਾ ਦੇ ਸਥਾਨਾਂ ਨੂੰ ਨਕਸ਼ੇ ਉੱਤੇ ਦੇਖੋ',
    weather_title:'ਪਟਿਆਲਾ ਮੌਸਮ', weather_sub:'7 ਦਿਨਾਂ ਦੀ ਲਾਈਵ ਭਵਿੱਖਬਾਣੀ',
    budget_title:'ਬਜਟ ਟਰੈਕਰ', budget_sub:'ਆਪਣੇ ਸਫ਼ਰ ਦੇ ਖਰਚੇ ਦੀ ਯੋਜਨਾ ਬਣਾਓ',
    todo_title:'ਸਫ਼ਰ ਸੂਚੀ', todo_sub:'ਪਟਿਆਲਾ ਵਿੱਚ ਕੁਝ ਨਾ ਭੁੱਲੋ',
    chat_title:'ਯਾਤਰਾ ਚੈਟ ਅਤੇ ਗਰੁੱਪ', chat_sub:'ਪਟਿਆਲਾ ਆਉਣ ਵਾਲੇ ਸੈਲਾਨੀਆਂ ਨਾਲ ਜੁੜੋ',
    food_title:'ਮਸ਼ਹੂਰ ਖਾਣਾ ਅਤੇ ਥਾਵਾਂ', food_sub:'ਪਟਿਆਲਾ ਦੇ ਸ਼ਾਹੀ ਸੁਆਦ ਚੱਖੋ',
    shopping_title:'ਖਰੀਦਦਾਰੀ ਗਾਈਡ', shopping_sub:'ਪਟਿਆਲਾ ਦੀ ਕਲਾ, ਸੱਭਿਆਚਾਰ ਅਤੇ ਸ਼ੈਲੀ',
    festivals_title:'ਤਿਉਹਾਰ ਅਤੇ ਸਮਾਗਮ 2026', festivals_sub:'ਪਟਿਆਲਾ ਦੀ ਭਾਵਨਾ ਦਾ ਅਨੁਭਵ ਕਰੋ',
    people_title:'ਮਸ਼ਹੂਰ ਹਸਤੀਆਂ', people_sub:'ਜਿਨ੍ਹਾਂ ਨੇ ਪਟਿਆਲਾ ਨੂੰ ਮਾਣ ਦਿਵਾਇਆ',
    translate_title:'ਅੰਗਰੇਜ਼ੀ → ਪੰਜਾਬੀ ਅਨੁਵਾਦਕ', translate_sub:'ਸਥਾਨਕ ਲੋਕਾਂ ਨਾਲ ਉਨ੍ਹਾਂ ਦੀ ਭਾਸ਼ਾ ਵਿੱਚ ਗੱਲ ਕਰੋ',
    currency_title:'ਮੁਦਰਾ ਪਰਿਵਰਤਕ', currency_sub:'ਆਪਣੀ ਮੁਦਰਾ ਨੂੰ ਭਾਰਤੀ ਰੁਪਏ ਵਿੱਚ ਬਦਲੋ',
    transport_title:'ਆਵਾਜਾਈ ਸੁਵਿਧਾਵਾਂ', transport_sub:'ਪਟਿਆਲਾ ਆਉਣਾ ਅਤੇ ਘੁੰਮਣਾ',
    stay_title:'ਠਹਿਰਨ ਦੀਆਂ ਥਾਵਾਂ', stay_sub:'ਪਟਿਆਲਾ ਵਿੱਚ ਹੋਟਲ, ਲੌਜ ਅਤੇ ਗੈਸਟਹਾਊਸ',
    quiz_title:'ਕਵਿਜ਼ — ਤੁਸੀਂ ਪਟਿਆਲਾ ਨੂੰ ਕਿੰਨਾ ਜਾਣਦੇ ਹੋ?', quiz_sub:'ਸ਼ਾਹੀ ਸ਼ਹਿਰ ਬਾਰੇ ਆਪਣਾ ਗਿਆਨ ਪਰਖੋ!',
    emergency_title:'ਐਮਰਜੈਂਸੀ ਸੰਪਰਕ', emergency_sub:'ਯਾਤਰਾ ਦੌਰਾਨ ਮਹੱਤਵਪੂਰਨ ਨੰਬਰ',
    qr_title:'ਵੈੱਬਸਾਈਟ ਸਾਂਝੀ ਕਰੋ', qr_sub:'QR ਕੋਡ ਬਣਾਓ ਅਤੇ ਪਟਿਆਲਾ ਟੂਰਿਜ਼ਮ ਸਾਂਝਾ ਕਰੋ',
  }
};

let currentLang = localStorage.getItem('patiala_lang') || 'en';

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('patiala_lang', lang);
  document.documentElement.setAttribute('data-lang', lang);
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (I18N[lang] && I18N[lang][key]) el.textContent = I18N[lang][key];
  });
  document.querySelectorAll('.lang-btn').forEach(btn => {
    const isActive = btn.dataset.lang === lang;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive);
  });
}

document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    applyLanguage(btn.dataset.lang);
    showToast(`Language changed to ${btn.textContent}`, 'success', 2000);
  });
});

applyLanguage(currentLang);

/* ─────────────────────────────────────────
   8. SCROLL REVEAL
───────────────────────────────────────── */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('revealed'); revealObserver.unobserve(entry.target); }
  });
}, { threshold: 0.08 });

document.querySelectorAll('.place-card,.food-card,.festival-card,.transport-card,.shop-cat-card,.person-card,.emergency-card,.gallery-item').forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

/* ─────────────────────────────────────────
   9. SMOOTH SCROLL
───────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

/* ─────────────────────────────────────────
   10. HERO PARALLAX
───────────────────────────────────────── */
window.addEventListener('scroll', () => {
  const hero = document.getElementById('hero');
  if (hero) hero.style.backgroundPositionY = `${window.scrollY * 0.35}px`;
});

/* ─────────────────────────────────────────
   11. PHOTO GALLERY — filters + lightbox + swipe
───────────────────────────────────────── */
let galleryItems   = [];
let lightboxIndex  = 0;
let touchStartX    = 0;

function buildGalleryItems() {
  galleryItems = [...document.querySelectorAll('.gallery-item')];
}

document.querySelectorAll('.gallery-filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.gallery-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    document.querySelectorAll('.gallery-item').forEach(item => {
      const match = filter === 'all' || item.dataset.category === filter;
      item.style.display = match ? '' : 'none';
      item.style.animation = match ? 'fadeIn 0.4s ease' : '';
    });
    buildGalleryItems();
  });
});

function openLightbox(index) {
  buildGalleryItems();
  const visible = galleryItems.filter(i => i.style.display !== 'none');
  if (!visible.length) return;
  lightboxIndex = index;
  const item = visible[index];
  document.getElementById('lightboxImg').src = item.dataset.src;
  document.getElementById('lightboxImg').alt = item.querySelector('img').alt;
  document.getElementById('lightboxCaption').textContent = item.dataset.caption || '';
  document.getElementById('lightbox').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').style.display = 'none';
  document.body.style.overflow = '';
}

function navigateLightbox(dir) {
  const visible = galleryItems.filter(i => i.style.display !== 'none');
  lightboxIndex = (lightboxIndex + dir + visible.length) % visible.length;
  const item = visible[lightboxIndex];
  const img  = document.getElementById('lightboxImg');
  img.style.opacity = '0';
  setTimeout(() => {
    img.src = item.dataset.src;
    img.alt = item.querySelector('img').alt;
    document.getElementById('lightboxCaption').textContent = item.dataset.caption || '';
    img.style.opacity = '1';
  }, 200);
}

document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
document.getElementById('lightboxPrev').addEventListener('click', () => navigateLightbox(-1));
document.getElementById('lightboxNext').addEventListener('click', () => navigateLightbox(1));
document.getElementById('lightbox').addEventListener('click', e => { if (e.target === document.getElementById('lightbox')) closeLightbox(); });

document.addEventListener('keydown', e => {
  if (document.getElementById('lightbox').style.display === 'flex') {
    if (e.key === 'ArrowRight') navigateLightbox(1);
    if (e.key === 'ArrowLeft')  navigateLightbox(-1);
    if (e.key === 'Escape')     closeLightbox();
  }
});

// Touch swipe for lightbox
document.getElementById('lightbox').addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
document.getElementById('lightbox').addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) navigateLightbox(diff > 0 ? 1 : -1);
}, { passive: true });

// Attach click to gallery items
document.querySelectorAll('.gallery-item').forEach((item, idx) => {
  item.addEventListener('click', () => openLightbox(idx));
  item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openLightbox(idx); });
});

buildGalleryItems();

/* ─────────────────────────────────────────
   12. MAP (Leaflet + OpenStreetMap)
───────────────────────────────────────── */
const MAP_MARKERS = [
  { lat:30.3398, lng:76.3869, name:'Qila Mubarak',                 category:'heritage',  icon:'🏯', desc:'Iconic Blessed Fort — heart of Patiala' },
  { lat:30.3601, lng:76.4102, name:'Bahadurgarh Fort',              category:'heritage',  icon:'🏰', desc:'Historic summer retreat of the royal family' },
  { lat:30.3350, lng:76.4012, name:'Sheesh Mahal',                  category:'heritage',  icon:'✨', desc:'Palace of Mirrors — now a museum' },
  { lat:30.3280, lng:76.3950, name:'Moti Bagh Palace',              category:'heritage',  icon:'🏛️', desc:'Home of National Institute of Sports' },
  { lat:30.3450, lng:76.3780, name:'Gurudwara Dukh Niwaran Sahib', category:'spiritual', icon:'⛪', desc:'Sacred Sikh shrine — remover of sorrows' },
  { lat:30.3420, lng:76.3860, name:'Kali Mata Mandir',              category:'spiritual', icon:'🛕', desc:'Ancient temple in Qila Mubarak complex' },
  { lat:30.3380, lng:76.3900, name:'Gian Chand Lassi Wala',         category:'food',      icon:'🥛', desc:'Famous lassi in Adalat Bazaar' },
  { lat:30.3360, lng:76.3870, name:'Biji da Dhaba',                 category:'food',      icon:'🍛', desc:'Authentic Punjabi cuisine' },
  { lat:30.3310, lng:76.3940, name:'Hotel Noormahal',               category:'stay',      icon:'🏨', desc:'Heritage palace hotel' },
  { lat:30.3390, lng:76.3880, name:'Hotel Amar',                    category:'stay',      icon:'🏩', desc:'Popular mid-range hotel' },
];

let leafletMap = null;
let allLeafletMarkers = [];

function initMap() {
  if (leafletMap) return;
  leafletMap = L.map('leaflet-map').setView([30.3398, 76.3869], 14);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom:19
  }).addTo(leafletMap);
  MAP_MARKERS.forEach(m => {
    const marker = L.marker([m.lat, m.lng]).addTo(leafletMap)
      .bindPopup(`<b>${m.icon} ${m.name}</b><br><small>${m.desc}</small>`);
    marker._category = m.category;
    allLeafletMarkers.push(marker);
  });
}

const mapObserver = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) { initMap(); mapObserver.disconnect(); }
}, { threshold: 0.2 });
mapObserver.observe(document.getElementById('map'));

document.querySelectorAll('.map-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.map-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    allLeafletMarkers.forEach(marker => {
      if (filter === 'all' || marker._category === filter) marker.addTo(leafletMap);
      else leafletMap.removeLayer(marker);
    });
  });
});

/* ─────────────────────────────────────────
   13. WEATHER (Open-Meteo)
───────────────────────────────────────── */
const WMO = {
  0:{label:'Clear Sky',icon:'☀️'},1:{label:'Mainly Clear',icon:'🌤️'},2:{label:'Partly Cloudy',icon:'⛅'},
  3:{label:'Overcast',icon:'☁️'},45:{label:'Foggy',icon:'🌫️'},48:{label:'Icy Fog',icon:'🌫️'},
  51:{label:'Light Drizzle',icon:'🌦️'},53:{label:'Drizzle',icon:'🌦️'},55:{label:'Heavy Drizzle',icon:'🌧️'},
  61:{label:'Light Rain',icon:'🌧️'},63:{label:'Rain',icon:'🌧️'},65:{label:'Heavy Rain',icon:'🌧️'},
  71:{label:'Light Snow',icon:'🌨️'},73:{label:'Snow',icon:'❄️'},75:{label:'Heavy Snow',icon:'❄️'},
  80:{label:'Rain Showers',icon:'🌦️'},81:{label:'Heavy Showers',icon:'⛈️'},95:{label:'Thunderstorm',icon:'⛈️'},99:{label:'Hail Storm',icon:'⛈️'},
};
const getWMO = code => WMO[code] || {label:'Unknown',icon:'🌡️'};
const fmtDay = d => new Date(d).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});

const weatherObs = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) { fetchWeather(); weatherObs.disconnect(); }
}, { threshold:0.1 });
weatherObs.observe(document.getElementById('weather'));

/* ─────────────────────────────────────────
   14. BUDGET TRACKER
───────────────────────────────────────── */
let budgetData = { days:3, people:2, total:10000, expenses:[] };
let budgetChart = null;
const CAT_COLORS = { food:'#e63946',stay:'#2a9d8f',transport:'#e9c46a',entry:'#f4a261',shopping:'#6d6875',other:'#457b9d' };

document.getElementById('setupBudgetBtn').addEventListener('click', () => {
  budgetData = {
    days:    parseInt(document.getElementById('numDays').value)    || 3,
    people:  parseInt(document.getElementById('numPeople').value)  || 1,
    total:   parseFloat(document.getElementById('totalBudget').value) || 10000,
    expenses: []
  };
  const sel = document.getElementById('expenseDay');
  sel.innerHTML = '';
  for (let i = 1; i <= budgetData.days; i++) sel.innerHTML += `<option value="${i}">Day ${i}</option>`;
  document.getElementById('budgetTracker').style.display = 'block';
  updateBudgetUI();
  showToast('Budget tracker started! 💰', 'success');
});

document.getElementById('addExpenseBtn').addEventListener('click', () => {
  const desc = document.getElementById('expenseDesc').value.trim();
  const amt  = parseFloat(document.getElementById('expenseAmt').value);
  if (!desc || isNaN(amt) || amt <= 0) { showToast('Please enter a valid description and amount.','error'); return; }
  budgetData.expenses.push({ id:Date.now(), desc, amount:amt, day:parseInt(document.getElementById('expenseDay').value), category:document.getElementById('expenseCategory').value });
  document.getElementById('expenseDesc').value = '';
  document.getElementById('expenseAmt').value  = '';
  updateBudgetUI();
  showToast('Expense added!','success',1800);
});

function updateBudgetUI() {
  const spent     = budgetData.expenses.reduce((s,e) => s + e.amount, 0);
  const remaining = budgetData.total - spent;
  const pct       = Math.min(100,(spent/budgetData.total)*100).toFixed(1);
  document.getElementById('budgetSummary').innerHTML = `
    <div class="budget-stat"><span>Total Budget</span><strong>₹${budgetData.total.toLocaleString('en-IN')}</strong></div>
    <div class="budget-stat"><span>Total Spent</span><strong class="${spent>budgetData.total?'over-budget':''}">₹${spent.toLocaleString('en-IN')}</strong></div>
    <div class="budget-stat"><span>Remaining</span><strong class="${remaining<0?'over-budget':'in-budget'}">₹${remaining.toLocaleString('en-IN')}</strong></div>
    <div class="budget-stat"><span>Daily Budget</span><strong>₹${(budgetData.total/budgetData.days).toLocaleString('en-IN')}</strong></div>
    <div class="budget-stat"><span>Per Person/Day</span><strong>₹${(budgetData.total/budgetData.days/budgetData.people).toFixed(0)}</strong></div>
    <div class="budget-stat"><span>Days</span><strong>${budgetData.days}</strong></div>
    <div class="budget-progress-wrap"><div class="budget-progress-bar"><div class="budget-progress-fill ${pct>=90?'danger':pct>=70?'warning':''}" style="width:${pct}%"></div></div><span>${pct}% used</span></div>`;
  const listEl = document.getElementById('expenseList');
  listEl.innerHTML = budgetData.expenses.length === 0
    ? '<p class="empty-msg">No expenses yet.</p>'
    : `<table class="expense-table"><thead><tr><th>Day</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>${budgetData.expenses.map(e=>`<tr><td>Day ${e.day}</td><td>${escapeHtml(e.desc)}</td><td><span class="cat-badge" style="background:${CAT_COLORS[e.category]}">${e.category}</span></td><td>₹${e.amount.toLocaleString('en-IN')}</td><td><button class="del-btn" onclick="deleteExpense(${e.id})" aria-label="Delete expense"><i class="fa-solid fa-trash"></i></button></td></tr>`).join('')}</tbody></table>`;
  renderBudgetChart();
}

function deleteExpense(id) {
  budgetData.expenses = budgetData.expenses.filter(e => e.id !== id);
  updateBudgetUI();
  showToast('Expense removed','info',1800);
}

function renderBudgetChart() {
  const cats = {};
  budgetData.expenses.forEach(e => { cats[e.category] = (cats[e.category]||0) + e.amount; });
  const labels = Object.keys(cats), values = Object.values(cats);
  if (!labels.length) return;
  const ctx = document.getElementById('budgetChart').getContext('2d');
  if (budgetChart) budgetChart.destroy();
  budgetChart = new Chart(ctx, {
    type:'doughnut',
    data:{ labels, datasets:[{ data:values, backgroundColor:labels.map(l=>CAT_COLORS[l]||'#ccc'), borderWidth:2, borderColor:'#fff' }] },
    options:{ responsive:true, plugins:{ legend:{ position:'bottom' }, tooltip:{ callbacks:{ label: c=>` ₹${c.parsed.toLocaleString('en-IN')}` } } } }
  });
}

// Export Budget CSV
document.getElementById('exportBudgetCSV').addEventListener('click', () => {
  if (!budgetData.expenses.length) { showToast('No expenses to export','warning'); return; }
  const rows = [['Day','Description','Category','Amount (₹)'], ...budgetData.expenses.map(e=>[`Day ${e.day}`,e.desc,e.category,e.amount])];
  downloadCSV(rows, 'patiala_budget.csv');
  showToast('Budget exported as CSV!','success');
});

// Export Budget PDF (print)
document.getElementById('exportBudgetPDF').addEventListener('click', () => {
  if (!budgetData.expenses.length) { showToast('No expenses to export','warning'); return; }
  const win = window.open('','_blank');
  const spent = budgetData.expenses.reduce((s,e)=>s+e.amount,0);
  win.document.write(`<html><head><title>Patiala Budget</title><style>body{font-family:sans-serif;padding:2rem}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:8px}th{background:#c9771e;color:#fff}</style></head><body><h1>🏯 Patiala Trip Budget</h1><p>Total Budget: ₹${budgetData.total} | Days: ${budgetData.days} | People: ${budgetData.people}</p><p>Total Spent: ₹${spent} | Remaining: ₹${budgetData.total-spent}</p><table><thead><tr><th>Day</th><th>Description</th><th>Category</th><th>Amount (₹)</th></tr></thead><tbody>${budgetData.expenses.map(e=>`<tr><td>Day ${e.day}</td><td>${e.desc}</td><td>${e.category}</td><td>₹${e.amount}</td></tr>`).join('')}</tbody></table></body></html>`);
  win.document.close();
  win.print();
  showToast('Budget PDF ready to print!','success');
});

/* ─────────────────────────────────────────
   15. TO-DO LIST
───────────────────────────────────────── */
let todos = JSON.parse(localStorage.getItem('patiala_todos')||'[]');
let todoFilter = 'all';
const saveTodos = () => localStorage.setItem('patiala_todos', JSON.stringify(todos));

function renderTodos() {
  let filtered = todos;
  if (todoFilter === 'active') filtered = todos.filter(t=>!t.done);
  if (todoFilter === 'done')   filtered = todos.filter(t=> t.done);
  const list = document.getElementById('todoList');
  list.innerHTML = filtered.length === 0
    ? '<li class="empty-todo">Nothing here yet!</li>'
    : filtered.map(t=>`<li class="todo-item ${t.done?'done':''}"><button class="todo-check" onclick="toggleTodo(${t.id})" aria-label="Toggle task done"><i class="fa-solid ${t.done?'fa-circle-check':'fa-circle'}"></i></button><span class="todo-text">${escapeHtml(t.text)}</span><span class="priority-dot priority-${t.priority}" title="${t.priority} priority"></span><button class="del-btn" onclick="deleteTodo(${t.id})" aria-label="Delete task"><i class="fa-solid fa-trash"></i></button></li>`).join('');
  const remaining = todos.filter(t=>!t.done).length;
  document.getElementById('todoCount').textContent = `${remaining} task${remaining!==1?'s':''} remaining`;
}

document.getElementById('addTodoBtn').addEventListener('click',()=>{
  const text = document.getElementById('todoInput').value.trim();
  if (!text) return;
  todos.unshift({ id:Date.now(), text, priority:document.getElementById('todoPriority').value, done:false });
  document.getElementById('todoInput').value = '';
  saveTodos(); renderTodos();
  showToast('Task added!','success',1800);
});
document.getElementById('todoInput').addEventListener('keydown', e=>{ if(e.key==='Enter') document.getElementById('addTodoBtn').click(); });

function toggleTodo(id){ todos=todos.map(t=>t.id===id?{...t,done:!t.done}:t); saveTodos(); renderTodos(); }
function deleteTodo(id){ todos=todos.filter(t=>t.id!==id); saveTodos(); renderTodos(); showToast('Task removed','info',1800); }

document.querySelectorAll('.todo-filter').forEach(btn=>{
  btn.addEventListener('click',()=>{ document.querySelectorAll('.todo-filter').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); todoFilter=btn.dataset.filter; renderTodos(); });
});
document.getElementById('clearDoneTodo').addEventListener('click',()=>{ todos=todos.filter(t=>!t.done); saveTodos(); renderTodos(); showToast('Done tasks cleared','info'); });

// Export Todo CSV
document.getElementById('exportTodoCSV').addEventListener('click',()=>{
  if(!todos.length){ showToast('No tasks to export','warning'); return; }
  downloadCSV([['Task','Priority','Status'],...todos.map(t=>[t.text,t.priority,t.done?'Done':'Pending'])],'patiala_todo.csv');
  showToast('To-Do list exported!','success');
});

renderTodos();

/* ─────────────────────────────────────────
   CSV DOWNLOAD HELPER
───────────────────────────────────────── */
function downloadCSV(rows, filename) {
  const csv = rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

/* ─────────────────────────────────────────
   16. CHAT
───────────────────────────────────────── */
let currentUser = JSON.parse(localStorage.getItem('patiala_user')||'null');
let currentRoom = 'general';
const getUsers       = ()   => JSON.parse(localStorage.getItem('patiala_users')||'{}');
const saveUsers      = u    => localStorage.setItem('patiala_users',JSON.stringify(u));
const getMessages    = room => JSON.parse(localStorage.getItem(`patiala_msgs_${room}`)||'[]');
const saveMessages   = (r,m)=> localStorage.setItem(`patiala_msgs_${r}`,JSON.stringify(m));
const getCustomRooms = ()   => JSON.parse(localStorage.getItem('patiala_rooms')||'[]');
const saveCustomRooms= r    => localStorage.setItem('patiala_rooms',JSON.stringify(r));

document.querySelectorAll('.tab-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.tab-btn').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-selected','false');});
    document.querySelectorAll('.tab-content').forEach(c=>c.classList.remove('active'));
    btn.classList.add('active'); btn.setAttribute('aria-selected','true');
    document.getElementById(`${btn.dataset.tab}Tab`).classList.add('active');
  });
});

function showAuthMsg(msg,isError=true){
  const el=document.getElementById('authMsg');el.textContent=msg;
  el.className=`auth-msg ${isError?'error':'success'}`;
}

document.getElementById('registerBtn').addEventListener('click',()=>{
  const name=document.getElementById('regName').value.trim();
  const email=document.getElementById('regEmail').value.trim().toLowerCase();
  const pass=document.getElementById('regPassword').value;
  if(!name||!email||!pass){showAuthMsg('Please fill all fields.');return;}
  if(pass.length<6){showAuthMsg('Password must be at least 6 characters.');return;}
  const users=getUsers();
  if(users[email]){showAuthMsg('This email is already registered.');return;}
  users[email]={name,email,password:pass};saveUsers(users);
  showAuthMsg('Registered! You can now login.', false);
  showToast('Account created!','success');
});

document.getElementById('loginBtn').addEventListener('click',()=>{
  const email=document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass=document.getElementById('loginPassword').value;
  const users=getUsers();
  if(!users[email]){showAuthMsg('No account with this email.');return;}
  if(users[email].password!==pass){showAuthMsg('Incorrect password.');return;}
  currentUser={name:users[email].name,email};
  localStorage.setItem('patiala_user',JSON.stringify(currentUser));
  openChatPanel();
  showToast(`Welcome back, ${currentUser.name}! 👋`,'success');
});

function openChatPanel(){
  document.getElementById('chatAuth').style.display='none';
  document.getElementById('chatPanel').style.display='flex';
  document.getElementById('chatUserInfo').innerHTML=`<div class="user-avatar">${currentUser.name.charAt(0).toUpperCase()}</div><div><strong>${escapeHtml(currentUser.name)}</strong><br><small>${escapeHtml(currentUser.email)}</small></div>`;
  renderCustomRooms(); loadMessages(currentRoom);
}
if(currentUser) openChatPanel();

document.getElementById('logoutBtn').addEventListener('click',()=>{
  localStorage.removeItem('patiala_user'); currentUser=null;
  document.getElementById('chatAuth').style.display='block';
  document.getElementById('chatPanel').style.display='none';
  showToast('Logged out','info');
});

document.querySelectorAll('.room-item').forEach(item=>{
  item.addEventListener('click',()=>switchRoom(item.dataset.room,item.textContent.trim()));
});

function switchRoom(room,name){
  currentRoom=room;
  document.querySelectorAll('.room-item').forEach(i=>i.classList.remove('active'));
  document.querySelectorAll(`.room-item[data-room="${room}"]`).forEach(i=>i.classList.add('active'));
  document.getElementById('currentRoomName').innerHTML=name;
  loadMessages(room);
}

function loadMessages(room){
  const msgs=getMessages(room);
  const area=document.getElementById('messagesArea');
  area.innerHTML=msgs.length===0
    ?'<div class="no-msgs">No messages yet. Say hello! 👋</div>'
    :msgs.map(m=>`<div class="msg-bubble ${m.email===currentUser?.email?'mine':'theirs'}"><div class="msg-sender">${escapeHtml(m.name)}</div><div class="msg-text">${escapeHtml(m.text)}</div><div class="msg-time">${new Date(m.ts).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</div></div>`).join('');
  area.scrollTop=area.scrollHeight;
}

function sendMessage(){
  const input=document.getElementById('chatInput');
  const text=input.value.trim();
  if(!text||!currentUser)return;
  const msgs=getMessages(currentRoom);
  msgs.push({name:currentUser.name,email:currentUser.email,text,ts:Date.now()});
  if(msgs.length>100)msgs.shift();
  saveMessages(currentRoom,msgs); input.value=''; loadMessages(currentRoom);
}
document.getElementById('sendMsgBtn').addEventListener('click',sendMessage);
document.getElementById('chatInput').addEventListener('keydown',e=>{if(e.key==='Enter')sendMessage();});

document.getElementById('createGroupBtn').addEventListener('click',()=>{ document.getElementById('createGroupModal').style.display='flex'; });
document.getElementById('cancelGroupBtn').addEventListener('click',()=>{ document.getElementById('createGroupModal').style.display='none'; });
document.getElementById('confirmGroupBtn').addEventListener('click',()=>{
  const name=document.getElementById('groupName').value.trim();
  if(!name){showToast('Please enter a group name','error');return;}
  const emails=document.getElementById('groupEmails').value.trim().split('\n').map(e=>e.trim()).filter(Boolean);
  const rooms=getCustomRooms();
  const id='grp_'+Date.now();
  rooms.push({id,name,members:[currentUser.email,...emails]});
  saveCustomRooms(rooms); renderCustomRooms();
  document.getElementById('createGroupModal').style.display='none';
  document.getElementById('groupName').value='';
  document.getElementById('groupEmails').value='';
  switchRoom(id,`👥 ${name}`);
  showToast(`Group "${name}" created!`,'success');
});

function renderCustomRooms(){
  const myRooms=getCustomRooms().filter(r=>r.members.includes(currentUser?.email));
  document.getElementById('customRooms').innerHTML=myRooms.map(r=>`<div class="room-item custom-room" data-room="${r.id}" onclick="switchRoom('${r.id}','👥 ${escapeHtml(r.name)}')"><i class="fa-solid fa-users"></i> ${escapeHtml(r.name)}</div>`).join('');
}
setInterval(()=>{ if(currentUser&&document.getElementById('chatPanel').style.display!=='none') loadMessages(currentRoom); },3000);

/* ─────────────────────────────────────────
   19. STAY FILTERS
───────────────────────────────────────── */
const HOTELS=[
  {id:1,name:'Noormahal Palace Hotel',type:'palace',rating:4.8,price:8500,desc:'Stunning heritage palace hotel with royal architecture, pool, spa & fine dining.',amenities:['Pool','Spa','WiFi','Restaurant','Parking'],booking:'https://www.noormahal.in'},
  {id:2,name:'Hotel Amar',type:'hotel',rating:4.2,price:2800,desc:'Well-known mid-range hotel in the heart of Patiala with great service.',amenities:['WiFi','Restaurant','AC','Parking'],booking:'https://www.makemytrip.com'},
  {id:3,name:'Sarovar Portico Patiala',type:'hotel',rating:4.5,price:4500,desc:'Premium Sarovar chain hotel. Excellent F&B, gym, and banquet facilities.',amenities:['Pool','WiFi','Restaurant','Gym','Conference'],booking:'https://www.sarovarhotels.com'},
  {id:4,name:'The Royale Residency',type:'hotel',rating:4.0,price:2200,desc:'Modern hotel with spacious rooms near the main market.',amenities:['WiFi','AC','TV','Room Service'],booking:'https://www.goibibo.com'},
  {id:5,name:'Hotel Grand',type:'hotel',rating:3.7,price:1600,desc:'Budget-friendly hotel near Patiala Bus Stand.',amenities:['WiFi','AC','TV'],booking:'https://www.booking.com'},
  {id:6,name:'Hotel Patiala Palace Inn',type:'hotel',rating:3.9,price:1800,desc:'Comfortable hotel with 24/7 room service. Near Sheesh Mahal.',amenities:['WiFi','AC','Restaurant','Laundry'],booking:'https://www.makemytrip.com'},
  {id:7,name:'Punjab Heritage Lodge',type:'lodge',rating:3.5,price:1100,desc:'Cozy lodge with Punjabi decor. Great for backpackers.',amenities:['WiFi','Fan','Common Room'],booking:'https://www.booking.com'},
  {id:8,name:'Budget Lodge Central',type:'lodge',rating:3.2,price:600,desc:'Very affordable lodging in the city centre. Basic but clean.',amenities:['Fan','Hot Water'],booking:'https://www.booking.com'},
  {id:9,name:'Sehaj Guest House',type:'guesthouse',rating:4.1,price:900,desc:'Charming family-run guesthouse with home-cooked meals.',amenities:['Home Food','WiFi','Parking','Garden'],booking:'https://www.airbnb.com'},
  {id:10,name:'Green Valley Guesthouse',type:'guesthouse',rating:3.6,price:700,desc:'Budget guesthouse. Good for short stays and solo travellers.',amenities:['WiFi','Fan','Hot Water'],booking:'https://www.goibibo.com'},
];

const renderStars = r => '★'.repeat(Math.floor(r))+(r%1>=0.5?'½':'')+'☆'.repeat(5-Math.floor(r)-(r%1>=0.5?1:0));

function renderHotels(hotels){
  const grid=document.getElementById('stayGrid');
  const noRes=document.getElementById('noStayResults');
  if(!hotels.length){grid.innerHTML='';noRes.style.display='block';return;}
  noRes.style.display='none';
  grid.innerHTML=hotels.map(h=>`<div class="hotel-card"><div class="hotel-type-badge type-${h.type}">${h.type}</div><div class="hotel-info"><h3>${escapeHtml(h.name)}</h3><div class="hotel-rating"><span class="stars">${renderStars(h.rating)}</span><span class="rating-num">${h.rating}</span></div><div class="hotel-price">₹${h.price.toLocaleString('en-IN')} <span>/ night</span></div><p>${escapeHtml(h.desc)}</p><div class="amenities">${h.amenities.map(a=>`<span class="amenity-tag"><i class="fa-solid fa-check"></i> ${a}</span>`).join('')}</div><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name+' Patiala')}" target="_blank" rel="noopener noreferrer" class="btn-ghost hotel-map-btn"><i class="fa-solid fa-location-dot"></i> Map</a><a href="${h.booking}" target="_blank" rel="noopener noreferrer" class="btn-primary hotel-book-btn"><i class="fa-solid fa-calendar-check"></i> Book Now</a></div></div>`).join('');
}


/* ─────────────────────────────────────────
   20. QUIZ
───────────────────────────────────────── */
const QUIZ_QUESTIONS = [
  {q:'In which year was Patiala founded?',opts:['1699','1763','1800','1857'],ans:1},
  {q:'Who founded the city of Patiala?',opts:['Maharaja Ranjit Singh','Guru Gobind Singh','Baba Ala Singh','Nawab Siraj-ud-Daula'],ans:2},
  {q:'What is the famous fort at the heart of Patiala called?',opts:['Bahadurgarh Fort','Qila Mubarak','Lahore Fort','Agra Fort'],ans:1},
  {q:'Patiala is famous for which unique style of salwar?',opts:['Churidar','Dhoti','Patiala Salwar','Lungi'],ans:2},
  {q:'Which legendary athlete known as "The Flying Sikh" trained at NIS Patiala?',opts:['P.T. Usha','Milkha Singh','Karnam Malleswari','Abhinav Bindra'],ans:1},
  {q:'What does "Dukh Niwaran" mean in English?',opts:['Giver of strength','Remover of sorrows','Fountain of peace','Light of God'],ans:1},
  {q:'Which Patiala Gharana legend is known for Hindustani classical music?',opts:['Lata Mangeshkar','Ravi Shankar','Bade Ghulam Ali Khan','Bismillah Khan'],ans:2},
  {q:'Which harvest festival is celebrated on April 13 with bhangra and nagar kirtans in Patiala?',opts:['Lohri','Diwali','Baisakhi','Holi'],ans:2},
  {q:'What is the famous Punjabi craft of colorful floral needlework called?',opts:['Madhubani','Warli','Phulkari','Kalamkari'],ans:2},
  {q:'Which palace in Patiala now houses the National Institute of Sports?',opts:['Sheesh Mahal','Moti Bagh Palace','Noormahal Palace','Qila Mubarak'],ans:1},
];

let quizState = { current:0, score:0, answered:false };

document.getElementById('startQuizBtn').addEventListener('click',()=>{
  quizState = { current:0, score:0, answered:false };
  document.getElementById('quizStart').style.display='none';
  document.getElementById('quizGame').style.display='block';
  document.getElementById('quizResult').style.display='none';
  renderQuestion();
});

function renderQuestion(){
  const q = QUIZ_QUESTIONS[quizState.current];
  const pct = ((quizState.current)/QUIZ_QUESTIONS.length)*100;
  document.getElementById('quizProgressFill').style.width=`${pct}%`;
  document.getElementById('quizProgressText').textContent=`Question ${quizState.current+1} of ${QUIZ_QUESTIONS.length}`;
  document.getElementById('quizScoreDisplay').textContent=quizState.score;
  document.getElementById('quizQuestion').textContent=q.q;
  document.getElementById('quizFeedback').innerHTML='';
  document.getElementById('nextQuizBtn').style.display='none';
  quizState.answered=false;
  document.getElementById('quizOptions').innerHTML=q.opts.map((opt,i)=>`<button class="quiz-option" onclick="answerQuiz(${i})" aria-label="Option ${i+1}: ${opt}">${opt}</button>`).join('');
}

function answerQuiz(chosen){
  if(quizState.answered)return;
  quizState.answered=true;
  const q=QUIZ_QUESTIONS[quizState.current];
  const correct=chosen===q.ans;
  if(correct)quizState.score++;
  document.querySelectorAll('.quiz-option').forEach((btn,i)=>{
    btn.disabled=true;
    if(i===q.ans)btn.classList.add('correct');
    else if(i===chosen&&!correct)btn.classList.add('wrong');
  });
  document.getElementById('quizFeedback').innerHTML=correct
    ?'<div class="quiz-correct">✅ Correct! Well done!</div>'
    :`<div class="quiz-wrong">❌ Wrong! The correct answer is: <strong>${q.opts[q.ans]}</strong></div>`;
  document.getElementById('nextQuizBtn').style.display='inline-flex';
}

document.getElementById('nextQuizBtn').addEventListener('click',()=>{
  quizState.current++;
  if(quizState.current<QUIZ_QUESTIONS.length){ renderQuestion(); }
  else { showQuizResult(); }
});

function showQuizResult(){
  document.getElementById('quizGame').style.display='none';
  document.getElementById('quizResult').style.display='block';
  const s=quizState.score, t=QUIZ_QUESTIONS.length;
  const pct=Math.round((s/t)*100);
  const icons=['😔','😐','🙂','😊','🤩'];
  const icon=icons[Math.floor(pct/21)];
  const msgs=['Keep exploring Patiala to learn more!','Good effort! Visit Patiala to discover more.','Nice! You know Patiala well!','Great job! You\'re a Patiala fan!','Amazing! You\'re a true Patiala expert! 🏯'];
  document.getElementById('quizResultIcon').textContent=icon;
  document.getElementById('quizResultTitle').textContent=pct>=80?'Patiala Expert!':pct>=60?'Patiala Enthusiast!':'Keep Learning!';
  document.getElementById('quizResultMsg').textContent=msgs[Math.floor(pct/21)];
  document.getElementById('quizFinalScore').innerHTML=`<span>${s}</span> / ${t} correct &nbsp;•&nbsp; ${pct}%`;
  showToast(`Quiz complete! Score: ${s}/${t}`,'success');
}

document.getElementById('retryQuizBtn').addEventListener('click',()=>{
  document.getElementById('quizResult').style.display='none';
  document.getElementById('quizStart').style.display='block';
});

/* ─────────────────────────────────────────
   QR CODE GENERATOR (robust canvas-based)
───────────────────────────────────────── */
(function initQRCode() {
  const generateBtn  = document.getElementById('generateQRBtn');
  const downloadBtn  = document.getElementById('downloadQRBtn');
  const qrDisplay    = document.getElementById('qrDisplay');
  const qrContainer  = document.getElementById('qrCodeContainer');
  const urlInput     = document.getElementById('qrUrl');
  if (!generateBtn) return;
  let quiet = false;

  generateBtn.addEventListener('click', () => {
    const url = urlInput.value.trim();
    if (!url) { showToast('Please enter a URL to generate QR code', 'warning'); return; }
    if (!qrContainer) return;

    // Clear previous
    qrContainer.innerHTML = '';

    try {
      // Use QRCode library if available
      if (typeof QRCode !== 'undefined') {
        new QRCode(qrContainer, {
          text: url,
          width: 220,
          height: 220,
          colorDark: '#1a0a00',
          colorLight: '#fff8ed',
          correctLevel: QRCode.CorrectLevel.H,
        });
        qrDisplay.style.display = 'block';
        if (!quiet) showToast('✅ QR Code generated!', 'success');
      } else {
        // Fallback: generate via QR server API
        const img = document.createElement('img');
        img.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(url)}&bgcolor=fff8ed&color=1a0a00`;
        img.alt = 'QR Code';
        img.style.borderRadius = '8px';
        img.style.border = '4px solid var(--gold)';
        img.style.display = 'block';
        img.style.margin = '0 auto';
        qrContainer.appendChild(img);
        qrDisplay.style.display = 'block';
        if (!quiet) showToast('✅ QR Code generated!', 'success');
      }
    } catch(err) {
      // Always-working fallback
      qrContainer.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(url)}" alt="QR Code" style="display:block;margin:0 auto;border-radius:8px;border:4px solid var(--gold);" />`;
      qrDisplay.style.display = 'block';
      if (!quiet) showToast('✅ QR Code generated!', 'success');
    }
  });

  // Copy Link button
  const copyBtn = document.getElementById('copyLinkBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const link = urlInput.value.trim() || location.origin;
      navigator.clipboard.writeText(link)
        .then(() => showToast('🔗 Link copied!', 'success', 2000))
        .catch(() => showToast('Could not copy — please copy the link manually', 'warning'));
    });
  }

  // Show the QR code for the live site right away (no toast)
  quiet = true; generateBtn.click(); quiet = false;

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const img = qrContainer.querySelector('img') || qrContainer.querySelector('canvas');
      if (img) {
        const a = document.createElement('a');
        if (img.tagName === 'CANVAS') {
          a.href = img.toDataURL('image/png');
        } else {
          a.href = img.src;
          a.target = '_blank';
        }
        a.download = 'patiala-qr-code.png';
        a.click();
        showToast('QR Code downloaded!', 'success', 2000);
      }
    });
  }
})();
/* ─────────────────────────────────────────
   SESSION TIMER (stopwatch)
───────────────────────────────────────── */
(function() {
  let seconds = 0;
  const timerEl = document.getElementById('sessionTime');
  function pad(n) { return String(n).padStart(2, '0'); }
  setInterval(() => {
    seconds++;
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    timerEl.textContent = h > 0
      ? `${pad(h)}:${pad(m)}:${pad(s)}`
      : `${pad(m)}:${pad(s)}`;
  }, 1000);
})();

/* ─────────────────────────────────────────
   FUN FACTS
───────────────────────────────────────── */
const FUN_FACTS = [
  { icon:'🥃', text:'The famous "Patiala Peg" — a generous 60ml measure of whisky — was invented in the royal court of Patiala. Maharaja Bhupinder Singh is said to have devised it for his polo players!', cat:'Royal History' },
  { icon:'👗', text:'The "Patiala Salwar" — the pleated, voluminous salwar worn worldwide — was originally designed for Patiala\'s royal women and soldiers for maximum comfort during horse riding.', cat:'Fashion' },
  { icon:'🏏', text:'Patiala has produced some of India\'s finest cricketers. The Patiala royal family was among the earliest patrons of cricket in India, hosting matches at the royal grounds.', cat:'Sports' },
  { icon:'🎵', text:'The "Patiala Gharana" is one of the most prestigious Hindustani classical music traditions in India, named after this city. Legends like Bade Ghulam Ali Khan carried its legacy worldwide.', cat:'Music' },
  { icon:'🏊', text:'The National Institute of Sports (NIS) in Patiala — Asia\'s largest sports institute — has trained Olympic medalists, including the legendary Milkha Singh and Karnam Malleswari.', cat:'Sports' },
  { icon:'🏯', text:'Qila Mubarak in Patiala is one of the largest fort complexes in Punjab. Built in 1763, it spans over 40 acres and contains multiple palaces, temples, and a Sikh Gurudwara inside its walls.', cat:'Heritage' },
  { icon:'👑', text:'Maharaja Bhupinder Singh of Patiala owned 27 Rolls-Royce cars and was said to have the largest jewelry collection of any Indian prince — including the famous Patiala Necklace made by Cartier.', cat:'Royal History' },
  { icon:'💎', text:'The legendary "Patiala Necklace" created by Cartier in 1928 for Maharaja Bhupinder Singh used 2,930 diamonds and was valued at millions. It disappeared in 1948 and resurfaced partially decades later.', cat:'Royal History' },
  { icon:'🌾', text:'Patiala is at the heart of Punjab\'s Green Revolution. The fertile lands around the city produce wheat and rice that feed millions across India.', cat:'Agriculture' },
  { icon:'⚽', text:'Patiala is the birthplace of hockey legend Pargat Singh and has a rich tradition of field hockey, with NIS producing national team players for decades.', cat:'Sports' },
  { icon:'🎨', text:'Phulkari embroidery, now famous worldwide, has its roots in the villages around Patiala. "Phulkari" literally means "flower work" in Punjabi.', cat:'Culture' },
  { icon:'🛕', text:'The Kali Mata Mandir inside Qila Mubarak is believed to be over 300 years old and was the royal family\'s personal temple. It is still active and visited by thousands annually.', cat:'Spiritual' },
  { icon:'🌡️', text:'Patiala experiences extreme weather — temperatures can soar above 45°C in summer and drop below 0°C in winter. The best time to visit is October to March.', cat:'Geography' },
  { icon:'🍬', text:'Patiala\'s "Gachak" and "Rewri" — winter sesame sweets — are so famous that they are shipped across India. The old city sweet shops have been making them for over 150 years.', cat:'Food' },
  { icon:'🚂', text:'Patiala had its own narrow-gauge railway called the "Patiala State Monorail Trainways" (PSMT) — one of the world\'s earliest monorail systems, built in 1907!', cat:'History' },
];

let currentFactIndex = -1;

function showRandomFact() {
  let idx;
  do { idx = Math.floor(Math.random() * FUN_FACTS.length); } while (idx === currentFactIndex);
  currentFactIndex = idx;
  const fact = FUN_FACTS[idx];
  const iconEl = document.getElementById('funfactIcon');
  const textEl = document.getElementById('funfactText');
  const catEl  = document.getElementById('funfactCategory');
  iconEl.style.transform = 'scale(0)';
  textEl.style.opacity = '0';
  setTimeout(() => {
    iconEl.textContent = fact.icon;
    textEl.textContent = fact.text;
    catEl.textContent  = `📌 ${fact.cat}`;
    iconEl.style.transform = 'scale(1)';
    textEl.style.opacity = '1';
  }, 250);
}

function renderAllFacts() {
  const grid = document.getElementById('funfactsGrid');
  grid.innerHTML = FUN_FACTS.map((f, i) => `
    <div class="fact-mini-card" onclick="highlightFact(${i})" role="button" tabindex="0" aria-label="Fun fact about ${f.cat}">
      <span class="fact-mini-icon">${f.icon}</span>
      <span class="fact-mini-cat">${f.cat}</span>
    </div>`).join('');
}

function highlightFact(idx) {
  currentFactIndex = idx;
  const fact = FUN_FACTS[idx];
  document.getElementById('funfactIcon').textContent = fact.icon;
  document.getElementById('funfactText').textContent = fact.text;
  document.getElementById('funfactCategory').textContent = `📌 ${fact.cat}`;
  document.getElementById('funfactDisplay').scrollIntoView({ behavior:'smooth', block:'center' });
}

document.getElementById('randomFactBtn').addEventListener('click', showRandomFact);
document.getElementById('shareFunFactBtn').addEventListener('click', () => {
  const text = document.getElementById('funfactText').textContent;
  if (!text || text.includes('Click the button')) { showToast('Generate a fact first!','warning'); return; }
  navigator.clipboard.writeText(`🏯 Patiala Fun Fact:\n${text}\n\n— Patiala Tourism Guide`).then(() => showToast('Fact copied to clipboard! Share it 🎉','success'));
});

renderAllFacts();
showRandomFact();

/* ─────────────────────────────────────────
   RESTAURANT WHEEL SPINNER
───────────────────────────────────────── */
const RESTAURANTS = [
  { name:"Chawla's", emoji:'🍗', desc:'Multi-cuisine legend of Patiala. Famous for butter chicken and tandoori platters.', tags:['Non-Veg','Multi-cuisine','Famous'] },
  { name:"Biji da Dhaba", emoji:'🥘', desc:'Authentic Punjabi home food. Sarson da saag, dal makhani, makki roti at its finest.', tags:['Veg','Punjabi','Budget'] },
  { name:"Gian Chand Lassi", emoji:'🥛', desc:'Legendary thick lassi served in huge clay pots. A Patiala institution since 1950.', tags:['Drinks','Famous','Must Try'] },
  { name:"Hotel Noormahal", emoji:'🍽️', desc:'Fine dining in a heritage palace setting. Upscale Punjabi and continental cuisine.', tags:['Fine Dining','Heritage','Expensive'] },
  { name:"Kake da Hotel", emoji:'🍛', desc:'Generous Punjabi thali meals with unlimited refills. Value for money and delicious.', tags:['Veg','Thali','Budget'] },
  { name:"Pal Dhaba", emoji:'🌿', desc:'Pure vegetarian dhaba with home-style cooking. Great paneer dishes and dal.', tags:['Veg','Dhaba','Healthy'] },
  { name:"Sheesh Mahal Eateries", emoji:'🥩', desc:'Cluster of small eateries near Sheesh Mahal famous for seekh kebabs and tikkas.', tags:['Non-Veg','Street Food','Famous'] },
  { name:"Old City Sweets", emoji:'🍮', desc:'Traditional halwai shops serving pinni, gachak, rewri and hot jalebis.', tags:['Sweets','Traditional','Must Try'] },
];

const WHEEL_COLORS = ['#c9771e','#a61c3c','#e8600a','#0e7490','#7c3aed','#15803d','#ca8a04','#e63946'];
let spinning = false;
let currentAngle = 0;

function drawWheel(angle) {
  const canvas = document.getElementById('wheelCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2, cy = canvas.height / 2;
  const r  = cx - 10;
  const slice = (2 * Math.PI) / RESTAURANTS.length;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  RESTAURANTS.forEach((rest, i) => {
    const start = angle + i * slice;
    const end   = start + slice;
    // Slice
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, end);
    ctx.closePath();
    ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Text
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + slice / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Mukta, sans-serif';
    ctx.fillText(rest.emoji + ' ' + rest.name, r - 14, 5);
    ctx.restore();
  });

  // Centre circle
  ctx.beginPath();
  ctx.arc(cx, cy, 30, 0, 2 * Math.PI);
  ctx.fillStyle = '#1a0a00';
  ctx.fill();
  ctx.strokeStyle = '#c9771e';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Pointer triangle
  ctx.beginPath();
  ctx.moveTo(cx + r + 10, cy);
  ctx.lineTo(cx + r - 10, cy - 14);
  ctx.lineTo(cx + r - 10, cy + 14);
  ctx.closePath();
  ctx.fillStyle = '#c9771e';
  ctx.fill();
}

function spinWheel() {
  if (spinning) return;
  spinning = true;
  document.getElementById('pickerResult').style.display = 'none';
  const spinBtn = document.getElementById('spinBtn');
  spinBtn.disabled = true;
  const extraSpins  = (5 + Math.floor(Math.random() * 5)) * 2 * Math.PI;
  const stopAngle   = Math.random() * 2 * Math.PI;
  const totalAngle  = extraSpins + stopAngle;
  const duration    = 4000;
  const startTime   = performance.now();
  const startAngle  = currentAngle;

  function easeOut(t) { return 1 - Math.pow(1 - t, 4); }

  function animate(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    currentAngle = startAngle + totalAngle * easeOut(t);
    drawWheel(currentAngle);
    if (t < 1) { requestAnimationFrame(animate); }
    else {
      spinning = false;
      spinBtn.disabled = false;
      showWheelResult(currentAngle);
    }
  }
  requestAnimationFrame(animate);
}

function showWheelResult(angle) {
  const slice     = (2 * Math.PI) / RESTAURANTS.length;
  const normalised = ((2 * Math.PI) - (angle % (2 * Math.PI))) % (2 * Math.PI);
  const idx       = Math.floor(normalised / slice) % RESTAURANTS.length;
  const rest      = RESTAURANTS[idx];
  document.getElementById('resultEmoji').textContent = rest.emoji;
  document.getElementById('resultName').textContent  = rest.name;
  document.getElementById('resultDesc').textContent  = rest.desc;
  document.getElementById('resultTags').innerHTML    = rest.tags.map(t => `<span class="rtag">${t}</span>`).join('');
  document.getElementById('pickerResult').style.display = 'block';
  showToast(`🎉 Tonight you're eating at ${rest.name}!`, 'success', 4000);
}

drawWheel(0);
document.getElementById('spinBtn').addEventListener('click', spinWheel);
document.getElementById('spinAgainBtn').addEventListener('click', () => {
  document.getElementById('pickerResult').style.display = 'none';
  spinWheel();
});

/* ─────────────────────────────────────────
   VIDEO FILTER
───────────────────────────────────────── */
document.querySelectorAll('.video-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.video-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.vfilter;
    document.querySelectorAll('.video-card').forEach(card => {
      const match = filter === 'all' || card.dataset.vcategory === filter;
      card.style.display = match ? '' : 'none';
      if (match) card.style.animation = 'fadeIn 0.4s ease';
    });
  });
});

/* ══════════════════════════════════════════
   NIGHT MODE AUTO-SWITCH (based on time)
══════════════════════════════════════════ */
(function autoNightMode() {
  const hour = new Date().getHours();
  const isNight = hour >= 20 || hour < 6;
  const savedTheme = localStorage.getItem('patiala_theme');
  if (!savedTheme) {
    const theme = isNight ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('patiala_theme', theme);
    const icon = document.querySelector('#darkToggle i');
    if (icon) icon.className = isNight ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    if (isNight) showToast('🌙 Night mode auto-enabled — good evening!', 'info', 3500);
  }
})();

/* ══════════════════════════════════════════
   PUNJABI WORD OF THE DAY
══════════════════════════════════════════ */
const PUNJABI_WORDS = [
  { punjabi:'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', roman:'Sat Sri Akaal', meaning:'Hello / God is Great and Timeless', example:'"Sat Sri Akaal!" is the traditional Sikh greeting used across Punjab.', category:'Greeting' },
  { punjabi:'ਧੰਨਵਾਦ', roman:'Dhannvaad', meaning:'Thank you', example:'Use "Dhannvaad" after receiving help or food from any local.', category:'Courtesy' },
  { punjabi:'ਕਿੱਥੇ', roman:'Kitthe', meaning:'Where', example:'"Hotel kitthe hai?" — Where is the hotel?', category:'Travel' },
  { punjabi:'ਸੁਆਦ', roman:'Suaad', meaning:'Delicious / Taste', example:'"Bahut suaad!" — Very delicious! Use after eating Punjabi food.', category:'Food' },
  { punjabi:'ਯਾਰ', roman:'Yaar', meaning:'Friend / Buddy (affectionate)', example:'"Yaar, chal Qila Mubarak chalte haan!" — Come on buddy, let\'s go to the fort!', category:'Social' },
  { punjabi:'ਪਾਣੀ', roman:'Paani', meaning:'Water', example:'"Ek glass paani devo" — Please give me a glass of water.', category:'Travel' },
  { punjabi:'ਕਿੰਨਾ', roman:'Kinna', meaning:'How much', example:'"Kinna price hai?" — How much does it cost?', category:'Shopping' },
  { punjabi:'ਮਹਾਰਾਜਾ', roman:'Maharaja', meaning:'Great King', example:'Patiala\'s Maharajas ruled with grandeur. "Maharaja" literally means "Great King".', category:'History' },
  { punjabi:'ਖੁਸ਼', roman:'Khush', meaning:'Happy', example:'"Main bahut khush haan" — I am very happy.', category:'Emotion' },
  { punjabi:'ਵਧੀਆ', roman:'Vaddhiya', meaning:'Excellent / Very good', example:'"Vaddhiya!" — Excellent! Highest compliment you can give a Punjabi.', category:'Courtesy' },
  { punjabi:'ਲੱਸੀ', roman:'Lassi', meaning:'Yogurt-based drink', example:'Order "malai wali lassi" for the thickest, creamiest lassi in Patiala!', category:'Food' },
  { punjabi:'ਰਾਹ', roman:'Raah', meaning:'Road / Path / Way', example:'"Qila da raah kidhar hai?" — Which way is the road to the fort?', category:'Travel' },
  { punjabi:'ਬਹੁਤ', roman:'Bahut', meaning:'Very / A lot', example:'"Bahut vaddhiya!" — Very excellent! Works for food, places, people.', category:'Common' },
  { punjabi:'ਪਰਿਵਾਰ', roman:'Parivaar', meaning:'Family', example:'Punjab is known for its strong family values. "Saada parivaar" — Our family.', category:'Social' },
  { punjabi:'ਮੇਲਾ', roman:'Mela', meaning:'Fair / Festival', example:'The Baisakhi mela in Patiala is one of the grandest fairs in Punjab!', category:'Culture' },
  { punjabi:'ਸ਼ਾਹੀ', roman:'Shaahi', meaning:'Royal', example:'"Patiala di shaahi virasat" — The royal heritage of Patiala.', category:'History' },
  { punjabi:'ਚੜ੍ਹਦੀ ਕਲਾ', roman:'Charhdi Kala', meaning:'Ever-rising spirit / Optimism', example:'A key Sikh concept — always remain in high spirits regardless of circumstances.', category:'Philosophy' },
  { punjabi:'ਦਰਸ਼ਨ', roman:'Darshan', meaning:'Viewing (of a sacred place or person)', example:'"Gurudwara de darshan karne gaye" — We went for darshan at the Gurudwara.', category:'Spiritual' },
  { punjabi:'ਕਿਰਪਾ', roman:'Kirpa', meaning:'Grace / Kindness / Favour', example:'"Waheguru di kirpa" — By the grace of God. Commonly heard across Punjab.', category:'Spiritual' },
  { punjabi:'ਸੇਵਾ', roman:'Seva', meaning:'Selfless service', example:'Offering free langar at Gurudwaras is the highest form of "seva" in Sikhism.', category:'Philosophy' },
  { punjabi:'ਭੰਗੜਾ', roman:'Bhangra', meaning:'Traditional Punjabi folk dance', example:'You\'ll see Bhangra at every celebration — from Baisakhi to weddings in Patiala!', category:'Culture' },
  { punjabi:'ਫੁਲਕਾਰੀ', roman:'Phulkari', meaning:'Flower work — embroidery art', example:'Buy authentic "phulkari" from Lehal market — Patiala\'s most famous craft.', category:'Shopping' },
];

let wordIndex = 0;
let learnedWords = JSON.parse(localStorage.getItem('patiala_words') || '[]');

function getTodayWordIndex() {
  const day = Math.floor(Date.now() / 86400000);
  return day % PUNJABI_WORDS.length;
}

function renderWord(idx) {
  const w = PUNJABI_WORDS[idx];
  const today = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
  document.getElementById('wordDate').textContent    = today;
  document.getElementById('wordPunjabi').textContent = w.punjabi;
  document.getElementById('wordRoman').textContent   = w.roman;
  document.getElementById('wordMeaning').innerHTML   = `<strong>Meaning:</strong> ${w.meaning}`;
  document.getElementById('wordExample').innerHTML   = `<em>"${w.example}"</em>`;
  document.querySelector('.word-category') && (document.querySelector('.word-category').textContent = w.category);
  if (!learnedWords.find(lw => lw.punjabi === w.punjabi)) {
    learnedWords.push({ punjabi:w.punjabi, roman:w.roman, meaning:w.meaning });
    if (learnedWords.length > 30) learnedWords.shift();
    localStorage.setItem('patiala_words', JSON.stringify(learnedWords));
  }
  renderWordHistory();
}

function renderWordHistory() {
  const list = document.getElementById('wordHistoryList');
  if (!list) return;
  const prev = learnedWords.slice().reverse().slice(1, 8);
  list.innerHTML = prev.length
    ? prev.map(w => `<div class="word-hist-item"><span class="whi-punjabi">${w.punjabi}</span><span class="whi-roman">${w.roman}</span><span class="whi-meaning">${w.meaning}</span></div>`).join('')
    : '<p class="empty-msg">Previous words will appear here as you learn more!</p>';
}

wordIndex = getTodayWordIndex();
renderWord(wordIndex);

document.getElementById('pronounceBtn') && document.getElementById('pronounceBtn').addEventListener('click', () => {
  const w = PUNJABI_WORDS[wordIndex];
  if ('speechSynthesis' in window) {
    const utt = new SpeechSynthesisUtterance(w.roman);
    utt.lang = 'en-IN'; utt.rate = 0.8; utt.pitch = 1.1;
    speechSynthesis.speak(utt);
    showToast(`🔊 Pronouncing: ${w.roman}`, 'info', 2000);
  } else showToast('Speech not supported in this browser', 'warning');
});

document.getElementById('shareWordBtn') && document.getElementById('shareWordBtn').addEventListener('click', () => {
  const w = PUNJABI_WORDS[wordIndex];
  const text = `🔤 Punjabi Word of the Day:\n\n${w.punjabi} (${w.roman})\nMeaning: ${w.meaning}\n\n${w.example}\n\n— Patiala Tourism Guide`;
  navigator.clipboard.writeText(text).then(() => showToast('Word copied to clipboard! 📋', 'success'));
});

document.getElementById('nextWordBtn') && document.getElementById('nextWordBtn').addEventListener('click', () => {
  wordIndex = (wordIndex + 1) % PUNJABI_WORDS.length;
  renderWord(wordIndex);
  showToast('Next word loaded! 🔤', 'info', 1800);
});

/* ══════════════════════════════════════════
   ANIMATED TIMELINE (scroll-triggered)
══════════════════════════════════════════ */
const tlObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('tl-visible');
      tlObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.timeline-event').forEach(el => tlObserver.observe(el));

/* ══════════════════════════════════════════
   BEST TIME TO VISIT — MONTH GUIDE
══════════════════════════════════════════ */
const MONTHS_DATA = [
  { month:'January',  short:'Jan', temp:'5–18°C', rating:5, season:'peak',   icon:'❄️', crowd:'High',   events:['Lohri (Jan 13)','Republic Day Parade'], tip:'Perfect cool weather. Lohri bonfires light up the city. Bring a light jacket for evenings.' },
  { month:'February', short:'Feb', temp:'8–22°C', rating:5, season:'peak',   icon:'🌸', crowd:'High',   events:['Vasant Panchami','Valentine Week'], tip:'Pleasant days, cool nights. Flowers bloom across Patiala\'s gardens. Ideal for sightseeing.' },
  { month:'March',    short:'Mar', temp:'14–28°C', rating:5, season:'peak',  icon:'🌺', crowd:'High',   events:['Holi (mid-March)','Spring Festival'], tip:'Best month! Holi celebrations are spectacular in Patiala\'s old city. Warm but not hot.' },
  { month:'April',    short:'Apr', temp:'18–36°C', rating:4, season:'good',  icon:'☀️', crowd:'Medium', events:['Baisakhi (Apr 13)','Harvest Festival'], tip:'Baisakhi is a must-see! Bhangra, nagar kirtans, and harvest celebrations everywhere.' },
  { month:'May',      short:'May', temp:'25–42°C', rating:1, season:'avoid', icon:'🌡️', crowd:'Low',   events:['Summer vacations'], tip:'Extremely hot and dry. Temperatures touch 42°C. Avoid if possible. Stay hydrated.' },
  { month:'June',     short:'Jun', temp:'28–43°C', rating:1, season:'avoid', icon:'🔥', crowd:'Low',   events:['Monsoon begins late June'], tip:'Hottest month of the year. Indoor sightseeing only. AC restaurants recommended.' },
  { month:'July',     short:'Jul', temp:'26–38°C', rating:2, season:'avoid', icon:'🌧️', crowd:'Low',  events:['Monsoon season','Guru Purnima'], tip:'Monsoon brings humidity but some relief from heat. Roads may flood occasionally.' },
  { month:'August',   short:'Aug', temp:'25–35°C', rating:2, season:'avoid', icon:'🌦️', crowd:'Low',  events:['Independence Day (Aug 15)','Raksha Bandhan'], tip:'Heavy rains but pleasant greenery. Independence Day celebrations are patriotic and vibrant.' },
  { month:'September',short:'Sep', temp:'22–34°C', rating:3, season:'good',  icon:'🍂', crowd:'Medium', events:['Ganesh Chaturthi','Post-monsoon'], tip:'Monsoon recedes. City turns lush green. Good time to visit parks and outdoor attractions.' },
  { month:'October',  short:'Oct', temp:'15–30°C', rating:5, season:'peak',  icon:'🌟', crowd:'High',   events:['Navratri','Dussehra','Karva Chauth'], tip:'Festival season begins! Perfect weather, vibrant atmosphere. Book hotels in advance.' },
  { month:'November', short:'Nov', temp:'10–25°C', rating:5, season:'peak',  icon:'✨', crowd:'High',   events:['Diwali','Guru Nanak Jayanti'], tip:'Most magical time! Qila Mubarak lit with thousands of lights. Guru Nanak Jayanti nagar kirtans.' },
  { month:'December', short:'Dec', temp:'5–20°C', rating:5, season:'peak',   icon:'🎄', crowd:'High',   events:['Christmas','New Year Celebrations'], tip:'Cool winter. Hot chai, pinni sweets, and cosy dhabas make December magical in Patiala.' },
];

const RATING_LABELS = { 1:'Avoid', 2:'Poor', 3:'Okay', 4:'Good', 5:'Excellent' };
const SEASON_CLASS  = { peak:'month-peak', good:'month-good', avoid:'month-avoid' };

function renderMonthCard(m) {
  return `<div class="month-card ${SEASON_CLASS[m.season]}">
    <div class="month-top">
      <span class="month-icon">${m.icon}</span>
      <span class="month-name">${m.month}</span>
      <span class="month-temp">${m.temp}</span>
    </div>
    <div class="month-rating">${'★'.repeat(m.rating)}${'☆'.repeat(5 - m.rating)} <span>${RATING_LABELS[m.rating]}</span></div>
    <div class="month-meta">
      <span class="crowd-badge"><i class="fa-solid fa-users"></i> ${m.crowd} Crowd</span>
    </div>
    <p class="month-tip">${m.tip}</p>
    <div class="month-events">
      ${m.events.map(e => `<span class="event-pill">🎉 ${e}</span>`).join('')}
    </div>
  </div>`;
}

function renderMonths() {
  const grid = document.getElementById('monthsGrid');
  if (!grid) return;
  grid.innerHTML = MONTHS_DATA.map(m => renderMonthCard(m)).join('');
}

// Month selector
const monthSelect = document.getElementById('monthSelect');
const showFullCalBtn = document.getElementById('showFullCalendarBtn');
const selectedMonthDisplay = document.getElementById('selectedMonthDisplay');
const monthsGrid = document.getElementById('monthsGrid');
let calendarOpen = false;

function renderSelectedMonth(idx) {
  const m = MONTHS_DATA[idx];
  if (!selectedMonthDisplay) return;
  selectedMonthDisplay.style.display = 'block';
  selectedMonthDisplay.innerHTML = `
    <div class="selected-month-card">
      <div class="smc-header">
        <span class="smc-icon">${m.icon}</span>
        <div class="smc-title">
          <h3>${m.month} — ${m.temp}</h3>
          <p class="month-rating">${'★'.repeat(m.rating)}${'☆'.repeat(5-m.rating)} ${RATING_LABELS[m.rating]}</p>
        </div>
      </div>
      <div class="smc-body">
        <div class="smc-item"><strong>Season</strong>${m.season.charAt(0).toUpperCase()+m.season.slice(1)}</div>
        <div class="smc-item"><strong>Crowd</strong>${m.crowd}</div>
        <div class="smc-item" style="grid-column:1/-1"><strong>Travel Tip</strong>${m.tip}</div>
        <div class="smc-item" style="grid-column:1/-1"><strong>Events</strong>
          <ul class="smc-events">${m.events.map(e=>`<li>${e}</li>`).join('')}</ul>
        </div>
      </div>
    </div>`;
}

if (monthSelect) {
  monthSelect.addEventListener('change', () => {
    const val = monthSelect.value;
    if (val === '') {
      selectedMonthDisplay.style.display = 'none';
    } else {
      renderSelectedMonth(parseInt(val));
    }
  });
}

if (showFullCalBtn) {
  showFullCalBtn.addEventListener('click', () => {
    calendarOpen = !calendarOpen;
    if (calendarOpen) {
      renderMonths();
      monthsGrid.style.display = 'grid';
      showFullCalBtn.innerHTML = '<i class="fa-solid fa-calendar-xmark"></i> Hide Calendar';
      showToast('📅 Full calendar displayed!', 'info', 2000);
    } else {
      monthsGrid.style.display = 'none';
      showFullCalBtn.innerHTML = '<i class="fa-solid fa-calendar"></i> Full Calendar';
    }
  });
}

/* ══════════════════════════════════════════
   DISTANCE CALCULATOR
══════════════════════════════════════════ */
const CITY_DISTANCES = {
  delhi:      { name:'New Delhi',    km:250,  byRoad:'4.5 hrs', byTrain:'3.5 hrs', byBus:'5 hrs',  trainName:'Shatabdi Express', busType:'Volvo AC', cost:'₹500–1,200' },
  chandigarh: { name:'Chandigarh',   km:65,   byRoad:'1.5 hrs', byTrain:'1.5 hrs', byBus:'1.5 hrs',trainName:'Passenger Train',  busType:'PRTC AC',  cost:'₹90–300' },
  amritsar:   { name:'Amritsar',     km:220,  byRoad:'3.5 hrs', byTrain:'3 hrs',   byBus:'4 hrs',  trainName:'Intercity Exp',    busType:'PRTC',     cost:'₹300–800' },
  ludhiana:   { name:'Ludhiana',     km:100,  byRoad:'2 hrs',   byTrain:'2 hrs',   byBus:'2 hrs',  trainName:'Passenger Train',  busType:'PRTC',     cost:'₹150–400' },
  jalandhar:  { name:'Jalandhar',    km:130,  byRoad:'2.5 hrs', byTrain:'2.5 hrs', byBus:'3 hrs',  trainName:'Intercity Exp',    busType:'PRTC',     cost:'₹200–500' },
  mumbai:     { name:'Mumbai',       km:1850, byRoad:'28 hrs',  byTrain:'24 hrs',  byBus:'32 hrs', trainName:'Mumbai Mail',       busType:'Volvo',    cost:'₹1,500–8,000' },
  bangalore:  { name:'Bengaluru',    km:2100, byRoad:'32 hrs',  byTrain:'36 hrs',  byBus:'N/A',    trainName:'Rajdhani Exp',     busType:'N/A',      cost:'₹2,000–12,000' },
  kolkata:    { name:'Kolkata',      km:1600, byRoad:'24 hrs',  byTrain:'28 hrs',  byBus:'N/A',    trainName:'Howrah Express',   busType:'N/A',      cost:'₹1,500–9,000' },
  hyderabad:  { name:'Hyderabad',    km:1850, byRoad:'28 hrs',  byTrain:'30 hrs',  byBus:'N/A',    trainName:'Hyderabad Exp',    busType:'N/A',      cost:'₹1,800–10,000' },
  ahmedabad:  { name:'Ahmedabad',    km:1050, byRoad:'15 hrs',  byTrain:'14 hrs',  byBus:'18 hrs', trainName:'Gujarat Mail',     busType:'Volvo',    cost:'₹900–5,000' },
};

// Render top 4 city cards
const TOP_CITIES = ['delhi','chandigarh','amritsar','ludhiana'];
function renderDistanceCards() {
  const el = document.getElementById('distanceCards');
  if (!el) return;
  el.innerHTML = TOP_CITIES.map(key => {
    const c = CITY_DISTANCES[key];
    return `<div class="dist-card card">
      <div class="dist-city">${c.name}</div>
      <div class="dist-km">${c.km} <span>km</span></div>
      <div class="dist-modes">
        <div class="dist-mode"><i class="fa-solid fa-car"></i><span>${c.byRoad}</span><label>By Road</label></div>
        <div class="dist-mode"><i class="fa-solid fa-train"></i><span>${c.byTrain}</span><label>${c.trainName}</label></div>
        <div class="dist-mode"><i class="fa-solid fa-bus"></i><span>${c.byBus}</span><label>${c.busType}</label></div>
      </div>
      <div class="dist-cost"><i class="fa-solid fa-indian-rupee-sign"></i> Approx. ${c.cost}</div>
    </div>`;
  }).join('');
}
renderDistanceCards();

document.getElementById('calcDistanceBtn') && document.getElementById('calcDistanceBtn').addEventListener('click', () => {
  const key = document.getElementById('fromCity').value;
  const res = document.getElementById('distanceResult');
  if (!key) { showToast('Please select a city first!', 'warning'); return; }
  const c = CITY_DISTANCES[key];
  res.style.display = 'block';
  res.innerHTML = `
    <div class="dist-result-header"><strong>${c.name} → Patiala</strong><span>${c.km} km</span></div>
    <div class="dist-result-modes">
      <div class="drm"><i class="fa-solid fa-car"></i><div><strong>${c.byRoad}</strong><span>By Road / Highway</span></div></div>
      <div class="drm"><i class="fa-solid fa-train"></i><div><strong>${c.byTrain}</strong><span>${c.trainName}</span></div></div>
      <div class="drm"><i class="fa-solid fa-bus"></i><div><strong>${c.byBus}</strong><span>${c.busType} Bus</span></div></div>
    </div>
    <div class="dist-result-cost">💰 Estimated cost: <strong>${c.cost}</strong></div>
    <a href="https://maps.google.com/?saddr=${encodeURIComponent(c.name)}&daddr=Patiala+Punjab+India" target="_blank" rel="noopener noreferrer" class="btn-primary" style="margin-top:1rem;display:inline-flex;"><i class="fa-solid fa-map"></i> Open in Google Maps</a>`;
  showToast(`Distance from ${c.name}: ${c.km}km`, 'success');
});

/* ══════════════════════════════════════════
   GEOLOCATION — NEAREST ATTRACTION
══════════════════════════════════════════ */
const GEO_ATTRACTIONS = [
  { name:'Qila Mubarak',               lat:30.3398, lng:76.3869, type:'Heritage',  icon:'🏯' },
  { name:'Sheesh Mahal',               lat:30.3350, lng:76.4012, type:'Heritage',  icon:'✨' },
  { name:'Bahadurgarh Fort',           lat:30.3601, lng:76.4102, type:'Heritage',  icon:'🏰' },
  { name:'Moti Bagh Palace (NIS)',     lat:30.3280, lng:76.3950, type:'Heritage',  icon:'🏛️' },
  { name:'Gurudwara Dukh Niwaran',     lat:30.3450, lng:76.3780, type:'Spiritual', icon:'⛪' },
  { name:'Gian Chand Lassi Wala',      lat:30.3380, lng:76.3900, type:'Food',      icon:'🥛' },
  { name:'Hotel Noormahal',            lat:30.3310, lng:76.3940, type:'Stay',      icon:'🏨' },
  { name:'Baradari Garden',            lat:30.3370, lng:76.3870, type:'Nature',    icon:'🌿' },
  { name:'Bus Stand Patiala',          lat:30.3440, lng:76.3860, type:'Transport', icon:'🚌' },
  { name:'Patiala Railway Station',    lat:30.3490, lng:76.3790, type:'Transport', icon:'🚂' },
];

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

document.getElementById('geoLocateBtn') && document.getElementById('geoLocateBtn').addEventListener('click', () => {
  const btn = document.getElementById('geoLocateBtn');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Locating...';
  btn.disabled = true;
  if (!navigator.geolocation) {
    showToast('Geolocation not supported by your browser', 'error');
    btn.innerHTML = '<i class="fa-solid fa-location-dot"></i> Find My Location';
    btn.disabled = false;
    return;
  }
  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude: lat, longitude: lng } = pos.coords;
    const sorted = GEO_ATTRACTIONS.map(a => ({
      ...a,
      distance: haversine(lat, lng, a.lat, a.lng)
    })).sort((a, b) => a.distance - b.distance);

    document.getElementById('geoResults').style.display = 'block';
    document.getElementById('geoStatus').innerHTML = `<i class="fa-solid fa-circle-check" style="color:var(--teal)"></i> Location found! Showing nearest attractions from your position.`;
    document.getElementById('geoList').innerHTML = sorted.map((a, i) => `
      <div class="geo-item ${i === 0 ? 'geo-nearest' : ''}">
        <div class="geo-rank">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i+1}`}</div>
        <div class="geo-icon-wrap">${a.icon}</div>
        <div class="geo-info">
          <strong>${a.name}</strong>
          <span>${a.type}</span>
        </div>
        <div class="geo-dist">
          <strong>${a.distance < 1 ? (a.distance*1000).toFixed(0)+'m' : a.distance.toFixed(1)+'km'}</strong>
          <span>away</span>
        </div>
        <a href="https://maps.google.com/?daddr=${a.lat},${a.lng}" target="_blank" rel="noopener noreferrer" class="btn-sm"><i class="fa-solid fa-diamond-turn-right"></i> Go</a>
      </div>`).join('');
    btn.innerHTML = '<i class="fa-solid fa-location-dot"></i> Relocate';
    btn.disabled = false;
    showToast(`📍 Found! Nearest: ${sorted[0].name} (${sorted[0].distance.toFixed(1)}km)`, 'success', 4000);
  }, err => {
    showToast('Location access denied. Please allow location in your browser.', 'error', 4000);
    btn.innerHTML = '<i class="fa-solid fa-location-dot"></i> Find My Location';
    btn.disabled = false;
  }, { timeout: 10000 });
});

/* ══════════════════════════════════════════
   PHOTO UPLOAD — COMMUNITY GALLERY
══════════════════════════════════════════ */
let pendingFiles    = [];
let communityPhotos = JSON.parse(localStorage.getItem('patiala_photos') || '[]');
let activeUFilter   = 'all';

// Drag & drop
const dropZone = document.getElementById('dropZone');
if (dropZone) {
  dropZone.addEventListener('dragover',  e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    handleFiles([...e.dataTransfer.files]);
  });
}

document.getElementById('photoInput') && document.getElementById('photoInput').addEventListener('change', e => {
  handleFiles([...e.target.files]);
});

function handleFiles(files) {
  const valid = files.filter(f => f.type.startsWith('image/') && f.size <= 5*1024*1024);
  if (files.length !== valid.length) showToast('Some files skipped — max 5MB per photo', 'warning', 3000);
  if (!valid.length) return;
  pendingFiles = valid;
  const preview = document.getElementById('dropPreview');
  const content = document.getElementById('dropContent');
  preview.style.display = 'flex';
  content.style.display = 'none';
  document.getElementById('uploadMeta').style.display = 'flex';
  preview.innerHTML = valid.map(f => {
    const url = URL.createObjectURL(f);
    return `<div class="preview-thumb"><img src="${url}" alt="Preview" /><span>${f.name.substring(0,18)}</span></div>`;
  }).join('');
  showToast(`${valid.length} photo(s) ready to upload!`, 'info', 2000);
}

document.getElementById('submitPhotoBtn') && document.getElementById('submitPhotoBtn').addEventListener('click', async () => {
  if (!pendingFiles.length) { showToast('Please select photos first!', 'warning'); return; }
  const name    = document.getElementById('uploaderName').value.trim()    || 'Anonymous Traveller';
  const caption = document.getElementById('uploaderCaption').value.trim() || 'My Patiala moment';
  const cat     = document.getElementById('uploaderCategory').value;
  const btn     = document.getElementById('submitPhotoBtn');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Uploading...';
  btn.disabled  = true;

  for (const file of pendingFiles) {
    await new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = e => {
        communityPhotos.unshift({
          id: Date.now() + Math.random(),
          src: e.target.result,
          name, caption, cat,
          date: new Date().toLocaleDateString('en-IN'),
          likes: 0,
        });
        resolve();
      };
      reader.readAsDataURL(file);
    });
  }

  // Keep max 40 photos to avoid storage overflow
  if (communityPhotos.length > 40) communityPhotos = communityPhotos.slice(0, 40);
  localStorage.setItem('patiala_photos', JSON.stringify(communityPhotos));

  // Reset form
  pendingFiles = [];
  document.getElementById('uploaderName').value    = '';
  document.getElementById('uploaderCaption').value = '';
  document.getElementById('dropPreview').style.display = 'none';
  document.getElementById('dropContent').style.display = 'flex';
  document.getElementById('uploadMeta').style.display  = 'none';
  document.getElementById('photoInput').value = '';
  btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Share Photo';
  btn.disabled  = false;
  renderCommunityGallery();
  showToast('📸 Photos shared with the community!', 'success', 3500);
});

function likePhoto(id) {
  communityPhotos = communityPhotos.map(p => p.id === id ? {...p, likes: p.likes + 1} : p);
  localStorage.setItem('patiala_photos', JSON.stringify(communityPhotos));
  renderCommunityGallery();
}

function deletePhoto(id) {
  communityPhotos = communityPhotos.filter(p => p.id !== id);
  localStorage.setItem('patiala_photos', JSON.stringify(communityPhotos));
  renderCommunityGallery();
  showToast('Photo removed', 'info', 1800);
}

function renderCommunityGallery() {
  const grid  = document.getElementById('communityGrid');
  const noUpl = document.getElementById('noUploads');
  if (!grid) return;
  const filtered = activeUFilter === 'all' ? communityPhotos : communityPhotos.filter(p => p.cat === activeUFilter);
  if (!filtered.length) {
    grid.innerHTML = '';
    if (noUpl) noUpl.style.display = 'flex';
    return;
  }
  if (noUpl) noUpl.style.display = 'none';
  grid.innerHTML = filtered.map(p => `
    <div class="community-photo-card">
      <div class="cp-img-wrap">
        <img src="${p.src}" alt="${escapeHtml(p.caption)}" loading="lazy" />
        <span class="cp-cat-badge">${p.cat}</span>
      </div>
      <div class="cp-info">
        <p class="cp-caption">${escapeHtml(p.caption)}</p>
        <div class="cp-meta">
          <span class="cp-author"><i class="fa-solid fa-user"></i> ${escapeHtml(p.name)}</span>
          <span class="cp-date">${p.date}</span>
        </div>
        <div class="cp-actions">
          <button class="cp-like-btn" onclick="likePhoto(${p.id})"><i class="fa-solid fa-heart"></i> ${p.likes}</button>
          <button class="cp-del-btn"  onclick="deletePhoto(${p.id})"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    </div>`).join('');
}

document.querySelectorAll('.upload-filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.upload-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeUFilter = btn.dataset.ufilter;
    renderCommunityGallery();
  });
});
renderCommunityGallery();

/* ══════════════════════════════════════════
   FESTIVAL SOUND BUTTONS (Web Audio API)
══════════════════════════════════════════ */
(function initFestivalSounds() {
  const SOUND_FREQS = {
    diwali:   [{ freq:800, dur:0.1, gap:0.08 }, { freq:1200, dur:0.08, gap:0.05 }, { freq:600, dur:0.15, gap:0.12 }, { freq:1500, dur:0.06, gap:0.1 }, { freq:900, dur:0.12, gap:0.09 }],
    baisakhi: [{ freq:200, dur:0.3, gap:0.25 }, { freq:150, dur:0.4, gap:0.3 }, { freq:220, dur:0.35, gap:0.28 }, { freq:180, dur:0.3, gap:0.25 }],
    lohri:    [{ freq:300, dur:0.2, gap:0.15 }, { freq:250, dur:0.25, gap:0.18 }, { freq:280, dur:0.2, gap:0.15 }],
    holi:     [{ freq:440, dur:0.15, gap:0.1 }, { freq:550, dur:0.15, gap:0.1 }, { freq:660, dur:0.2, gap:0.15 }],
    navratri: [{ freq:370, dur:0.12, gap:0.08 }, { freq:440, dur:0.12, gap:0.08 }, { freq:495, dur:0.12, gap:0.08 }, { freq:440, dur:0.12, gap:0.08 }],
    gurunanak:[{ freq:180, dur:0.6, gap:0.4 }, { freq:200, dur:0.6, gap:0.4 }, { freq:170, dur:0.8, gap:0.5 }],
  };

  function playFestivalSound(type) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) { showToast('Audio not supported in this browser', 'warning'); return; }
    const ctx = new AudioCtx();
    const notes = SOUND_FREQS[type] || SOUND_FREQS.diwali;
    let startTime = ctx.currentTime + 0.05;
    notes.forEach(n => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      // Different waveforms for different festivals
      osc.type = (type === 'baisakhi' || type === 'lohri') ? 'sawtooth' : (type === 'gurunanak') ? 'sine' : 'square';
      osc.frequency.setValueAtTime(n.freq, startTime);
      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + n.dur);
      osc.start(startTime);
      osc.stop(startTime + n.dur);
      startTime += n.dur + n.gap;
    });
    const labels = { diwali:'🎆 Crackers!', baisakhi:'🥁 Dhol beats!', lohri:'🔥 Lohri bonfire vibes!', holi:'🎨 Holi music!', navratri:'🎵 Dandiya rhythm!', gurunanak:'🙏 Peaceful kirtan vibes' };
    showToast(labels[type] || '🎵 Playing!', 'success', 2200);
  }

  document.querySelectorAll('.fest-sound-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const sound = btn.dataset.sound;
      playFestivalSound(sound);
    });
  });
})();

/* ══════════════════════════════════════════
   CURRENCY FLAG DISPLAY
══════════════════════════════════════════ */
(function initCurrencyFlag() {
  const FLAG_MAP = {
    USD:'🇺🇸', EUR:'🇪🇺', GBP:'🇬🇧', AED:'🇦🇪', CAD:'🇨🇦', AUD:'🇦🇺',
    SGD:'🇸🇬', JPY:'🇯🇵', CNY:'🇨🇳', CHF:'🇨🇭', SAR:'🇸🇦', NZD:'🇳🇿', MYR:'🇲🇾', THB:'🇹🇭', KRW:'🇰🇷', HKD:'🇭🇰', ZAR:'🇿🇦',
  };
  const LABEL_MAP = {
    USD:'United States Dollar', EUR:'Euro', GBP:'British Pound Sterling',
    AED:'UAE Dirham', CAD:'Canadian Dollar', AUD:'Australian Dollar',
    SGD:'Singapore Dollar', JPY:'Japanese Yen', CNY:'Chinese Yuan (Renminbi)',
    CHF:'Swiss Franc', SAR:'Saudi Riyal', NZD:'New Zealand Dollar', MYR:'Malaysian Ringgit', THB:'Thai Baht', KRW:'South Korean Won', HKD:'Hong Kong Dollar', ZAR:'South African Rand',
  };
  const sel    = document.getElementById('fromCurrency');
  const flag   = document.getElementById('currencyFlagEmoji');
  const label  = document.getElementById('currencyFlagLabel');
  if (!sel || !flag) return;

  function updateFlag() {
    const code = sel.value;
    flag.textContent  = FLAG_MAP[code] || '🏳';
    label.textContent = LABEL_MAP[code] ? `${code} — ${LABEL_MAP[code]}` : code;
    flag.style.transform = 'scale(0.8)';
    flag.style.transition = 'transform 0.25s ease';
    setTimeout(() => { flag.style.transform = 'scale(1)'; }, 50);
  }
  sel.addEventListener('change', updateFlag);
  updateFlag();
})();

/* ══════════════════════════════════════════════════════════
   NEW MODULES — dashboard, weather, translator, currency,
   stay search, news, events, community, maps, AI chatbot
══════════════════════════════════════════════════════════ */
const P$  = (s, r = document) => r.querySelector(s);
const P$$ = (s, r = document) => [...r.querySelectorAll(s)];
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
const mapsSearch = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

/* ───────── NEWS (Google News via our server, rss2json fallback) ───────── */
let newsFilter = 'all', newsShowing = 6, newsItems = [];
const NEWS_Q = {
  all: 'Patiala', tourism: 'Patiala tourism', culture: 'Patiala culture OR festival OR heritage',
  sports: 'Patiala sports OR NIS Patiala', development: 'Patiala development OR "smart city" OR infrastructure'
};
const EVENTS_Q = 'Patiala (event OR mela OR kirtan OR jagran OR pooja OR festival OR concert OR exhibition)';
const fmtNewsDate = d => { const t = new Date(d); return isNaN(t) ? '' : t.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };

async function fetchNewsItems(q) {
  try {
    const r = await fetch('/api/news?q=' + encodeURIComponent(q), { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw 0;
    const d = await r.json();
    if (d.items && d.items.length) return d.items;
  } catch { /* try fallback */ }
  try {
    const rss = `https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:30d')}&hl=en-IN&gl=IN&ceid=IN:en`;
    const r = await fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(rss));
    const d = await r.json();
    if (d.status === 'ok') return d.items.map(i => ({
      title: i.title.replace(/ - [^-]+$/, ''), link: i.link,
      source: (i.title.match(/ - ([^-]+)$/) || [])[1] || 'Google News', date: i.pubDate
    }));
  } catch { /* offline */ }
  return [];
}

function renderNewsList() {
  const grid = P$('#newsGrid'), btn = P$('#loadMoreNews');
  if (!grid) return;
  if (!newsItems.length) {
    grid.innerHTML = `<div class="news-loading">Could not load news right now. <a href="https://news.google.com/search?q=Patiala" target="_blank" rel="noopener noreferrer">Open Google News</a></div>`;
    if (btn) btn.style.display = 'none'; return;
  }
  grid.innerHTML = newsItems.slice(0, newsShowing).map(n => `
    <article class="news-card news-live">
      <div class="news-top"><span class="news-icon">📰</span><span class="news-badge">${newsFilter === 'all' ? 'latest' : newsFilter}</span><span class="news-date">${fmtNewsDate(n.date)}</span></div>
      <h3 class="news-title">${escapeHtml(n.title)}</h3>
      <div class="news-footer"><span class="news-source"><i class="fa-solid fa-newspaper"></i> ${escapeHtml(n.source)}</span>
      <a href="${safeUrl(n.link)}" target="_blank" rel="noopener noreferrer" class="news-read-btn">Read More <i class="fa-solid fa-arrow-right"></i></a></div>
    </article>`).join('');
  if (btn) btn.style.display = newsShowing >= newsItems.length ? 'none' : 'flex';
}

async function loadNews(cat) {
  newsFilter = cat || 'all'; newsShowing = 6;
  const grid = P$('#newsGrid');
  if (grid) grid.innerHTML = '<div class="news-loading"><i class="fa-solid fa-spinner fa-spin"></i> Fetching today\'s Patiala news...</div>';
  newsItems = await fetchNewsItems(NEWS_Q[newsFilter] || NEWS_Q.all);
  renderNewsList();
}
P$$('.news-cat-btn').forEach(b => b.addEventListener('click', () => {
  P$$('.news-cat-btn').forEach(x => x.classList.remove('active')); b.classList.add('active'); loadNews(b.dataset.ncat);
}));
P$('#loadMoreNews') && P$('#loadMoreNews').addEventListener('click', () => { newsShowing += 4; renderNewsList(); });

async function loadDashNews() {
  const el = P$('#dashNews'); if (!el) return;
  const items = (await fetchNewsItems(NEWS_Q.all)).slice(0, 4);
  el.innerHTML = items.length
    ? `<span class="dn-label">📰 Latest</span><div class="dn-items">${items.map(n => `<a href="${safeUrl(n.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(n.title)}</a>`).join('')}</div>`
    : '';
}

/* ───────── EVENTS (festivals section) ───────── */
async function loadEventsFeed() {
  const el = P$('#eventsFeed'); if (!el) return;
  el.innerHTML = '<div class="news-loading"><i class="fa-solid fa-spinner fa-spin"></i> Looking for events in Patiala...</div>';
  const items = (await fetchNewsItems(EVENTS_Q)).slice(0, 8);
  el.innerHTML = items.length ? items.map(n => `<a class="event-item" href="${safeUrl(n.link)}" target="_blank" rel="noopener noreferrer">
    <strong>${escapeHtml(n.title)}</strong><span>${escapeHtml(n.source)} · ${fmtNewsDate(n.date)}</span></a>`).join('')
    : '<p class="muted">No event news found right now — try the links above.</p>';
}
(function initUserEvents() {
  const KEY = 'patiala_user_events';
  const draw = () => {
    const list = lsGet(KEY, []).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    P$('#evUserList').innerHTML = list.length ? list.map((e, i) => `<div class="event-item user-ev"><strong>${escapeHtml(e.title)}</strong>
      <span>${e.date ? new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''} ${e.place ? '· ' + escapeHtml(e.place) : ''}</span>
      ${safeUrl(e.link) ? `<a href="${safeUrl(e.link)}" target="_blank" rel="noopener noreferrer">Details</a>` : ''}
      <button class="btn-sm ev-del" data-i="${i}" aria-label="Remove event"><i class="fa-solid fa-trash"></i></button></div>`).join('') : '<p class="muted">No community events added yet.</p>';
  };
  P$('#evAdd').addEventListener('click', () => {
    const title = P$('#evTitle').value.trim(); if (!title) { showToast('Please enter an event name.', 'error'); return; }
    const list = lsGet(KEY, []); list.push({ title, date: P$('#evDate').value, place: P$('#evPlace').value.trim(), link: P$('#evLink').value.trim() });
    localStorage.setItem(KEY, JSON.stringify(list)); ['evTitle', 'evDate', 'evPlace', 'evLink'].forEach(id => P$('#' + id).value = ''); draw(); showToast('Event added (saved on this device).', 'success');
  });
  P$('#evUserList').addEventListener('click', e => {
    const b = e.target.closest('.ev-del'); if (!b) return;
    const list = lsGet(KEY, []); list.splice(+b.dataset.i, 1); localStorage.setItem(KEY, JSON.stringify(list)); draw();
  });
  draw();
})();

/* ───────── COMMUNITY HELP — user-suggested pages ───────── */
(function initHelpList() {
  const KEY = 'patiala_user_help';
  const draw = () => {
    const list = lsGet(KEY, []);
    P$('#helpUserList').innerHTML = list.map((h, i) => `<a class="help-chip" href="${safeUrl(h.url)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-link"></i> ${escapeHtml(h.name)}</a><button class="help-del" data-i="${i}" aria-label="Remove">×</button>`).join('');
  };
  P$('#helpAdd').addEventListener('click', () => {
    const name = P$('#helpName').value.trim(), url = P$('#helpUrl').value.trim();
    if (!name || !safeUrl(url)) { showToast('Enter a name and a full link starting with https://', 'error'); return; }
    const list = lsGet(KEY, []); list.push({ name, url }); localStorage.setItem(KEY, JSON.stringify(list));
    P$('#helpName').value = P$('#helpUrl').value = ''; draw(); showToast('Saved on this device.', 'success');
  });
  P$('#helpUserList').addEventListener('click', e => {
    const b = e.target.closest('.help-del'); if (!b) return;
    const list = lsGet(KEY, []); list.splice(+b.dataset.i, 1); localStorage.setItem(KEY, JSON.stringify(list)); draw();
  });
  draw();
})();

/* ───────── WEATHER — current + hour-by-hour + 7 days (Open-Meteo, free, no key) ───────── */
let WX = null, wxDay = 0;
const hourLabel = t => { const h = +t.slice(11, 13); return (h % 12 || 12) + (h < 12 ? ' AM' : ' PM'); };

function renderHourly() {
  const box = P$('#weatherHourly'); if (!WX || !box) return;
  const day = WX.daily.time[wxDay], nowH = WX.current.time.slice(0, 13);
  const idx = WX.hourly.time.map((t, i) => t.startsWith(day) ? i : -1).filter(i => i >= 0);
  P$('#hourlyTitle').textContent = wxDay === 0 ? 'Hour by hour — Today' : 'Hour by hour — ' + fmtDay(day);
  box.innerHTML = idx.map(i => {
    const t = WX.hourly.time[i], w = getWMO(WX.hourly.weather_code[i]), isNow = t.slice(0, 13) === nowH;
    return `<div class="hour-card${isNow ? ' now' : ''}" ${isNow ? 'id="hourNow"' : ''}><span class="hc-time">${isNow ? 'Now' : hourLabel(t)}</span>
      <span class="hc-icon">${w.icon}</span><strong>${Math.round(WX.hourly.temperature_2m[i])}°</strong>
      <span class="hc-rain">💧${WX.hourly.precipitation_probability[i] ?? 0}%</span></div>`;
  }).join('');
  const now = P$('#hourNow'); if (now) box.scrollLeft = Math.max(0, now.offsetLeft - 20);
}

async function fetchWeather() {
  const nowEl = P$('#weatherNow'), fEl = P$('#weatherForecast');
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=30.3398&longitude=76.3869'
      + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,precipitation'
      + '&hourly=temperature_2m,weather_code,precipitation_probability'
      + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,sunrise,sunset,uv_index_max'
      + '&timezone=Asia%2FKolkata&forecast_days=7';
    const r = await fetch(url); if (!r.ok) throw 0;
    WX = await r.json(); wxDay = 0;
    const c = WX.current, w = getWMO(c.weather_code), d = WX.daily;
    nowEl.innerHTML = `<div class="weather-current"><div class="weather-big-icon" style="font-size:5rem;">${w.icon}</div>
      <div class="weather-current-info"><div class="weather-temp">${Math.round(c.temperature_2m)}°C</div>
      <div class="weather-desc">${w.label}</div>
      <div class="weather-details"><span>🌡️ Feels ${Math.round(c.apparent_temperature)}°</span><span>💧 ${c.relative_humidity_2m}%</span><span>💨 ${c.wind_speed_10m} km/h</span>
      <span>🌅 ${d.sunrise[0].slice(11)}</span><span>🌇 ${d.sunset[0].slice(11)}</span><span>☀️ UV ${Math.round(d.uv_index_max[0])}</span></div>
      <small class="muted">Updated ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} · Tap a day to see its hours</small></div></div>`;
    fEl.innerHTML = d.time.map((date, i) => {
      const x = getWMO(d.weather_code[i]);
      return `<button class="forecast-card${i === 0 ? ' active' : ''}" data-day="${i}"><div class="fc-day">${i === 0 ? 'Today' : fmtDay(date)}</div>
        <div class="fc-icon" style="font-size:2rem;">${x.icon}</div><div class="fc-temp"><strong>${Math.round(d.temperature_2m_max[i])}°</strong> / ${Math.round(d.temperature_2m_min[i])}°</div>
        <div class="fc-rain">💧 ${d.precipitation_sum[i]} mm</div></button>`;
    }).join('');
    renderHourly();
  } catch { nowEl.innerHTML = '<div class="weather-error"><i class="fa-solid fa-triangle-exclamation"></i> Could not load weather. Please check your connection.</div>'; }
}
P$('#weatherForecast').addEventListener('click', e => {
  const b = e.target.closest('.forecast-card'); if (!b) return;
  wxDay = +b.dataset.day; P$$('.forecast-card').forEach(x => x.classList.toggle('active', x === b)); renderHourly();
});
setInterval(() => { if (P$('#weather').classList.contains('is-open')) fetchWeather(); }, 10 * 60 * 1000);

/* ───────── CURRENCY — live rates (open.er-api.com, fallback Frankfurter) ───────── */
let RATES = null, RATES_INFO = '', RATES_AT = 0;
async function loadRates() {
  if (RATES && Date.now() - RATES_AT < 30 * 60 * 1000) return true;
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/INR'); const d = await r.json();
    if (d.result === 'success') { RATES = d.rates; RATES_AT = Date.now(); RATES_INFO = 'Updated ' + new Date(d.time_last_update_utc).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) + ' · ExchangeRate-API'; return true; }
  } catch { /* fallback */ }
  try {
    const r = await fetch('https://api.frankfurter.app/latest?from=INR'); const d = await r.json();
    if (d.rates) { RATES = d.rates; RATES_AT = Date.now(); RATES_INFO = 'Rates of ' + d.date + ' · ECB via Frankfurter'; return true; }
  } catch { /* offline */ }
  return false;
}
async function convertCurrency() {
  const amount = parseFloat(P$('#currencyAmount').value) || 1, from = P$('#fromCurrency').value;
  const status = P$('#currencyStatus'), out = P$('#resultValue');
  status.textContent = 'Fetching live rate...'; status.className = 'trans-status loading';
  if (!(await loadRates()) || !RATES[from]) {
    out.textContent = '--'; status.textContent = '❌ Live rates unavailable right now. Please check your internet and try again.'; status.className = 'trans-status error'; return;
  }
  const rate = 1 / RATES[from];                      // INR per 1 unit of selected currency
  out.textContent = '₹ ' + (amount * rate).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  status.textContent = `1 ${from} = ₹${rate.toFixed(2)} · ${RATES_INFO}`; status.className = 'trans-status success';
  P$('#quickConversions').innerHTML = `<h4>Quick Reference (1 ${from} = ₹${rate.toFixed(2)})</h4><div class="quick-conv-grid">${[1, 5, 10, 50, 100].map(a => `<div class="quick-conv-item"><span>${a} ${from}</span><strong>₹${(a * rate).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</strong></div>`).join('')}</div>`;
}
P$('#convertCurrencyBtn').addEventListener('click', convertCurrency);
P$('#currencyAmount').addEventListener('keydown', e => { if (e.key === 'Enter') convertCurrency(); });
P$('#fromCurrency').addEventListener('change', convertCurrency);
new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { convertCurrency(); o.disconnect(); } }).observe(P$('#currency'));

/* ───────── STAY — search + filters ───────── */
function applyStayFilters(toast) {
  const q = P$('#stayQuery').value.trim().toLowerCase();
  const maxP = +P$('#priceFilter').value, minR = parseFloat(P$('#ratingFilter').value), type = P$('#typeFilter').value;
  renderHotels(HOTELS.filter(h => h.price <= maxP && h.rating >= minR && (type === 'all' || h.type === type)
    && (!q || (h.name + ' ' + h.type + ' ' + h.desc + ' ' + h.amenities.join(' ')).toLowerCase().includes(q))).sort((a, b) => b.rating - a.rating));
  if (toast) showToast('Filters applied!', 'success', 1500);
}
P$('#priceFilter').addEventListener('input', function () { P$('#priceVal').textContent = '₹' + (+this.value).toLocaleString('en-IN'); applyStayFilters(); });
['ratingFilter', 'typeFilter'].forEach(id => P$('#' + id).addEventListener('change', () => applyStayFilters()));
P$('#stayQuery').addEventListener('input', () => applyStayFilters());
P$('#applyFiltersBtn').addEventListener('click', () => applyStayFilters(true));
P$('#resetFiltersBtn').addEventListener('click', () => {
  P$('#stayQuery').value = ''; P$('#priceFilter').value = 10000; P$('#priceVal').textContent = '₹10,000';
  P$('#ratingFilter').value = '0'; P$('#typeFilter').value = 'all'; applyStayFilters(); showToast('Filters reset', 'info', 1500);
});
applyStayFilters();

/* ───────── PLACES — "Show on map" + directions on every card ───────── */
P$$('.place-card').forEach(card => {
  const name = P$('h3', card).textContent.trim(), lname = name.toLowerCase();
  const mi = MAP_MARKERS.findIndex(m => lname.includes(m.name.toLowerCase()) || m.name.toLowerCase().includes(lname));
  const row = document.createElement('div'); row.className = 'map-btn-row';
  row.innerHTML = (mi >= 0 ? `<button class="btn-sm show-on-map" data-mi="${mi}"><i class="fa-solid fa-map-pin"></i> Show on map</button>` : '')
    + `<a class="btn-sm map-dir" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(name + ' Patiala')}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-diamond-turn-right"></i> Directions</a>`;
  P$('.place-info', card).appendChild(row);
});
P$('#places').addEventListener('click', e => {
  const b = e.target.closest('.show-on-map'); if (!b) return;
  initMap(); const m = MAP_MARKERS[+b.dataset.mi];
  P$$('.map-filter-btn').forEach(x => x.classList.toggle('active', x.dataset.filter === 'all'));
  allLeafletMarkers.forEach(x => x.addTo(leafletMap));
  P$('#map').scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => { leafletMap.invalidateSize(); leafletMap.setView([m.lat, m.lng], 16); allLeafletMarkers[+b.dataset.mi].openPopup(); }, 350);
});

/* ───────── TRANSLATOR — EN / HI / PA, voice in, audio out ───────── */
const LANGS = { en: ['English', 'en-IN', 'en-IN'], hi: ['Hindi (हिन्दी)', 'hi-IN', 'hi-IN'], pa: ['Punjabi (ਪੰਜਾਬੀ)', 'pa-IN', 'pa-Guru-IN'] };
const PHRASES = [
  { en: 'Hello', hi: 'नमस्ते', pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ' }, { en: 'Thank you', hi: 'धन्यवाद', pa: 'ਧੰਨਵਾਦ' },
  { en: 'Good morning', hi: 'सुप्रभात', pa: 'ਸ਼ੁਭ ਸਵੇਰ' }, { en: 'Good night', hi: 'शुभ रात्रि', pa: 'ਸ਼ੁਭ ਰਾਤਰੀ' },
  { en: 'Yes', hi: 'हाँ', pa: 'ਹਾਂ' }, { en: 'No', hi: 'नहीं', pa: 'ਨਹੀਂ' },
  { en: 'Sorry', hi: 'माफ़ कीजिए', pa: 'ਮਾਫ਼ ਕਰਨਾ' }, { en: 'Excuse me', hi: 'सुनिए', pa: 'ਸੁਣੋ ਜੀ' },
  { en: 'How much does this cost?', hi: 'इसकी कीमत कितनी है?', pa: 'ਇਸ ਦਾ ਕੀ ਭਾਅ ਹੈ?' },
  { en: 'Can you reduce the price?', hi: 'क्या आप कीमत कम कर सकते हैं?', pa: 'ਕੀ ਤੁਸੀਂ ਭਾਅ ਘਟਾ ਸਕਦੇ ਹੋ?' },
  { en: 'Where is the hotel?', hi: 'होटल कहाँ है?', pa: 'ਹੋਟਲ ਕਿੱਥੇ ਹੈ?' }, { en: 'Where is the bus stand?', hi: 'बस अड्डा कहाँ है?', pa: 'ਬੱਸ ਅੱਡਾ ਕਿੱਥੇ ਹੈ?' },
  { en: 'Where is the toilet?', hi: 'शौचालय कहाँ है?', pa: 'ਪਖਾਨਾ ਕਿੱਥੇ ਹੈ?' },
  { en: 'Take me to the railway station', hi: 'मुझे रेलवे स्टेशन ले चलिए', pa: 'ਮੈਨੂੰ ਰੇਲਵੇ ਸਟੇਸ਼ਨ ਲੈ ਜਾਓ' },
  { en: 'Please go slowly', hi: 'कृपया धीरे चलिए', pa: 'ਕਿਰਪਾ ਕਰਕੇ ਹੌਲੀ ਚੱਲੋ' },
  { en: 'I need help', hi: 'मुझे मदद चाहिए', pa: 'ਮੈਨੂੰ ਮਦਦ ਚਾਹੀਦੀ ਹੈ' }, { en: 'Call the police', hi: 'पुलिस को बुलाइए', pa: 'ਪੁਲਿਸ ਨੂੰ ਬੁਲਾਓ' },
  { en: 'Very delicious', hi: 'बहुत स्वादिष्ट है', pa: 'ਬਹੁਤ ਸੁਆਦ ਹੈ' }, { en: 'I am vegetarian', hi: 'मैं शाकाहारी हूँ', pa: 'ਮੈਂ ਸ਼ਾਕਾਹਾਰੀ ਹਾਂ' },
  { en: 'Water, please', hi: 'कृपया पानी दीजिए', pa: 'ਕਿਰਪਾ ਕਰਕੇ ਪਾਣੀ ਦਿਓ' },
];
const norm = s => s.toLowerCase().replace(/[.!?।,]+$/g, '').trim();
const trFrom = P$('#transFrom'), trTo = P$('#transTo'), trIn = P$('#transInput'), trOut = P$('#transOutput'), trStatus = P$('#transStatus');
Object.entries(LANGS).forEach(([k, v]) => { trFrom.add(new Option(v[0], k)); trTo.add(new Option(v[0], k)); });
trFrom.value = 'en'; trTo.value = 'pa';

async function translateText(text, from, to) {
  if (from === to) return text;
  const hit = PHRASES.find(p => norm(p[from]) === norm(text));
  if (hit) return hit[to];
  try {
    const r = await fetch('/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, from, to }), signal: AbortSignal.timeout(15000) });
    if (r.ok) { const d = await r.json(); if (d.translation) return d.translation; }
  } catch { /* Groq route failed */ }
  throw new Error('fail');
}
function speak(text, lang) {
  if (!('speechSynthesis' in window)) { showToast('Audio is not supported in this browser.', 'warning'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = LANGS[lang][1]; u.rate = 0.85;
  const v = speechSynthesis.getVoices().find(x => x.lang.replace('_', '-').toLowerCase().startsWith(lang));
  if (v) u.voice = v; else if (lang === 'pa') showToast('No Punjabi voice found on this device — install one in your phone/PC speech settings.', 'warning', 4500);
  speechSynthesis.speak(u);
}
async function doTranslate() {
  const text = trIn.value.trim();
  if (!text) { trStatus.textContent = 'Please type or speak something.'; trStatus.className = 'trans-status error'; return; }
  trStatus.textContent = 'Translating...'; trStatus.className = 'trans-status loading'; trOut.value = '';
  try {
    trOut.value = await translateText(text, trFrom.value, trTo.value);
    trStatus.textContent = '✅ Done'; trStatus.className = 'trans-status success';
    saveTransHistory(text, trOut.value, trFrom.value, trTo.value);
    if (P$('#autoSpeak').checked) speak(trOut.value, trTo.value);
  } catch { trStatus.textContent = '❌ Translation failed. Check your connection and try again.'; trStatus.className = 'trans-status error'; }
}
function saveTransHistory(a, b, f, t) {
  const h = lsGet('patiala_trans_hist', []).filter(x => !(x.a === a && x.f === f && x.t === t)); h.unshift({ a, b, f, t });
  localStorage.setItem('patiala_trans_hist', JSON.stringify(h.slice(0, 8))); drawTransHistory();
}
function drawTransHistory() {
  const h = lsGet('patiala_trans_hist', []);
  P$('#transHistory').innerHTML = h.length ? h.map((x, i) => `<button class="hist-item" data-i="${i}"><span>${escapeHtml(x.a)}</span><strong>${escapeHtml(x.b)}</strong></button>`).join('') : '<p class="muted">Your recent translations appear here.</p>';
}
P$('#transHistory').addEventListener('click', e => {
  const b = e.target.closest('.hist-item'); if (!b) return; const x = lsGet('patiala_trans_hist', [])[+b.dataset.i];
  trFrom.value = x.f; trTo.value = x.t; trIn.value = x.a; trOut.value = x.b;
});
P$('#translateBtn').addEventListener('click', doTranslate);
trIn.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doTranslate(); } });
P$('#clearTransBtn').addEventListener('click', () => { trIn.value = trOut.value = ''; trStatus.textContent = ''; });
P$('#copyTransBtn').addEventListener('click', () => { if (trOut.value) navigator.clipboard.writeText(trOut.value).then(() => showToast('Copied! 📋', 'success', 1500)); });
P$('#speakPunjabiBtn').addEventListener('click', () => { if (trOut.value) speak(trOut.value, trTo.value); else showToast('Translate something first.', 'warning'); });
P$('#speakInBtn').addEventListener('click', () => { if (trIn.value.trim()) speak(trIn.value, trFrom.value); });
P$('#transSwap').addEventListener('click', () => {
  [trFrom.value, trTo.value] = [trTo.value, trFrom.value]; [trIn.value, trOut.value] = [trOut.value, trIn.value];
});
trFrom.addEventListener('change', () => { if (trFrom.value === trTo.value) trTo.value = Object.keys(LANGS).find(k => k !== trFrom.value); });
trTo.addEventListener('change', () => { if (trFrom.value === trTo.value) trFrom.value = Object.keys(LANGS).find(k => k !== trTo.value); });

// Voice input (Chrome / Edge / Android Chrome / Safari)
(function initVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, btn = P$('#micBtn');
  if (!SR) { btn.disabled = true; btn.title = 'Voice input is not supported in this browser (use Chrome or Edge).'; return; }
  let rec = null, on = false;
  btn.addEventListener('click', () => {
    if (on && rec) { rec.stop(); return; }
    rec = new SR(); rec.lang = LANGS[trFrom.value][2]; rec.interimResults = true; rec.continuous = false;
    rec.onstart = () => { on = true; btn.classList.add('listening'); btn.innerHTML = '<i class="fa-solid fa-circle-stop"></i> Listening...'; };
    rec.onresult = e => { trIn.value = [...e.results].map(r => r[0].transcript).join(' '); };
    rec.onerror = e => showToast(e.error === 'not-allowed' ? 'Please allow microphone access.' : 'Could not hear you — try again.', 'error');
    rec.onend = () => { on = false; btn.classList.remove('listening'); btn.innerHTML = '<i class="fa-solid fa-microphone"></i> Speak'; if (trIn.value.trim() && P$('#autoTranslate').checked) doTranslate(); };
    rec.start();
  });
})();
P$('#phrasesGrid').innerHTML = PHRASES.map((p, i) => `<div class="phrase-item" data-i="${i}" role="button" tabindex="0">${p.en} → <strong>${p.pa}</strong></div>`).join('');
const usePhrase = el => { const p = PHRASES[+el.dataset.i]; trFrom.value = 'en'; if (trTo.value === 'en') trTo.value = 'pa'; trIn.value = p.en; doTranslate(); };
P$('#phrasesGrid').addEventListener('click', e => { const el = e.target.closest('.phrase-item'); if (el) usePhrase(el); });
P$('#phrasesGrid').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const el = e.target.closest('.phrase-item'); if (el) { e.preventDefault(); usePhrase(el); } } });
drawTransHistory();

/* ───────── AI CHATBOT (Groq via /api/chat) ───────── */
let aiHist = [];
const aiMsgs = P$('#aiMsgs'), aiInput = P$('#aiInput');
const aiFormat = t => escapeHtml(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
function aiAdd(role, text) {
  const d = document.createElement('div'); d.className = 'ai-msg ' + role; d.innerHTML = aiFormat(text);
  aiMsgs.appendChild(d); aiMsgs.scrollTop = aiMsgs.scrollHeight; return d;
}
async function aiSend(text) {
  text = (text || aiInput.value).trim(); if (!text) return; aiInput.value = '';
  aiAdd('user', text); aiHist.push({ role: 'user', content: text });
  const typing = aiAdd('bot typing', '…'); P$('#aiSend').disabled = true;
  try {
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: aiHist.slice(-10) }), signal: AbortSignal.timeout(30000) });
    const d = await r.json(); if (!r.ok) throw new Error(d.error || 'error');
    typing.remove(); aiAdd('bot', d.reply); aiHist.push({ role: 'assistant', content: d.reply });
  } catch (e) { typing.remove(); aiAdd('bot', '😔 The AI guide is not available right now. Please try again in a moment.'); aiHist.pop(); }
  P$('#aiSend').disabled = false; aiInput.focus();
}
function openAI(open = true) {
  P$('#aiPanel').classList.toggle('open', open);
  if (open && !aiMsgs.children.length) aiAdd('bot', 'Sat Sri Akal! 🙏 I\'m your Patiala guide. Ask me about places, food, festivals, transport, shopping or a day plan.');
  if (open) aiInput.focus();
}
P$('#aiFab').addEventListener('click', () => openAI(!P$('#aiPanel').classList.contains('open')));
P$('#aiClose').addEventListener('click', () => openAI(false));
P$('#aiClear').addEventListener('click', () => { aiHist = []; aiMsgs.innerHTML = ''; openAI(true); });
P$('#aiSend').addEventListener('click', () => aiSend());
aiInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); aiSend(); } });
P$('#aiChips').addEventListener('click', e => { const c = e.target.closest('.ai-chip'); if (c) aiSend(c.textContent); });

/* ───────── DASHBOARD + ROUTER (sections open only from the dashboard) ───────── */
const GROUPS = [
  { id: 'heritage', icon: '🏯', title: 'Heritage & Places', sub: 'History, places, map, gallery', secs: [['history', 'History'], ['places', 'Places & Map'], ['gallery', 'Gallery']] },
  { id: 'weather', icon: '🌦️', title: 'Weather & Best Time', sub: 'Hourly forecast, best months', secs: [['weather', 'Weather'], ['besttime', 'Best Time']] },
  { id: 'plan', icon: '🧳', title: 'Trip Planner', sub: 'Budget, to-do, distance, near me', secs: [['budget', 'Budget'], ['todo', 'To-Do'], ['distance', 'Distance'], ['geolocate', 'Near Me']] },
  { id: 'eat', icon: '🍽️', title: 'Food & Shopping', sub: 'Dishes, Swiggy, Zomato, markets', secs: [['food', 'Food'], ['restaurantpicker', 'Pick a Restaurant'], ['shopping', 'Shopping']] },
  { id: 'events', icon: '🎉', title: 'Festivals & Events', sub: 'Festivals and what is on now', secs: [['festivals', 'Festivals & Events']] },
  { id: 'stay', icon: '🏨', title: 'Stay & Transport', sub: 'Hotels and getting around', secs: [['stay', 'Stay'], ['transport', 'Transport']] },
  { id: 'community', icon: '🤝', title: 'Community', sub: 'Chat, groups & help pages', secs: [['chat', 'Chat & Help']] },
  { id: 'tools', icon: '🗣️', title: 'Language & Money', sub: 'Translator, currency, Punjabi word', secs: [['translator', 'Translator'], ['currency', 'Currency'], ['wordofday', 'Word of the Day']] },
  { id: 'fun', icon: '🎮', title: 'Fun & Learn', sub: 'Quiz, fun facts, videos', secs: [['quiz', 'Quiz'], ['funfacts', 'Fun Facts'], ['videos', 'Videos']] },
  { id: 'safety', icon: '🆘', title: 'Safety & Share', sub: 'Emergency contacts, QR share', secs: [['emergency', 'Emergency'], ['qrcode', 'Share']] },
  { id: 'news', icon: '📰', title: 'Patiala News', sub: 'Live headlines', secs: [['newsfeed', 'News']] },
];
const SEC_ALIAS = { map: 'places', personalities: 'history', timeline: 'history' };
let curGroup = null, hashLock = false;
const setHash = h => { if (location.hash !== h) { hashLock = true; location.hash = h; } };

P$('#tileGrid').innerHTML = GROUPS.map(g => `<button class="tile" data-g="${g.id}"><span class="tile-ico">${g.icon}</span><strong>${g.title}</strong><small>${g.sub}</small></button>`).join('')
  + '<button class="tile tile-ai" id="tileAI"><span class="tile-ico">🤖</span><strong>Ask AI Guide</strong><small>Ask anything about Patiala</small></button>';

function showHome(push) {
  curGroup = null; document.body.classList.remove('in-group');
  P$$('.section.is-open').forEach(s => s.classList.remove('is-open'));
  if (push) setHash('#/home'); window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}
function openSection(gid, sid, push = true) {
  const g = GROUPS.find(x => x.id === gid); if (!g) return showHome(push);
  if (!g.secs.some(s => s[0] === sid)) sid = g.secs[0][0];
  curGroup = gid; document.body.classList.add('in-group');
  P$('#groupTitle').textContent = g.icon + ' ' + g.title;
  P$('#groupTabs').innerHTML = g.secs.length > 1 ? g.secs.map(s => `<button class="gtab${s[0] === sid ? ' active' : ''}" data-s="${s[0]}">${s[1]}</button>`).join('') : '';
  P$$('.section').forEach(s => s.classList.toggle('is-open', s.id === sid));
  if (push) setHash(`#/${gid}/${sid}`); window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  setTimeout(() => { if (typeof leafletMap !== 'undefined' && leafletMap) leafletMap.invalidateSize(); }, 250);
  if (sid === 'newsfeed') loadNews(newsFilter);
  if (sid === 'festivals') loadEventsFeed();
  if (sid === 'weather') fetchWeather();
}
function goSection(id) {
  id = SEC_ALIAS[id] || id; const g = GROUPS.find(x => x.secs.some(s => s[0] === id));
  if (g) openSection(g.id, id);
}
function route() {
  const m = location.hash.match(/^#\/([^/]+)\/?([^/]*)/);
  if (!m) return; if (m[1] === 'home') showHome(false); else openSection(m[1], m[2], false);
}
window.addEventListener('hashchange', () => { if (hashLock) { hashLock = false; return; } route(); });
document.addEventListener('click', e => {
  const t = e.target.closest('.tile');
  if (t) { if (t.id === 'tileAI') openAI(true); else openSection(t.dataset.g); return; }
  const tab = e.target.closest('.gtab'); if (tab) { openSection(curGroup, tab.dataset.s); return; }
  if (e.target.closest('#backDash')) { showHome(true); return; }
  const sr = e.target.closest('.sr-item'); if (sr) { e.preventDefault(); goSection(sr.getAttribute('href').slice(1)); }
});
route(); loadDashNews();