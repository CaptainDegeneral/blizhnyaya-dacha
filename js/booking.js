/**
 * Логика бронирования внутри модального окна:
 * — даты заезда/выезда (min = сегодня)
 * — расчёт количества ночей и итоговой суммы
 * — валидация формы
 * — сохранение брони в localStorage
 */

(() => {
  'use strict';

  const STORAGE_BOOKING = 'bd_current_booking';

  const calculateNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;
    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    const diff = outDate - inDate;
    if (isNaN(diff) || diff <= 0) return 0;
    return Math.round(diff / (1000 * 60 * 60 * 24));
  };

  const calculateTotal = (nights, pricePerNight) => nights * pricePerNight;

  /* ===== Инициализация — вызывается из modal.js при открытии ===== */
  window.initBooking = function initBooking(room) {
    const form = document.querySelector('[data-booking-form]');
    if (!form) return;

    const checkInInput = form.querySelector('[name="checkIn"]');
    const checkOutInput = form.querySelector('[name="checkOut"]');
    const guestsInput = form.querySelector('[name="guests"]');
    const nameInput = form.querySelector('[name="name"]');
    const phoneInput = form.querySelector('[name="phone"]');

    const nightsEl = form.querySelector('[data-nights]');
    const pricePerNightEl = form.querySelector('[data-price-per-night]');
    const totalEl = form.querySelector('[data-total]');
    const successEl = form.querySelector('[data-booking-success]');

    const today = getTodayISO();

    /* Сброс предыдущих значений и ошибок */
    form.reset();
    form.querySelectorAll('.form__error').forEach((el) => (el.textContent = ''));
    form.querySelectorAll('.form__input--invalid').forEach((el) => el.classList.remove('form__input--invalid'));
    if (successEl) successEl.classList.remove('form__success--visible');

    /* min даты */
    if (checkInInput) {
      checkInInput.min = today;
      checkInInput.value = today;
    }
    if (checkOutInput) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowISO = tomorrow.toISOString().split('T')[0];
      checkOutInput.min = tomorrowISO;
      checkOutInput.value = tomorrowISO;
    }
    if (guestsInput) {
      guestsInput.max = room.capacity;
      guestsInput.value = 1;
      guestsInput.min = 1;
    }

    if (pricePerNightEl) pricePerNightEl.textContent = formatPrice(room.price) + ' ₽';

    const updateSummary = () => {
      const nights = calculateNights(checkInInput.value, checkOutInput.value);
      const total = calculateTotal(nights, room.price);
      if (nightsEl) nightsEl.textContent = nights > 0 ? `${nights} ${pluralizeNights(nights)}` : '—';
      if (totalEl) totalEl.textContent = formatPrice(total) + ' ₽';
    };

    const pluralizeNights = (n) => {
      const mod10 = n % 10;
      const mod100 = n % 100;
      if (mod10 === 1 && mod100 !== 11) return 'ночь';
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'ночи';
      return 'ночей';
    };

    /* Слушатели изменения дат — обновляем итог */
    if (checkInInput) {
      checkInInput.addEventListener('change', () => {
        /* checkOut не может быть раньше checkIn */
        if (checkOutInput && checkInInput.value >= checkOutInput.value) {
          const next = new Date(checkInInput.value);
          next.setDate(next.getDate() + 1);
          checkOutInput.value = next.toISOString().split('T')[0];
        }
        if (checkOutInput) {
          const next = new Date(checkInInput.value);
          next.setDate(next.getDate() + 1);
          checkOutInput.min = next.toISOString().split('T')[0];
        }
        updateSummary();
      });
    }
    if (checkOutInput) {
      checkOutInput.addEventListener('change', updateSummary);
    }

    updateSummary();

    /* ===== Валидация ===== */
    const showError = (field, msg) => {
      const input = form.querySelector(`[name="${field}"]`);
      const errEl = form.querySelector(`[data-error-for="${field}"]`);
      if (input) input.classList.add('form__input--invalid');
      if (errEl) errEl.textContent = msg;
    };

    const clearError = (field) => {
      const input = form.querySelector(`[name="${field}"]`);
      const errEl = form.querySelector(`[data-error-for="${field}"]`);
      if (input) input.classList.remove('form__input--invalid');
      if (errEl) errEl.textContent = '';
    };

    [nameInput, phoneInput].forEach((input) => {
      if (input) {
        input.addEventListener('input', () => clearError(input.name));
      }
    });

    /* Заменяем форму клоном, чтобы старые submit-слушатели не накапливались */
    const newForm = form.cloneNode(true);
    form.parentNode.replaceChild(newForm, form);

    /* Пере-получаем элементы после клонирования и заново навешиваем слушатели */
    bindFormSubmit(newForm, room);
  };

  const bindFormSubmit = (form, room) => {
    const checkInInput = form.querySelector('[name="checkIn"]');
    const checkOutInput = form.querySelector('[name="checkOut"]');
    const guestsInput = form.querySelector('[name="guests"]');
    const nameInput = form.querySelector('[name="name"]');
    const phoneInput = form.querySelector('[name="phone"]');
    const nightsEl = form.querySelector('[data-nights]');
    const totalEl = form.querySelector('[data-total]');
    const successEl = form.querySelector('[data-booking-success]');

    const updateSummary = () => {
      const nights = calculateNights(checkInInput.value, checkOutInput.value);
      const total = calculateTotal(nights, room.price);
      if (nightsEl) {
        nightsEl.textContent = nights > 0 ? `${nights} ${pluralizeNights(nights)}` : '—';
      }
      if (totalEl) totalEl.textContent = formatPrice(total) + ' ₽';
    };

    const pluralizeNights = (n) => {
      const mod10 = n % 10;
      const mod100 = n % 100;
      if (mod10 === 1 && mod100 !== 11) return 'ночь';
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'ночи';
      return 'ночей';
    };

    if (checkInInput) {
      checkInInput.addEventListener('change', () => {
        if (checkOutInput && checkInInput.value >= checkOutInput.value) {
          const next = new Date(checkInInput.value);
          next.setDate(next.getDate() + 1);
          checkOutInput.value = next.toISOString().split('T')[0];
        }
        updateSummary();
      });
    }
    if (checkOutInput) checkOutInput.addEventListener('change', updateSummary);

    updateSummary();

    const showError = (field, msg) => {
      const input = form.querySelector(`[name="${field}"]`);
      const errEl = form.querySelector(`[data-error-for="${field}"]`);
      if (input) input.classList.add('form__input--invalid');
      if (errEl) errEl.textContent = msg;
    };

    const clearError = (field) => {
      const input = form.querySelector(`[name="${field}"]`);
      const errEl = form.querySelector(`[data-error-for="${field}"]`);
      if (input) input.classList.remove('form__input--invalid');
      if (errEl) errEl.textContent = '';
    };

    [nameInput, phoneInput].forEach((input) => {
      if (input) input.addEventListener('input', () => clearError(input.name));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let isValid = true;
      const name = nameInput.value.trim();
      const phoneDigits = phoneInput.value.replace(/\D/g, '');
      const nights = calculateNights(checkInInput.value, checkOutInput.value);
      const guests = Number(guestsInput.value);

      if (name.length < 2) {
        showError('name', 'Имя должно содержать минимум 2 символа');
        isValid = false;
      }
      if (phoneDigits.length < 10) {
        showError('phone', 'Введите телефон (минимум 10 цифр)');
        isValid = false;
      }
      if (nights <= 0) {
        showError('checkOut', 'Дата выезда должна быть позже заезда');
        isValid = false;
      }
      if (!guests || guests < 1 || guests > room.capacity) {
        showError('guests', `Допустимо от 1 до ${room.capacity} гостей`);
        isValid = false;
      }

      if (!isValid) return;

      const booking = {
        roomId: room.id,
        roomTitle: room.title,
        checkIn: checkInInput.value,
        checkOut: checkOutInput.value,
        nights,
        guests,
        pricePerNight: room.price,
        total: calculateTotal(nights, room.price),
        name,
        phone: phoneInput.value.trim(),
        createdAt: new Date().toISOString()
      };

      storage.set(STORAGE_BOOKING, booking);

      if (successEl) {
        successEl.textContent = `Спасибо, ${name}! Заявка на «${room.title}» принята. Мы свяжемся с вами по телефону.`;
        successEl.classList.add('form__success--visible');
      }

      form.reset();

      /* Автозакрытие через 2.5 сек */
      setTimeout(() => {
        if (typeof window.__closeBookingModal === 'function') {
          window.__closeBookingModal();
        }
      }, 2500);
    });
  };
})();
