import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let animationContext;
let initializedUrl = '';
let pageTransitionReady = false;
let removeHoverListeners;
let removeHeaderListeners;
let removePageTransitionListeners;

function cleanupAnimations() {
  animationContext?.revert();
  animationContext = null;
  removeHoverListeners?.();
  removeHoverListeners = undefined;
  removeHeaderListeners?.();
  removeHeaderListeners = undefined;
  removePageTransitionListeners?.();
  removePageTransitionListeners = undefined;
  gsap.killTweensOf(document.body);
  gsap.killTweensOf(document.querySelectorAll('[data-header] *'));
  gsap.killTweensOf(document.querySelectorAll('.landmark-card, .festival-card, [data-form-button]'));
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  initializedUrl = '';
  pageTransitionReady = false;
}

function setupPageTransitions() {
  if (pageTransitionReady) return;
  pageTransitionReady = true;

  const body = document.body;
  gsap.from(body, {
    opacity: 0.35,
    duration: 0.45,
    ease: 'power2.out',
  });

  const handleLinkClick = (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest('a[href]');
    if (!(link instanceof HTMLAnchorElement)) return;
    if (link.target || link.hasAttribute('download') || link.hasAttribute('data-no-transition')) return;

    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin) return;
    if (
      destination.pathname === location.pathname &&
      destination.search === location.search &&
      destination.hash
    ) {
      return;
    }

    event.preventDefault();
    gsap.to(body, {
      opacity: 0,
      duration: 0.14,
      ease: 'power1.in',
      onComplete: () => {
        location.href = destination.href;
      },
    });
  };

  document.addEventListener('click', handleLinkClick);
  removePageTransitionListeners = () => {
    document.removeEventListener('click', handleLinkClick);
  };
}

function setupHeaderInteractions() {
  const handleMenuToggle = (event) => {
    const navigation = event.detail?.navigation;
    if (!(navigation instanceof HTMLElement)) return;

    const open = Boolean(event.detail?.open);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigation.classList.toggle('hidden', !open);
      return;
    }
    gsap.killTweensOf(navigation);

    if (open) {
      navigation.classList.remove('hidden');
      gsap.fromTo(
        navigation,
        { opacity: 0, y: -10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        },
      );
      gsap.fromTo(
        navigation.querySelectorAll('[data-nav-link]'),
        { opacity: 0, y: -6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          stagger: 0.04,
          delay: 0.08,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        },
      );
    } else {
      gsap.to(navigation, {
        opacity: 0,
        y: -8,
        duration: 0.18,
        ease: 'power2.in',
        onComplete: () => {
          navigation.classList.add('hidden');
          gsap.set(navigation, { clearProps: 'opacity,transform' });
        },
      });
    }

    const icon = document.querySelector(open ? '[data-menu-icon-close]' : '[data-menu-icon-open]');
    if (icon instanceof SVGElement) {
      gsap.fromTo(
        icon,
        { opacity: 0, scale: 0.72, rotate: -8 },
        {
          opacity: 1,
          scale: 1,
          rotate: 0,
          duration: 0.24,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        },
      );
    }
  };

  const handleThemeChange = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const themeToggle = document.querySelector('[data-theme-toggle]');
    const icon = document.querySelector(
      event.detail?.useDark ? '[data-theme-icon-dark]' : '[data-theme-icon-light]',
    );

    if (themeToggle instanceof HTMLElement) {
      gsap.fromTo(
        themeToggle,
        { scale: 0.9, rotate: -6 },
        {
          scale: 1,
          rotate: 0,
          duration: 0.32,
          ease: 'back.out(1.7)',
          clearProps: 'transform',
        },
      );
    }

    if (icon instanceof SVGElement) {
      gsap.fromTo(
        icon,
        { opacity: 0, scale: 0.72, rotate: -10 },
        {
          opacity: 1,
          scale: 1,
          rotate: 0,
          duration: 0.28,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        },
      );
    }
  };

  document.addEventListener('intramuros:menu-toggle', handleMenuToggle);
  document.addEventListener('intramuros:theme-change', handleThemeChange);
  removeHeaderListeners = () => {
    document.removeEventListener('intramuros:menu-toggle', handleMenuToggle);
    document.removeEventListener('intramuros:theme-change', handleThemeChange);
  };
}

