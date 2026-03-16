  /* ============================================================
   UTILS
   Cette section initialise certaines règles de base du script.
   La directive 'use strict' active le mode strict de JavaScript.
   Ce mode permet d'écrire un code plus sûr et plus fiable en :
   - empêchant l'utilisation de variables non déclarées,
   - signalant certaines erreurs silencieuses,
   - évitant des comportements ambigus du langage.
   C'est une bonne pratique moderne pour améliorer la qualité
   et la maintenabilité du code JavaScript.
  ============================================================ */
  'use strict';

    // Current year in footer
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ============================================================
       HEADER — SCROLL EFFECT
    ============================================================ */
    const mainHeader = document.getElementById('main-header');
    function onScroll() {
      if (window.scrollY > 40) {
        mainHeader.classList.add('scrolled');
      } else {
        mainHeader.classList.remove('scrolled');
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    /* ============================================================
       NAVBAR — ACTIVE LINK HIGHLIGHTING (Scrollspy)
    ============================================================ */
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const navLinks = Array.from(document.querySelectorAll('.nav-link-luxury'));

    function updateActiveNav() {
      let currentId = '';
      sections.forEach(function(sec) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 100) {
          currentId = sec.getAttribute('id');
        }
      });
      navLinks.forEach(function(link) {
        const href = link.getAttribute('href');
        if (href === '#' + currentId) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        } else {
          link.classList.remove('active');
          link.removeAttribute('aria-current');
        }
      });
    }

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();

    /* ============================================================
       FADE-IN ON SCROLL — INTERSECTION OBSERVER
    ============================================================ */
    const fadeEls = document.querySelectorAll('.fade-in');
    const fadeObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    fadeEls.forEach(function(el) { fadeObserver.observe(el); });

    /* ============================================================
       COMPETENCE PROGRESS BARS — ANIMATE ON SCROLL
    ============================================================ */
    const progressBars = document.querySelectorAll('.comp-progress-bar');
    const progressObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const w = bar.getAttribute('data-width') || '0';
          bar.style.width = w + '%';
          progressObserver.unobserve(bar);
        }
      });
    }, { threshold: 0.5 });

    progressBars.forEach(function(bar) { progressObserver.observe(bar); });

    /* ============================================================
       WEB AUDIO API — ELEVATOR SOUNDS
    ============================================================ */
    var audioCtx = null;

    function getAudioCtx() {
      if (!audioCtx) {
        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch(e) {
          // Web Audio not supported
        }
      }
      return audioCtx;
    }

    /**
     * Son de départ : montée de fréquence (ascenseur qui part)
     */
    function playDepartureSound() {
      var ctx = getAudioCtx();
      if (!ctx) return;
      try {
        if (ctx.state === 'suspended') ctx.resume();

        // Oscillateur principal (montée douce)
        var osc = ctx.createOscillator();
        var gainNode = ctx.createGain();
        var now = ctx.currentTime;

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.35);

        gainNode.gain.setValueAtTime(0.0, now);
        gainNode.gain.linearRampToValueAtTime(0.14, now + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

        osc.start(now);
        osc.stop(now + 0.55);

        // Bruit de porte (clank)
        var osc2 = ctx.createOscillator();
        var gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.type = 'square';
        osc2.frequency.setValueAtTime(80, now);
        osc2.frequency.exponentialRampToValueAtTime(40, now + 0.08);
        gain2.gain.setValueAtTime(0.06, now);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc2.start(now);
        osc2.stop(now + 0.12);

      } catch(e) {
        // Silent fail
      }
    }

    /**
     * Son d'arrivée : ding d'ascenseur (double cloche dorée)
     * Ne se joue QUE quand scrollY === 0
     */
    function playArrivalSound() {
      var ctx = getAudioCtx();
      if (!ctx) return;
      try {
        if (ctx.state === 'suspended') ctx.resume();
        var now = ctx.currentTime;

        // Premier ding (grave)
        var osc1 = ctx.createOscillator();
        var gain1 = ctx.createGain();
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.type = 'sine';
        osc1.frequency.value = 784; // G5
        gain1.gain.setValueAtTime(0, now);
        gain1.gain.linearRampToValueAtTime(0.25, now + 0.008);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        osc1.start(now);
        osc1.stop(now + 1.1);

        // Harmonique
        var osc1h = ctx.createOscillator();
        var gain1h = ctx.createGain();
        osc1h.connect(gain1h);
        gain1h.connect(ctx.destination);
        osc1h.type = 'sine';
        osc1h.frequency.value = 1568; // G6
        gain1h.gain.setValueAtTime(0, now);
        gain1h.gain.linearRampToValueAtTime(0.07, now + 0.008);
        gain1h.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc1h.start(now);
        osc1h.stop(now + 0.7);

        // Deuxième ding (aigu, décalé)
        var osc2 = ctx.createOscillator();
        var gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.type = 'sine';
        osc2.frequency.value = 1047; // C6
        gain2.gain.setValueAtTime(0, now + 0.22);
        gain2.gain.linearRampToValueAtTime(0.20, now + 0.23);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        osc2.start(now + 0.22);
        osc2.stop(now + 1.3);

      } catch(e) {
        // Silent fail
      }
    }

    /* ============================================================
       BOUTON RETOUR HAUT — ASCENSEUR
    ============================================================ */
    var btnTop = document.getElementById('btn-top');
    var btnTopFloor = document.getElementById('btn-top-floor');

    // Afficher/masquer le bouton
    function toggleBtnTop() {
      if (window.scrollY > 300) {
        btnTop.classList.add('visible');
      } else {
        btnTop.classList.remove('visible');
      }
      // Mise à jour indicateur d'étage
      if (btnTopFloor) {
        var pct = Math.round((window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100);
        btnTopFloor.textContent = isNaN(pct) ? '▲' : (pct + '%');
      }
    }

    window.addEventListener('scroll', toggleBtnTop, { passive: true });
    toggleBtnTop();

    // Clic sur le bouton : déclenchement ascenseur
    btnTop.addEventListener('click', function() {
      if (window.scrollY === 0) return; // Déjà en haut, rien à faire

      // Son de départ
      playDepartureSound();

      // Animation « montée »
      btnTop.classList.add('going-up');

      // Défilement smooth vers le haut
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Surveillance de l'arrivée en haut via rAF
      var arrivalFired = false;

      function checkArrival() {
        if (window.scrollY === 0) {
          if (!arrivalFired) {
            arrivalFired = true;
            btnTop.classList.remove('going-up');
            btnTop.classList.add('arrived');
            // Son d'arrivée — uniquement quand page vraiment en haut
            playArrivalSound();
            setTimeout(function() {
              btnTop.classList.remove('arrived');
            }, 700);
          }
          return; // Arrêter la boucle
        }
        requestAnimationFrame(checkArrival);
      }

      requestAnimationFrame(checkArrival);
    });

    /* ============================================================
       HORLOGE EN TEMPS RÉEL — HEURE FRANÇAISE (fuseau Europe/Paris)
       Méthode : calcul trigonométrique des coordonnées x1/y1/x2/y2
       de chaque aiguille → zéro conflit CSS/SVG transform.
       La trotteuse snape seconde par seconde.
    ============================================================ */
    var lineHour   = document.getElementById('line-hour');
    var lineMinute = document.getElementById('line-minute');
    var lineSecond = document.getElementById('line-second');

    /* Centre du cadran SVG */
    var CX = 100, CY = 100;

    /* Longueurs des aiguilles (pixels SVG) */
    var LEN_HOUR_TIP  = 38;   /* de CY vers le haut  (100-62) */
    var LEN_MIN_TIP   = 70;   /* de CY vers le haut  (100-30) */
    var LEN_SEC_TIP   = 76;   /* de CY vers le haut  (100-24) */
    var LEN_SEC_TAIL  = 15;   /* contre-poids sous CY (115-100) */

    /**
     * Positionne une aiguille simple (heures ou minutes).
     * @param {SVGLineElement} el   — l'élément <line>
     * @param {number}         deg  — angle en degrés (0° = 12h, sens horaire)
     * @param {number}         tip  — longueur de la pointe depuis le centre
     */
    function setHand(el, deg, tip) {
      var rad = (deg - 90) * Math.PI / 180;   /* -90° : 0° SVG = 3h, on ramène à 12h */
      var x2  = CX + tip * Math.cos(rad);
      var y2  = CY + tip * Math.sin(rad);
      el.setAttribute('x1', CX);
      el.setAttribute('y1', CY);
      el.setAttribute('x2', x2.toFixed(3));
      el.setAttribute('y2', y2.toFixed(3));
    }

    /**
     * Positionne la trotteuse avec son contre-poids.
     * @param {SVGLineElement} el   — l'élément <line>
     * @param {number}         deg  — angle en degrés
     */
    function setSecondHand(el, deg) {
      var rad  = (deg - 90) * Math.PI / 180;
      var x2   = CX + LEN_SEC_TIP  *  Math.cos(rad);
      var y2   = CY + LEN_SEC_TIP  *  Math.sin(rad);
      var x1   = CX + LEN_SEC_TAIL * -Math.cos(rad);  /* sens opposé */
      var y1   = CY + LEN_SEC_TAIL * -Math.sin(rad);
      el.setAttribute('x1', x1.toFixed(3));
      el.setAttribute('y1', y1.toFixed(3));
      el.setAttribute('x2', x2.toFixed(3));
      el.setAttribute('y2', y2.toFixed(3));
    }

    function updateClock() {
      var now = new Date();

      /* Heure française via Intl (fuseau Europe/Paris) */
      var fmt = function(unit) {
        return parseInt(
          new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', [unit]: 'numeric' }).format(now),
          10
        );
      };
      var h = fmt('hour');
      var m = fmt('minute');
      var s = fmt('second');

      /* Angles — aiguilles heures et minutes avancent en continu */
      var degH = (h % 12) * 30  +  m * 0.5   +  s * (0.5 / 60);
      var degM = m * 6           +  s * 0.1;
      var degS = s * 6;                        /* snap exact par seconde */

      if (lineHour)   setHand(lineHour,   degH, LEN_HOUR_TIP);
      if (lineMinute) setHand(lineMinute, degM, LEN_MIN_TIP);
      if (lineSecond) setSecondHand(lineSecond, degS);
    }

    /* Démarrage immédiat puis mise à jour chaque seconde */
    updateClock();
    setInterval(updateClock, 1000);

    /* ============================================================
       CLOSE COLLAPSE NAVBAR ON LINK CLICK (Mobile)
    ============================================================ */
    var navCollapse = document.getElementById('navMain');
    if (navCollapse) {
      var bsCollapse = bootstrap.Collapse.getOrCreateInstance(navCollapse, { toggle: false });
      document.querySelectorAll('#navMain .nav-link-luxury').forEach(function(link) {
        link.addEventListener('click', function() {
          if (window.getComputedStyle(navCollapse).display !== 'none' || navCollapse.classList.contains('show')) {
            bsCollapse.hide();
          }
        });
      });
    }