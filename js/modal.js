/**
 * Модальное окно бронирования.
 * Открывается по data-modal-open + data-room-id.
 * Закрывается: × | Esc | клик по оверлею.
 */

(() => {
  'use strict';

  const modal = document.querySelector('[data-modal]');
  if (!modal) return;

  const dialog = modal.querySelector('[data-modal-dialog]');
  const overlay = modal.querySelector('[data-modal-overlay]');
  const closeBtn = modal.querySelector('[data-modal-close]');
  const body = document.body;

  let currentRoom = null;

  /* ===== Открытие / закрытие ===== */
  const openModal = (room) => {
    currentRoom = room;
    fillModal(room);
    modal.classList.add('modal--open');
    modal.setAttribute('aria-hidden', 'false');
    body.classList.add('no-scroll');

    /* focus на кнопку закрытия для доступности */
    setTimeout(() => closeBtn && closeBtn.focus(), 50);
  };

  const closeModal = () => {
    modal.classList.remove('modal--open');
    modal.setAttribute('aria-hidden', 'true');
    body.classList.remove('no-scroll');
    currentRoom = null;
  };

  /* ===== Заполнение содержимым ===== */
  const fillModal = (room) => {
    const img = modal.querySelector('[data-modal-img]');
    const title = modal.querySelector('[data-modal-title]');
    const meta = modal.querySelector('[data-modal-meta]');
    const desc = modal.querySelector('[data-modal-desc]');
    const amenities = modal.querySelector('[data-modal-amenities]');
    const priceInfo = modal.querySelector('[data-modal-price]');

    if (img) {
      img.src = room.image;
      img.alt = room.title;
      img.onerror = function () {
        this.onerror = null;
        this.src = PLACEHOLDER_IMG;
      };
    }
    if (title) title.textContent = room.title;
    if (meta) {
      meta.innerHTML = `
        <span>${ROOM_CATEGORIES[room.category] || room.category}</span>
        <span>До ${room.capacity} гостей</span>
        <span>${formatPrice(room.price)} ₽ / ночь</span>`;
    }
    if (desc) desc.textContent = room.description;
    if (amenities) {
      amenities.innerHTML = room.amenities
        .map((a) => `<span class="modal__amenity">${escapeHTML(a)}</span>`)
        .join('');
    }
    if (priceInfo) priceInfo.dataset.price = room.price;

    /* инициализация секции бронирования */
    if (typeof window.initBooking === 'function') {
      window.initBooking(room);
    }
  };

  /* ===== Слушатели открытия ===== */
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-modal-open]');
    if (!trigger) return;
    e.preventDefault();
    const id = Number(trigger.dataset.roomId);
    const room = (window.__rooms || []).find((r) => r.id === id);
    if (room) openModal(room);
  });

  /* ===== Закрытие: кнопка × ===== */
  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  /* ===== Закрытие: клик по оверлею ===== */
  if (overlay) {
    overlay.addEventListener('click', closeModal);
  }

  /* ===== Закрытие: Esc ===== */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('modal--open')) {
      closeModal();
    }
  });

  /* Экспортируем для возможного внешнего использования */
  window.__closeBookingModal = closeModal;
})();