function setupHero(context) {
  const hero = document.querySelector('[data-hero]');
  if (!(hero instanceof HTMLElement)) return;

  const image = hero.querySelector('[data-hero-image]');
  const overlay = hero.querySelector('[data-hero-overlay]');
  const kicker = hero.querySelector('[data-hero-kicker]');
  const titleLines = hero.querySelectorAll('.hero-line-inner');
  const copy = hero.querySelector('[data-hero-copy]');
  const actions = hero.querySelectorAll('[data-hero-actions] a');
  const indicator = hero.querySelector('[data-scroll-indicator]');

  const timeline = gsap.timeline({
    defaults: { ease: 'power3.out' },
  });

  if (context.conditions?.desktop) {
    timeline
      .fromTo(image, { scale: 1.12 }, { scale: 1, duration: 1.8, ease: 'power2.out' }, 0)
      .fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.9 }, 0.15)
      .from(kicker, { opacity: 0, y: 18, duration: 0.65 }, 0.45)
      .from(titleLines, { opacity: 0, yPercent: 110, duration: 0.9, stagger: 0.14 }, 0.65)
      .from(copy, { opacity: 0, y: 20, duration: 0.72 }, '-=0.22')
      .from(actions, { opacity: 0, y: 16, duration: 0.58, stagger: 0.1 }, '-=0.18')
      .from(indicator, { opacity: 0, duration: 0.55 }, '-=0.08')
      .from(indicator?.querySelector('.hero-scroll-line'), { scaleX: 0, duration: 0.55 }, '<');
  } else if (context.conditions?.tablet) {
    timeline
      .fromTo(image, { scale: 1.07 }, { scale: 1, duration: 1.35, ease: 'power2.out' }, 0)
      .fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.72 }, 0.12)
      .from(kicker, { opacity: 0, y: 14, duration: 0.55 }, 0.35)
      .from(titleLines, { opacity: 0, yPercent: 90, duration: 0.72, stagger: 0.1 }, 0.48)
      .from(copy, { opacity: 0, y: 16, duration: 0.62 }, '-=0.15')
      .from(actions, { opacity: 0, y: 12, duration: 0.52, stagger: 0.08 }, '-=0.12');
  } else {
    timeline
      .fromTo(image, { opacity: 0.72 }, { opacity: 1, duration: 0.55 }, 0)
      .fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.45 }, 0)
      .from(kicker, { opacity: 0, y: 10, duration: 0.42 }, 0.18)
      .from(titleLines, { opacity: 0, y: 24, duration: 0.52, stagger: 0.08 }, 0.28)
      .from(copy, { opacity: 0, y: 12, duration: 0.48 }, '-=0.12')
      .from(actions, { opacity: 0, y: 10, duration: 0.42, stagger: 0.06 }, '-=0.08');
  }
}

function setupPageHeader(context) {
  const header = document.querySelector('[data-page-header]');
  if (!(header instanceof HTMLElement)) return;

  const image = header.querySelector('[data-page-header-image]');
  const overlay = header.querySelector('[data-page-header-overlay]');
  const reveals = header.querySelectorAll('[data-page-header-reveal]');
  const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (context.conditions?.mobile) {
    timeline
      .fromTo(image, { opacity: 0.72 }, { opacity: 1, duration: 0.52 }, 0)
      .fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.42 }, 0)
      .from(reveals, { opacity: 0, y: 14, duration: 0.5, stagger: 0.08 }, 0.16);
  } else {
    timeline
      .fromTo(image, { scale: context.conditions?.tablet ? 1.05 : 1.08 }, { scale: 1, duration: context.conditions?.tablet ? 1.25 : 1.45, ease: 'power2.out' }, 0)
      .fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.72 }, 0.12)
      .from(reveals, { opacity: 0, y: 22, duration: 0.62, stagger: 0.12 }, 0.32);
  }
}

