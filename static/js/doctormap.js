(function () {

    // ── Constants ──────────────────────────────────────────────────────────────
    const API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent";
    const apiKey = "AIzaSyD7JdJb7tQw4t49OvRc3rBnQ7iO5vIkoAA" // !!! Insert your API key here !!!
    const MAX_RETRIES = 10;
    const BASE_DELAY_MS = 5000; // Start at 5 s (safer for free-tier limits)
    const GEOCODE_SEARCH_URL = 'https://nominatim.openstreetmap.org/search';
    const GEOCODE_CACHE_KEY = 'medibot-geocode-cache-v1';
    const FAVORITE_DOCTORS_KEY = 'medibot-favorite-doctors-v1';
    const SPECIALTY_SUGGESTIONS = [
        { en: 'General Physician', hi: 'सामान्य चिकित्सक', aliases: ['general', 'physician', 'doctor', 'general physician', 'सामान्य', 'चिकित्सक'] },
        { en: 'Cardiologist', hi: 'हृदय रोग विशेषज्ञ', aliases: ['cardio', 'heart', 'cardiologist', 'हृदय', 'hriday rog', 'dil doctor', 'heart specialist'] },
        { en: 'Dermatologist', hi: 'त्वचा विशेषज्ञ', aliases: ['skin', 'derma', 'dermatologist', 'त्वचा', 'twacha', 'skin doctor'] },
        { en: 'Neurologist', hi: 'तंत्रिका विशेषज्ञ', aliases: ['neuro', 'brain', 'neurologist', 'तंत्रिका', 'दिमाग', 'dimaag doctor', 'tantrika'] },
        { en: 'Orthopedic', hi: 'हड्डी विशेषज्ञ', aliases: ['ortho', 'bone', 'joint', 'orthopedic', 'हड्डी', 'जोड़', 'haddi doctor'] },
        { en: 'Pediatrician', hi: 'बाल रोग विशेषज्ञ', aliases: ['child', 'kids', 'pediatric', 'बाल', 'बच्चों', 'bachcho ka doctor'] },
        { en: 'ENT Specialist', hi: 'नाक-कान-गला विशेषज्ञ', aliases: ['ent', 'ear', 'nose', 'throat', 'नाक', 'कान', 'गला', 'naak kaan gala'] },
        { en: 'Gynecologist', hi: 'स्त्री रोग विशेषज्ञ', aliases: ['gyne', 'women', 'gynecologist', 'स्त्री', 'mahila doctor', 'stree rog'] },
        { en: 'Psychiatrist', hi: 'मनोचिकित्सक', aliases: ['mental', 'psychiatrist', 'anxiety', 'मनो', 'मानसिक', 'mann ka doctor'] },
        { en: 'Pulmonologist', hi: 'फेफड़े विशेषज्ञ', aliases: ['lung', 'pulmo', 'pulmonologist', 'फेफड़ा', 'saans doctor', 'phephde'] },
        { en: 'Gastroenterologist', hi: 'पाचन तंत्र विशेषज्ञ', aliases: ['stomach', 'gastro', 'digestion', 'पाचन', 'पेट', 'pet doctor'] },
        { en: 'Endocrinologist', hi: 'हार्मोन विशेषज्ञ', aliases: ['hormone', 'diabetes', 'endocrinologist', 'हार्मोन', 'शुगर', 'sugar doctor'] },
        { en: 'Urologist', hi: 'मूत्र रोग विशेषज्ञ', aliases: ['urinary', 'urologist', 'मूत्र', 'mutra rog'] },
        { en: 'Nephrologist', hi: 'किडनी विशेषज्ञ', aliases: ['kidney', 'nephrologist', 'किडनी', 'kidni doctor'] },
        { en: 'Ophthalmologist', hi: 'नेत्र विशेषज्ञ', aliases: ['eye', 'ophthalmologist', 'नेत्र', 'आंख', 'aankh doctor'] }
    ];

    function getDoctorsUiText() {
        const isHindi = (getCurrentLanguage() || '').toLowerCase().startsWith('hi');
        if (isHindi) {
            return {
                heroKicker: 'स्मार्ट डिस्कवरी',
                heroTitle: 'नज़दीकी डॉक्टर खोजें',
                heroSubtitle: 'AI से चुने गए विशेषज्ञ, तेज फिल्टर और कॉल, मैप, बुकिंग के लिए आसान एक्शन।',
                badgeProfiles: 'विश्वसनीय प्रोफाइल',
                badgeLocation: 'लोकेशन आधारित',
                specialtyLabel: 'डॉक्टर विशेषज्ञता',
                specialtyPlaceholder: 'जैसे: हृदय रोग विशेषज्ञ, त्वचा विशेषज्ञ',
                locationLabel: 'स्थान (शहर/पिन)',
                locationPlaceholder: 'जैसे: ग्रेटर नोएडा, 201301',
                findDoctors: 'डॉक्टर खोजें',
                searching: 'खोज जारी है...',
                loadingResults: 'शीर्ष विशेषज्ञ खोजे जा रहे हैं...',
                errorLabel: 'त्रुटि:',
                detectLocation: 'मेरी लोकेशन इस्तेमाल करें',
                detecting: 'लोकेशन पता की जा रही है...',
                resultsTitle: 'AI डॉक्टर सुझाव',
                initMessage: 'ऊपर जानकारी भरें और खोज शुरू करने के लिए "डॉक्टर खोजें" पर क्लिक करें।',
                readyCount: 'खोज के लिए तैयार',
                readyHint: 'विशेषज्ञता + लोकेशन डालें और तुरंत सुझाव पाएँ।',
                noRecommendations: 'आपके मानदंड के लिए डॉक्टर सुझाव नहीं मिल सके। कृपया दूसरी विशेषज्ञता या लोकेशन आज़माएँ।',
                resultCount: '{count} डॉक्टर मिले',
                sourceCache: 'हाल की खोज से तुरंत परिणाम लोड किए गए।',
                sourceFresh: 'नए AI सुझाव तैयार किए गए।',
                confidenceScore: 'कॉन्फिडेंस स्कोर',
                consultationFee: 'परामर्श शुल्क',
                availabilityNow: 'अभी उपलब्ध',
                availabilityToday: 'आज स्लॉट उपलब्ध',
                availabilitySoon: 'अगला स्लॉट जल्द',
                saveDoctor: 'सेव करें',
                savedDoctor: 'सेव किया गया',
                savedOnly: 'सिर्फ सेव किए हुए',
                showAll: 'सभी डॉक्टर',
                clearSaved: 'सेव हटाएं',
                savedCount: 'Saved: {count}',
                noSavedDoctors: 'आपने अभी तक कोई डॉक्टर सेव नहीं किया है। हार्ट आइकन दबाकर सेव करें।',
                sortRelevance: 'Best match',
                sortRatingHigh: 'Rating: High to Low',
                sortFeeLow: 'Fee: Low to High',
                sortFeeHigh: 'Fee: High to Low',
                sortDistanceNear: 'Distance: Nearest',
                addressUnavailable: 'पता उपलब्ध नहीं',
                phoneUnavailable: 'फोन उपलब्ध नहीं',
                viewMap: 'मैप देखें',
                book: 'बुक करें',
                geolocationNotSupported: 'इस ब्राउज़र में लोकेशन सपोर्ट नहीं है। कृपया शहर मैन्युअली लिखें।',
                locationCaptured: 'लोकेशन कैप्चर हो गई',
                locationCapturedHint: 'अब आप captured coordinates से खोज कर सकते हैं।',
                locationDetectFailed: 'लोकेशन नहीं मिल पाई। कृपया परमिशन दें या शहर मैन्युअली डालें।',
                distanceUnavailable: 'दूरी उपलब्ध नहीं',
                distanceAway: '~{distance} दूर • {eta} ड्राइव',
                confidenceTag: '({confidence})',
                distanceNear: 'पास',
                distanceModerate: 'मध्यम',
                distanceFar: 'दूर',
                confidenceHigh: 'उच्च',
                confidenceMedium: 'मध्यम',
                confidenceLow: 'कम',
                highConfidence: 'उच्च विश्वसनीयता',
                cityEstimate: 'शहर-स्तरीय अनुमान',
                geocodedEstimate: 'जियोकोडेड अनुमान',
                apiConfigError: 'API कॉन्फ़िगरेशन त्रुटि: कृपया doctormap.js में सही Gemini API key डालें।',
                rateLimitError: 'रेट लिमिट पार हो गई। कृपया थोड़ी देर बाद दोबारा कोशिश करें।',
                emptyModelResponse: 'मॉडल से खाली या गलत फॉर्मेट response मिला। कृपया दोबारा कोशिश करें।',
                searchFailed: 'खोज {attempt} प्रयासों के बाद असफल हुई: {message}',
                searchInputRequired: 'कृपया डॉक्टर विशेषज्ञता और लोकेशन दोनों भरें।'
            };
        }

        return {
            heroKicker: 'Smart Discovery',
            heroTitle: 'Find Nearby Doctors',
            heroSubtitle: 'AI-curated specialists, quick filters, and faster actions for call, map, and booking.',
            badgeProfiles: 'Trusted Profiles',
            badgeLocation: 'Location Aware',
            specialtyLabel: 'Doctor Specialty',
            specialtyPlaceholder: 'e.g., Cardiologist, Dermatologist',
            locationLabel: 'Location (City/Zip)',
            locationPlaceholder: 'e.g., Greater Noida, 201301',
            findDoctors: 'Find Doctors',
            searching: 'Searching...',
            loadingResults: 'Searching top specialists...',
            errorLabel: 'Error:',
            detectLocation: 'Use My Location',
            detecting: 'Detecting...',
            resultsTitle: 'AI Doctor Recommendations',
            initMessage: 'Enter your criteria above and click "Find Doctors" to begin your search.',
            readyCount: 'Ready to search',
            readyHint: 'Use a specialty + location to get instant recommendations.',
            noRecommendations: 'No doctor recommendations could be generated for your criteria. Please try a different specialty or location.',
            resultCount: '{count} doctors found',
            sourceCache: 'Loaded instantly from recent search cache.',
            sourceFresh: 'Fresh AI recommendations generated.',
            confidenceScore: 'Confidence score',
            consultationFee: 'Consultation fee',
            availabilityNow: 'Available now',
            availabilityToday: 'Slots available today',
            availabilitySoon: 'Next slot soon',
            saveDoctor: 'Save',
            savedDoctor: 'Saved',
            savedOnly: 'Saved only',
            showAll: 'Show all',
            clearSaved: 'Clear saved',
            savedCount: 'Saved: {count}',
            noSavedDoctors: 'You have not saved any doctors yet. Tap the heart to save doctors here.',
            sortRelevance: 'Best match',
            sortRatingHigh: 'Rating: High to Low',
            sortFeeLow: 'Fee: Low to High',
            sortFeeHigh: 'Fee: High to Low',
            sortDistanceNear: 'Distance: Nearest',
            addressUnavailable: 'Address unavailable',
            phoneUnavailable: 'Phone unavailable',
            viewMap: 'View Map',
            book: 'Book',
            geolocationNotSupported: 'Geolocation is not supported in this browser. Please type your city manually.',
            locationCaptured: 'Location captured',
            locationCapturedHint: 'You can now search with your detected coordinates.',
            locationDetectFailed: 'Unable to detect location. Please allow location permission or enter city manually.',
            distanceUnavailable: 'Distance unavailable',
            distanceAway: '~{distance} away • {eta} drive',
            confidenceTag: '({confidence})',
            distanceNear: 'Near',
            distanceModerate: 'Moderate',
            distanceFar: 'Far',
            confidenceHigh: 'High',
            confidenceMedium: 'Medium',
            confidenceLow: 'Low',
            highConfidence: 'high confidence',
            cityEstimate: 'city-level estimate',
            geocodedEstimate: 'geocoded estimate',
            apiConfigError: 'API Configuration Error: Please insert your valid Gemini API key in doctormap.js.',
            rateLimitError: 'Rate limit exceeded. Please wait a moment and try again.',
            emptyModelResponse: 'Model returned an empty or unparseable response. Please try again.',
            searchFailed: 'Search failed after {attempt} attempts: {message}',
            searchInputRequired: 'Please enter both a Doctor Specialty and a Location.'
        };
    }

    function formatText(template, values = {}) {
        let output = String(template || '');
        Object.entries(values).forEach(([key, value]) => {
            output = output.replaceAll(`{${key}}`, String(value));
        });
        return output;
    }

    function localizeDoctorsPanelText() {
        const t = getDoctorsUiText();

        const heroKicker = document.getElementById('doctors-hero-kicker');
        const heroTitle = document.getElementById('doctors-hero-title');
        const heroSubtitle = document.getElementById('doctors-hero-subtitle');
        const badgeProfiles = document.getElementById('doctors-badge-profiles');
        const badgeLocation = document.getElementById('doctors-badge-location');
        const specialtyLabel = document.getElementById('doctors-label-specialty');
        const locationLabel = document.getElementById('doctors-label-location');
        const resultsTitle = document.getElementById('doctors-results-title');

        if (heroKicker) heroKicker.textContent = t.heroKicker;
        if (heroTitle) heroTitle.textContent = t.heroTitle;
        if (heroSubtitle) heroSubtitle.textContent = t.heroSubtitle;
        if (badgeProfiles) badgeProfiles.innerHTML = `<i class="fas fa-shield-heart"></i> ${t.badgeProfiles}`;
        if (badgeLocation) badgeLocation.innerHTML = `<i class="fas fa-location-crosshairs"></i> ${t.badgeLocation}`;
        if (specialtyLabel) specialtyLabel.textContent = t.specialtyLabel;
        if (locationLabel) locationLabel.textContent = t.locationLabel;
        if (resultsTitle) resultsTitle.innerHTML = `<i class="fas fa-robot mr-3"></i> ${t.resultsTitle}`;

        if (specialtyInput) specialtyInput.placeholder = t.specialtyPlaceholder;
        if (locationInput) locationInput.placeholder = t.locationPlaceholder;

        const buttonText = document.getElementById('button-text');
        if (buttonText && !(searchButton && searchButton.disabled)) {
            buttonText.textContent = t.findDoctors;
        }

        if (detectLocationButton && !detectLocationButton.disabled) {
            detectLocationButton.innerHTML = `<i class="fas fa-location-dot"></i> ${t.detectLocation}`;
        }

        if (loadingIndicator) {
            loadingIndicator.innerHTML = `<i class="fas fa-spinner fa-spin mr-2"></i> ${t.loadingResults}`;
        }

        if (savedToggleButton) {
            const toggleLabel = doctorsSavedOnly ? t.showAll : t.savedOnly;
            savedToggleButton.innerHTML = `<i class="fas fa-heart"></i> ${toggleLabel}`;
            savedToggleButton.classList.toggle('active', doctorsSavedOnly);
        }

        if (clearSavedButton) {
            clearSavedButton.innerHTML = `<i class="fas fa-trash"></i> ${t.clearSaved}`;
        }

        if (savedCountLabel) {
            savedCountLabel.textContent = formatText(t.savedCount, { count: countFavoriteDoctors() });
        }

        const optionRelevance = document.getElementById('sort-option-relevance');
        const optionRating = document.getElementById('sort-option-rating');
        const optionFeeLow = document.getElementById('sort-option-fee-low');
        const optionFeeHigh = document.getElementById('sort-option-fee-high');
        const optionDistance = document.getElementById('sort-option-distance');
        if (optionRelevance) optionRelevance.textContent = t.sortRelevance;
        if (optionRating) optionRating.textContent = t.sortRatingHigh;
        if (optionFeeLow) optionFeeLow.textContent = t.sortFeeLow;
        if (optionFeeHigh) optionFeeHigh.textContent = t.sortFeeHigh;
        if (optionDistance) optionDistance.textContent = t.sortDistanceNear;

        const errorTitle = document.getElementById('error-title');
        if (errorTitle) {
            errorTitle.textContent = t.errorLabel;
        }
    }

    // Simple in-session cache: "specialty|location" → parsed doctors array
    const searchCache = new Map();
    const geocodeCache = loadGeocodeCache();

    // ── DOM References (deferred until DOMContentLoaded) ──────────────────────
    let specialtyInput, locationInput, searchButton, doctorList,
        loadingIndicator, errorContainer, errorText,
        sourcesContainer, sourcesList,
        detectLocationButton, resultMetaContainer, resultCount, resultHint,
        specialtyTypeahead, savedToggleButton, clearSavedButton, sortSelect, savedCountLabel;

    let activeSuggestionIndex = -1;
    let currentSuggestionItems = [];
    let lastRenderedDoctors = [];
    let latestDoctors = [];
    let distanceEstimateMap = new Map();
    let doctorsSavedOnly = false;
    let doctorSortMode = 'relevance';

    function initDOMRefs() {
        specialtyInput = document.getElementById('specialty');
        locationInput = document.getElementById('location');
        searchButton = document.getElementById('search-button');
        doctorList = document.getElementById('doctor-list');
        loadingIndicator = document.getElementById('loading');
        errorContainer = document.getElementById('error-message');
        errorText = document.getElementById('error-text');
        sourcesContainer = document.getElementById('sources-container');
        sourcesList = document.getElementById('sources-list');
        detectLocationButton = document.getElementById('doctors-detect-location-btn');
        resultMetaContainer = document.getElementById('doctor-search-meta');
        resultCount = document.getElementById('doctor-result-count');
        resultHint = document.getElementById('doctor-search-hint');
        specialtyTypeahead = document.getElementById('specialty-typeahead');
        savedToggleButton = document.getElementById('doctors-saved-toggle-btn');
        clearSavedButton = document.getElementById('doctors-clear-saved-btn');
        sortSelect = document.getElementById('doctors-sort-select');
        savedCountLabel = document.getElementById('doctors-saved-count');
    }

    // ── Utility ────────────────────────────────────────────────────────────────
    function showLoading(isLoading) {
        const t = getDoctorsUiText();
        if (loadingIndicator) loadingIndicator.classList.toggle('hidden', !isLoading);
        if (searchButton) {
            searchButton.disabled = isLoading;
            searchButton.classList.toggle('opacity-50', isLoading);
        }
        const buttonText = document.getElementById('button-text');
        if (buttonText) buttonText.textContent = isLoading ? t.searching : t.findDoctors;
        if (doctorList) doctorList.classList.toggle('is-loading', isLoading);
    }

    function showError(message) {
        if (errorText) errorText.textContent = message;
        if (errorContainer) errorContainer.classList.remove('hidden');
    }

    function clearResults() {
        if (errorContainer) errorContainer.classList.add('hidden');
        if (sourcesContainer) sourcesContainer.classList.add('hidden');
        if (sourcesList) sourcesList.innerHTML = '';
        if (doctorList) doctorList.innerHTML = '';
        setSearchMeta('', '', true);
    }

    function setSearchMeta(countText, hintText, hidden = false) {
        if (resultCount) resultCount.textContent = countText || '';
        if (resultHint) resultHint.textContent = hintText || '';
        if (resultMetaContainer) resultMetaContainer.classList.toggle('hidden', hidden);
    }

    function getRatingValue(rating) {
        const match = String(rating || '').match(/\d+(?:\.\d+)?/);
        return match ? Number(match[0]) : 0;
    }

    function getDoctorInitials(name) {
        const cleanName = String(name || 'Doctor').replace(/Dr\.?/i, '').trim();
        const parts = cleanName.split(/\s+/).filter(Boolean);
        if (parts.length === 0) return 'DR';
        return `${parts[0][0] || ''}${parts[1]?.[0] || parts[0]?.[1] || ''}`.toUpperCase();
    }

    function getMapsLink(address) {
        const query = encodeURIComponent(address || 'Hospital near me');
        return `https://www.google.com/maps/search/?api=1&query=${query}`;
    }

    function getDoctorIdentity(doctor = {}) {
        const raw = `${doctor.Name || ''}|${doctor.Address || ''}|${doctor.Phone || ''}`;
        return raw.trim().toLowerCase() || `doctor-${Date.now()}`;
    }

    function loadFavoriteDoctors() {
        try {
            const parsed = JSON.parse(localStorage.getItem(FAVORITE_DOCTORS_KEY) || '{}');
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (_) {
            return {};
        }
    }

    function countFavoriteDoctors() {
        return Object.keys(loadFavoriteDoctors()).length;
    }

    function saveFavoriteDoctors(favorites) {
        try {
            localStorage.setItem(FAVORITE_DOCTORS_KEY, JSON.stringify(favorites || {}));
        } catch (_) {
            // Ignore storage failures.
        }
    }

    function clearFavoriteDoctors() {
        saveFavoriteDoctors({});
    }

    function isDoctorFavorite(doctor = {}) {
        const favorites = loadFavoriteDoctors();
        return Boolean(favorites[getDoctorIdentity(doctor)]);
    }

    function toggleFavoriteDoctor(doctor = {}) {
        const favorites = loadFavoriteDoctors();
        const id = getDoctorIdentity(doctor);
        const nextState = !favorites[id];

        if (nextState) {
            favorites[id] = {
                name: doctor.Name || '',
                address: doctor.Address || '',
                phone: doctor.Phone || '',
                rating: doctor.Rating || '',
                savedAt: new Date().toISOString()
            };
        } else {
            delete favorites[id];
        }

        saveFavoriteDoctors(favorites);
        return nextState;
    }

    function estimateConsultationFee(doctor) {
        const rating = getRatingValue(doctor?.Rating);
        const seed = pseudoRandomFromString(`${doctor?.Name || ''}|${doctor?.Address || ''}|fee`);
        const base = 350 + Math.round(seed * 220);
        const premium = rating >= 4.6 ? 120 : rating >= 4.2 ? 70 : 0;
        const fee = Math.min(899, base + premium);

        return Math.round(fee / 10) * 10;
    }

    function getAvailabilityMeta(doctor) {
        const t = getDoctorsUiText();
        const seed = pseudoRandomFromString(`${doctor?.Name || ''}|${doctor?.Address || ''}|availability`);

        if (seed < 0.34) {
            return { label: t.availabilityNow, tone: 'now' };
        }
        if (seed < 0.68) {
            return { label: t.availabilityToday, tone: 'today' };
        }
        return { label: t.availabilitySoon, tone: 'soon' };
    }

    function getCurrentLanguage() {
        return localStorage.getItem('medibot-language') || document.documentElement.lang || 'en';
    }

    function setQuickChipActive(selectedSpecialty) {
        document.querySelectorAll('.quick-specialty-chip').forEach(chip => {
            const isActive = chip.dataset.specialty === selectedSpecialty;
            chip.classList.toggle('active', isActive);
            chip.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
    }

    function normalizeText(value) {
        return String(value || '').trim().toLowerCase();
    }

    function parseCoordinateText(value) {
        const text = String(value || '').trim();
        const match = text.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
        if (!match) return null;
        return {
            lat: Number(match[1]),
            lng: Number(match[2]),
            source: 'coords'
        };
    }

    function loadGeocodeCache() {
        try {
            const raw = localStorage.getItem(GEOCODE_CACHE_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            return new Map(Object.entries(parsed));
        } catch (_) {
            return new Map();
        }
    }

    function persistGeocodeCache() {
        try {
            const objectVersion = Object.fromEntries(Array.from(geocodeCache.entries()).slice(-300));
            localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(objectVersion));
        } catch (_) {
            // Ignore persistence failures.
        }
    }

    function getLocalizedSpecialtyLabel(item) {
        const lang = getCurrentLanguage();
        if ((lang || '').toLowerCase().startsWith('hi')) {
            return `${item.hi} (${item.en})`;
        }
        return item.en;
    }

    function updateQuickSpecialtyChipLabels() {
        const suggestionMap = new Map(SPECIALTY_SUGGESTIONS.map((item) => [item.en, item]));

        document.querySelectorAll('.quick-specialty-chip').forEach((chip) => {
            const specialtyKey = chip.dataset.specialty || chip.textContent.trim();
            const item = suggestionMap.get(specialtyKey);
            if (!item) {
                return;
            }

            const localizedLabel = getLocalizedSpecialtyLabel(item);
            chip.textContent = localizedLabel;
            chip.setAttribute('aria-label', localizedLabel);
        });
    }

    function getSuggestionSearchText(item) {
        return normalizeText([item.en, item.hi, ...(item.aliases || [])].join(' '));
    }

    function transliterateToLatin(value) {
        const map = {
            'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ii', 'उ': 'u', 'ऊ': 'uu', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
            'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh',
            'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
            'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v',
            'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h', 'ळ': 'l', 'क्ष': 'ksh', 'ज्ञ': 'gy',
            'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
            'ं': 'n', 'ँ': 'n', 'ः': 'h', '्': ''
        };

        let output = '';
        for (const ch of String(value || '')) {
            output += map[ch] ?? ch;
        }
        return output;
    }

    function buildPhoneticKey(value) {
        const latin = transliterateToLatin(String(value || '').toLowerCase())
            .replace(/ph/g, 'f')
            .replace(/bh/g, 'b')
            .replace(/th/g, 't')
            .replace(/dh/g, 'd')
            .replace(/chh/g, 'ch')
            .replace(/sh/g, 's')
            .replace(/[^a-z0-9\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        const compact = latin.replace(/[aeiou\s]/g, '');
        return {
            latin,
            compact
        };
    }

    function specialtyMatchesQuery(item, query) {
        const queryNorm = normalizeText(query);
        const searchText = getSuggestionSearchText(item);
        if (searchText.includes(queryNorm)) {
            return true;
        }

        const qPhonetic = buildPhoneticKey(queryNorm);
        if (!qPhonetic.latin) {
            return false;
        }

        const sourcePhonetic = buildPhoneticKey(searchText);
        return sourcePhonetic.latin.includes(qPhonetic.latin)
            || (qPhonetic.compact.length >= 3 && sourcePhonetic.compact.includes(qPhonetic.compact));
    }

    function escapeRegExp(value) {
        return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function hideSpecialtyTypeahead() {
        if (!specialtyTypeahead) return;
        specialtyTypeahead.classList.add('hidden');
        specialtyTypeahead.innerHTML = '';
        activeSuggestionIndex = -1;
        currentSuggestionItems = [];
    }

    function renderSpecialtyTypeahead(matches, query) {
        if (!specialtyTypeahead) return;
        if (!query || !Array.isArray(matches) || matches.length === 0) {
            hideSpecialtyTypeahead();
            return;
        }

        currentSuggestionItems = matches;
        activeSuggestionIndex = 0;

        specialtyTypeahead.innerHTML = matches.map((item, index) => {
            const label = getLocalizedSpecialtyLabel(item);
            const highlighted = label.replace(new RegExp(`(${escapeRegExp(query)})`, 'ig'), '<mark>$1</mark>');
            return `<button type="button" class="specialty-option ${index === 0 ? 'active' : ''}" data-suggestion="${escapeHtml(item.en)}" role="option" aria-selected="${index === 0 ? 'true' : 'false'}">${highlighted}</button>`;
        }).join('');

        specialtyTypeahead.classList.remove('hidden');
    }

    function applySpecialtySuggestion(value) {
        if (!specialtyInput) return;
        specialtyInput.value = value;
        setQuickChipActive(value);
        hideSpecialtyTypeahead();
    }

    function updateSuggestionActiveState() {
        if (!specialtyTypeahead) return;
        specialtyTypeahead.querySelectorAll('.specialty-option').forEach((option, index) => {
            const isActive = index === activeSuggestionIndex;
            option.classList.toggle('active', isActive);
            option.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
    }

    function initSpecialtyTypeahead() {
        if (!specialtyInput || !specialtyTypeahead) return;

        specialtyInput.addEventListener('input', () => {
            const query = normalizeText(specialtyInput.value);
            if (!query) {
                hideSpecialtyTypeahead();
                return;
            }

            const matches = SPECIALTY_SUGGESTIONS
                .filter(item => specialtyMatchesQuery(item, query))
                .slice(0, 8);

            renderSpecialtyTypeahead(matches, query);
        });

        specialtyInput.addEventListener('focus', () => {
            const query = normalizeText(specialtyInput.value);
            if (!query) return;
            const matches = SPECIALTY_SUGGESTIONS
                .filter(item => specialtyMatchesQuery(item, query))
                .slice(0, 8);
            renderSpecialtyTypeahead(matches, query);
        });

        specialtyInput.addEventListener('keydown', (event) => {
            if (specialtyTypeahead.classList.contains('hidden') || currentSuggestionItems.length === 0) {
                return;
            }

            if (event.key === 'ArrowDown') {
                event.preventDefault();
                activeSuggestionIndex = (activeSuggestionIndex + 1) % currentSuggestionItems.length;
                updateSuggestionActiveState();
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                activeSuggestionIndex = (activeSuggestionIndex - 1 + currentSuggestionItems.length) % currentSuggestionItems.length;
                updateSuggestionActiveState();
            } else if (event.key === 'Enter') {
                event.preventDefault();
                const selected = currentSuggestionItems[activeSuggestionIndex] || currentSuggestionItems[0];
                if (selected) applySpecialtySuggestion(selected);
            } else if (event.key === 'Escape') {
                hideSpecialtyTypeahead();
            }
        });

        specialtyTypeahead.addEventListener('click', (event) => {
            const option = event.target.closest('.specialty-option');
            if (!option) return;
            const value = option.getAttribute('data-suggestion') || '';
            applySpecialtySuggestion(value);
            specialtyInput.focus();
        });

        document.addEventListener('click', (event) => {
            if (event.target === specialtyInput) return;
            if (specialtyTypeahead.contains(event.target)) return;
            hideSpecialtyTypeahead();
        });
    }

    function pseudoRandomFromString(seedText) {
        const seed = String(seedText || 'default');
        let hash = 0;
        for (let i = 0; i < seed.length; i++) {
            hash = ((hash << 5) - hash) + seed.charCodeAt(i);
            hash |= 0;
        }
        const positive = Math.abs(hash);
        return (positive % 1000) / 1000;
    }

    function haversineDistanceKm(from, to) {
        const toRad = (deg) => (deg * Math.PI) / 180;
        const R = 6371;
        const dLat = toRad(to.lat - from.lat);
        const dLon = toRad(to.lng - from.lng);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    function getEtaMinutes(distanceKm) {
        const speedKmh = distanceKm <= 8 ? 24 : distanceKm <= 20 ? 32 : 42;
        return Math.max(4, Math.round((distanceKm / speedKmh) * 60));
    }

    async function geocodeLocation(query) {
        const coordinateInput = parseCoordinateText(query);
        if (coordinateInput) {
            return coordinateInput;
        }

        const cacheKey = normalizeText(query);
        if (!cacheKey) return null;

        if (geocodeCache.has(cacheKey)) {
            return geocodeCache.get(cacheKey);
        }

        try {
            const backendResponse = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
            if (backendResponse.ok) {
                const backendData = await backendResponse.json();
                const backendParsed = {
                    lat: Number(backendData.lat),
                    lng: Number(backendData.lng),
                    source: backendData.source || 'geocoded'
                };
                if (Number.isFinite(backendParsed.lat) && Number.isFinite(backendParsed.lng)) {
                    geocodeCache.set(cacheKey, backendParsed);
                    persistGeocodeCache();
                    return backendParsed;
                }
            }
        } catch (_) {
            // Ignore and continue with direct geocode fallback.
        }

        const url = `${GEOCODE_SEARCH_URL}?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`;
        const response = await fetch(url, {
            headers: {
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            return null;
        }

        const results = await response.json();
        const first = Array.isArray(results) ? results[0] : null;
        if (!first || !first.lat || !first.lon) {
            return null;
        }

        const parsed = {
            lat: Number(first.lat),
            lng: Number(first.lon),
            source: 'geocoded'
        };

        if (!Number.isFinite(parsed.lat) || !Number.isFinite(parsed.lng)) {
            return null;
        }

        geocodeCache.set(cacheKey, parsed);
        persistGeocodeCache();
        return parsed;
    }

    function estimateDistanceAndTime(doctor) {
        const t = getDoctorsUiText();
        const locationText = normalizeText(locationInput?.value || '');
        const isCoordLocation = /^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(locationText);
        const userCoords = parseCoordinateText(locationInput?.value || '');
        const seed = `${doctor?.Name || 'doctor'}|${doctor?.Address || ''}|${locationText}`;
        const randomFactor = pseudoRandomFromString(seed);
        const minKm = isCoordLocation ? 0.8 : 1.5;
        const maxKm = isCoordLocation ? 11.5 : 16.5;
        const distanceKm = minKm + (maxKm - minKm) * randomFactor;
        const avgSpeedKmPerMin = 0.45;
        const etaMin = Math.max(4, Math.round(distanceKm / avgSpeedKmPerMin));
        const confidenceLabel = isCoordLocation ? t.highConfidence : t.cityEstimate;

        return {
            distanceKm,
            distanceLabel: `${distanceKm.toFixed(1)} km`,
            etaLabel: `${etaMin} min`,
            confidenceLabel,
            userCoords: userCoords || null,
            doctorCoords: null
        };
    }

    function renderDistanceText(estimate) {
        const t = getDoctorsUiText();
        if (!estimate) {
            return t.distanceUnavailable;
        }

        const distanceSeverity = estimate.distanceKm <= 5 ? 'near' : estimate.distanceKm <= 12 ? 'moderate' : 'far';
        const distanceSeverityLabel = distanceSeverity === 'near'
            ? t.distanceNear
            : distanceSeverity === 'moderate'
                ? t.distanceModerate
                : t.distanceFar;

        const confidenceScore = Number(estimate.confidenceScore);
        const confidenceSeverity = Number.isFinite(confidenceScore)
            ? (confidenceScore >= 80 ? 'high' : confidenceScore >= 60 ? 'medium' : 'low')
            : 'medium';
        const confidenceSeverityLabel = confidenceSeverity === 'high'
            ? t.confidenceHigh
            : confidenceSeverity === 'low'
                ? t.confidenceLow
                : t.confidenceMedium;

        const line = formatText(t.distanceAway, { distance: estimate.distanceLabel, eta: estimate.etaLabel });
        return `${line}
            <span class="doctor-severity-badge doctor-severity-distance doctor-severity-distance-${distanceSeverity}">${distanceSeverityLabel}</span>
            <span class="doctor-severity-badge doctor-severity-confidence doctor-severity-confidence-${confidenceSeverity}">${confidenceSeverityLabel}</span>
            <span class="doctor-distance-confidence">${formatText(t.confidenceTag, { confidence: estimate.confidenceLabel })}</span>`;
    }

    function updateMarketplaceControls() {
        const t = getDoctorsUiText();
        if (savedToggleButton) {
            const toggleLabel = doctorsSavedOnly ? t.showAll : t.savedOnly;
            savedToggleButton.innerHTML = `<i class="fas fa-heart"></i> ${toggleLabel}`;
            savedToggleButton.classList.toggle('active', doctorsSavedOnly);
        }

        if (savedCountLabel) {
            savedCountLabel.textContent = formatText(t.savedCount, { count: countFavoriteDoctors() });
        }

        if (sortSelect) {
            sortSelect.value = doctorSortMode;
        }
    }

    function applyDoctorPresentation(meta = { fromCache: false }) {
        const t = getDoctorsUiText();
        const baseDoctors = Array.isArray(latestDoctors) ? [...latestDoctors] : [];
        let visibleDoctors = baseDoctors;

        if (doctorsSavedOnly) {
            visibleDoctors = baseDoctors.filter((doctor) => isDoctorFavorite(doctor));
        }

        if (doctorSortMode === 'rating_desc') {
            visibleDoctors.sort((a, b) => getRatingValue(b.Rating) - getRatingValue(a.Rating));
        } else if (doctorSortMode === 'fee_low') {
            visibleDoctors.sort((a, b) => estimateConsultationFee(a) - estimateConsultationFee(b));
        } else if (doctorSortMode === 'fee_high') {
            visibleDoctors.sort((a, b) => estimateConsultationFee(b) - estimateConsultationFee(a));
        } else if (doctorSortMode === 'distance_near') {
            visibleDoctors.sort((a, b) => estimateDistanceAndTime(a).distanceKm - estimateDistanceAndTime(b).distanceKm);
        }

        updateMarketplaceControls();

        const emptyMessage = doctorsSavedOnly ? t.noSavedDoctors : t.noRecommendations;
        renderDoctorCards(visibleDoctors, { ...meta, emptyMessage });
    }

    async function enrichDoctorDistanceEstimates(doctors) {
        const userLocation = await geocodeLocation(locationInput?.value || '');
        if (!userLocation || !Array.isArray(doctors) || doctors.length === 0) {
            return;
        }

        await Promise.all(doctors.map(async (doctor, index) => {
            const doctorLocation = await geocodeLocation(doctor.Address || '');
            if (!doctorLocation) return;

            const distanceKm = haversineDistanceKm(userLocation, doctorLocation);
            const etaMinutes = getEtaMinutes(distanceKm);
            const estimate = {
                distanceKm,
                distanceLabel: `${distanceKm.toFixed(1)} km`,
                etaLabel: `${etaMinutes} min`,
                confidenceScore: Math.min(100, Math.round(getRatingValue(doctor.Rating) * 20)),
                confidenceLabel: getDoctorsUiText().geocodedEstimate,
                source: 'geocoded',
                userCoords: { lat: Number(userLocation.lat), lng: Number(userLocation.lng) },
                doctorCoords: { lat: Number(doctorLocation.lat), lng: Number(doctorLocation.lng) }
            };

            distanceEstimateMap.set(index, estimate);
            const target = doctorList?.querySelector(`[data-distance-index="${index}"]`);
            if (target) {
                target.innerHTML = `<i class="fas fa-route"></i> ${renderDistanceText(estimate)}`;
            }
        }));
    }

    function emitPrefillBooking(doctor, estimate) {
        const detail = {
            doctorName: doctor?.Name || '',
            specialty: specialtyInput?.value?.trim() || 'General Physician',
            location: locationInput?.value?.trim() || '',
            reason: `Consultation with ${doctor?.Name || 'doctor'} (${estimate.distanceLabel}, ~${estimate.etaLabel} travel)`,
            bookingMetadata: {
                doctorAddress: doctor?.Address || '',
                doctorRating: doctor?.Rating || '',
                distanceKm: Number.isFinite(estimate?.distanceKm) ? Number(estimate.distanceKm.toFixed(2)) : null,
                distanceLabel: estimate?.distanceLabel || '',
                etaLabel: estimate?.etaLabel || '',
                estimateConfidence: estimate?.confidenceLabel || 'estimate',
                estimateSource: estimate?.source || 'approximate',
                userCoords: estimate?.userCoords || null,
                doctorCoords: estimate?.doctorCoords || null,
                calculatedAt: new Date().toISOString()
            }
        };

        document.dispatchEvent(new CustomEvent('medibot:book-doctor', { detail }));
    }

    function initQuickSpecialties() {
        updateQuickSpecialtyChipLabels();

        document.querySelectorAll('.quick-specialty-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const specialty = chip.dataset.specialty || '';
                if (specialtyInput) specialtyInput.value = specialty;
                setQuickChipActive(specialty);
                specialtyInput?.focus();
            });
        });
    }

    function detectCurrentLocation() {
        const t = getDoctorsUiText();
        if (!locationInput) return;
        if (!navigator.geolocation) {
            showError(t.geolocationNotSupported);
            return;
        }

        if (detectLocationButton) {
            detectLocationButton.disabled = true;
            detectLocationButton.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${t.detecting}`;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                locationInput.value = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
                setSearchMeta(t.locationCaptured, t.locationCapturedHint, false);

                if (detectLocationButton) {
                    detectLocationButton.disabled = false;
                    detectLocationButton.innerHTML = `<i class="fas fa-location-dot"></i> ${t.detectLocation}`;
                }
            },
            () => {
                showError(t.locationDetectFailed);
                if (detectLocationButton) {
                    detectLocationButton.disabled = false;
                    detectLocationButton.innerHTML = `<i class="fas fa-location-dot"></i> ${t.detectLocation}`;
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000
            }
        );
    }

    // ── Renderer ───────────────────────────────────────────────────────────────
    function renderDoctorCards(doctors, meta = { fromCache: false, emptyMessage: '' }) {
        const t = getDoctorsUiText();
        clearResults();
        if (!Array.isArray(doctors) || doctors.length === 0) {
            doctorList.innerHTML = `<p class="text-gray-500 italic p-4 bg-gray-800 rounded-lg">
                ${escapeHtml(meta.emptyMessage || t.noRecommendations)}
            </p>`;
            setSearchMeta(formatText(t.resultCount, { count: 0 }), t.readyHint, false);
            return;
        }

        lastRenderedDoctors = doctors;
        distanceEstimateMap = new Map();

        doctorList.innerHTML = doctors.map((doctor, index) => {
            const confidenceScore = Math.min(100, Math.round(getRatingValue(doctor.Rating) * 20));
            const consultationFee = estimateConsultationFee(doctor);
            const availability = getAvailabilityMeta(doctor);
            const favorite = isDoctorFavorite(doctor);
            const favoriteLabel = favorite ? t.savedDoctor : t.saveDoctor;
            const estimate = {
                ...estimateDistanceAndTime(doctor),
                confidenceScore
            };
            distanceEstimateMap.set(index, {
                ...estimate,
                source: 'approximate'
            });
            return `
            <article class="doctor-card doctor-search-card-item">
                <div class="doctor-card-top">
                    <div class="doctor-avatar-badge">${escapeHtml(getDoctorInitials(doctor.Name))}</div>
                    <div>
                        <h4 class="doctor-card-name">${escapeHtml(doctor.Name || 'Unknown Doctor')}</h4>
                        <p class="doctor-card-specialty">${escapeHtml(specialtyInput?.value || t.specialtyLabel)}</p>
                    </div>
                    <div class="doctor-card-top-right">
                        <button type="button" class="doctor-save-btn ${favorite ? 'saved' : ''}" data-doctor-index="${index}" aria-label="${escapeHtml(favoriteLabel)}">
                            <i class="${favorite ? 'fas' : 'far'} fa-heart"></i>
                            <span>${escapeHtml(favoriteLabel)}</span>
                        </button>
                        <span class="doctor-rating-pill">
                            <i class="fas fa-star"></i> ${escapeHtml(doctor.Rating || 'N/A')}
                        </span>
                    </div>
                </div>
                <div class="doctor-chip-row">
                    <span class="doctor-chip doctor-chip-availability doctor-chip-${escapeHtml(availability.tone)}">
                        <i class="fas fa-clock"></i> ${escapeHtml(availability.label)}
                    </span>
                    <span class="doctor-chip doctor-chip-fee">
                        <i class="fas fa-indian-rupee-sign"></i> ${escapeHtml(t.consultationFee)}: ${consultationFee}
                    </span>
                </div>
                <div class="doctor-card-body">
                    <p class="doctor-line"><i class="fas fa-chart-line"></i> ${escapeHtml(t.confidenceScore)}: ${confidenceScore}%</p>
                    <p class="doctor-line"><i class="fas fa-location-dot"></i> ${escapeHtml(doctor.Address || t.addressUnavailable)}</p>
                    <p class="doctor-line doctor-distance-line" data-distance-index="${index}"><i class="fas fa-route"></i> ${renderDistanceText(estimate)}</p>
                    <p class="doctor-line"><i class="fas fa-phone"></i>
                        <a href="tel:${escapeHtml(doctor.Phone || '')}" class="doctor-phone-link">
                            ${escapeHtml(doctor.Phone || t.phoneUnavailable)}
                        </a>
                    </p>
                </div>
                <div class="doctor-card-actions">
                    <a href="${getMapsLink(doctor.Address)}" target="_blank" rel="noopener noreferrer" class="btn-outline btn-sm doctor-action-btn">
                        <i class="fas fa-map"></i> ${escapeHtml(t.viewMap)}
                    </a>
                    <button type="button" class="btn-primary btn-sm doctor-action-btn doctor-book-btn" data-doctor-index="${index}" data-doctor-name="${escapeHtml(doctor.Name || '')}" data-doctor-address="${escapeHtml(doctor.Address || '')}" data-doctor-rating="${escapeHtml(doctor.Rating || '')}">
                        <i class="fas fa-calendar-plus"></i> ${escapeHtml(t.book)}
                    </button>
                </div>
            </article>
        `;
        }).join('');

        const renderedCards = doctorList.querySelectorAll('.doctor-search-card-item');
        renderedCards.forEach((card, index) => {
            card.classList.add('doctor-card-enter');
            card.style.animationDelay = `${Math.min(index * 0.06, 0.36)}s`;
        });

        const sourceLabel = meta.fromCache ? t.sourceCache : t.sourceFresh;
        setSearchMeta(formatText(t.resultCount, { count: doctors.length }), sourceLabel, false);

        enrichDoctorDistanceEstimates(doctors).catch((error) => {
            console.warn('Distance enrichment skipped:', error);
        });
    }

    // Prevent XSS when inserting user-influenced AI text into innerHTML
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // ── JSON Extractor ─────────────────────────────────────────────────────────
    // Robustly pulls a JSON array out of mixed model output
    function extractJsonArray(text) {
        if (!text) return null;

        // 1. Strip ```json … ``` fences
        let cleaned = text.replace(/```json\s*/gi, '').replace(/```/g, '').trim();

        // 2. Try parsing the whole thing directly
        try { return JSON.parse(cleaned); } catch (_) { /* fall through */ }

        // 3. Extract first [...] block
        const start = cleaned.indexOf('[');
        const end = cleaned.lastIndexOf(']');
        if (start !== -1 && end !== -1 && end > start) {
            try { return JSON.parse(cleaned.slice(start, end + 1)); } catch (_) { /* fall through */ }
        }

        return null;
    }

    // ── Main Search ────────────────────────────────────────────────────────────
    async function searchDoctors(specialty, location) {
        const t = getDoctorsUiText();

        const cacheKey = `${specialty.toLowerCase()}|${location.toLowerCase()}`;
        if (searchCache.has(cacheKey)) {
            latestDoctors = searchCache.get(cacheKey);
            applyDoctorPresentation({ fromCache: true });
            showLoading(false);
            return;
        }

        try {
            const response = await fetch('/api/doctor-suggestion', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    specialty,
                    location,
                    problem: specialty
                })
            });

            const payload = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(payload.error || `HTTP ${response.status}`);
            }

            const doctors = Array.isArray(payload.doctors) ? payload.doctors : [];
            if (doctors.length === 0) {
                throw new Error(t.noRecommendations);
            }

            searchCache.set(cacheKey, doctors);
            latestDoctors = doctors;
            applyDoctorPresentation({ fromCache: false });
            if (sourcesContainer) {
                sourcesContainer.classList.add('hidden');
            }
        } catch (error) {
            showError(formatText(t.searchFailed, { attempt: 1, message: error.message || 'Unknown error' }));
        } finally {
            showLoading(false);
        }
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // ── Event Handler ──────────────────────────────────────────────────────────
    function handleSearch() {
        const t = getDoctorsUiText();
        const specialty = specialtyInput?.value.trim();
        const location = locationInput?.value.trim();

        if (!specialty || !location) {
            showError(t.searchInputRequired);
            clearResults();
            return;
        }

        clearResults();
        showLoading(true);
        searchDoctors(specialty, location);
    }

    // ── Init ───────────────────────────────────────────────────────────────────
    document.addEventListener('DOMContentLoaded', () => {
        const t = getDoctorsUiText();
        initDOMRefs();

        if (!searchButton || !doctorList) {
            console.error('doctormap.js: Required DOM elements not found.');
            return;
        }

        doctorList.innerHTML = `<p class="text-gray-500 italic p-4 bg-gray-800 rounded-lg">
            ${escapeHtml(t.initMessage)}
        </p>`;
        setSearchMeta(t.readyCount, t.readyHint, false);
        localizeDoctorsPanelText();
        updateMarketplaceControls();

        searchButton.addEventListener('click', handleSearch);
        detectLocationButton?.addEventListener('click', detectCurrentLocation);
        initQuickSpecialties();
        initSpecialtyTypeahead();

        document.addEventListener('medibot:language-changed', () => {
            updateQuickSpecialtyChipLabels();
            localizeDoctorsPanelText();
            if (Array.isArray(latestDoctors) && latestDoctors.length > 0) {
                applyDoctorPresentation({ fromCache: true });
            } else {
                setSearchMeta(getDoctorsUiText().readyCount, getDoctorsUiText().readyHint, false);
            }
        });

        savedToggleButton?.addEventListener('click', () => {
            doctorsSavedOnly = !doctorsSavedOnly;
            applyDoctorPresentation({ fromCache: true });
        });

        clearSavedButton?.addEventListener('click', () => {
            clearFavoriteDoctors();
            applyDoctorPresentation({ fromCache: true });
        });

        sortSelect?.addEventListener('change', () => {
            doctorSortMode = sortSelect.value || 'relevance';
            applyDoctorPresentation({ fromCache: true });
        });

        doctorList.addEventListener('click', (event) => {
            const favoriteButton = event.target.closest('.doctor-save-btn');
            if (favoriteButton) {
                const t = getDoctorsUiText();
                const doctorIndex = Number(favoriteButton.getAttribute('data-doctor-index') || '0');
                const selectedDoctor = lastRenderedDoctors[doctorIndex] || null;
                if (!selectedDoctor) {
                    return;
                }

                const saved = toggleFavoriteDoctor(selectedDoctor);
                const label = saved ? t.savedDoctor : t.saveDoctor;
                favoriteButton.classList.toggle('saved', saved);
                favoriteButton.setAttribute('aria-label', label);
                const icon = favoriteButton.querySelector('i');
                const text = favoriteButton.querySelector('span');
                if (icon) {
                    icon.className = `${saved ? 'fas' : 'far'} fa-heart`;
                }
                if (text) {
                    text.textContent = label;
                }

                updateMarketplaceControls();
                if (doctorsSavedOnly) {
                    applyDoctorPresentation({ fromCache: true });
                }
                return;
            }

            const button = event.target.closest('.doctor-book-btn');
            if (!button) return;

            const doctorIndex = Number(button.getAttribute('data-doctor-index') || '0');
            const selectedDoctor = lastRenderedDoctors[doctorIndex] || {
                Name: button.getAttribute('data-doctor-name') || 'Doctor',
                Address: button.getAttribute('data-doctor-address') || '',
                Rating: button.getAttribute('data-doctor-rating') || ''
            };

            const estimate = distanceEstimateMap.get(Number.isNaN(doctorIndex) ? 0 : doctorIndex)
                || estimateDistanceAndTime(selectedDoctor);
            emitPrefillBooking(selectedDoctor, estimate);
        });

        // Allow pressing Enter from either input field
        [specialtyInput, locationInput].forEach(input => {
            input?.addEventListener('keydown', e => {
                if (e.key === 'Enter') handleSearch();
            });
        });
    });

})();