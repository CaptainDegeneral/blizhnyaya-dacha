/**
 * Общая логика для всех страниц:
 * — бургер-меню
 * — header при scroll
 * — подсветка активного пункта меню
 * — год в футере
 * — форма обратной связи (на страницах, где она есть)
 */

(() => {
  'use strict';

  /* ===== Header при scroll ===== */
  const header = document.querySelector('.header');
  const isTransparentHero = header && header.classList.contains('header--over-hero');

  const updateHeaderOnScroll = () => {
    if (!header) return;
    if (window.scrollY > 50) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  };

  if (header) {
    if (!isTransparentHero) {
      header.classList.add('header--solid');
    } else {
      window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
      updateHeaderOnScroll();
    }
  }

  /* ===== Бургер-меню ===== */
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  const body = document.body;

  const closeMenu = () => {
    if (!burger || !nav) return;
    burger.classList.remove('burger--active');
    nav.classList.remove('nav--open');
    burger.setAttribute('aria-expanded', 'false');
    body.classList.remove('no-scroll');
  };

  const openMenu = () => {
    if (!burger || !nav) return;
    burger.classList.add('burger--active');
    nav.classList.add('nav--open');
    burger.setAttribute('aria-expanded', 'true');
    body.classList.add('no-scroll');
  };

  const toggleMenu = () => {
    if (!burger) return;
    if (burger.classList.contains('burger--active')) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  if (burger) {
    burger.addEventListener('click', toggleMenu);
  }

  if (nav) {
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
    }
  });

  /* Закрывать меню при ресайзе в десктоп */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 992) {
        closeMenu();
      }
    }, 150);
  });

  /* ===== Подсветка активного пункта меню ===== */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.classList.add('nav__link--active');
    }
  });

  /* ===== Текущий год в футере ===== */
  const yearEl = document.querySelector('[data-year]');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ===== Форма обратной связи (на странице контактов) ===== */
  const contactForm = document.querySelector('[data-contact-form]');

  if (contactForm) {
    const showError = (field, message) => {
      const input = contactForm.querySelector(`[name="${field}"]`);
      const errorEl = contactForm.querySelector(`[data-error-for="${field}"]`);
      if (input) input.classList.add('form__input--invalid');
      if (errorEl) errorEl.textContent = message;
    };

    const clearError = (field) => {
      const input = contactForm.querySelector(`[name="${field}"]`);
      const errorEl = contactForm.querySelector(`[data-error-for="${field}"]`);
      if (input) input.classList.remove('form__input--invalid');
      if (errorEl) errorEl.textContent = '';
    };

    const validateName = (value) => value.trim().length >= 2;
    const validatePhone = (value) => {
      const digits = value.replace(/\D/g, '');
      return digits.length >= 10;
    };
    const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
    const validateMessage = (value) => value.trim().length >= 5;

    /* Live-валидация — очистка ошибок при вводе */
    ['name', 'phone', 'email', 'message'].forEach((field) => {
      const input = contactForm.querySelector(`[name="${field}"]`);
      if (input) {
        input.addEventListener('input', () => clearError(field));
      }
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(contactForm);
      const name = formData.get('name') || '';
      const phone = formData.get('phone') || '';
      const email = formData.get('email') || '';
      const message = formData.get('message') || '';

      let isValid = true;

      if (!validateName(name)) {
        showError('name', 'Имя должно содержать минимум 2 символа');
        isValid = false;
      }

      if (!validatePhone(phone)) {
        showError('phone', 'Введите телефон (не менее 10 цифр)');
        isValid = false;
      }

      if (!validateEmail(email)) {
        showError('email', 'Введите корректный email');
        isValid = false;
      }

      if (!validateMessage(message)) {
        showError('message', 'Сообщение слишком короткое');
        isValid = false;
      }

      if (!isValid) return;

      /* Имитация отправки */
      const successEl = contactForm.querySelector('[data-success]');
      if (successEl) {
        successEl.classList.add('form__success--visible');
      }
      contactForm.reset();

      setTimeout(() => {
        if (successEl) successEl.classList.remove('form__success--visible');
      }, 5000);
    });
  }
})();
