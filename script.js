/* =====================================================================
   PORTFOLIO - Main JS
   Loader, nav, cursor, reveal, carousel, counters, contact form
   ===================================================================== */
// ============Superbase ===========
const sb = window.supabase.createClient(
    window.SUPABASE_CONFIG.URL,
    window.SUPABASE_CONFIG.KEY,
    {
        auth: {
            persistSession: false,     // don't read/write any auth session in localStorage
            autoRefreshToken: false,
            detectSessionInUrl: false
        }
    }
);
(function () {
    'use strict';
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

    // Feedback star-rating gating: the feedback button only unlocks once the
    // contact form above it has been filled in and submitted successfully.
    let contactSubmitted = false;
    let lastContactData = { name: '', email: '' };
    let lastContactRowId = null; // id of the contact_messages row feedback will update

    // Generic "typewriter placeholder" loop for inputs/textareas (used for the
    // contact Message field and the feedback message field). Pauses while the
    // field has focus or already has a value so it never fights the user.
    function animatedPlaceholder(el, text) {
        if (!el) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.placeholder = text;
            return;
        }
        let i = 0;
        let dir = 1; // 1 = typing, -1 = deleting
        function tick() {
            if (document.activeElement === el || el.value) {
                setTimeout(tick, 400);
                return;
            }
            i += dir;
            el.placeholder = text.slice(0, i);
            if (i >= text.length) {
                dir = -1;
                setTimeout(tick, 1600);
                return;
            }
            if (i <= 0) {
                dir = 1;
                setTimeout(tick, 500);
                return;
            }
            setTimeout(tick, dir === 1 ? 90 : 45);
        }
        tick();
    }
    // ============ LOADER ============
    function runLoader() {
        const bar = $('#loaderBar');
        const percent = $('#loaderPercent');
        const loader = $('#loader');
        let p = 0;
        const timer = setInterval(() => {
            p += Math.random() * 12 + 4;
            if (p >= 100) {
                p = 100;
                clearInterval(timer);
                bar.style.width = '100%';
                percent.textContent = '100%';
                setTimeout(() => {
                    loader.classList.add('hidden');
                    document.body.style.overflow = '';
                    triggerReveals();
                    animateStats();
                }, 400);
            }
            bar.style.width = p + '%';
            percent.textContent = Math.floor(p) + '%';
        }, 120);
        document.body.style.overflow = 'hidden';
    }
    // ============ HERO TYPEWRITER ============
    function heroTypewriter() {
        const el = $('#heroTypewriter');
        if (!el) return;
        const words = ['Web Developer Engineer', 'UI/UX Designer', 'Digital Marketing Expert'];

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.textContent = words[0];
            return;
        }

        let wordIndex = 0;
        let charIndex = 0;
        let deleting = false;
        const typeSpeed = 175;
        const deleteSpeed = 90;
        const pauseAfterType = 1900;
        const pauseAfterDelete = 500;

        function tick() {
            const current = words[wordIndex];
            if (!deleting) {
                charIndex++;
                el.textContent = current.slice(0, charIndex);
                if (charIndex === current.length) {
                    deleting = true;
                    setTimeout(tick, pauseAfterType);
                    return;
                }
                setTimeout(tick, typeSpeed);
            } else {
                charIndex--;
                el.textContent = current.slice(0, charIndex);
                if (charIndex === 0) {
                    deleting = false;
                    wordIndex = (wordIndex + 1) % words.length;
                    setTimeout(tick, pauseAfterDelete);
                    return;
                }
                setTimeout(tick, deleteSpeed);
            }
        }
        tick();
    }
    // ============ "AVAILABLE FOR NEW PROJECTS" TYPEWRITER (loops forever) ============
    function availablePillTypewriter() {
        const el = $('.available-text');
        if (!el) return;
        const text = 'Available for new projects';

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.textContent = text;
            return;
        }

        // Tuned so one full type -> pause -> delete -> pause cycle takes ~3s.
        const typeSpeed = 42;
        const deleteSpeed = 26;
        const pauseAfterType = 750;
        const pauseAfterDelete = 350;

        let charIndex = 0;
        let deleting = false;
        let started = false;
        let timer = null;

        function tick() {
            if (!deleting) {
                charIndex++;
                el.textContent = text.slice(0, charIndex);
                if (charIndex === text.length) {
                    deleting = true;
                    timer = setTimeout(tick, pauseAfterType);
                    return;
                }
                timer = setTimeout(tick, typeSpeed);
            } else {
                charIndex--;
                el.textContent = text.slice(0, charIndex);
                if (charIndex === 0) {
                    deleting = false;
                    timer = setTimeout(tick, pauseAfterDelete);
                    return;
                }
                timer = setTimeout(tick, deleteSpeed);
            }
        }

        function startLoop() {
            if (started) return;
            started = true;
            el.textContent = '';
            tick();
        }

        // Start once it scrolls into view, so it isn't wasted off-screen,
        // then keep looping forever.
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        startLoop();
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.4 });
            io.observe(el);
        } else {
            startLoop();
        }
    }

    // ============ TWINKLING STARS (kept sparse on purpose, on every section) ============
    function generateStars() {
        const fields = $$('#starsField, [data-stars-field]');
        if (!fields.length) return;
        const count = 14;
        fields.forEach((field) => {
            let html = '';
            for (let i = 0; i < count; i++) {
                const top = (Math.random() * 100).toFixed(1);
                const left = (Math.random() * 100).toFixed(1);
                const size = (Math.random() * 1.6 + 1.4).toFixed(1);
                const delay = (Math.random() * 4).toFixed(2);
                const duration = (Math.random() * 2.2 + 2.6).toFixed(2);
                html += `<span class="star" style="top:${top}%; left:${left}%; width:${size}px; height:${size}px; animation-delay:${delay}s; animation-duration:${duration}s;"></span>`;
            }
            field.innerHTML = html;
        });
    }
    // ============ CURSOR GLOW ============
    function cursorFollow() {
        const glow = $('#cursorGlow');
        if (!glow) return;
        let mx = window.innerWidth / 2, my = window.innerHeight / 2;
        let cx = mx, cy = my;
        window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
        function loop() {
            cx += (mx - cx) * 0.12;
            cy += (my - cy) * 0.12;
            glow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
            requestAnimationFrame(loop);
        }
        loop();
    }
    // ============ TABLET-ONLY: IMAGES GROW ~40% WHEN SCROLLED INTO VIEW ============
    function setupTablet40Grow() {
        const targets = $$('.hero-character, .about-portrait');
        if (!targets.length) return;
        const mq = window.matchMedia('(min-width: 601px) and (max-width: 1023px)');

        function apply() {
            if (!mq.matches) {
                targets.forEach((t) => t.classList.remove('tablet-grow-in'));
                return;
            }
            if (!('IntersectionObserver' in window)) {
                targets.forEach((t) => t.classList.add('tablet-grow-in'));
                return;
            }
            const io = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('tablet-grow-in');
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.3 });
            targets.forEach((t) => io.observe(t));
        }
        apply();
    }

    // ============ CALL ME BUTTON — ripple + lift effect on click ============
    function setupCallMeEffect() {
        $$('.cta-call, .mobile-cta').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                const ripple = document.createElement('span');
                ripple.className = 'call-ripple';
                const rect = btn.getBoundingClientRect();
                ripple.style.left = (e.clientX - rect.left) + 'px';
                ripple.style.top = (e.clientY - rect.top) + 'px';
                btn.appendChild(ripple);
                ripple.addEventListener('animationend', () => ripple.remove());
            });
        });
    }

    // ============ SMOOTH NAV + ACTIVE LINK ============
    function setupNav() {
        const links = $$('.nav-link, .mobile-link');
        const sections = ['home', 'about', 'services', 'work', 'contact'].map((id) => document.getElementById(id));
        const mobileMenu = $('#mobileMenu');
        const toggle = $('#mobileToggle');
        toggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('open');
            toggle.classList.toggle('active');
        });
        $$('.mobile-link, .mobile-cta').forEach((a) => a.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
            toggle.classList.remove('active');
        }));
        links.forEach((a) => {
            a.addEventListener('click', (e) => {
                const href = a.getAttribute('href');
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    const target = document.querySelector(href);
                    if (target) window.scrollTo({ top: target.offsetTop - 60, behavior: 'smooth' });
                }
            });
        });
        function onScroll() {
            let current = 'home';
            const y = window.scrollY + 200;
            sections.forEach((sec) => { if (sec && sec.offsetTop <= y) current = sec.id; });
            $$('.nav-link').forEach((a) => a.classList.toggle('active', a.dataset.nav === current));
        }
        window.addEventListener('scroll', onScroll, { passive: true });
    }
    // ============ REVEAL ============
    let observer;
    function triggerReveals() {
        const targets = $$('.reveal');
        if (!('IntersectionObserver' in window)) {
            targets.forEach((t) => t.classList.add('in'));
            return;
        }
        observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        targets.forEach((t) => observer.observe(t));
    }
    // ============ STATS ANIMATION ============
    const circumference = 2 * Math.PI * 42;

    // Animates a single stat block (ring + number) from 0 up to its target.
    function animateOneStat(statEl) {
        const ring = statEl.querySelector('.ring-progress');
        const num = statEl.querySelector('.stat-num');
        if (!ring || !num) return;
        if (statEl._statAnimating) return; // avoid overlapping runs on rapid re-hover
        statEl._statAnimating = true;

        const p = parseFloat(ring.dataset.percent || '0');
        const target = parseInt(num.dataset.count, 10);

        // reset to 0 first so the roll-up is visible every time it's replayed
        ring.style.strokeDasharray = circumference;
        ring.style.strokeDashoffset = circumference;
        num.textContent = '0%';

        requestAnimationFrame(() => {
            let n = 0;
            const step = Math.max(1, Math.floor(target / 40));
            const iv = setInterval(() => {
                n += step;
                if (n >= target) { n = target; clearInterval(iv); statEl._statAnimating = false; }
                num.textContent = n + '%';
                const offset = circumference - (n / 100) * circumference;
                ring.style.strokeDashoffset = offset;
            }, 40);
        });
    }

    function animateStats() {
        $$('.stat').forEach((statEl) => animateOneStat(statEl));
    }

    // Hover/tap a stat card's circle to watch it roll up to its percentage again.
    function setupStatHoverReplay() {
        $$('.stat').forEach((statEl) => {
            statEl.style.cursor = 'pointer';
            statEl.addEventListener('mouseenter', () => animateOneStat(statEl));
            statEl.addEventListener('touchstart', () => animateOneStat(statEl), { passive: true });
        });
    }
    // ============ WORK FILTER + CAROUSEL ============
    /* ==========================================================
   MEDIA LIBRARY
   Future me sirf yahi change karna hoga
========================================================== */
    const IMG = {
    website: "assets/image/web-men-image.png",
    webFirst: "assets/image/web-firsts-image.png",
    myWeb: "assets/image/my-web-first-page-image.png",
    ai: "assets/image/my_web_ai-removebg.png",
    business: "assets/image/all-my-working.png",
    container: "assets/image/contener-portable.png",
    google: "assets/image/google-your-industory.jpg",
    instagram: "assets/image/insata-manage.png",
    marketing: "assets/image/markiting-is-not-a-costt.png",
    social: "assets/image/social-media-marketing.jpg",
    thinking: "assets/image/think-smarter-crow.jpg",
    logo: "assets/image/web-tab-logo.png",
    auto:"assets/image/atomate-your-business-graph.jpg"
};
    const VIDEO = {
    digitalMarketing:
    "assets/videos/digital-marketing-360-30sec.mp4",

    ai:
    "assets/videos/ai-handel-mes-14sec.mp4",

    webDesign:
    "assets/videos/animated-web-design-7sec.mp4",

    car:
    "assets/videos/car-animation.mp4",

    marketingGraph:
    "assets/videos/markiting-animation-graph-trimmed.mp4",

    phone:
    "assets/videos/phone-3d-5sec.mp4",

    print:
    "assets/videos/PrintDwn_1785195040.mp4",

    webAnimation:
    "assets/videos/web-full-animation-18.mp4"
};
    /* ==========================================================
       PROJECT DATABASE
       Future me sirf isi section me changes honge.
    ========================================================== */
    const PROJECTS = {
    all: [
        {
            id:1,
            category:"all",
            tag:"ALL",
            title:"Portfolio",
            subtitle:"Interactive Experience",
            description:"Designed an animated portfolio, business capabilities, and modern interactive experiences.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.webDesign
            }
        },
        {
            id:2,
            category:"all",
            tag:"ALL",
            title:"Fashion Store",
            subtitle:"Ecommerce Platform",
            description:"Built a conversion-focused fashion ecommerce website with premium shopping experience and responsive design.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.print
            }
        },
        {
            id:3,
            category:"all",
            tag:"ALL",
            title:"Ecommerce",
            subtitle:"Brand Experience",
            description:"Developed premium ecommerce solutions with custom animations, branding, seamless navigation, and optimized conversions.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.phone
            }
        },
        {
    id:4,
    category:"all",
    tag:"ALL",
    title:"Solutions",
    subtitle:"Business Growth ",
    description:"Providing complete digital solutions including development, marketing, automation, branding, analytics, and business growth.",
    button:"",
    media:{
        type:"video",
        image:"",
        video:VIDEO.digitalMarketing
    }
},
        {
            id:5,
            category:"all",
            tag:"ALL",
            title:"Automation",
            subtitle:"AI Assistant / Everything done automatically.",
            description:"Automated customer communication, workflows, and business operations using intelligent AI-powered automation systems.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.ai
            }
        },
        {
            id:6,
            category:"all",
            tag:"ALL",
            title:"Solutions",
            subtitle:"Business Growth",
            description:"Providing complete digital solutions including development, marketing, automation, branding, analytics, and business growth.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.digitalMarketing
            }
        }
    ],
    ui:[
        {
            id:7,
            category:"ui",
            tag:"UI/UX",
            title:"UI/UX Animation",
            subtitle:"Smart Interaction",
            description:"Crafted interactive UI experiences using animations to visualize products with engaging and intuitive user interactions.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.car
            }
        },
        {
            id:8,
            category:"ui",
            tag:"UI/UX",
            title:"Dashboard",
            subtitle:"Smart Analytics",
            description:"Designed powerful business dashboards displaying analytics, performance metrics, reports, and real-time business insights.",
            button:"",
            media:{
                type:"image",
                image:IMG.auto,
                video:""
            }
        },
        {
            id:9,
            category:"ui",
            tag:"UI/UX",
            title:"Analytics",
            subtitle:"3D Visualization",
            description:"Created immersive 3D dashboard animations presenting business performance, profits, reports, and growth analytics.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.marketingGraph
            }
        }
    ],
    dev:[
        {
            id:10,
            category:"dev",
            tag:"Developer",
            title:"Automation",
            subtitle:"AI Assistant",
            description:"Automated customer communication, workflows, and business operations using intelligent AI-powered automation systems.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.ai
            }
        },
        {
            id:11,
            category:"dev",
            tag:"Developer",
            title:"Online Store",
            subtitle:"Premium Shopping",
            description:"Developed modern ecommerce platforms delivering seamless shopping experiences with responsive and scalable architecture.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.print
            }
        }
    ],
    mkt:[
        {
            id:12,
            category:"mkt",
            tag:"Marketing",
            title:"Analytics",
            subtitle:"3D Visualization",
            description:"Created immersive 3D dashboard animations presenting business performance, profits, reports, and growth analytics.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.marketingGraph
            }
        },
        {
            id:13,
            category:"mkt",
            tag:"Marketing",
            title:"Google Presence",
            subtitle:"Local Visibility",
            description:"Established businesses on Google with optimized profiles, maps visibility, and enhanced customer discovery.",
            button:"",
            media:{
                type:"image",
                image:IMG.google,
                video:""
            }
        },
        {
            id:14,
            category:"mkt",
            tag:"Marketing",
            title:"Marketing",
            subtitle:"Advertising and Social Growth",
            description:"Managed social media campaigns, creative content, advertising, audience engagement, and consistent brand growth.",
            button:"",
            media:{
                type:"image",
                image:IMG.social,
                video:""
            }
        },
        {
            id:15,
            category:"mkt",
            tag:"Marketing",
            title:"Marketing Strategy",
            subtitle:"Business Promotion System",
            description:"Developed a complete online marketing strategy including paid advertising, social media management, Google Business optimization, SEO improvements, blog publishing, and performance monitoring to maximize customer engagement and business growth.",
            button:"",
            media:{
                type:"image",
                image:IMG.business,
                video:""
            }
        }
    ]
};
    let currentFilter = 'all';
    let currentIndex = 0;

    /* ==========================================================
       MEDIA RENDER SYSTEM
       Image + Video Automatic Support
       Detects type from project.media.type (set from Excel's
       Media Name column: .mp4/.webm/.mov -> video, else image).
    ========================================================== */
    function createMedia(project) {
        if (project.media.type === "video") {
            return `
        <div class="card-media" data-type="video">
            <video
                class="project-video"
                muted
                loop
                playsinline
                preload="metadata"
                disablePictureInPicture
                controlsList="nodownload noplaybackrate">
                <source src="${project.media.video}" type="video/mp4">
            </video>
            <button class="zoom-icon-btn" aria-label="Zoom">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M11 8v6M8 11h6"/></svg>
            </button>
            <button class="mute-video" aria-label="Toggle sound">🔇</button>
        </div>
        `;
        }
        return `
        <div class="card-media" data-type="image">
            <img class="project-image" src="${project.media.image}" alt="${project.title}" loading="lazy">
            <button class="zoom-icon-btn" aria-label="Zoom">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M11 8v6M8 11h6"/></svg>
            </button>
        </div>
        `;
    }

    /* ==========================================================
       PROJECT CARD GENERATOR
       Every card shares the same markup/dimensions no matter
       what media it holds — sizing lives entirely in CSS.
    ========================================================== */
    function createProjectCard(project) {
        return `
        <div class="work-card" data-id="${project.id}">
            ${createMedia(project)}
            <div class="card-info">
                <span class="card-tag">Featured Project</span>
                <h3 class="card-title">${project.title || ""}</h3>
                <h4 class="card-subtitle">${project.subtitle || ""}</h4>
                <p class="card-desc">${project.description || ""}</p>
                ${project.button ? `<button class="card-btn">${project.button}</button>` : ""}
            </div>
        </div>
        `;
    }

    /* ==========================================================
       RENDER WORK CAROUSEL
       Shows exactly one project at a time; Next/Prev step
       through the active filter's list with wraparound.
    ========================================================== */
    /* On phones the prev/next row is relocated in the DOM so it sits on
       its own line between the media and the title. On tablets/laptops
       it's restored to its original spot (arrows float on the sides). */
    function positionNavRow() {
        const navRow = $('.work-nav-row');
        const carousel = $('.work-carousel');
        if (!navRow || !carousel) return;
        const isMobile = window.innerWidth <= 600;
        const card = $('.work-card');
        if (isMobile && card) {
            const info = card.querySelector('.card-info');
            if (info && navRow.nextElementSibling !== info) {
                card.insertBefore(navRow, info);
            }
        } else if (navRow.parentElement !== carousel) {
            carousel.appendChild(navRow);
        }
    }

    function renderWork() {
        const track = $('#carouselTrack');
        if (!track) return;
        const list = PROJECTS[currentFilter] || [];

        // Safety: on mobile, positionNavRow() moves the actual .work-nav-row
        // node to sit inside the current .work-card. If we then wipe
        // track.innerHTML while that node is still inside track, the node is
        // destroyed permanently and the arrows vanish for good. Always park
        // it back on .work-carousel (a container we never innerHTML-replace)
        // before touching the track.
        const navRow = $('.work-nav-row');
        const carouselEl = $('.work-carousel');
        if (navRow && carouselEl && navRow.parentElement !== carouselEl) {
            carouselEl.appendChild(navRow);
        }

        if (!list.length) {
            track.innerHTML = `<div class="work-empty">No projects in this category yet.</div>`;
            return;
        }

        if (currentIndex >= list.length) currentIndex = 0;
        if (currentIndex < 0) currentIndex = list.length - 1;
        const project = list[currentIndex];

        track.style.opacity = 0;
        setTimeout(() => {
            track.innerHTML = createProjectCard(project);
            positionNavRow();
            track.style.transition = 'opacity .4s ease';
            track.style.opacity = 1;

            requestAnimationFrame(() => {
                initVideoObserver();
                initMuteButtons();
                initZoom();
            });
        }, 150);
    }

    /* ==========================================================
       VISIBLE-VIDEO-ONLY PLAYBACK
       Only the video currently on screen plays; every other
       card video is paused. Videos always start muted.
    ========================================================== */
    let videoObserver = null;
    function initVideoObserver() {
        const videos = $$('.project-video');
        if (videoObserver) videoObserver.disconnect();
        if (!videos.length) return;

        videos.forEach((v) => { v.muted = true; });

        if (!('IntersectionObserver' in window)) {
            videos.forEach((v) => v.play().catch(() => {}));
            return;
        }

        videoObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const video = entry.target;
                if (entry.isIntersecting) {
                    video.play().catch(() => {});
                } else {
                    video.pause();
                }
            });
        }, { threshold: 0.35 });

        videos.forEach((v) => videoObserver.observe(v));
    }

    /* ==========================================================
       MUTE / UNMUTE SYSTEM (grid cards)
    ========================================================== */
    function initMuteButtons() {
        $$('.card-media[data-type="video"]').forEach((wrap) => {
            const video = wrap.querySelector('.project-video');
            const btn = wrap.querySelector('.mute-video');
            if (!video || !btn) return;
            btn.onclick = (e) => {
                e.stopPropagation(); // don't trigger zoom
                video.muted = !video.muted;
                btn.textContent = video.muted ? '🔇' : '🔊';
            };
        });
    }

    /* ==========================================================
       PREMIUM ZOOM MODE
       Media animates from the card to a centered ~2x view over
       a blurred dark overlay. Grid video stays muted/looping in
       the background; the zoom copy can be unmuted, but sound
       always resets to muted once the zoom is closed.
    ========================================================== */
    let zoomVideoEl = null;

    function openZoom(mediaWrap) {
        const zoomBox = $('#mediaZoom');
        const zoomMedia = $('#zoomMedia');
        if (!zoomBox || !zoomMedia) return;

        zoomMedia.innerHTML = '';
        const type = mediaWrap.dataset.type;

        if (type === 'video') {
            const source = mediaWrap.querySelector('.project-video');

            // Force-mute (and pause) the background grid video so its
            // audio never plays underneath the zoomed copy — this is
            // what caused the "do do sound" (double sound) issue.
            if (source) {
                source.muted = true;
                const bgMuteBtn = mediaWrap.querySelector('.mute-video');
                if (bgMuteBtn) bgMuteBtn.textContent = '🔇';
            }

            zoomVideoEl = document.createElement('video');
            zoomVideoEl.src = source.currentSrc || source.src;
            zoomVideoEl.autoplay = true;
            zoomVideoEl.muted = true;
            zoomVideoEl.loop = true;
            zoomVideoEl.playsInline = true;
            zoomMedia.appendChild(zoomVideoEl);

            const muteBtn = document.createElement('button');
            muteBtn.className = 'mute-video';
            muteBtn.setAttribute('aria-label', 'Toggle sound');
            muteBtn.textContent = '🔇';
            muteBtn.onclick = () => {
                zoomVideoEl.muted = !zoomVideoEl.muted;
                muteBtn.textContent = zoomVideoEl.muted ? '🔇' : '🔊';
            };
            zoomMedia.appendChild(muteBtn);
            zoomVideoEl.play().catch(() => {});
        } else {
            const source = mediaWrap.querySelector('.project-image');
            const img = document.createElement('img');
            img.src = source.src;
            img.alt = source.alt || '';
            zoomMedia.appendChild(img);
        }

        zoomBox.classList.add('active');
        document.body.style.overflow = 'hidden';
        history.pushState({ zoom: true }, '');
    }

    function closeZoom() {
        const zoomBox = $('#mediaZoom');
        const zoomMedia = $('#zoomMedia');
        if (!zoomBox) return;

        if (zoomVideoEl) {
            zoomVideoEl.pause();
            zoomVideoEl.currentTime = 0;
            zoomVideoEl = null; // sound resets to muted next time zoom opens
        }
        if (zoomMedia) zoomMedia.innerHTML = '';

        zoomBox.classList.remove('active');
        document.body.style.overflow = '';
    }

    function initZoom() {
        const zoomBox = $('#mediaZoom');
        if (!zoomBox) return;

        $$('.card-media').forEach((wrap) => {
            wrap.onclick = (e) => {
                if (e.target.closest('.mute-video')) return; // mute click shouldn't open zoom
                openZoom(wrap);
            };
        });

        const closeBtn = zoomBox.querySelector('.zoom-close');
        const overlay = zoomBox.querySelector('.zoom-overlay');
        if (closeBtn) closeBtn.onclick = closeZoom;
        if (overlay) overlay.onclick = closeZoom;
    }

    // Global, one-time listeners for closing the zoom (ESC / mobile back button)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeZoom();
    });
    window.addEventListener('popstate', () => {
        const zoomBox = $('#mediaZoom');
        if (zoomBox && zoomBox.classList.contains('active')) closeZoom();
    });

    /* ==========================================================
       FILTERS
    ========================================================== */
    // ============ SERVICES: mobile "View Details" toggle ============
    // On mobile the card only shows icon + title; tapping the button
    // expands/collapses the description in place (button is hidden by
    // CSS on tablet/desktop, where the description is always visible).
    function setupServiceToggles() {
        $$('.service-toggle').forEach((btn) => {
            btn.addEventListener('click', () => {
                const card = btn.closest('.service-card');
                if (!card) return;
                const expanded = card.classList.toggle('expanded');
                btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
                btn.innerHTML = expanded
                    ? 'Hide Details <span class="chevron">▾</span>'
                    : 'View Details <span class="chevron">▾</span>';
            });
        });
    }

    function setupWork() {
        $$('.filter').forEach((btn) => {
            btn.addEventListener('click', () => {
                $$('.filter').forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                currentIndex = 0;
                renderWork();
            });
        });
        $('#prevSlide').addEventListener('click', () => { currentIndex--; renderWork(); });
        $('#nextSlide').addEventListener('click', () => { currentIndex++; renderWork(); });
        renderWork();

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(positionNavRow, 150);
        }, { passive: true });
    }
    // ============ TOAST ============
    function showToast(type, message) {
        const t = $('#toast');
        const icon = $('#toastIcon');
        const msg = $('#toastMsg');
        t.classList.remove('success', 'error');
        t.classList.add(type);
        icon.innerHTML = type === 'success'
            ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
            : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        msg.textContent = message;
        t.classList.add('show');
        setTimeout(() => t.classList.remove('show'), 4000);
    }
    // ============ CONTACT FORM ============
    function validate(data) {
        const errors = {};
        if (!data.name || data.name.trim().length < 2) errors.name = true;
        if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = true;
        if (!data.phone || !/^[\d+\-\s()]{7,20}$/.test(data.phone)) errors.phone = true;
        if (!data.message || data.message.trim().length < 5) errors.message = true;
        return errors;
    }
    function setupForm() {
        const form = $('#contactForm');
        const btn = $('#submitBtn');
        const status = $('#formStatus');
        if (!form) return;
        animatedPlaceholder(form.message, 'Message..');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            console.log("Submit button clicked");
            status.className = 'form-status';
            status.textContent = '';
            const formData = {
                name: form.name.value.trim(),
                email: form.email.value.trim(),
                phone: form.phone.value.trim(),
                address: form.address.value.trim(),
                message: form.message.value.trim()
            };
            const errs = validate(formData);
            if (Object.keys(errs).length) {
                Object.keys(errs).forEach((k) => {
                    const field = form.querySelector(`[name="${k}"]`);
                    if (field) field.closest(".field").classList.add("invalid");
                });
                status.classList.add("error");
                status.textContent = "Please fill in all required fields correctly.";
                showToast("error", "Please check the highlighted fields.");
                return;
            }


            // Apps Script web apps do not always allow custom headers due to CORS preflight.
            // Using text/plain avoids the preflight while still delivering JSON body.
            try {
                const { data: inserted, error } = await sb
                    .from("contact_messages")
                    .insert([formData])
                    .select("id")
                    .single();
                if (error) throw error;
                status.classList.add("success");
                status.textContent = "✔ Message sent successfully.";
                showToast("success", "Message sent successfully.");
                contactSubmitted = true;
                lastContactData = { name: formData.name, email: formData.email };
                lastContactRowId = inserted ? inserted.id : null;
                const feedbackBtn = $('#feedbackOpenBtn');
                if (feedbackBtn) feedbackBtn.classList.add('unlocked');
                form.reset();
            } catch (err) {
                console.error(err);
                status.classList.add("error");
                status.textContent = "Sorry, message could not be sent.";
                showToast("error", "Failed to send.");
            } finally {
                btn.disabled = false;
                btn.querySelector(".btn-label").textContent = "Submit";
            }
        });   // submit listener end
    }      // setupForm end

    // ============ FEEDBACK / STAR RATING MODAL ============
    function setupFeedback() {
        const openBtn = $('#feedbackOpenBtn');
        const modal = $('#feedbackModal');
        if (!openBtn || !modal) return;

        const closeBtn = $('#feedbackClose');
        const overlay = modal.querySelector('.feedback-overlay');
        const stars = $$('.fb-star', modal);
        const msgEl = $('#feedbackMessage');
        const statusEl = $('#feedbackStatus');
        const submitBtn = $('#feedbackSubmitBtn');
        let selectedRating = 0;

        animatedPlaceholder(msgEl, 'Tell us what you liked (or what we can improve)..');

        // Message field + submit stay locked until a star is picked —
        // feedback text can't be sent without a rating attached to it.
        if (msgEl) msgEl.disabled = true;
        if (submitBtn) submitBtn.disabled = true;

        function paintStars(upto) {
            stars.forEach((s) => s.classList.toggle('active', parseInt(s.dataset.value, 10) <= upto));
        }
        stars.forEach((s) => {
            s.addEventListener('click', () => {
                selectedRating = parseInt(s.dataset.value, 10);
                paintStars(selectedRating);
                if (msgEl) msgEl.disabled = false;
                if (submitBtn) submitBtn.disabled = false;
                statusEl.className = 'feedback-status';
                statusEl.textContent = '';
            });
            s.addEventListener('mouseenter', () => paintStars(parseInt(s.dataset.value, 10)));
        });
        modal.querySelector('.feedback-stars').addEventListener('mouseleave', () => paintStars(selectedRating));

        function openModal() {
            if (!contactSubmitted || !lastContactRowId) {
                showToast('error', 'Please fill in and submit the form above first.');
                const form = $('#contactForm');
                if (form) {
                    // Use the element's real position on the page (not
                    // offsetTop, which is relative to its nearest positioned
                    // ancestor and was jumping to the wrong section) so this
                    // always lands on the Contact section, not the hero.
                    const rect = form.getBoundingClientRect();
                    const targetY = window.scrollY + rect.top - 90;
                    window.scrollTo({ top: targetY, behavior: 'smooth' });
                }
                return;
            }
            selectedRating = 0;
            paintStars(0);
            if (msgEl) { msgEl.value = ''; msgEl.disabled = true; }
            if (submitBtn) submitBtn.disabled = true;
            statusEl.className = 'feedback-status';
            statusEl.textContent = '';
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
        function closeModal() {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
        openBtn.addEventListener('click', openModal);
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (overlay) overlay.addEventListener('click', closeModal);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
        });

        if (submitBtn) {
            submitBtn.addEventListener('click', async () => {
                statusEl.className = 'feedback-status';
                statusEl.textContent = '';
                if (!selectedRating) {
                    statusEl.classList.add('error');
                    statusEl.textContent = 'Please tap a star to rate first.';
                    return;
                }
                if (!lastContactRowId) {
                    statusEl.classList.add('error');
                    statusEl.textContent = 'Please submit the form above first.';
                    return;
                }
                submitBtn.disabled = true;
                try {
                    // Feedback is written straight onto the same
                    // contact_messages row created when the form above was
                    // submitted (columns: feedback, rating) — no separate
                    // table needed.
                    const { error } = await sb
                        .from('contact_messages')
                        .update({
                            feedback: (msgEl.value || '').trim(),
                            rating: selectedRating
                        })
                        .eq('id', lastContactRowId);
                    if (error) throw error;
                    statusEl.classList.add('success');
                    statusEl.textContent = '✔ Thanks for your feedback!';
                    showToast('success', 'Feedback submitted — thank you!');
                    setTimeout(() => {
                        closeModal();
                        selectedRating = 0;
                        paintStars(0);
                        if (msgEl) { msgEl.value = ''; msgEl.disabled = true; }
                        if (submitBtn) submitBtn.disabled = true;
                        statusEl.textContent = '';
                    }, 1100);
                } catch (err) {
                    console.error(err);
                    statusEl.classList.add('error');
                    statusEl.textContent = 'Could not submit feedback. Please try again.';
                    showToast('error', 'Feedback failed to send.');
                } finally {
                    submitBtn.disabled = false;
                }
            });
        }
    }

    // ============ BOOT ============
    document.addEventListener("DOMContentLoaded", () => {
        runLoader();
        cursorFollow();
        heroTypewriter();
        availablePillTypewriter();
        generateStars();
        setupNav();
        setupServiceToggles();
        setupWork();
        setupForm();
        setupStatHoverReplay();/* =====================================================================
   PORTFOLIO - Main JS
   Loader, nav, cursor, reveal, carousel, counters, contact form
   ===================================================================== */
// ============Superbase ===========
const sb = window.supabase.createClient(
    window.SUPABASE_CONFIG.URL,
    window.SUPABASE_CONFIG.KEY,
    {
        auth: {
            persistSession: false,     // don't read/write any auth session in localStorage
            autoRefreshToken: false,
            detectSessionInUrl: false
        }
    }
);
(function () {
    'use strict';
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

    // Feedback star-rating gating: the feedback button only unlocks once the
    // contact form above it has been filled in and submitted successfully.
    let contactSubmitted = false;
    let lastContactData = { name: '', email: '' };
    let lastContactRowId = null; // id of the contact_messages row feedback will update

    // Generic "typewriter placeholder" loop for inputs/textareas (used for the
    // contact Message field and the feedback message field). Pauses while the
    // field has focus or already has a value so it never fights the user.
    function animatedPlaceholder(el, text) {
        if (!el) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.placeholder = text;
            return;
        }
        let i = 0;
        let dir = 1; // 1 = typing, -1 = deleting
        function tick() {
            if (document.activeElement === el || el.value) {
                setTimeout(tick, 400);
                return;
            }
            i += dir;
            el.placeholder = text.slice(0, i);
            if (i >= text.length) {
                dir = -1;
                setTimeout(tick, 1600);
                return;
            }
            if (i <= 0) {
                dir = 1;
                setTimeout(tick, 500);
                return;
            }
            setTimeout(tick, dir === 1 ? 90 : 45);
        }
        tick();
    }
    // ============ LOADER ============
    function runLoader() {
        const bar = $('#loaderBar');
        const percent = $('#loaderPercent');
        const loader = $('#loader');
        let p = 0;
        const timer = setInterval(() => {
            p += Math.random() * 12 + 4;
            if (p >= 100) {
                p = 100;
                clearInterval(timer);
                bar.style.width = '100%';
                percent.textContent = '100%';
                setTimeout(() => {
                    loader.classList.add('hidden');
                    document.body.style.overflow = '';
                    triggerReveals();
                    animateStats();
                }, 400);
            }
            bar.style.width = p + '%';
            percent.textContent = Math.floor(p) + '%';
        }, 120);
        document.body.style.overflow = 'hidden';
    }
    // ============ HERO TYPEWRITER ============
    function heroTypewriter() {
        const el = $('#heroTypewriter');
        if (!el) return;
        const words = ['Web Developer Engineer', 'UI/UX Designer', 'Digital Marketing Expert'];

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.textContent = words[0];
            return;
        }

        let wordIndex = 0;
        let charIndex = 0;
        let deleting = false;
        const typeSpeed = 175;
        const deleteSpeed = 90;
        const pauseAfterType = 1900;
        const pauseAfterDelete = 500;

        function tick() {
            const current = words[wordIndex];
            if (!deleting) {
                charIndex++;
                el.textContent = current.slice(0, charIndex);
                if (charIndex === current.length) {
                    deleting = true;
                    setTimeout(tick, pauseAfterType);
                    return;
                }
                setTimeout(tick, typeSpeed);
            } else {
                charIndex--;
                el.textContent = current.slice(0, charIndex);
                if (charIndex === 0) {
                    deleting = false;
                    wordIndex = (wordIndex + 1) % words.length;
                    setTimeout(tick, pauseAfterDelete);
                    return;
                }
                setTimeout(tick, deleteSpeed);
            }
        }
        tick();
    }
    // ============ "AVAILABLE FOR NEW PROJECTS" TYPEWRITER (loops forever) ============
    function availablePillTypewriter() {
        const el = $('.available-text');
        if (!el) return;
        const text = 'Available for new projects';

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.textContent = text;
            return;
        }

        // Tuned so one full type -> pause -> delete -> pause cycle takes ~3s.
        const typeSpeed = 42;
        const deleteSpeed = 26;
        const pauseAfterType = 750;
        const pauseAfterDelete = 350;

        let charIndex = 0;
        let deleting = false;
        let started = false;
        let timer = null;

        function tick() {
            if (!deleting) {
                charIndex++;
                el.textContent = text.slice(0, charIndex);
                if (charIndex === text.length) {
                    deleting = true;
                    timer = setTimeout(tick, pauseAfterType);
                    return;
                }
                timer = setTimeout(tick, typeSpeed);
            } else {
                charIndex--;
                el.textContent = text.slice(0, charIndex);
                if (charIndex === 0) {
                    deleting = false;
                    timer = setTimeout(tick, pauseAfterDelete);
                    return;
                }
                timer = setTimeout(tick, deleteSpeed);
            }
        }

        function startLoop() {
            if (started) return;
            started = true;
            el.textContent = '';
            tick();
        }

        // Start once it scrolls into view, so it isn't wasted off-screen,
        // then keep looping forever.
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        startLoop();
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.4 });
            io.observe(el);
        } else {
            startLoop();
        }
    }

    // ============ TWINKLING STARS (kept sparse on purpose, on every section) ============
    function generateStars() {
        const fields = $$('#starsField, [data-stars-field]');
        if (!fields.length) return;
        const count = 14;
        fields.forEach((field) => {
            let html = '';
            for (let i = 0; i < count; i++) {
                const top = (Math.random() * 100).toFixed(1);
                const left = (Math.random() * 100).toFixed(1);
                const size = (Math.random() * 1.6 + 1.4).toFixed(1);
                const delay = (Math.random() * 4).toFixed(2);
                const duration = (Math.random() * 2.2 + 2.6).toFixed(2);
                html += `<span class="star" style="top:${top}%; left:${left}%; width:${size}px; height:${size}px; animation-delay:${delay}s; animation-duration:${duration}s;"></span>`;
            }
            field.innerHTML = html;
        });
    }
    // ============ CURSOR GLOW ============
    function cursorFollow() {
        const glow = $('#cursorGlow');
        if (!glow) return;
        let mx = window.innerWidth / 2, my = window.innerHeight / 2;
        let cx = mx, cy = my;
        window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
        function loop() {
            cx += (mx - cx) * 0.12;
            cy += (my - cy) * 0.12;
            glow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
            requestAnimationFrame(loop);
        }
        loop();
    }
    // ============ TABLET-ONLY: IMAGES GROW ~40% WHEN SCROLLED INTO VIEW ============
    function setupTablet40Grow() {
        const targets = $$('.hero-character, .about-portrait');
        if (!targets.length) return;
        const mq = window.matchMedia('(min-width: 601px) and (max-width: 1023px)');

        function apply() {
            if (!mq.matches) {
                targets.forEach((t) => t.classList.remove('tablet-grow-in'));
                return;
            }
            if (!('IntersectionObserver' in window)) {
                targets.forEach((t) => t.classList.add('tablet-grow-in'));
                return;
            }
            const io = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('tablet-grow-in');
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.3 });
            targets.forEach((t) => io.observe(t));
        }
        apply();
    }

    // ============ CALL ME BUTTON — ripple + lift effect on click ============
    function setupCallMeEffect() {
        $$('.cta-call, .mobile-cta').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                const ripple = document.createElement('span');
                ripple.className = 'call-ripple';
                const rect = btn.getBoundingClientRect();
                ripple.style.left = (e.clientX - rect.left) + 'px';
                ripple.style.top = (e.clientY - rect.top) + 'px';
                btn.appendChild(ripple);
                ripple.addEventListener('animationend', () => ripple.remove());
            });
        });
    }

    // ============ SMOOTH NAV + ACTIVE LINK ============
    function setupNav() {
        const links = $$('.nav-link, .mobile-link');
        const sections = ['home', 'about', 'services', 'work', 'contact'].map((id) => document.getElementById(id));
        const mobileMenu = $('#mobileMenu');
        const toggle = $('#mobileToggle');
        toggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('open');
            toggle.classList.toggle('active');
        });
        $$('.mobile-link, .mobile-cta').forEach((a) => a.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
            toggle.classList.remove('active');
        }));
        links.forEach((a) => {
            a.addEventListener('click', (e) => {
                const href = a.getAttribute('href');
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    const target = document.querySelector(href);
                    if (target) window.scrollTo({ top: target.offsetTop - 60, behavior: 'smooth' });
                }
            });
        });
        function onScroll() {
            let current = 'home';
            const y = window.scrollY + 200;
            sections.forEach((sec) => { if (sec && sec.offsetTop <= y) current = sec.id; });
            $$('.nav-link').forEach((a) => a.classList.toggle('active', a.dataset.nav === current));
        }
        window.addEventListener('scroll', onScroll, { passive: true });
    }
    // ============ REVEAL ============
    let observer;
    function triggerReveals() {
        const targets = $$('.reveal');
        if (!('IntersectionObserver' in window)) {
            targets.forEach((t) => t.classList.add('in'));
            return;
        }
        observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        targets.forEach((t) => observer.observe(t));
    }
    // ============ STATS ANIMATION ============
    const circumference = 2 * Math.PI * 42;

    // Animates a single stat block (ring + number) from 0 up to its target.
    function animateOneStat(statEl) {
        const ring = statEl.querySelector('.ring-progress');
        const num = statEl.querySelector('.stat-num');
        if (!ring || !num) return;
        if (statEl._statAnimating) return; // avoid overlapping runs on rapid re-hover
        statEl._statAnimating = true;

        const p = parseFloat(ring.dataset.percent || '0');
        const target = parseInt(num.dataset.count, 10);

        // reset to 0 first so the roll-up is visible every time it's replayed
        ring.style.strokeDasharray = circumference;
        ring.style.strokeDashoffset = circumference;
        num.textContent = '0%';

        requestAnimationFrame(() => {
            let n = 0;
            const step = Math.max(1, Math.floor(target / 40));
            const iv = setInterval(() => {
                n += step;
                if (n >= target) { n = target; clearInterval(iv); statEl._statAnimating = false; }
                num.textContent = n + '%';
                const offset = circumference - (n / 100) * circumference;
                ring.style.strokeDashoffset = offset;
            }, 40);
        });
    }

    function animateStats() {
        $$('.stat').forEach((statEl) => animateOneStat(statEl));
    }

    // Hover/tap a stat card's circle to watch it roll up to its percentage again.
    function setupStatHoverReplay() {
        $$('.stat').forEach((statEl) => {
            statEl.style.cursor = 'pointer';
            statEl.addEventListener('mouseenter', () => animateOneStat(statEl));
            statEl.addEventListener('touchstart', () => animateOneStat(statEl), { passive: true });
        });
    }
    // ============ WORK FILTER + CAROUSEL ============
    /* ==========================================================
   MEDIA LIBRARY
   Future me sirf yahi change karna hoga
========================================================== */
    const IMG = {
    website: "assets/image/web-men-image.png",
    webFirst: "assets/image/web-firsts-image.png",
    myWeb: "assets/image/my-web-first-page-image.png",
    ai: "assets/image/my_web_ai-removebg.png",
    business: "assets/image/all-my-working.png",
    container: "assets/image/contener-portable.png",
    google: "assets/image/google-your-industory.jpg",
    instagram: "assets/image/insata-manage.png",
    marketing: "assets/image/markiting-is-not-a-costt.png",
    social: "assets/image/social-media-marketing.jpg",
    thinking: "assets/image/think-smarter-crow.jpg",
    logo: "assets/image/my-GX-logo-design.png",
    auto:"assets/image/atomate-your-business-graph.jpg"
};
    const VIDEO = {
    digitalMarketing:
    "assets/videos/digital-marketing-360-30sec.mp4",

    ai:
    "assets/videos/ai-handel-mes-14sec.mp4",

    webDesign:
    "assets/videos/animated-web-design-7sec.mp4",

    car:
    "assets/videos/car-animation.mp4",

    marketingGraph:
    "assets/videos/markiting-animation-graph-trimmed.mp4",

    phone:
    "assets/videos/phone-3d-5sec.mp4",

    print:
    "assets/videos/PrintDwn_1785195040.mp4",

    webAnimation:
    "assets/videos/web-full-animation-18.mp4"
};
    /* ==========================================================
       PROJECT DATABASE
       Future me sirf isi section me changes honge.
    ========================================================== */
    const PROJECTS = {
    all: [
        {
            id:1,
            category:"all",
            tag:"ALL",
            title:"Portfolio",
            subtitle:"Interactive Experience",
            description:"Designed an animated portfolio, business capabilities, and modern interactive experiences.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.webDesign
            }
        },
        {
            id:2,
            category:"all",
            tag:"ALL",
            title:"Fashion Store",
            subtitle:"Ecommerce Platform",
            description:"Built a conversion-focused fashion ecommerce website with premium shopping experience and responsive design.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.print
            }
        },
        {
            id:3,
            category:"all",
            tag:"ALL",
            title:"Ecommerce",
            subtitle:"Brand Experience",
            description:"Developed premium ecommerce solutions with custom animations, branding, seamless navigation, and optimized conversions.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.phone
            }
        },
        {
    id:4,
    category:"all",
    tag:"ALL",
    title:"Solutions",
    subtitle:"Business Growth ",
    description:"Providing complete digital solutions including development, marketing, automation, branding, analytics, and business growth.",
    button:"",
    media:{
        type:"video",
        image:"",
        video:VIDEO.digitalMarketing
    }
},
        {
            id:5,
            category:"all",
            tag:"ALL",
            title:"Automation",
            subtitle:"AI Assistant / Everything done automatically.",
            description:"Automated customer communication, workflows, and business operations using intelligent AI-powered automation systems.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.ai
            }
        },
        {
            id:6,
            category:"all",
            tag:"ALL",
            title:"Solutions",
            subtitle:"Business Growth",
            description:"Providing complete digital solutions including development, marketing, automation, branding, analytics, and business growth.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.digitalMarketing
            }
        }
    ],
    ui:[
        {
            id:7,
            category:"ui",
            tag:"UI/UX",
            title:"UI/UX Animation",
            subtitle:"Smart Interaction",
            description:"Crafted interactive UI experiences using animations to visualize products with engaging and intuitive user interactions.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.car
            }
        },
        {
            id:8,
            category:"ui",
            tag:"UI/UX",
            title:"Dashboard",
            subtitle:"Smart Analytics",
            description:"Designed powerful business dashboards displaying analytics, performance metrics, reports, and real-time business insights.",
            button:"",
            media:{
                type:"image",
                image:IMG.auto,
                video:""
            }
        },
        {
            id:9,
            category:"ui",
            tag:"UI/UX",
            title:"Analytics",
            subtitle:"3D Visualization",
            description:"Created immersive 3D dashboard animations presenting business performance, profits, reports, and growth analytics.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.marketingGraph
            }
        }
    ],
    dev:[
        {
            id:10,
            category:"dev",
            tag:"Developer",
            title:"Automation",
            subtitle:"AI Assistant",
            description:"Automated customer communication, workflows, and business operations using intelligent AI-powered automation systems.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.ai
            }
        },
        {
            id:11,
            category:"dev",
            tag:"Developer",
            title:"Online Store",
            subtitle:"Premium Shopping",
            description:"Developed modern ecommerce platforms delivering seamless shopping experiences with responsive and scalable architecture.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.print
            }
        }
    ],
    mkt:[
        {
            id:12,
            category:"mkt",
            tag:"Marketing",
            title:"Analytics",
            subtitle:"3D Visualization",
            description:"Created immersive 3D dashboard animations presenting business performance, profits, reports, and growth analytics.",
            button:"",
            media:{
                type:"video",
                image:"",
                video:VIDEO.marketingGraph
            }
        },
        {
            id:13,
            category:"mkt",
            tag:"Marketing",
            title:"Google Presence",
            subtitle:"Local Visibility",
            description:"Established businesses on Google with optimized profiles, maps visibility, and enhanced customer discovery.",
            button:"",
            media:{
                type:"image",
                image:IMG.google,
                video:""
            }
        },
        {
            id:14,
            category:"mkt",
            tag:"Marketing",
            title:"Marketing",
            subtitle:"Advertising and Social Growth",
            description:"Managed social media campaigns, creative content, advertising, audience engagement, and consistent brand growth.",
            button:"",
            media:{
                type:"image",
                image:IMG.social,
                video:""
            }
        },
        {
            id:15,
            category:"mkt",
            tag:"Marketing",
            title:"Marketing Strategy",
            subtitle:"Business Promotion System",
            description:"Developed a complete online marketing strategy including paid advertising, social media management, Google Business optimization, SEO improvements, blog publishing, and performance monitoring to maximize customer engagement and business growth.",
            button:"",
            media:{
                type:"image",
                image:IMG.business,
                video:""
            }
        }
    ]
};
    let currentFilter = 'all';
    let currentIndex = 0;

    /* ==========================================================
       MEDIA RENDER SYSTEM
       Image + Video Automatic Support
       Detects type from project.media.type (set from Excel's
       Media Name column: .mp4/.webm/.mov -> video, else image).
    ========================================================== */
    function createMedia(project) {
        if (project.media.type === "video") {
            return `
        <div class="card-media" data-type="video">
            <video
                class="project-video"
                muted
                loop
                playsinline
                preload="metadata"
                disablePictureInPicture
                controlsList="nodownload noplaybackrate">
                <source src="${project.media.video}" type="video/mp4">
            </video>
            <button class="zoom-icon-btn" aria-label="Zoom">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M11 8v6M8 11h6"/></svg>
            </button>
            <button class="mute-video" aria-label="Toggle sound">🔇</button>
        </div>
        `;
        }
        return `
        <div class="card-media" data-type="image">
            <img class="project-image" src="${project.media.image}" alt="${project.title}" loading="lazy">
            <button class="zoom-icon-btn" aria-label="Zoom">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M11 8v6M8 11h6"/></svg>
            </button>
        </div>
        `;
    }

    /* ==========================================================
       PROJECT CARD GENERATOR
       Every card shares the same markup/dimensions no matter
       what media it holds — sizing lives entirely in CSS.
    ========================================================== */
    function createProjectCard(project) {
        return `
        <div class="work-card" data-id="${project.id}">
            ${createMedia(project)}
            <div class="card-info">
                <span class="card-tag">Featured Project</span>
                <h3 class="card-title">${project.title || ""}</h3>
                <h4 class="card-subtitle">${project.subtitle || ""}</h4>
                <p class="card-desc">${project.description || ""}</p>
                ${project.button ? `<button class="card-btn">${project.button}</button>` : ""}
            </div>
        </div>
        `;
    }

    /* ==========================================================
       RENDER WORK CAROUSEL
       Shows exactly one project at a time; Next/Prev step
       through the active filter's list with wraparound.
    ========================================================== */
    /* On phones the prev/next row is relocated in the DOM so it sits on
       its own line between the media and the title. On tablets/laptops
       it's restored to its original spot (arrows float on the sides). */
    function positionNavRow() {
        const navRow = $('.work-nav-row');
        const carousel = $('.work-carousel');
        if (!navRow || !carousel) return;
        const isMobile = window.innerWidth <= 600;
        const card = $('.work-card');
        if (isMobile && card) {
            const info = card.querySelector('.card-info');
            if (info && navRow.nextElementSibling !== info) {
                card.insertBefore(navRow, info);
            }
        } else if (navRow.parentElement !== carousel) {
            carousel.appendChild(navRow);
        }
    }

    function renderWork() {
        const track = $('#carouselTrack');
        if (!track) return;
        const list = PROJECTS[currentFilter] || [];

        // Safety: on mobile, positionNavRow() moves the actual .work-nav-row
        // node to sit inside the current .work-card. If we then wipe
        // track.innerHTML while that node is still inside track, the node is
        // destroyed permanently and the arrows vanish for good. Always park
        // it back on .work-carousel (a container we never innerHTML-replace)
        // before touching the track.
        const navRow = $('.work-nav-row');
        const carouselEl = $('.work-carousel');
        if (navRow && carouselEl && navRow.parentElement !== carouselEl) {
            carouselEl.appendChild(navRow);
        }

        if (!list.length) {
            track.innerHTML = `<div class="work-empty">No projects in this category yet.</div>`;
            return;
        }

        if (currentIndex >= list.length) currentIndex = 0;
        if (currentIndex < 0) currentIndex = list.length - 1;
        const project = list[currentIndex];

        track.style.opacity = 0;
        setTimeout(() => {
            track.innerHTML = createProjectCard(project);
            positionNavRow();
            track.style.transition = 'opacity .4s ease';
            track.style.opacity = 1;

            requestAnimationFrame(() => {
                initVideoObserver();
                initMuteButtons();
                initZoom();
            });
        }, 150);
    }

    /* ==========================================================
       VISIBLE-VIDEO-ONLY PLAYBACK
       Only the video currently on screen plays; every other
       card video is paused. Videos always start muted.
    ========================================================== */
    let videoObserver = null;
    function initVideoObserver() {
        const videos = $$('.project-video');
        if (videoObserver) videoObserver.disconnect();
        if (!videos.length) return;

        videos.forEach((v) => { v.muted = true; });

        if (!('IntersectionObserver' in window)) {
            videos.forEach((v) => v.play().catch(() => {}));
            return;
        }

        videoObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const video = entry.target;
                if (entry.isIntersecting) {
                    video.play().catch(() => {});
                } else {
                    video.pause();
                }
            });
        }, { threshold: 0.35 });

        videos.forEach((v) => videoObserver.observe(v));
    }

    /* ==========================================================
       MUTE / UNMUTE SYSTEM (grid cards)
    ========================================================== */
    function initMuteButtons() {
        $$('.card-media[data-type="video"]').forEach((wrap) => {
            const video = wrap.querySelector('.project-video');
            const btn = wrap.querySelector('.mute-video');
            if (!video || !btn) return;
            btn.onclick = (e) => {
                e.stopPropagation(); // don't trigger zoom
                video.muted = !video.muted;
                btn.textContent = video.muted ? '🔇' : '🔊';
            };
        });
    }

    /* ==========================================================
       PREMIUM ZOOM MODE
       Media animates from the card to a centered ~2x view over
       a blurred dark overlay. Grid video stays muted/looping in
       the background; the zoom copy can be unmuted, but sound
       always resets to muted once the zoom is closed.
    ========================================================== */
    let zoomVideoEl = null;

    function openZoom(mediaWrap) {
        const zoomBox = $('#mediaZoom');
        const zoomMedia = $('#zoomMedia');
        if (!zoomBox || !zoomMedia) return;

        zoomMedia.innerHTML = '';
        const type = mediaWrap.dataset.type;

        if (type === 'video') {
            const source = mediaWrap.querySelector('.project-video');

            // Force-mute (and pause) the background grid video so its
            // audio never plays underneath the zoomed copy — this is
            // what caused the "do do sound" (double sound) issue.
            if (source) {
                source.muted = true;
                const bgMuteBtn = mediaWrap.querySelector('.mute-video');
                if (bgMuteBtn) bgMuteBtn.textContent = '🔇';
            }

            zoomVideoEl = document.createElement('video');
            zoomVideoEl.src = source.currentSrc || source.src;
            zoomVideoEl.autoplay = true;
            zoomVideoEl.muted = true;
            zoomVideoEl.loop = true;
            zoomVideoEl.playsInline = true;
            zoomMedia.appendChild(zoomVideoEl);

            const muteBtn = document.createElement('button');
            muteBtn.className = 'mute-video';
            muteBtn.setAttribute('aria-label', 'Toggle sound');
            muteBtn.textContent = '🔇';
            muteBtn.onclick = () => {
                zoomVideoEl.muted = !zoomVideoEl.muted;
                muteBtn.textContent = zoomVideoEl.muted ? '🔇' : '🔊';
            };
            zoomMedia.appendChild(muteBtn);
            zoomVideoEl.play().catch(() => {});
        } else {
            const source = mediaWrap.querySelector('.project-image');
            const img = document.createElement('img');
            img.src = source.src;
            img.alt = source.alt || '';
            zoomMedia.appendChild(img);
        }

        zoomBox.classList.add('active');
        document.body.style.overflow = 'hidden';
        history.pushState({ zoom: true }, '');
    }

    function closeZoom() {
        const zoomBox = $('#mediaZoom');
        const zoomMedia = $('#zoomMedia');
        if (!zoomBox) return;

        if (zoomVideoEl) {
            zoomVideoEl.pause();
            zoomVideoEl.currentTime = 0;
            zoomVideoEl = null; // sound resets to muted next time zoom opens
        }
        if (zoomMedia) zoomMedia.innerHTML = '';

        zoomBox.classList.remove('active');
        document.body.style.overflow = '';
    }

    function initZoom() {
        const zoomBox = $('#mediaZoom');
        if (!zoomBox) return;

        $$('.card-media').forEach((wrap) => {
            wrap.onclick = (e) => {
                if (e.target.closest('.mute-video')) return; // mute click shouldn't open zoom
                openZoom(wrap);
            };
        });

        const closeBtn = zoomBox.querySelector('.zoom-close');
        const overlay = zoomBox.querySelector('.zoom-overlay');
        if (closeBtn) closeBtn.onclick = closeZoom;
        if (overlay) overlay.onclick = closeZoom;
    }

    // Global, one-time listeners for closing the zoom (ESC / mobile back button)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeZoom();
    });
    window.addEventListener('popstate', () => {
        const zoomBox = $('#mediaZoom');
        if (zoomBox && zoomBox.classList.contains('active')) closeZoom();
    });

    /* ==========================================================
       FILTERS
    ========================================================== */
    // ============ SERVICES: mobile "View Details" toggle ============
    // On mobile the card only shows icon + title; tapping the button
    // expands/collapses the description in place (button is hidden by
    // CSS on tablet/desktop, where the description is always visible).
    function setupServiceToggles() {
        $$('.service-toggle').forEach((btn) => {
            btn.addEventListener('click', () => {
                const card = btn.closest('.service-card');
                if (!card) return;
                const expanded = card.classList.toggle('expanded');
                btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
                btn.innerHTML = expanded
                    ? 'Hide Details <span class="chevron">▾</span>'
                    : 'View Details <span class="chevron">▾</span>';
            });
        });
    }

    function setupWork() {
        $$('.filter').forEach((btn) => {
            btn.addEventListener('click', () => {
                $$('.filter').forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                currentIndex = 0;
                renderWork();
            });
        });
        $('#prevSlide').addEventListener('click', () => { currentIndex--; renderWork(); });
        $('#nextSlide').addEventListener('click', () => { currentIndex++; renderWork(); });
        renderWork();

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(positionNavRow, 150);
        }, { passive: true });
    }
    // ============ TOAST ============
    function showToast(type, message) {
        const t = $('#toast');
        const icon = $('#toastIcon');
        const msg = $('#toastMsg');
        t.classList.remove('success', 'error');
        t.classList.add(type);
        icon.innerHTML = type === 'success'
            ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
            : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        msg.textContent = message;
        t.classList.add('show');
        setTimeout(() => t.classList.remove('show'), 4000);
    }
    // ============ CONTACT FORM ============
    function validate(data) {
        const errors = {};
        if (!data.name || data.name.trim().length < 2) errors.name = true;
        if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = true;
        if (!data.phone || !/^[\d+\-\s()]{7,20}$/.test(data.phone)) errors.phone = true;
        if (!data.message || data.message.trim().length < 5) errors.message = true;
        return errors;
    }
    function setupForm() {
        const form = $('#contactForm');
        const btn = $('#submitBtn');
        const status = $('#formStatus');
        if (!form) return;
        animatedPlaceholder(form.message, 'Message..');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            console.log("Submit button clicked");
            status.className = 'form-status';
            status.textContent = '';
            const formData = {
                name: form.name.value.trim(),
                email: form.email.value.trim(),
                phone: form.phone.value.trim(),
                address: form.address.value.trim(),
                message: form.message.value.trim()
            };
            const errs = validate(formData);
            if (Object.keys(errs).length) {
                Object.keys(errs).forEach((k) => {
                    const field = form.querySelector(`[name="${k}"]`);
                    if (field) field.closest(".field").classList.add("invalid");
                });
                status.classList.add("error");
                status.textContent = "Please fill in all required fields correctly.";
                showToast("error", "Please check the highlighted fields.");
                return;
            }


            // Apps Script web apps do not always allow custom headers due to CORS preflight.
            // Using text/plain avoids the preflight while still delivering JSON body.
            try {
                const { data: inserted, error } = await sb
                    .from("contact_messages")
                    .insert([formData])
                    .select("id")
                    .single();
                if (error) throw error;
                status.classList.add("success");
                status.textContent = "✔ Message sent successfully.";
                showToast("success", "Message sent successfully.");
                contactSubmitted = true;
                lastContactData = { name: formData.name, email: formData.email };
                lastContactRowId = inserted ? inserted.id : null;
                const feedbackBtn = $('#feedbackOpenBtn');
                if (feedbackBtn) feedbackBtn.classList.add('unlocked');
                form.reset();
            } catch (err) {
                console.error(err);
                status.classList.add("error");
                status.textContent = "Sorry, message could not be sent.";
                showToast("error", "Failed to send.");
            } finally {
                btn.disabled = false;
                btn.querySelector(".btn-label").textContent = "Submit";
            }
        });   // submit listener end
    }      // setupForm end

    // ============ FEEDBACK / STAR RATING MODAL ============
    function setupFeedback() {
        const openBtn = $('#feedbackOpenBtn');
        const modal = $('#feedbackModal');
        if (!openBtn || !modal) return;

        const closeBtn = $('#feedbackClose');
        const overlay = modal.querySelector('.feedback-overlay');
        const stars = $$('.fb-star', modal);
        const msgEl = $('#feedbackMessage');
        const statusEl = $('#feedbackStatus');
        const submitBtn = $('#feedbackSubmitBtn');
        let selectedRating = 0;

        animatedPlaceholder(msgEl, 'Tell us what you liked (or what we can improve)..');

        // Message field + submit stay locked until a star is picked —
        // feedback text can't be sent without a rating attached to it.
        if (msgEl) msgEl.disabled = true;
        if (submitBtn) submitBtn.disabled = true;

        function paintStars(upto) {
            stars.forEach((s) => s.classList.toggle('active', parseInt(s.dataset.value, 10) <= upto));
        }
        stars.forEach((s) => {
            s.addEventListener('click', () => {
                selectedRating = parseInt(s.dataset.value, 10);
                paintStars(selectedRating);
                if (msgEl) msgEl.disabled = false;
                if (submitBtn) submitBtn.disabled = false;
                statusEl.className = 'feedback-status';
                statusEl.textContent = '';
            });
            s.addEventListener('mouseenter', () => paintStars(parseInt(s.dataset.value, 10)));
        });
        modal.querySelector('.feedback-stars').addEventListener('mouseleave', () => paintStars(selectedRating));

        function openModal() {
            if (!contactSubmitted || !lastContactRowId) {
                showToast('error', 'Please fill in and submit the form above first.');
                const form = $('#contactForm');
                if (form) {
                    // Use the element's real position on the page (not
                    // offsetTop, which is relative to its nearest positioned
                    // ancestor and was jumping to the wrong section) so this
                    // always lands on the Contact section, not the hero.
                    const rect = form.getBoundingClientRect();
                    const targetY = window.scrollY + rect.top - 90;
                    window.scrollTo({ top: targetY, behavior: 'smooth' });
                }
                return;
            }
            selectedRating = 0;
            paintStars(0);
            if (msgEl) { msgEl.value = ''; msgEl.disabled = true; }
            if (submitBtn) submitBtn.disabled = true;
            statusEl.className = 'feedback-status';
            statusEl.textContent = '';
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
        function closeModal() {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
        openBtn.addEventListener('click', openModal);
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (overlay) overlay.addEventListener('click', closeModal);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
        });

        if (submitBtn) {
            submitBtn.addEventListener('click', async () => {
                statusEl.className = 'feedback-status';
                statusEl.textContent = '';
                if (!selectedRating) {
                    statusEl.classList.add('error');
                    statusEl.textContent = 'Please tap a star to rate first.';
                    return;
                }
                if (!lastContactRowId) {
                    statusEl.classList.add('error');
                    statusEl.textContent = 'Please submit the form above first.';
                    return;
                }
                submitBtn.disabled = true;
                try {
                    // Feedback is written straight onto the same
                    // contact_messages row created when the form above was
                    // submitted (columns: feedback, rating) — no separate
                    // table needed.
                    const { error } = await sb
                        .from('contact_messages')
                        .update({
                            feedback: (msgEl.value || '').trim(),
                            rating: selectedRating
                        })
                        .eq('id', lastContactRowId);
                    if (error) throw error;
                    statusEl.classList.add('success');
                    statusEl.textContent = '✔ Thanks for your feedback!';
                    showToast('success', 'Feedback submitted — thank you!');
                    setTimeout(() => {
                        closeModal();
                        selectedRating = 0;
                        paintStars(0);
                        if (msgEl) { msgEl.value = ''; msgEl.disabled = true; }
                        if (submitBtn) submitBtn.disabled = true;
                        statusEl.textContent = '';
                    }, 1100);
                } catch (err) {
                    console.error(err);
                    statusEl.classList.add('error');
                    statusEl.textContent = 'Could not submit feedback. Please try again.';
                    showToast('error', 'Feedback failed to send.');
                } finally {
                    submitBtn.disabled = false;
                }
            });
        }
    }

    // ============ BOOT ============
    document.addEventListener("DOMContentLoaded", () => {
        runLoader();
        cursorFollow();
        heroTypewriter();
        availablePillTypewriter();
        generateStars();
        setupNav();
        setupServiceToggles();
        setupWork();
        setupForm();
        setupStatHoverReplay();
        setupFeedback();
        setupTablet40Grow();
        setupCallMeEffect();
    });
})(); // IIFE end

// ================= CONTACT FORM =================
        setupFeedback();
        setupTablet40Grow();
        setupCallMeEffect();
    });
})(); // IIFE end

// ================= CONTACT FORM =================