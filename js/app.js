/**
 * PREMIUM PORTFOLIO WEBSITE — HARIPREM S
 * Core Interactive Logic: Custom Reactive Cursor, Bubble Navigation, 3D Physics Tilt, Scroll Reveal, Live Date/Time
 */

// Configurable constants for 3D Curved Fan Arc Carousel
const CAROUSEL_CONFIG = {
  TOTAL_CARDS: 7,
  SPACING_X: { desktop: 250, tablet: 180, mobile: 120 },
  CURVE_Y: { desktop: 14, tablet: 11, mobile: 7 },
  DEPTH_STEP: { desktop: 110, tablet: 80, mobile: 50 },
  MAX_Z: { desktop: 220, tablet: 150, mobile: 90 },
  ROTATION_SENSITIVITY: 16.0,
  SCROLL_SENSITIVITY: 0.0035,
  DRAG_SENSITIVITY: 0.006,
  LERP_FACTOR: 0.08,
  AUTO_SPIN_SPEED: 0.0018
};

function runInit() {
  initLiveDateTime();
  initCustomCursor();
  initBubbleNavigation();
  init3DTiltEffects();
  initScrollReveal();
  initContactForm();
  init3DToolsCarousel();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runInit);
} else {
  runInit();
}

/* --------------------------------------------------------------------------
   0. LIVE TOP-LEFT DATE & TIME WIDGET
   -------------------------------------------------------------------------- */
function initLiveDateTime() {
  const timeEl = document.getElementById('liveTime');
  const dateEl = document.getElementById('liveDate');
  if (!timeEl || !dateEl) return;

  function update() {
    const now = new Date();
    timeEl.textContent = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
    const options = { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' };
    dateEl.textContent = now.toLocaleDateString('en-US', options).toUpperCase();
  }

  update();
  setInterval(update, 1000);
}

/* --------------------------------------------------------------------------
   1. DUAL-RING CUSTOM REACTIVE CURSOR
   -------------------------------------------------------------------------- */
function initCustomCursor() {
  const cursorDot = document.querySelector('.custom-cursor');
  const cursorFollower = document.querySelector('.custom-cursor-follower');

  if (!cursorDot || !cursorFollower) return;

  // Disable custom cursor animations on mobile and touch devices
  if (window.innerWidth <= 1024 || 'ontouchstart' in window || navigator.maxTouchPoints > 0) {
    cursorDot.style.display = 'none';
    cursorFollower.style.display = 'none';
    return;
  }

  let mouseX = -100;
  let mouseY = -100;
  let followerX = -100;
  let followerY = -100;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
  });

  // Smooth rAF loop for organic follower movement
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.15;
    followerY += (mouseY - followerY) * 0.15;

    cursorFollower.style.left = `${followerX}px`;
    cursorFollower.style.top = `${followerY}px`;

    requestAnimationFrame(animateFollower);
  }
  requestAnimationFrame(animateFollower);

  // Hover detection for normal interactive elements
  const hoverElements = document.querySelectorAll('a, button, .skill-pill, .tool-tile, .meta-pill, .badge-glass, input, textarea');
  hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  // Special hover detection for project cards
  const projectCards = document.querySelectorAll('.project-card');
  projectCards.forEach(card => {
    card.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover-project'));
    card.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover-project'));
  });
}

/* --------------------------------------------------------------------------
   2. BUBBLE TOGGLE NAVIGATION & ACTIVE SCROLL SPY
   -------------------------------------------------------------------------- */
