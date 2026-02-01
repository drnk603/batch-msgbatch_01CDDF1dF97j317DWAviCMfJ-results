(function() {
  'use strict';

  const CONFIG = {
    headerHeight: 80,
    debounceDelay: 150,
    scrollThrottle: 100,
    formSubmitDelay: 500
  };

  const STATE = {
    initialized: false,
    burgerOpen: false,
    submitting: false
  };

  function debounce(fn, ms) {
    let timer;
    return function() {
      const args = arguments;
      const ctx = this;
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(ctx, args), ms);
    };
  }

  function throttle(fn, ms) {
    let last = 0;
    return function() {
      const now = Date.now();
      if (now - last >= ms) {
        last = now;
        fn.apply(this, arguments);
      }
    };
  }

  function getHeaderHeight() {
    const header = document.querySelector('.l-header');
    return header ? header.getBoundingClientRect().height : CONFIG.headerHeight;
  }

  function initBurgerMenu() {
    const toggle = document.querySelector('.navbar-toggler, .c-nav__toggle');
    const menu = document.querySelector('.navbar-collapse');
    
    if (!toggle || !menu) return;

    function openMenu() {
      STATE.burgerOpen = true;
      menu.classList.add('show', 'is-open');
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('u-no-scroll');
    }

    function closeMenu() {
      STATE.burgerOpen = false;
      menu.classList.remove('show', 'is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('u-no-scroll');
    }

    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      STATE.burgerOpen ? closeMenu() : openMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && STATE.burgerOpen) closeMenu();
    });

    document.addEventListener('click', (e) => {
      if (STATE.burgerOpen && !menu.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    const navLinks = menu.querySelectorAll('.nav-link, .c-nav__item');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (STATE.burgerOpen) closeMenu();
      });
    });

    window.addEventListener('resize', debounce(() => {
      if (window.innerWidth >= 1024 && STATE.burgerOpen) closeMenu();
    }, CONFIG.debounceDelay));
  }

  function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
      link.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (!href || href === '#' || href === '#!') return;
        
        const targetId = href.replace('#', '');
        const target = document.getElementById(targetId);
        
        if (target) {
          e.preventDefault();
          const headerHeight = getHeaderHeight();
          const top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
          
          window.scrollTo({
            top: top,
            behavior: 'smooth'
          });
        }
      });
    });
  }

  function initScrollSpy() {
    const sections = document.querySelectorAll('[id]');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    
    if (!sections.length || !navLinks.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            const href = link.getAttribute('href');
            link.classList.remove('active');
            link.removeAttribute('aria-current');
            
            if (href === `#${id}`) {
              link.classList.add('active');
              link.setAttribute('aria-current', 'page');
            }
          });
        }
      });
    }, {
      rootMargin: '-20% 0px -80% 0px'
    });

    sections.forEach(section => observer.observe(section));
  }

  function initActiveMenu() {
    const path = location.pathname;
    const links = document.querySelectorAll('.nav-link:not([href^="#"])');
    
    links.forEach(link => {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
      
      const href = link.getAttribute('href');
      if (!href) return;
      
      const normalized = href.replace(/^\/+|\/$/g, '').replace('index.html', '');
      const currentPath = path.replace(/^\/+|\/$/g, '').replace('index.html', '');
      
      if (normalized === currentPath || (currentPath === '' && (normalized === '' || normalized === '/'))) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  function initFormValidation() {
    const form = document.querySelector('.c-form');
    if (!form) return;

    const validators = {
      firstName: {
        test: (val) => val.trim().length >= 2,
        message: 'Bitte geben Sie einen gültigen Vornamen ein (mindestens 2 Zeichen).'
      },
      lastName: {
        test: (val) => val.trim().length >= 2,
        message: 'Bitte geben Sie einen gültigen Nachnamen ein (mindestens 2 Zeichen).'
      },
      email: {
        test: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        message: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.'
      },
      phone: {
        test: (val) => !val || /^[\d\s\+\-\(\)]+$/.test(val),
        message: 'Bitte geben Sie eine gültige Telefonnummer ein.'
      },
      subject: {
        test: (val) => val.trim().length >= 3,
        message: 'Bitte geben Sie einen Betreff ein (mindestens 3 Zeichen).'
      },
      message: {
        test: (val) => val.trim().length >= 10,
        message: 'Bitte geben Sie eine Nachricht ein (mindestens 10 Zeichen).'
      },
      privacyConsent: {
        test: (input) => input.checked,
        message: 'Bitte stimmen Sie der Datenschutzerklärung zu.'
      }
    };

    function showError(input, message) {
      const group = input.closest('.c-form-group');
      if (!group) return;
      
      group.classList.add('is-invalid');
      let error = group.querySelector('.c-form__error, .invalid-feedback');
      
      if (!error) {
        error = document.createElement('div');
        error.className = 'c-form__error invalid-feedback';
        input.parentNode.appendChild(error);
      }
      
      error.textContent = message;
      error.style.display = 'block';
    }

    function clearError(input) {
      const group = input.closest('.c-form-group');
      if (!group) return;
      
      group.classList.remove('is-invalid');
      const error = group.querySelector('.c-form__error, .invalid-feedback');
      if (error) error.style.display = 'none';
    }

    function validateField(input) {
      const name = input.name || input.id;
      const validator = validators[name];
      
      if (!validator) return true;
      
      const value = input.type === 'checkbox' ? input : input.value;
      const isValid = validator.test(value);
      
      if (!isValid) {
        showError(input, validator.message);
        return false;
      }
      
      clearError(input);
      return true;
    }

    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      if (STATE.submitting) return;
      
      let isValid = true;
      const fields = form.querySelectorAll('input[required], textarea[required], input[type="checkbox"][required]');
      
      fields.forEach(field => {
        if (!validateField(field)) isValid = false;
      });
      
      if (!isValid) {
        const firstError = form.querySelector('.is-invalid');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }
      
      STATE.submitting = true;
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';
      
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Wird gesendet...';
      }

      setTimeout(() => {
        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => {
          data[key] = value;
        });

        fetch(form.action || 'submit.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
        .then(res => res.json())
        .then(result => {
          if (result.success) {
            window.location.href = 'thank_you.html';
          } else {
            showNotification(result.message || 'Fehler beim Senden. Bitte versuchen Sie es erneut.', 'danger');
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = originalText;
            }
            STATE.submitting = false;
          }
        })
        .catch(() => {
          showNotification('Verbindungsfehler. Bitte überprüfen Sie Ihre Internetverbindung.', 'danger');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
          }
          STATE.submitting = false;
        });
      }, CONFIG.formSubmitDelay);
    });

    const inputs = form.querySelectorAll('input, textarea');
    inputs.forEach(input => {
      input.addEventListener('blur', () => validateField(input));
    });
  }

  function showNotification(message, type = 'info') {
    let container = document.querySelector('.notification-container');
    
    if (!container) {
      container = document.createElement('div');
      container.className = 'notification-container position-fixed top-0 end-0 p-3';
      container.style.zIndex = '9999';
      document.body.appendChild(container);
    }
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.setAttribute('role', 'alert');
    alert.innerHTML = `
      ${message}
      <button type="button" class="btn-close" aria-label="Schließen"></button>
    `;
    
    container.appendChild(alert);
    
    const closeBtn = alert.querySelector('.btn-close');
    closeBtn.addEventListener('click', () => {
      alert.classList.remove('show');
      setTimeout(() => alert.remove(), 150);
    });
    
    setTimeout(() => {
      alert.classList.remove('show');
      setTimeout(() => alert.remove(), 150);
    }, 5000);
  }

  function initAccordion() {
    const buttons = document.querySelectorAll('.accordion-button');
    
    buttons.forEach(button => {
      button.addEventListener('click', function() {
        const targetId = this.getAttribute('data-bs-target');
        const target = document.querySelector(targetId);
        const isExpanded = this.getAttribute('aria-expanded') === 'true';
        
        if (!target) return;
        
        if (isExpanded) {
          target.classList.remove('show');
          this.classList.add('collapsed');
          this.setAttribute('aria-expanded', 'false');
        } else {
          const parent = this.closest('.accordion');
          if (parent) {
            parent.querySelectorAll('.accordion-collapse.show').forEach(item => {
              item.classList.remove('show');
            });
            parent.querySelectorAll('.accordion-button').forEach(btn => {
              btn.classList.add('collapsed');
              btn.setAttribute('aria-expanded', 'false');
            });
          }
          
          target.classList.add('show');
          this.classList.remove('collapsed');
          this.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  function initScrollToTop() {
    let scrollBtn = document.querySelector('.scroll-to-top');
    
    if (!scrollBtn) {
      scrollBtn = document.createElement('button');
      scrollBtn.className = 'scroll-to-top';
      scrollBtn.setAttribute('aria-label', 'Nach oben scrollen');
      scrollBtn.innerHTML = '↑';
      scrollBtn.style.cssText = 'position:fixed;bottom:2rem;right:2rem;width:48px;height:48px;border-radius:50%;background:var(--color-primary);color:var(--color-neutral-900);border:none;cursor:pointer;opacity:0;visibility:hidden;transition:all 0.3s;z-index:999;';
      document.body.appendChild(scrollBtn);
    }
    
    const toggleVisibility = throttle(() => {
      if (window.pageYOffset > 300) {
        scrollBtn.style.opacity = '1';
        scrollBtn.style.visibility = 'visible';
      } else {
        scrollBtn.style.opacity = '0';
        scrollBtn.style.visibility = 'hidden';
      }
    }, CONFIG.scrollThrottle);
    
    window.addEventListener('scroll', toggleVisibility, { passive: true });
    
    scrollBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function initImages() {
    const images = document.querySelectorAll('img:not([loading])');
    
    images.forEach(img => {
      const isLogo = img.classList.contains('c-logo__img') || img.closest('.c-logo');
      if (!isLogo) {
        img.setAttribute('loading', 'lazy');
      }
      
      img.addEventListener('error', function() {
        if (this.dataset.fallbackSet) return;
        this.dataset.fallbackSet = 'true';
        this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23e0e0e0" width="100" height="100"/%3E%3Ctext x="50" y="50" font-size="14" text-anchor="middle" dy=".3em" fill="%23999"%3EBild%3C/text%3E%3C/svg%3E';
      }, { once: true });
    });
  }

  function init() {
    if (STATE.initialized) return;
    STATE.initialized = true;
    
    initBurgerMenu();
    initSmoothScroll();
    initScrollSpy();
    initActiveMenu();
    initFormValidation();
    initAccordion();
    initScrollToTop();
    initImages();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();