'use strict';

/* ============================================================
   Лабораторная работа №7. Лента постов с бесконечным скроллом
   - fetch + async/await
   - try/catch вокруг каждого запроса
   - общий массив постов + рендер/фильтрация из него
   - дебаунс поиска ~300 мс
   - индикатор загрузки, обработка ошибок, «Больше постов нет»
   ============================================================ */

(() => {
    // ---------- Константы ----------
    const API_URL = 'https://jsonplaceholder.typicode.com/posts';
    const PAGE_SIZE = 10;                 // сколько постов грузим за раз
    const SCROLL_THRESHOLD = 200;         // px до конца страницы → подгрузка
    const SEARCH_DEBOUNCE_MS = 300;       // задержка дебаунса поиска
    const TOTAL_POSTS = 100;              // всего постов в API

    // ---------- DOM ----------
    const postsContainer   = document.getElementById('postsContainer');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const errorMessage     = document.getElementById('errorMessage');
    const endMessage       = document.getElementById('endMessage');
    const searchInput      = document.getElementById('searchInput');
    const searchInfo       = document.getElementById('searchInfo');

    // ---------- Состояние ----------
    const state = {
        posts: [],            // все загруженные посты (общий массив)
        searchQuery: '',      // текущая поисковая строка (нижний регистр)
        nextStart: 0,         // с какого индекса грузить следующую порцию
        isLoading: false,     // идёт ли сейчас загрузка
        hasMore: true,        // остались ли ещё посты на сервере
        allLoaded: false,     // все 100 постов загружены
    };

    let searchDebounceTimer = null;

    // ============================================================
    //  ЗАГРУЗКА ДАННЫХ
    // ============================================================

    /**
     * Загружает очередную порцию постов через fetch.
     * Каждый запрос обёрнут в try/catch.
     */
    async function loadMorePosts() {
        if (state.isLoading || !state.hasMore) return;

        state.isLoading = true;
        showLoading(true);
        hideError();

        try {
            // jsonplaceholder поддерживает _start и _limit
            const url = `${API_URL}?_start=${state.nextStart}&_limit=${PAGE_SIZE}`;
            const response = await fetch(url);

            // Проверка response.ok — обязательна
            if (!response.ok) {
                throw new Error(`Сервер ответил статусом ${response.status}`);
            }

            const newPosts = await response.json();

            if (!Array.isArray(newPosts)) {
                throw new Error('Некорректный формат ответа сервера');
            }

            // Если пришло меньше PAGE_SIZE — значит постов больше нет
            if (newPosts.length < PAGE_SIZE) {
                state.hasMore = false;
            }

            // Добавляем в общий массив
            state.posts.push(...newPosts);
            state.nextStart += newPosts.length;

            // Если достигли 100 — всё загружено
            if (state.nextStart >= TOTAL_POSTS) {
                state.hasMore = false;
                state.allLoaded = true;
            }

            // Перерисовываем (с учётом текущего фильтра)
            render();

            // Показываем «Больше постов нет», если всё загружено
            if (!state.hasMore) {
                endMessage.classList.remove('hidden');
            }
        } catch (err) {
            // Понятное сообщение пользователю (не молчаливый сбой)
            console.error('Ошибка загрузки постов:', err);
            showError(
                'Не удалось загрузить посты. Проверьте подключение к интернету ' +
                'и попробуйте прокрутить страницу ещё раз.'
            );
        } finally {
            state.isLoading = false;
            showLoading(false);
        }
    }

    // ============================================================
    //  РЕНДЕР И ФИЛЬТРАЦИЯ
    // ============================================================

    /**
     * Возвращает отфильтрованные посты по текущему поисковому запросу.
     * Фильтрация — только по уже загруженным данным на клиенте.
     */
    function getFilteredPosts() {
        if (!state.searchQuery) return state.posts;
        return state.posts.filter(post =>
            post.title.toLowerCase().includes(state.searchQuery)
        );
    }

    /**
     * Полная перерисовка списка на основе state.posts + фильтра.
     */
    function render() {
        const filtered = getFilteredPosts();

        postsContainer.innerHTML = '';

        if (filtered.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'end-message';
            empty.textContent = state.searchQuery
                ? 'По вашему запросу ничего не найдено'
                : 'Постов пока нет';
            postsContainer.appendChild(empty);
            updateSearchInfo(0);
            return;
        }

        const fragment = document.createDocumentFragment();
        filtered.forEach(post => {
            fragment.appendChild(createPostCard(post));
        });
        postsContainer.appendChild(fragment);

        updateSearchInfo(filtered.length);
    }

    /**
     * Создаёт DOM-элемент карточки поста.
     */
    function createPostCard(post) {
        const card = document.createElement('article');
        card.className = 'post-card';

        const title = document.createElement('h2');
        title.className = 'post-card__title';
        title.textContent = post.title;

        const body = document.createElement('p');
        body.className = 'post-card__body';
        body.textContent = post.body;

        const meta = document.createElement('p');
        meta.className = 'post-card__meta';
        meta.textContent = `Автор: userId ${post.userId} · Пост #${post.id}`;

        card.append(title, body, meta);
        return card;
    }

    function updateSearchInfo(count) {
        if (!state.searchQuery) {
            searchInfo.textContent = '';
            return;
        }
        searchInfo.textContent = `Найдено: ${count} из ${state.posts.length}`;
    }

    // ============================================================
    //  БЕСКОНЕЧНЫЙ СКРОЛЛ
    // ============================================================

    /**
     * Проверяет, близко ли пользователь к концу страницы,
     * и при необходимости запускает подгрузку.
     */
    function handleScroll() {
        // Не грузим, если поиск активен (фильтр по загруженным данным)
        // — хотя можно и грузить; оставим загрузку, чтобы поиск охватывал больше.
        if (state.isLoading || !state.hasMore) return;

        const scrollBottom =
            window.innerHeight + window.scrollY;
        const documentHeight = document.documentElement.scrollHeight;

        if (documentHeight - scrollBottom < SCROLL_THRESHOLD) {
            loadMorePosts();
        }
    }

    // ============================================================
    //  ДЕБАУНС ПОИСКА
    // ============================================================

    /**
     * Дебаунс: применяет фильтр через SEARCH_DEBOUNCE_MS после
     * последнего ввода. Новых запросов к серверу НЕ делает.
     */
    function handleSearchInput(event) {
        const value = event.target.value;

        if (searchDebounceTimer) {
            clearTimeout(searchDebounceTimer);
        }

        searchDebounceTimer = setTimeout(() => {
            state.searchQuery = value.trim().toLowerCase();
            render();
        }, SEARCH_DEBOUNCE_MS);
    }

    // ============================================================
    //  ВСПОМОГАТЕЛЬНЫЕ UI-ФУНКЦИИ
    // ============================================================

    function showLoading(show) {
        loadingIndicator.classList.toggle('hidden', !show);
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
    }

    function hideError() {
        errorMessage.classList.add('hidden');
        errorMessage.textContent = '';
    }

    // ============================================================
    //  ИНИЦИАЛИЗАЦИЯ
    // ============================================================

    function init() {
        // Первая порция постов
        loadMorePosts();

        // Бесконечный скролл
        window.addEventListener('scroll', handleScroll, { passive: true });

        // Поиск с дебаунсом
        searchInput.addEventListener('input', handleSearchInput);
    }

    // Запуск после загрузки DOM (скрипт подключён с defer, но на всякий случай)
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();