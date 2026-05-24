/**
 * Логика каталога номеров:
 * — fetch JSON
 * — рендер карточек
 * — фильтрация / сортировка
 * — счётчик
 * — избранное (localStorage)
 * — открытие модалки бронирования (через js/modal.js)
 */

(() => {
  "use strict";

  const STORAGE_FAV = "bd_favorites";

  /* ===== Состояние ===== */
  let allRooms = [];
  const filters = {
    category: "all",
    capacity: "all",
    available: false,
    sort: "default",
  };
  let favorites = storage.get(STORAGE_FAV, []);

  /* ===== DOM ===== */
  const grid = document.querySelector("[data-rooms-grid]");
  const counter = document.querySelector("[data-rooms-count]");
  const sortSelect = document.querySelector("[data-sort]");
  const resetBtn = document.querySelector("[data-reset-filters]");
  const filterInputs = document.querySelectorAll("[data-filter]");
  const isCatalogPage = Boolean(grid);
  const isHomePage = Boolean(document.querySelector("[data-home-rooms]"));

  /* ===== Создание HTML-карточки ===== */
  const createRoomCard = (room, index) => {
    const isFav = favorites.includes(room.id);
    const categoryLabel = ROOM_CATEGORIES[room.category] || room.category;
    const availableBadge = room.available
      ? `<span class="room-card__badge">${escapeHTML(categoryLabel)}</span>`
      : `<span class="room-card__badge room-card__badge--unavailable">Занято</span>`;

    const btn = room.available
      ? `<button type="button" class="room-card__btn" data-modal-open data-room-id="${room.id}">Забронировать</button>`
      : `<button type="button" class="room-card__btn" disabled>Недоступно</button>`;

    return `
      <article class="room-card" data-id="${room.id}" style="animation-delay:${Math.min(index * 80, 600)}ms">
        <div class="room-card__media">
          <img src="${escapeHTML(room.image)}" alt="${escapeHTML(room.title)}" loading="lazy"
            onerror="this.onerror=null;this.src='${PLACEHOLDER_IMG}';">
          ${availableBadge}
          <button type="button"
            class="room-card__fav ${isFav ? "room-card__fav--active" : ""}"
            data-fav="${room.id}"
            aria-label="Добавить в избранное"
            aria-pressed="${isFav}">${ICONS.heart}</button>
        </div>
        <div class="room-card__body">
          <h3 class="room-card__title">${escapeHTML(room.title)}</h3>
          <div class="room-card__meta">
            <span>${ICONS.user} до ${room.capacity} чел.</span>
            <span>${ICONS.tag} ${escapeHTML(categoryLabel)}</span>
          </div>
          <p class="room-card__desc">${escapeHTML(room.description)}</p>
          <div class="room-card__footer">
            <div class="room-card__price">${formatPrice(room.price)} ₽ <span>/ ночь</span></div>
            ${btn}
          </div>
        </div>
      </article>
    `;
  };

  /* ===== Рендер списка ===== */
  const renderRooms = (rooms) => {
    if (!grid) return;

    if (rooms.length === 0) {
      grid.innerHTML = `
        <div class="catalog__empty">
          <h3>Ничего не найдено</h3>
          <p>Попробуйте изменить параметры фильтра.</p>
        </div>`;
    } else {
      grid.innerHTML = rooms.map((room, i) => createRoomCard(room, i)).join("");
    }

    if (counter) {
      counter.innerHTML = `Найдено: <strong>${rooms.length}</strong> ${pluralize(rooms.length, ["номер", "номера", "номеров"])}`;
    }
  };

  /* ===== Склонение ===== */
  const pluralize = (n, forms) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20))
      return forms[1];
    return forms[2];
  };

  /* ===== Применение фильтров ===== */
  const applyFilters = () => {
    let result = [...allRooms];

    if (filters.category !== "all") {
      result = result.filter((r) => r.category === filters.category);
    }

    if (filters.capacity !== "all") {
      const cap = Number(filters.capacity);
      result = result.filter((r) => r.capacity === cap);
    }

    if (filters.available) {
      result = result.filter((r) => r.available);
    }

    if (filters.sort === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (filters.sort === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    }

    renderRooms(result);
  };

  /* ===== Избранное ===== */
  const toggleFavorite = (id) => {
    const numId = Number(id);
    if (favorites.includes(numId)) {
      favorites = favorites.filter((f) => f !== numId);
    } else {
      favorites.push(numId);
    }
    storage.set(STORAGE_FAV, favorites);
  };

  /* ===== Загрузка JSON ===== */
  const loadRooms = async () => {
    try {
      const response = await fetch("data/rooms.json");
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      allRooms = Array.isArray(data) ? data : [];

      /* делаем данные доступными для модалки */
      window.__rooms = allRooms;

      if (isCatalogPage) {
        applyFilters();
      }

      if (isHomePage) {
        renderHomePreview();
      }
    } catch (err) {
      if (grid) {
        grid.innerHTML = `
          <div class="catalog__empty">
            <h3>Не удалось загрузить номера</h3>
            <p>Откройте сайт через локальный сервер (например, Live Server в VS Code).</p>
          </div>`;
      }
    }
  };

  /* ===== Рендер 3 номеров на главной ===== */
  const renderHomePreview = () => {
    const homeGrid = document.querySelector("[data-home-rooms]");
    if (!homeGrid) return;
    const preview = allRooms.filter((r) => r.available).slice(0, 2);
    homeGrid.innerHTML = preview
      .map((room, i) => createRoomCard(room, i))
      .join("");
  };

  /* ===== События ===== */
  filterInputs.forEach((input) => {
    input.addEventListener("change", () => {
      const type = input.dataset.filter;
      if (type === "available") {
        filters.available = input.checked;
      } else {
        filters[type] = input.value;
      }
      applyFilters();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      filters.sort = sortSelect.value;
      applyFilters();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      filters.category = "all";
      filters.capacity = "all";
      filters.available = false;
      filters.sort = "default";

      document.querySelectorAll('[data-filter="category"]').forEach((r) => {
        r.checked = r.value === "all";
      });
      document.querySelectorAll('[data-filter="capacity"]').forEach((r) => {
        r.checked = r.value === "all";
      });
      const availInput = document.querySelector('[data-filter="available"]');
      if (availInput) availInput.checked = false;
      if (sortSelect) sortSelect.value = "default";

      applyFilters();
    });
  }

  /* Делегирование клика по избранному */
  document.addEventListener("click", (e) => {
    const favBtn = e.target.closest("[data-fav]");
    if (!favBtn) return;
    e.preventDefault();
    const id = Number(favBtn.dataset.fav);
    toggleFavorite(id);
    favBtn.classList.toggle("room-card__fav--active");
    favBtn.setAttribute(
      "aria-pressed",
      favBtn.classList.contains("room-card__fav--active"),
    );
  });

  /* ===== Запуск ===== */
  if (isCatalogPage || isHomePage) {
    loadRooms();
  }
})();