function setupScrollReveals(context) {
  const mobile = Boolean(context.conditions?.mobile);
  const movement = mobile ? 16 : 24;

  ScrollTrigger.batch('[data-reveal-eyebrow]', {
    start: 'top 88%',
    once: true,
    batchMax: 5,
    onEnter: (elements) => {
      gsap.from(elements, {
        opacity: 0,
        y: movement * 0.65,
        duration: 0.5,
        stagger: 0.06,
        ease: 'power3.out',
      });
    },
  });

  ScrollTrigger.batch('[data-reveal-heading]', {
    start: 'top 86%',
    once: true,
    batchMax: 4,
    onEnter: (elements) => {
      gsap.from(elements, {
        opacity: 0,
        y: movement,
        duration: 0.68,
        stagger: 0.08,
        ease: 'power3.out',
      });
    },
  });

  ScrollTrigger.batch('[data-reveal-subtitle]', {
    start: 'top 88%',
    once: true,
    batchMax: 4,
    onEnter: (elements) => {
      gsap.from(elements, {
        opacity: 0,
        y: movement * 0.65,
        duration: 0.58,
        stagger: 0.08,
        delay: 0.12,
        ease: 'power3.out',
      });
    },
  });

  ScrollTrigger.batch('[data-reveal-image]', {
    start: 'top 86%',
    once: true,
    batchMax: 3,
    onEnter: (elements) => {
      gsap.from(elements, {
        opacity: 0,
        scale: mobile ? 0.985 : 0.96,
        duration: mobile ? 0.65 : 0.9,
        stagger: 0.08,
        ease: 'power3.out',
      });
    },
  });

  ScrollTrigger.batch('[data-historical-text] p', {
    start: 'top 90%',
    once: true,
    batchMax: 3,
    onEnter: (elements) => {
      gsap.from(elements, {
        opacity: 0,
        y: mobile ? 12 : 18,
        duration: 0.62,
        stagger: 0.12,
        ease: 'power3.out',
      });
    },
  });
}

function setupTimeline(context) {
  const timeline = document.querySelector('[data-timeline]');
  if (!(timeline instanceof HTMLElement)) return;

  const line = timeline.querySelector('[data-timeline-line]');
  const items = timeline.querySelectorAll('[data-timeline-item]');
  const markers = timeline.querySelectorAll('[data-timeline-marker]');
  const dates = timeline.querySelectorAll('[data-timeline-date]');
  const texts = timeline.querySelectorAll('[data-timeline-text]');

  gsap.set(line, { scaleY: 0 });
  ScrollTrigger.create({
    trigger: timeline,
    start: 'top 78%',
    end: 'bottom 58%',
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      gsap.set(line, { scaleY: self.progress });
    },
  });

  const reveal = gsap.timeline({
    scrollTrigger: {
      trigger: timeline,
      start: 'top 82%',
      once: true,
    },
  });

  reveal
    .from(items, {
      opacity: 0,
      y: context.conditions?.mobile ? 16 : 24,
      duration: 0.62,
      stagger: 0.14,
      ease: 'power3.out',
    })
    .from(markers, {
      opacity: 0,
      scale: 0,
      duration: 0.42,
      stagger: 0.14,
      ease: 'back.out(1.4)',
    }, '<')
    .from(dates, {
      opacity: 0,
      y: 8,
      duration: 0.42,
      stagger: 0.14,
      ease: 'power2.out',
    }, '<')
    .from(texts, {
      opacity: 0,
      y: 10,
      duration: 0.48,
      stagger: 0.14,
      ease: 'power2.out',
    }, '<0.06');
}

