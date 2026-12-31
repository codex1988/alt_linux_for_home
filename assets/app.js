(function () {
  'use strict';

  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function setTheme(theme, persist) {
    root.dataset.theme = theme;

    if (persist) {
      try {
        localStorage.setItem('alt-theme', theme);
      } catch (error) {}
    }

    if (themeToggle) {
      var isDark = theme === 'dark';
      themeToggle.setAttribute('aria-label', isDark ? 'Включить светлую тему' : 'Включить тёмную тему');
      themeToggle.setAttribute('aria-pressed', String(isDark));
    }

    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#0e110c' : '#11140f');
    }
  }

  setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  }

  // Mobile navigation
  var nav = document.getElementById('primary-nav');
  var navToggle = document.getElementById('nav-toggle');

  function setNav(open) {
    if (!nav || !navToggle) {
      return;
    }

    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  if (nav && navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!nav.classList.contains('is-open'));
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setNav(false);
      });
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) {
        return;
      }

      if (!nav.contains(event.target) && !navToggle.contains(event.target)) {
        setNav(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        setNav(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) {
        setNav(false);
      }
    });
  }

  // Scroll reveal
  var revealItems = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  } else {
    var observer = new IntersectionObserver(function (entries, currentObserver) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -40px 0px'
    });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  // Terminal tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.terminal__tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.code-panel'));

  function activateTab(tab, focusTab) {
    tabs.forEach(function (currentTab) {
      var isActive = currentTab === tab;
      currentTab.setAttribute('aria-selected', String(isActive));
      currentTab.tabIndex = isActive ? 0 : -1;
      if (isActive && focusTab) {
        currentTab.focus();
      }
    });

    panels.forEach(function (panel) {
      var isActive = panel.id === tab.getAttribute('aria-controls');
      panel.classList.toggle('is-active', isActive);
      panel.hidden = !isActive;
    });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateTab(tab, false);
    });

    tab.addEventListener('keydown', function (event) {
      var nextIndex;

      switch (event.key) {
        case 'ArrowRight':
          nextIndex = (index + 1) % tabs.length;
          break;
        case 'ArrowLeft':
          nextIndex = (index - 1 + tabs.length) % tabs.length;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = tabs.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      activateTab(tabs[nextIndex], true);
    });
  });

  // Copy commands
  var copyButtons = document.querySelectorAll('.copy-btn');

  function copyFallback(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();

    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {}

    textarea.remove();
    return copied;
  }

  copyButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var targetSelector = button.getAttribute('data-copy');
      var target = targetSelector ? document.querySelector(targetSelector) : null;

      if (!target) {
        return;
      }

      var text = target.textContent.replace(/\s+$/, '');
      var label = button.querySelector('span');
      var originalLabel = label ? label.textContent : '';

      function showCopied() {
        button.classList.add('is-copied');
        if (label) {
          label.textContent = 'Скопировано';
        }
        window.setTimeout(function () {
          button.classList.remove('is-copied');
          if (label) {
            label.textContent = originalLabel;
          }
        }, 1800);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showCopied).catch(function () {
          if (copyFallback(text)) {
            showCopied();
          }
        });
      } else if (copyFallback(text)) {
        showCopied();
      }
    });
  });

  // Current year
  var year = document.getElementById('year');
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