function initBubbleNavigation() {
  const navContainer = document.querySelector('.navbar-glass');
  const navLinks = document.querySelectorAll('.navbar-glass .nav-link');
  const bubbleIndicator = document.querySelector('.nav-bubble-indicator');

  if (!navContainer || navLinks.length === 0 || !bubbleIndicator) return;

  function moveBubbleTo(targetEl) {
    if (!targetEl) return;
    const containerRect = navContainer.getBoundingClientRect();
    const linkRect = targetEl.getBoundingClientRect();
    const leftOffset = linkRect.left - containerRect.left;
    const width = linkRect.width;

    bubbleIndicator.style.left = `${leftOffset}px`;
    bubbleIndicator.style.width = `${width}px`;
    bubbleIndicator.classList.add('visible');
  }

  // Set initial position to active link
  const activeLink = document.querySelector('.navbar-glass .nav-link.active') || navLinks[0];
  setTimeout(() => moveBubbleTo(activeLink), 100);

  // Hover bubble movements
  navLinks.forEach(link => {
    link.addEventListener('mouseenter', (e) => {
      moveBubbleTo(e.currentTarget);
    });
  });

  navContainer.addEventListener('mouseleave', () => {
    const currentActive = document.querySelector('.navbar-glass .nav-link.active');
    if (currentActive) {
      moveBubbleTo(currentActive);
    } else {
      bubbleIndicator.classList.remove('visible');
    }
  });

  // Intersection Observer Scroll Spy for Sections
  const sections = document.querySelectorAll('section[id]');
  const observerOptions = {
    root: null,
    rootMargin: '-30% 0px -40% 0px',
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            moveBubbleTo(link);
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(sec => sectionObserver.observe(sec));
}

/* --------------------------------------------------------------------------
   3. 3D TILT PHYSICS FOR GLASS CARDS & TILES
   -------------------------------------------------------------------------- */
function init3DTiltEffects() {
  const tiltableCards = document.querySelectorAll('.project-card, .philosophy-card, .about-card');

  tiltableCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = (centerY - y) / 25;
      const rotateY = (x - centerX) / 25;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
}

/* --------------------------------------------------------------------------
   4. SCROLL REVEAL OBSERVER
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    threshold: 0.15
  });

  revealElements.forEach(el => revealObserver.observe(el));
}

/* --------------------------------------------------------------------------
   6. CONTACT FORM FEEDBACK
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.querySelector('.contact-form-panel form');

  if (!form) return;

  const submitBtn = form.querySelector('.submit-btn');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';

    if (!name || !email || !message) {
      alert("Please fill in all fields.");
      return;
    }

    const originalText = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <span>SENDING...</span>
      <span>⏳</span>
    `;

    setTimeout(() => {
      submitBtn.innerHTML = `
        <span>MESSAGE SENT SUCCESSFULLY!</span>
        <span style="font-size: 1.3rem;">✓</span>
      `;
      submitBtn.style.background = 'linear-gradient(135deg, #2E7D32, #1B5E20)';
      submitBtn.style.borderColor = 'rgba(76, 175, 80, 0.6)';

      form.reset();

      setTimeout(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.style.background = '';
        submitBtn.style.borderColor = '';
        submitBtn.disabled = false;
      }, 4000);
    }, 1000);
  });
}

/* --------------------------------------------------------------------------
   8. 3D CURVED FAN ARC CAROUSEL ENGINE
   -------------------------------------------------------------------------- */
function init3DToolsCarousel() {
  const toolsSection = document.getElementById('toolsSection');
  const stage = document.getElementById('tools3dStage');
  const cards = document.querySelectorAll('.tool-tile.tool-card-3d');

  if (!stage || cards.length === 0) return;

  const totalCards = CAROUSEL_CONFIG.TOTAL_CARDS;
  let targetRotation = 0;
  let currentRotation = 0;
  let velocity = 0;
  let isDragging = false;
  let isHovered = false;
  let lastMouseX = 0;
  let lastTouchX = 0;
  let lastScrollY = window.scrollY;

  function getParams() {
    const width = window.innerWidth;
    if (width <= 768) {
      return {
        spacingX: CAROUSEL_CONFIG.SPACING_X.mobile,
        curveY: CAROUSEL_CONFIG.CURVE_Y.mobile,
        depthStep: CAROUSEL_CONFIG.DEPTH_STEP.mobile,
        maxZ: CAROUSEL_CONFIG.MAX_Z.mobile
      };
    } else if (width <= 1024) {
      return {
        spacingX: CAROUSEL_CONFIG.SPACING_X.tablet,
        curveY: CAROUSEL_CONFIG.CURVE_Y.tablet,
        depthStep: CAROUSEL_CONFIG.DEPTH_STEP.tablet,
        maxZ: CAROUSEL_CONFIG.MAX_Z.tablet
      };
    }
    return {
      spacingX: CAROUSEL_CONFIG.SPACING_X.desktop,
      curveY: CAROUSEL_CONFIG.CURVE_Y.desktop,
      depthStep: CAROUSEL_CONFIG.DEPTH_STEP.desktop,
      maxZ: CAROUSEL_CONFIG.MAX_Z.desktop
    };
  }

  function render3D() {
    const { spacingX, curveY, depthStep, maxZ } = getParams();
    let minAbsPos = Infinity;
    let activeCardIndex = -1;

    cards.forEach((card, index) => {
      let pos = ((index - currentRotation) % totalCards);
      if (pos > 3.5) pos -= totalCards;
      if (pos < -3.5) pos += totalCards;

      const absPos = Math.abs(pos);

      const x = pos * spacingX;
      const y = curveY * (pos * pos);
      const z = maxZ - (depthStep * absPos);
      const faceAngleDeg = -pos * CAROUSEL_CONFIG.ROTATION_SENSITIVITY;

      const scale = Math.max(0.68, 1.10 - (absPos * 0.13));
      const opacity = Math.max(0.35, 1.0 - (absPos * 0.20));
      const zIndex = Math.round(1000 - (absPos * 150));

      if (absPos < minAbsPos) {
        minAbsPos = absPos;
        activeCardIndex = index;
      }

      card.style.zIndex = zIndex;
      card.style.opacity = opacity.toFixed(2);
      card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${faceAngleDeg.toFixed(1)}deg) scale(${scale.toFixed(2)})`;
    });

    cards.forEach((card, index) => {
      if (index === activeCardIndex) {
        card.classList.add('is-active-front');
      } else {
        card.classList.remove('is-active-front');
      }
    });
  }

  function animate() {
    if (!isDragging && !isHovered) {
      targetRotation += CAROUSEL_CONFIG.AUTO_SPIN_SPEED;
    }

    if (!isDragging && Math.abs(velocity) > 0.0001) {
      targetRotation += velocity;
      velocity *= 0.92;
    }

    currentRotation += (targetRotation - currentRotation) * CAROUSEL_CONFIG.LERP_FACTOR;

    render3D();
    requestAnimationFrame(animate);
  }

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    const scrollDelta = currentScrollY - lastScrollY;
    lastScrollY = currentScrollY;

    if (!toolsSection) return;
    const rect = toolsSection.getBoundingClientRect();

    if (rect.top < window.innerHeight && rect.bottom > 0) {
      targetRotation += scrollDelta * CAROUSEL_CONFIG.SCROLL_SENSITIVITY;
    }
  }, { passive: true });

  stage.addEventListener('mousedown', (e) => {
    isDragging = true;
    isHovered = true;
    lastMouseX = e.clientX;
    velocity = 0;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - lastMouseX;
    lastMouseX = e.clientX;

    targetRotation -= deltaX * CAROUSEL_CONFIG.DRAG_SENSITIVITY;
    velocity = -deltaX * CAROUSEL_CONFIG.DRAG_SENSITIVITY * 0.5;
  });

  window.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      isHovered = false;
    }
  });

  stage.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) {
      isDragging = true;
      isHovered = true;
      lastTouchX = e.touches[0].clientX;
      velocity = 0;
    }
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length === 0) return;
    const currentX = e.touches[0].clientX;
    const deltaX = currentX - lastTouchX;
    lastTouchX = currentX;

    targetRotation -= deltaX * CAROUSEL_CONFIG.DRAG_SENSITIVITY;
    velocity = -deltaX * CAROUSEL_CONFIG.DRAG_SENSITIVITY * 0.5;
  }, { passive: true });

  stage.addEventListener('touchend', () => {
    isDragging = false;
    isHovered = false;
  });

  cards.forEach((card, index) => {
    card.addEventListener('mouseenter', () => {
      if (!isDragging) isHovered = true;
    });
    card.addEventListener('mouseleave', () => {
      if (!isDragging) isHovered = false;
    });

    card.addEventListener('click', () => {
      if (Math.abs(velocity) > 0.01) return;

      let diff = ((index - (targetRotation % totalCards)) % totalCards);
      if (diff > 3.5) diff -= totalCards;
      if (diff < -3.5) diff += totalCards;

      targetRotation += diff;
    });
  });

  window.addEventListener('resize', () => {
    render3D();
  }, { passive: true });

  render3D();
  animate();
}