function setupCardAnimations(context) {
  const mobile = Boolean(context.conditions?.mobile);
  const movement = mobile ? 16 : 28;

  ScrollTrigger.batch('.landmark-card', {
    start: 'top 86%',
    once: true,
    batchMax: mobile ? 3 : 6,
    onEnter: (cards) => {
      const timeline = gsap.timeline();
      timeline
        .from(cards, {
          opacity: 0,
          y: movement,
          duration: mobile ? 0.58 : 0.72,
          stagger: mobile ? 0.08 : 0.11,
          ease: 'power3.out',
        })
        .from(
          cards.map((card) => card.querySelector('.card-image')),
          {
            opacity: 0,
            scale: mobile ? 0.985 : 0.96,
            duration: mobile ? 0.52 : 0.68,
            stagger: mobile ? 0.06 : 0.09,
            ease: 'power3.out',
          },
          '<0.08',
        );
    },
  });

  ScrollTrigger.batch('.festival-card', {
    start: 'top 86%',
    once: true,
    batchMax: mobile ? 2 : 4,
    onEnter: (cards) => {
      const timeline = gsap.timeline();
      timeline
        .from(cards, {
          opacity: 0,
          y: movement,
          duration: mobile ? 0.58 : 0.72,
          stagger: mobile ? 0.08 : 0.11,
          ease: 'power3.out',
        })
        .from(
          cards.map((card) => card.querySelector('.card-image')),
          {
            opacity: 0,
            scale: mobile ? 0.985 : 0.96,
            duration: mobile ? 0.52 : 0.68,
            stagger: mobile ? 0.06 : 0.09,
            ease: 'power3.out',
          },
          '<0.08',
        )
        .from(
          cards.map((card) => card.querySelector('[data-festival-content]')),
          {
            opacity: 0,
            y: 10,
            duration: 0.48,
            stagger: 0.08,
            ease: 'power2.out',
          },
          '<0.12',
        );
    },
  });
}

function setupVisitAnimations(context) {
  const mobile = Boolean(context.conditions?.mobile);
  const movement = mobile ? 14 : 22;

  ScrollTrigger.batch('[data-transport-card]', {
    start: 'top 88%',
    once: true,
    batchMax: mobile ? 2 : 4,
    onEnter: (cards) => {
      gsap.from(cards, {
        opacity: 0,
        y: movement,
        duration: mobile ? 0.52 : 0.68,
        stagger: mobile ? 0.07 : 0.1,
        ease: 'power3.out',
      });
    },
  });

  ScrollTrigger.batch('[data-travel-tip]', {
    start: 'top 90%',
    once: true,
    batchMax: mobile ? 3 : 5,
    onEnter: (tips) => {
      gsap.from(tips, {
        opacity: 0,
        y: movement * 0.7,
        duration: 0.55,
        stagger: mobile ? 0.06 : 0.09,
        ease: 'power3.out',
      });
    },
  });

  ScrollTrigger.batch('[data-contact-form]', {
    start: 'top 88%',
    once: true,
    batchMax: 1,
    onEnter: (forms) => {
      gsap.from(forms, {
        opacity: 0,
        y: movement,
        duration: 0.68,
        ease: 'power3.out',
      });
    },
  });
}

function setupFooter() {
  const footer = document.querySelector('[data-footer-reveal]');
  if (!(footer instanceof HTMLElement)) return;

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: footer,
      start: 'top 92%',
      once: true,
    },
  });

  timeline
    .from(footer.querySelectorAll('[data-footer-column]'), {
      opacity: 0,
      y: 18,
      duration: 0.62,
      stagger: 0.12,
      ease: 'power3.out',
    })
    .from(footer.querySelectorAll('a'), {
      opacity: 0,
      y: 8,
      duration: 0.42,
      stagger: 0.03,
      ease: 'power2.out',
    }, '-=0.28');
}

