'use strict';

(() => {
    // ===== НАСТРОЙКИ =====
    const API_URL = 'https://jsonplaceholder.typicode.com/posts';
    const PAGE_SIZE = 10;
    const SCROLL_THRESHOLD = 200;
    const SEARCH_DEBOUNCE_MS = 300;
    const TOTAL_POSTS = 100;

    const postsContainer   = document.getElementById('postsContainer');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const errorMessage     = document.getElementById('errorMessage');
    const endMessage       = document.getElementById('endMessage');
    const searchInput      = document.getElementById('searchInput');
    const searchInfo       = document.getElementById('searchInfo');

    // ===== СОСТОЯНИЕ =====
    const state = {
        posts: [],
        searchQuery: '',
        nextStart: 0,
        isLoading: false,
        hasMore: true,
        allLoaded: false,
    };

    let searchDebounceTimer = null;

    // ===== ЗАГРУЗКА =====
    async function loadMorePosts() {
        if (state.isLoading || !state.hasMore) return;

        state.isLoading = true;
        showLoading(true);
        hideError();

        try {
            // _start/_limit — пагинация jsonplaceholder
            const url = `${API_URL}?_start=${state.nextStart}&_limit=${PAGE_SIZE}`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`Сервер ответил статусом ${response.status}`);
            }

            const newPosts = await response.json();

            if (!Array.isArray(newPosts)) {
                throw new Error('Некорректный формат ответа сервера');
            }

            if (newPosts.length < PAGE_SIZE) {
                state.hasMore = false;
            }

            state.posts.push(...newPosts);
            state.nextStart += newPosts.length;

            if (state.nextStart >= TOTAL_POSTS) {
                state.hasMore = false;
                state.allLoaded = true;
            }

            render();

            if (!state.hasMore) {
                endMessage.classList.remove('hidden');
            }
        } catch (err) {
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

    // ===== ФИЛЬТРАЦИЯ И РЕНДЕР =====
    function getFilteredPosts() {
        if (!state.searchQuery) return state.posts;
        return state.posts.filter(post =>
            post.title.toLowerCase().includes(state.searchQuery)
        );
    }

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

    // ===== СОБЫТИЯ =====
    function handleScroll() {
        if (state.isLoading || !state.hasMore) return;

        const scrollBottom = window.innerHeight + window.scrollY;
        const documentHeight = document.documentElement.scrollHeight;

        if (documentHeight - scrollBottom < SCROLL_THRESHOLD) {
            loadMorePosts();
        }
    }

    // Дебаунс 300 мс: фильтр применяется после паузы в наборе, без новых fetch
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

    // ===== UI-ХЕЛПЕРЫ =====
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

    // ===== СТАРТ =====
    function init() {
        loadMorePosts();
        window.addEventListener('scroll', handleScroll, { passive: true });
        searchInput.addEventListener('input', handleSearchInput);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();