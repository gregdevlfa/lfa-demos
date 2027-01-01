// Infinity G Plumbing 3D concept: lazy loader, scroll pipe, card tilt, depth reveals.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var stage = document.querySelector('[data-hero-stage]');
  var canvas = document.querySelector('[data-stage-canvas]');
  var poster = document.querySelector('[data-stage-fallback]');

  if (poster) {
    poster.addEventListener('error', function () { stage && stage.classList.add('no-poster'); });
  }

  function webglOK() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }

  // ---- Hero 3D: load only after the page has loaded and the browser is idle ----
  var started = false;
  function startHero() {
    if (started || !stage || !canvas) return;
    started = true;
    if (reduce.matches || !webglOK()) return; // static poster stays
    import('./hero-3d.js').then(function (m) {
      return m.mountHero(canvas, stage);
    }).catch(function (e) { console.error("hero3d", e); });
  }
  function scheduleHero() {
    var go = function () {
      if ('requestIdleCallback' in window) requestIdleCallback(startHero, { timeout: 2500 });
      else setTimeout(startHero, 600);
    };
    // Keep three.js off the critical load path: start after load settles, or on first interaction.
    var timer = setTimeout(go, 3500);
    var onInteract = function () {
      clearTimeout(timer);
      ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) { window.removeEventListener(ev, onInteract); });
      setTimeout(go, 300);
    };
    ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) { window.addEventListener(ev, onInteract, { passive: true }); });
  }
  if (document.readyState === 'complete') scheduleHero();
  else window.addEventListener('load', scheduleHero, { once: true });

  // ---- Scroll-driven chrome pipe with water flow ----
  var rail = document.querySelector('[data-flow-rail]');
  var hero = document.querySelector('.hero');
  var footer = document.querySelector('.site-footer');
  if (rail && hero && footer) {
    var ticking = false;
    var place = function () {
      var mainTop = rail.parentElement.getBoundingClientRect().top + window.scrollY;
      var top = hero.getBoundingClientRect().bottom + window.scrollY - mainTop + 18;
      var bottom = footer.getBoundingClientRect().top + window.scrollY - mainTop - 18;
      rail.style.top = top + 'px';
      rail.style.height = Math.max(0, bottom - top) + 'px';
      rail.classList.add('is-ready');
    };
    var update = function () {
      ticking = false;
      var r = rail.getBoundingClientRect();
      var anchor = window.innerHeight * 0.62;
      var p = (anchor - r.top) / Math.max(1, r.height);
      p = Math.max(0, Math.min(1, p));
      rail.style.setProperty('--flow', p.toFixed(4));
    };
    var onScroll = function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    place(); update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { place(); update(); });
    window.addEventListener('load', function () { place(); update(); });
  }

  // ---- Card tilt / depth (mouse only) ----
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var cards = document.querySelectorAll('.service-card, .price-card, .why-card, .work-fig');
  cards.forEach(function (card) {
    card.classList.add('tilt');
    if (!fine.matches || reduce.matches) return;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      card.classList.add('is-tilting');
      card.style.transform = 'perspective(900px) rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 9).toFixed(2) + 'deg) translateY(-4px)';
    });
    card.addEventListener('pointerleave', function () {
      card.classList.remove('is-tilting');
      card.style.transform = '';
    });
  });

})();