function setupHoverInteractions(context) {
  removeHoverListeners?.();
  removeHoverListeners = undefined;
  if (context.conditions?.mobile) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const handlePointerOver = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const card = target.closest('.landmark-card, .festival-card');
    if (!(card instanceof HTMLElement)) return;
    const related = event.relatedTarget;
    if (related instanceof Node && card.contains(related)) return;

    const image = card.querySelector('.card-image');
    gsap.to(image, {
      scale: 1.04,
      duration: 0.48,
      ease: 'power2.out',
      overwrite: true,
    });

    if (card.classList.contains('landmark-card')) {
      gsap.to(card.querySelector('[data-card-title]'), {
        x: 3,
        opacity: 0.88,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: true,
      });
      gsap.to(card.querySelector('[data-card-arrow]'), {
        x: 4,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: true,
      });
    } else {
      gsap.to(card.querySelector('[data-festival-content]'), {
        y: -2,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: true,
      });
    }
  };

  const handlePointerOut = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const card = target.closest('.landmark-card, .festival-card');
    if (!(card instanceof HTMLElement)) return;
    const related = event.relatedTarget;
    if (related instanceof Node && card.contains(related)) return;

    const image = card.querySelector('.card-image');
    gsap.to(image, {
      scale: 1,
      duration: 0.48,
      ease: 'power2.out',
      overwrite: true,
    });

    if (card.classList.contains('landmark-card')) {
      gsap.to(card.querySelector('[data-card-title]'), {
        x: 0,
        opacity: 1,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: true,
      });
      gsap.to(card.querySelector('[data-card-arrow]'), {
        x: 0,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: true,
      });
    } else {
      gsap.to(card.querySelector('[data-festival-content]'), {
        y: 0,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: true,
      });
    }
  };

  const handleFormPointerOver = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest('[data-form-button]');
    if (!(button instanceof HTMLElement)) return;
    gsap.to(button, {
      scale: 1.02,
      y: -2,
      duration: 0.24,
      ease: 'power2.out',
      overwrite: true,
    });
  };

  const handleFormPointerOut = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest('[data-form-button]');
    if (!(button instanceof HTMLElement)) return;
    gsap.to(button, {
      scale: 1,
      y: 0,
      duration: 0.24,
      ease: 'power2.out',
      overwrite: true,
    });
  };

  document.addEventListener('pointerover', handlePointerOver);
  document.addEventListener('pointerout', handlePointerOut);
  document.addEventListener('pointerover', handleFormPointerOver);
  document.addEventListener('pointerout', handleFormPointerOut);
  removeHoverListeners = () => {
    document.removeEventListener('pointerover', handlePointerOver);
    document.removeEventListener('pointerout', handlePointerOut);
    document.removeEventListener('pointerover', handleFormPointerOver);
    document.removeEventListener('pointerout', handleFormPointerOut);
  };
}

function initAnimations() {
  if (initializedUrl === location.href) return;

  cleanupAnimations();
  initializedUrl = location.href;

  animationContext = gsap.context(() => {
    setupHeaderInteractions();

    const mediaContext = gsap.matchMedia();
    mediaContext.add(
      {
        reduceMotion: '(prefers-reduced-motion: reduce)',
        desktop: '(min-width: 1024px)',
        tablet: '(min-width: 768px) and (max-width: 1023px)',
        mobile: '(max-width: 767px)',
      },
      (context) => {
        if (context.conditions?.reduceMotion) return;

        setupPageTransitions();
        setupHero(context);
        setupPageHeader(context);
        setupScrollReveals(context);
        setupTimeline(context);
        setupCardAnimations(context);
        setupVisitAnimations(context);
        setupFooter();
        setupHoverInteractions(context);
      },
    );

    const progress = document.querySelector('.scroll-progress');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      progress?.remove();
    } else if (progress instanceof HTMLElement) {
      gsap.to(progress, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'max',
          scrub: 0.15,
          invalidateOnRefresh: true,
        },
      });
    }
  });

  ScrollTrigger.refresh();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnimations, { once: true });
} else {
  initAnimations();
}

document.addEventListener('astro:page-load', initAnimations);
document.addEventListener('astro:before-swap', cleanupAnimations);
window.addEventListener('pageshow', initAnimations);
window.addEventListener('pagehide', cleanupAnimations);
