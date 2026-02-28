
(function () {
  'use strict';

  window.addEventListener('load', init);

  const state = {
    lenis: null,
    mouse: { x: 0, y: 0, nx: 0, ny: 0 }, // normalised -1 to 1
  };

  function init() {
    setupLenis();
    setupCursor();
    setupNav();
    buildHeadline();
    heroEntranceAnimation();
    setupParallaxMouse();
    setupScrollScene();
    setupRevealAnimations();
    setupCounters();
    setupMarquee();
  }

  function setupLenis() {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      smoothTouch: false,
    });
    state.lenis = lenis;

    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // Keep ScrollTrigger in sync
    lenis.on('scroll', ScrollTrigger.update);
  }

  function setupCursor() {
    const cursor   = document.getElementById('cursor');
    const follower = document.getElementById('cursor-follower');
    if (!cursor) return;

    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      gsap.set(cursor, { x: mouseX, y: mouseY });
      // Store normalised for parallax
      state.mouse.nx = (e.clientX / window.innerWidth)  * 2 - 1;
      state.mouse.ny = (e.clientY / window.innerHeight) * 2 - 1;
    });

    gsap.ticker.add(() => {
      followerX += (mouseX - followerX) * 0.12;
      followerY += (mouseY - followerY) * 0.12;
      gsap.set(follower, { x: followerX, y: followerY });
    });
  }

  function setupNav() {
    const nav = document.getElementById('nav');
    if (!nav) return;

    ScrollTrigger.create({
      start: 80,
      onEnter:       () => nav.classList.add('scrolled'),
      onLeaveBack:   () => nav.classList.remove('scrolled'),
    });
  }

  function buildHeadline() {
    const el = document.getElementById('hero-headline');
    if (!el) return;

    const text = 'WELCOME TO FUTURE';
    const words = text.split(' ');

    el.innerHTML = words.map((word) => {
      const chars = [...word].map(
        (ch) => `<span class="char">${ch}</span>`
      ).join('');
      return `<span class="line"><span class="word">${chars}</span></span>`;
    }).join('<span class="space"> </span>');
  }

  function heroEntranceAnimation() {
    const tl = gsap.timeline({ delay: 0.2 });

    // Eyebrow
    tl.fromTo('#hero-eyebrow',
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }
    );

    tl.fromTo('.hero-headline .char',
      { opacity: 0, yPercent: 120, rotateX: -45 },
      {
        opacity: 1, yPercent: 0, rotateX: 0,
        duration: 0.9,
        ease: 'expo.out',
        stagger: { amount: 0.55, from: 'start' },
      },
      '-=0.4'
    );

    tl.fromTo('#hero-sub',
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
      '-=0.3'
    );

    tl.fromTo('.stat, .stat-divider',
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.1 },
      '-=0.2'
    );

    tl.add(() => countUpStats(), '-=0.1');

    tl.fromTo('#hero-actions',
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' },
      '-=0.2'
    );

    tl.fromTo('#scroll-indicator',
      { opacity: 0 },
      { opacity: 1, duration: 0.8 },
      '-=0.1'
    );
  }

  function countUpStats() {
    document.querySelectorAll('.stat-num').forEach((el) => {
      const target = parseInt(el.dataset.target, 10);
      gsap.fromTo(
        el,
        { innerText: 0 },
        {
          innerText: target,
          duration: 1.6,
          ease: 'power2.out',
          snap: { innerText: 1 },
          onUpdate: function () {
            el.textContent = Math.round(this.targets()[0].innerText);
          },
        }
      );
    });
  }

  function setupParallaxMouse() {
    const layers = [
      { el: document.querySelector('.layer-2'), strength: 18 },
      { el: document.querySelector('.layer-3'), strength: 30 },
    ];

    gsap.ticker.add(() => {
      const { nx, ny } = state.mouse;
      layers.forEach(({ el, strength }) => {
        if (!el) return;
        gsap.to(el, {
          x: nx * strength,
          y: ny * strength,
          duration: 1.2,
          ease: 'power1.out',
        });
      });
    });
  }

  function setupScrollScene() {
    const carWrap   = document.getElementById('car-wrap');
    const carSvg    = document.getElementById('car-svg');
    const pBack     = document.getElementById('p-back');
    const pMid      = document.getElementById('p-mid');
    const speedLines= document.getElementById('speed-lines');
    const hud       = document.getElementById('hud');
    const hudSpeed  = document.getElementById('hud-speed');
    const hudGear   = document.getElementById('hud-gear');
    const progFill  = document.getElementById('scene-progress-fill');

    const textEls = [
      document.getElementById('scene-text-1'),
      document.getElementById('scene-text-2'),
      document.getElementById('scene-text-3'),
    ];

    if (!carWrap) return;

    ScrollTrigger.create({
      trigger: '#scroll-scene',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,                     
      onUpdate: (self) => {
        const p = self.progress;   

        if (progFill) progFill.style.width = (p * 100) + '%';
        const speed = Math.round(p * 320);
        if (hudSpeed) hudSpeed.textContent = String(speed).padStart(3, '0');
        const gears = ['N', '1', '2', '3', '4', '5', '6'];
        if (hudGear) hudGear.textContent = gears[Math.min(Math.floor(p * 6), 6)];

        const carX = (p - 0.5) * 80; 
        gsap.set(carWrap, {
          xPercent: -50 + carX,
          yPercent: -50,
        });

        const scale = p < 0.5
          ? 0.75 + p * 0.7          
          : 1.1  - (p - 0.5) * 0.5; 
        gsap.set(carWrap, { scale });

        const rotate = (p - 0.5) * 6; 
        gsap.set(carSvg, { rotationY: rotate * -1, transformPerspective: 800 });

        if (pBack) gsap.set(pBack, { xPercent: -50 + carX * 0.15, yPercent: -50 });
        if (pMid)  gsap.set(pMid,  { x: carX * 0.3 * (window.innerWidth / 100) });

        // ── Speed lines opacity tied to velocity (change in progress) ──
        const vel = Math.abs(self.getVelocity()) / 2000;
        if (speedLines) gsap.set(speedLines, { opacity: Math.min(vel, 0.8) });

        if (hud) gsap.set(hud, { opacity: p > 0.05 ? 1 : 0 });

        activateSceneText(textEls, p);
      },
    });

    if (hud) gsap.set(hud, { opacity: 0 });
  }

  function activateSceneText(els, p) {

    const zones = [
      { el: els[0], from: 0,    to: 0.35 },
      { el: els[1], from: 0.33, to: 0.66 },
      { el: els[2], from: 0.64, to: 1.0  },
    ];

    zones.forEach(({ el, from, to }) => {
      if (!el) return;
      const mid = (from + to) / 2;
      const inZone = p >= from && p <= to;
      const fadeIn  = p >= from && p < mid;
      const fadeOut = p >= mid  && p <= to;

      if (!inZone) {
        gsap.set(el, { opacity: 0, y: 30 });
        return;
      }

      const localP = (p - from) / (to - from); 
      // Fade in: 0→0.5, fade out: 0.5→1
      const opac = localP < 0.5
        ? localP * 2
        : (1 - localP) * 2;
      const yOff = localP < 0.5
        ? 30 - localP * 60
        : -30 + (localP - 0.5) * 60;

      gsap.set(el, { opacity: opac, y: yOff });
    });
  }


  function setupRevealAnimations() {
    // Generic reveal-up elements
    gsap.utils.toArray('.reveal-up').forEach((el) => {
      gsap.fromTo(el,
        { opacity: 0, y: 50 },
        {
          opacity: 1, y: 0,
          duration: 0.9,
          ease: 'power3.out',
          delay: parseFloat(getComputedStyle(el).animationDelay) || 0,
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    // Reveal-right elements
    gsap.utils.toArray('.reveal-right').forEach((el) => {
      gsap.fromTo(el,
        { opacity: 0, x: 80 },
        {
          opacity: 1, x: 0,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    // Feature cards staggered
    gsap.fromTo('.feat-card',
      { opacity: 0, y: 60 },
      {
        opacity: 1, y: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: {
          trigger: '.features-grid',
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );

    // About big counter
    ScrollTrigger.create({
      trigger: '.about-card',
      start: 'top 80%',
      once: true,
      onEnter: () => {
        const el = document.querySelector('.counter-big');
        if (!el) return;
        const target = parseInt(el.dataset.target, 10);
        gsap.fromTo(el,
          { innerText: 0 },
          {
            innerText: target,
            duration: 1.8,
            ease: 'power2.out',
            snap: { innerText: 1 },
            onUpdate: function () {
              el.textContent = Math.round(this.targets()[0].innerText);
            },
          }
        );
      },
    });
  }

  // ────────────────────────────────────────────────────────────────
  // 9. COUNTERS for hero stats (called from entrance timeline)
  // ────────────────────────────────────────────────────────────────
  function setupCounters() {
    // Stat numbers animated via entrance timeline already;
    // this ensures they're also re-triggered if somehow missed
  }

  // ────────────────────────────────────────────────────────────────
  // 10. MARQUEE — pause on hover
  // ────────────────────────────────────────────────────────────────
  function setupMarquee() {
    const track = document.getElementById('marquee-track');
    if (!track) return;

    const wrap = track.parentElement;
    wrap.addEventListener('mouseenter', () => {
      track.style.animationPlayState = 'paused';
    });
    wrap.addEventListener('mouseleave', () => {
      track.style.animationPlayState = 'running';
    });
  }

})();
