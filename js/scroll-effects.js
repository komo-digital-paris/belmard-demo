/* =========================================================
   SCROLL EFFECTS
   - Hero darkening when VISTAL touches the bottom
   - About cards: stacked & rotated → spread on a line, 0°
     when the sticky scroll-lock ends
   ========================================================= */

(function() {
  'use strict';

  // ----- HERO -----
  var heroContainer = null;
  var heroSticky    = null;
  var blackOverlay  = null;

  // ----- ABOUT CARDS -----
  var cardWrap       = null;
  var cardsContainer = null;
  var cardLeft       = null;
  var cardCenter     = null;
  var cardRight      = null;

  var ticking = false;

  function init() {
    // Hero
    heroContainer = document.querySelector('.hero_container');
    heroSticky    = document.querySelector('.hero_sticky');

    if (heroContainer) {
      blackOverlay = document.createElement('div');
      blackOverlay.className = 'hero_black-fade';
      // Z-index 8: BETWEEN hero_bg (z=2) and hero_sticky/VISTAL (z=10).
      // This way the overlay darkens the background, but VISTAL© and HOUSE
      // (z=15) stay on top — preserving the original "house in front of VISTAL"
      // artistic effect. The house is faded out via its own opacity, not by
      // being covered by the overlay.
      blackOverlay.style.cssText = [
        'position: absolute',
        'inset: 0',
        'background-color: #000',
        'opacity: 0',
        'pointer-events: none',
        'z-index: 8'
      ].join(';');
      heroContainer.appendChild(blackOverlay);

      // Keep VISTAL at its original z-index (10) so HOUSE (z=15) is in front of it.
      // We just need to ensure sticky stays sticky (in case anything overrode it).
      if (heroSticky) {
        heroSticky.style.setProperty('position', 'sticky', 'important');
      }

      // Keep H1 + description + CTA visible above the black overlay (z=8).
      var heroContentBottom = heroContainer.querySelector('.hero_content-bottom');
      if (heroContentBottom) {
        heroContentBottom.style.setProperty('z-index', '25', 'important');
        heroContentBottom.style.setProperty('color', '#ffffff', 'important');
      }
    }

    // About cards — neutralize Webflow IX2 by removing the "animation" class
    // from the cards so the IX engine no longer steals their transforms.
    document.querySelectorAll('.card_left, .card_center, .card_right')
      .forEach(function(el) { el.classList.remove('animation'); });

    cardWrap       = document.querySelector('.card_wrap');
    cardsContainer = document.querySelector('.cards_container');
    cardLeft       = document.querySelector('.card_left');
    cardCenter     = document.querySelector('.card_center');
    cardRight      = document.querySelector('.card_right');

    // Inject mobile carousel arrows (hidden on desktop via CSS)
    if (cardWrap && cardsContainer && !cardWrap.querySelector('.carousel_controls')) {
      var controls = document.createElement('div');
      controls.className = 'carousel_controls';
      controls.innerHTML = '\
        <button type="button" class="carousel_arrow" data-dir="prev" aria-label="Previous">\
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">\
            <path d="M10.5 19.5L11.5575 18.4425L5.8725 12.75H21V11.25H5.8725L11.5575 5.5575L10.5 4.5L3 12L10.5 19.5Z" fill="currentColor"/>\
          </svg>\
        </button>\
        <button type="button" class="carousel_arrow" data-dir="next" aria-label="Next">\
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">\
            <path d="M13.5 19.5L12.4425 18.4425L18.1275 12.75H3V11.25H18.1275L12.4425 5.5575L13.5 4.5L21 12L13.5 19.5Z" fill="currentColor"/>\
          </svg>\
        </button>';
      cardWrap.appendChild(controls);

      controls.querySelectorAll('.carousel_arrow').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var card = cardsContainer.querySelector('.card_left, .card_center, .card_right');
          if (!card) return;
          var step = card.offsetWidth + 16; // card + gap
          var dir = btn.getAttribute('data-dir') === 'next' ? 1 : -1;
          cardsContainer.scrollBy({ left: dir * step, behavior: 'smooth' });
        });
      });

      // Update disabled state
      var prevBtn = controls.querySelector('[data-dir="prev"]');
      var nextBtn = controls.querySelector('[data-dir="next"]');
      function updateArrows() {
        if (!prevBtn || !nextBtn) return;
        var max = cardsContainer.scrollWidth - cardsContainer.clientWidth;
        prevBtn.disabled = cardsContainer.scrollLeft <= 4;
        nextBtn.disabled = cardsContainer.scrollLeft >= max - 4;
      }
      cardsContainer.addEventListener('scroll', updateArrows, { passive: true });
      window.addEventListener('resize', updateArrows);
      updateArrows();
    }

    [cardLeft, cardCenter, cardRight].forEach(function(el) {
      if (!el) return;
      el.style.opacity = '1';
      el.style.willChange = 'transform';
    });

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    requestUpdate();
  }

  function requestUpdate() {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }

  function smoothstep(t) {
    t = Math.min(1, Math.max(0, t));
    return t * t * (3 - 2 * t);
  }

  function update() {
    ticking = false;
    updateHero();
    updateCards();
  }

  function updateHero() {
    if (!heroContainer || !blackOverlay) return;

    var heroRect   = heroContainer.getBoundingClientRect();
    var heroHeight = heroContainer.offsetHeight;
    var viewport   = window.innerHeight;

    var heroH1 = heroContainer.querySelector('h1');
    if (!heroH1) return;
    var h1Rect = heroH1.getBoundingClientRect();

    var stickyTop    = 10 * 16; // 10rem
    var stickyHeight = heroSticky ? heroSticky.offsetHeight : 200;
    var GAP          = 0;       // 0 = Belmard's bottom touches the H1 top exactly

    // ========== BLOCK VISTAL just above the H1 ==========
    // Sticky natural bottom would be at: stickyTop + stickyHeight (in viewport).
    // We want it never to extend below: h1Rect.top - GAP.
    // If natural would overflow that limit, push VISTAL up via translateY.
    if (heroSticky) {
      var maxAllowedBottom = h1Rect.top - GAP;
      var naturalBottom    = stickyTop + stickyHeight;
      var pushUp           = Math.max(0, naturalBottom - maxAllowedBottom);
      if (pushUp > 0) {
        heroSticky.style.setProperty('transform', 'translateY(' + (-pushUp) + 'px)', 'important');
      } else {
        heroSticky.style.removeProperty('transform');
      }
    }

    // ========== DARK FADE — gradual 0 → 70% with VISIBLE progression ==========
    // Fade peaks at ~60% of the hero scroll, so the darkening is clearly
    // perceptible early. After that, opacity stays at MAX while the hero
    // continues to scroll past.
    var MAX_DARKNESS = 0.7;
    var fadeDistance = Math.max(heroHeight * 0.55, viewport * 0.55);
    var scrolled     = -heroRect.top;
    var progress     = Math.min(1, Math.max(0, scrolled / fadeDistance));

    blackOverlay.style.opacity = (progress * MAX_DARKNESS).toFixed(3);

    // Fade out the HOUSE overlay so it disappears as the dark takes over.
    var heroImgOverlay = heroContainer.querySelector('.hero_img-overlay');
    if (heroImgOverlay) {
      heroImgOverlay.style.opacity = (1 - progress).toFixed(3);
    }

    // Out-of-hero guards
    if (heroRect.bottom <= viewport * 0.3) blackOverlay.style.opacity = String(MAX_DARKNESS);
    if (heroRect.top    >= 0) {
      blackOverlay.style.opacity = '0';
      if (heroImgOverlay) heroImgOverlay.style.opacity = '1';
      if (heroSticky)     heroSticky.style.removeProperty('transform');
    }
  }

  function isMobile() {
    return window.matchMedia('(max-width: 767px)').matches;
  }

  function updateCards() {
    if (!cardWrap || !cardsContainer || !cardLeft || !cardRight) return;

    // Skip the scroll-locked card animation on mobile — a horizontal carousel
    // takes over via CSS instead.
    if (isMobile()) {
      cardLeft.style.removeProperty('transform');
      cardRight.style.removeProperty('transform');
      if (cardCenter) cardCenter.style.removeProperty('transform');
      return;
    }

    var wrapRect       = cardWrap.getBoundingClientRect();
    var wrapHeight     = cardWrap.offsetHeight;
    var containerHeight = cardsContainer.offsetHeight;
    var vh             = window.innerHeight;

    // The cards_container is `position:sticky; top: 25svh`.
    // Sticky range corresponds to wrap.top going from 0.25*vh down to
    //   0.25*vh - (wrapHeight - containerHeight)
    var stickyStartTop = vh * 0.25;
    var stickyEndTop   = stickyStartTop - (wrapHeight - containerHeight);

    var progress;
    if (wrapRect.top >= stickyStartTop)      progress = 0;
    else if (wrapRect.top <= stickyEndTop)   progress = 1;
    else {
      var range = stickyStartTop - stickyEndTop;
      progress = (stickyStartTop - wrapRect.top) / range;
    }

    var eased = smoothstep(progress);

    // How far to disperse the side cards (relative to container width)
    var spread = Math.max(80, cardsContainer.offsetWidth * 0.18);

    // Use setProperty with !important so Webflow IX2 (if it's still active)
    // can't override our values.
    var leftRot = -9.03 * (1 - eased);
    var leftTx  = -spread * eased;
    cardLeft.style.setProperty(
      'transform',
      'translate3d(' + leftTx.toFixed(2) + 'px, 0, 0) rotate(' + leftRot.toFixed(3) + 'deg) scale(1)',
      'important'
    );
    cardLeft.style.setProperty('opacity', '1', 'important');

    var rightRot = 9.033 * (1 - eased);
    var rightTx  = spread * eased;
    cardRight.style.setProperty(
      'transform',
      'translate3d(' + rightTx.toFixed(2) + 'px, 0, 0) rotate(' + rightRot.toFixed(3) + 'deg) scale(1)',
      'important'
    );
    cardRight.style.setProperty('opacity', '1', 'important');

    if (cardCenter) {
      cardCenter.style.setProperty(
        'transform',
        'translate3d(0, ' + ((-6) * eased).toFixed(2) + 'px, 0) rotate(0deg) scale(1)',
        'important'
      );
      cardCenter.style.setProperty('opacity', '1', 'important');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
