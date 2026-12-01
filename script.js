/* Lightweight behaviour for the portfolio. No libraries, no custom-cursor tracking
   (the big mouse is pure CSS). Everything degrades gracefully if this file fails to load. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Nav shadow on scroll */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 20); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 2. Fade sections in as they arrive. Content stays visible without JS or IntersectionObserver. */
  var blocks = document.querySelectorAll('.page-section, .hero');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    blocks.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return;      /* already on screen: leave visible */
      el.classList.add('hidden');
      io.observe(el);
    });
  }

  /* 3. Tiny star burst on click (6 elements, removed after 0.8s) */
  if (!reduce) {
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.lb')) return;
      for (var i = 0; i < 6; i++) {
        var s = document.createElement('span');
        var a = (Math.PI * 2 * i) / 6;
        s.className = 'spark';
        s.textContent = '\u2726';
        s.style.left = e.clientX + 'px';
        s.style.top = e.clientY + 'px';
        s.style.setProperty('--dx', Math.round(Math.cos(a) * 38) + 'px');
        s.style.setProperty('--dy', Math.round(Math.sin(a) * 38) + 'px');
        document.body.appendChild(s);
        setTimeout(function (n) { n.remove(); }, 800, s);
      }
    });
  }

  /* 4. Keep hover bubbles on screen (nudges bubbles near the left/right edge inward) */
  document.addEventListener('mouseover', function (e) {
    var el = e.target.closest && e.target.closest('[data-pop]');
    if (!el || el.classList.contains('avatar-pop')) return;
    var r = el.getBoundingClientRect();
    var w = Math.min(230, (el.getAttribute('data-pop') || '').length * 7.2 + 30);
    var cx = r.left + r.width / 2, pad = 12, shift = 0;
    if (cx - w / 2 < pad) shift = pad - (cx - w / 2);
    else if (cx + w / 2 > window.innerWidth - pad) shift = (window.innerWidth - pad) - (cx + w / 2);
    el.style.setProperty('--pop-shift', Math.round(shift) + 'px');
  });
})();
