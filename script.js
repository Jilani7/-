document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('js');
  const revealElements = document.querySelectorAll('[data-reveal]');
  const revealAll = () => revealElements.forEach((el) => el.classList.add('is-visible'));

  if (!('IntersectionObserver' in window)) {
    revealAll();
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
    );

    revealElements.forEach((el) => observer.observe(el));
    setTimeout(revealAll, 1800);
  }

  document.querySelectorAll('[data-stagger]').forEach((container) => {
    const items = container.querySelectorAll('.stagger-item');
    items.forEach((item, index) => {
      item.style.setProperty('--delay', `${index * 120}ms`);
    });

    if (!container.closest('[data-reveal]')) {
      setTimeout(() => {
        container.classList.add('is-visible');
      }, 200);
    }
  });

  const progressFill = document.querySelector('.scroll-progress span');
  if (progressFill) {
    let ticking = false;
    const updateProgress = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollHeight > 0 ? (window.scrollY / scrollHeight) * 100 : 0;
      progressFill.style.width = `${progress}%`;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateProgress);
  }

  const storage = (() => {
    try {
      return window.localStorage;
    } catch (error) {
      return null;
    }
  })();

  const sizeButtons = document.querySelectorAll('[data-size]');
  const focusToggle = document.querySelector('[data-action="focus"]');

  const applySize = (size) => {
    document.body.classList.remove('reading-compact', 'reading-large');
    if (size === 'compact') {
      document.body.classList.add('reading-compact');
    }
    if (size === 'large') {
      document.body.classList.add('reading-large');
    }
    sizeButtons.forEach((button) => {
      button.classList.toggle('is-active', button.dataset.size === size);
    });
    if (storage) {
      storage.setItem('reader-size', size);
    }
  };

  const applyFocus = (enabled) => {
    document.body.classList.toggle('focus-mode', enabled);
    if (focusToggle) {
      focusToggle.classList.toggle('is-active', enabled);
      focusToggle.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    }
    if (storage) {
      storage.setItem('reader-focus', enabled ? 'true' : 'false');
    }
  };

  const savedSize = storage?.getItem('reader-size') || 'normal';
  applySize(savedSize);

  const savedFocus = storage?.getItem('reader-focus') === 'true';
  if (focusToggle) {
    applyFocus(savedFocus);
  }

  sizeButtons.forEach((button) => {
    button.addEventListener('click', () => applySize(button.dataset.size || 'normal'));
  });

  if (focusToggle) {
    focusToggle.addEventListener('click', () => {
      applyFocus(!document.body.classList.contains('focus-mode'));
    });
  }

  const tocLinks = document.querySelectorAll('.toc a[href^="#"]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const sections = Array.from(tocLinks)
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);
    const setActive = (id) => {
      tocLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
      });
    };
    if (sections.length) {
      setActive(sections[0].id);
      const tocObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActive(entry.target.id);
            }
          });
        },
        { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
      );
      sections.forEach((section) => tocObserver.observe(section));
    }
  }
});
