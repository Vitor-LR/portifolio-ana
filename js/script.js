/* ============================================================
   ANA FRAES — script principal (home + páginas de serviço)
     1. Navbar: estado "rolado" e menu mobile
     2. Scroll-spy: marca no menu a seção visível
     3. Busca: procura nos textos da página e rola até o trecho
     4. Animações de entrada ao rolar (IntersectionObserver)
     5. Utilidades: ano do rodapé
   Sem dependências. Cada bloco é independente: se o elemento não
   existir na página, o bloco simplesmente não roda.
   ============================================================ */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- 1. NAVBAR ---------- */

    var header = document.querySelector('.site-header');
    var navbar = document.querySelector('.navbar');
    var toggle = document.querySelector('.navbar__toggle');
    var links = document.querySelector('.navbar__links');

    // Marca no <html> quando a página saiu do topo. O CSS usa isso para liberar o
    // "puxar para atualizar" do celular só no topo (ver overscroll-behavior).
    var root = document.documentElement;
    var setPastTop = function () {
        root.classList.toggle('is-past-top', window.scrollY > 2);
    };
    setPastTop();
    window.addEventListener('scroll', setPastTop, { passive: true });

    // A barra encosta mais no topo e ganha sombra depois que a página rola
    if (header) {
        var setScrolled = function () {
            header.classList.toggle('is-scrolled', window.scrollY > 24);
        };
        setScrolled();
        window.addEventListener('scroll', setScrolled, { passive: true });
    }

    function closeMenu() {
        if (!navbar || !toggle) return;
        navbar.classList.remove('is-menu-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir menu');
    }

    if (navbar && toggle && links) {
        toggle.addEventListener('click', function () {
            var open = navbar.classList.toggle('is-menu-open');
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
            if (open) closeSearch();
        });

        // Fecha ao escolher um link, clicar fora, apertar Esc ou voltar ao desktop
        links.addEventListener('click', function (e) {
            if (e.target.closest('a')) closeMenu();
        });
        document.addEventListener('click', function (e) {
            if (!e.target.closest('.navbar')) closeMenu();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && navbar.classList.contains('is-menu-open')) {
                closeMenu();
                toggle.focus();
            }
        });
        window.matchMedia('(min-width: 901px)').addEventListener('change', closeMenu);
    }

    /* ---------- 2. SCROLL-SPY ---------- */

    (function scrollSpy() {
        if (!links || !('IntersectionObserver' in window)) return;

        var map = {};   // id da seção -> link do menu
        links.querySelectorAll('a[href^="#"]').forEach(function (a) {
            map[a.getAttribute('href').slice(1)] = a;
        });

        var sections = Object.keys(map)
            .map(function (id) { return document.getElementById(id); })
            .filter(Boolean);
        if (!sections.length) return;

        // Uma "linha" no meio da tela decide a seção atual: só uma cruza por vez,
        // então o destaque não pisca entre duas seções vizinhas.
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                Object.keys(map).forEach(function (id) {
                    var active = id === entry.target.id;
                    map[id].classList.toggle('is-active', active);
                    if (active) map[id].setAttribute('aria-current', 'true');
                    else map[id].removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-50% 0px -50% 0px' });

        // Seções sem link (ex.: experiência) também entram, para limpar o destaque
        document.querySelectorAll('main > section[id]').forEach(function (s) {
            observer.observe(s);
        });
    })();

    /* ---------- 3. BUSCA ---------- */

    var searchInput = document.getElementById('busca');
    var searchBox = document.getElementById('busca-resultados');
    var searchIndex = [];
    var searchActive = -1;   // item destacado pelas setas do teclado

    // minúsculas e sem acento, mantendo o mesmo nº de caracteres do original
    // (o "ı" sem pingo do título "Sobre mım" conta como "i")
    function normalize(text) {
        return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0131/g, 'i');
    }

    function closeSearch() {
        if (!searchBox || !searchInput) return;
        searchBox.hidden = true;
        searchBox.textContent = '';
        searchActive = -1;
        searchInput.setAttribute('aria-expanded', 'false');
        searchInput.removeAttribute('aria-activedescendant');
    }

    function goToResult(item) {
        closeSearch();
        searchInput.value = '';
        searchInput.blur();

        var el = item.element;
        // se o trecho ainda não foi revelado pela animação de entrada, revela já
        var hidden = el.closest('.reveal');
        if (hidden) hidden.classList.add('is-visible');

        el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        el.classList.remove('search-hit');
        void el.offsetWidth;   // reinicia a animação se o mesmo trecho for escolhido de novo
        el.classList.add('search-hit');
        el.addEventListener('animationend', function () {
            el.classList.remove('search-hit');
        }, { once: true });
    }

    // Monta o trecho exibido: ~40 caracteres de contexto de cada lado, termo em <mark>
    function buildSnippet(text, start, length) {
        var from = Math.max(0, start - 40);
        var to = Math.min(text.length, start + length + 40);
        var span = document.createElement('span');
        span.className = 'search-item__text';
        span.append(
            (from > 0 ? '…' : '') + text.slice(from, start),
            Object.assign(document.createElement('mark'), { textContent: text.slice(start, start + length) }),
            text.slice(start + length, to) + (to < text.length ? '…' : '')
        );
        return span;
    }

    function setActive(index) {
        var items = searchBox.querySelectorAll('.search-item');
        if (!items.length) return;
        searchActive = (index + items.length) % items.length;
        items.forEach(function (el, i) {
            var on = i === searchActive;
            el.classList.toggle('is-active', on);
            el.setAttribute('aria-selected', String(on));
        });
        searchInput.setAttribute('aria-activedescendant', items[searchActive].id);
        items[searchActive].scrollIntoView({ block: 'nearest' });
    }

    function runSearch() {
        var query = normalize(searchInput.value.trim());
        searchBox.textContent = '';
        searchActive = -1;
        searchInput.removeAttribute('aria-activedescendant');

        if (query.length < 2) { closeSearch(); return; }

        var results = [];
        for (var i = 0; i < searchIndex.length && results.length < 6; i++) {
            var pos = searchIndex[i].norm.indexOf(query);
            if (pos !== -1) results.push({ item: searchIndex[i], pos: pos });
        }

        if (!results.length) {
            var empty = document.createElement('p');
            empty.className = 'search-empty';
            empty.textContent = 'Nada encontrado para “' + searchInput.value.trim() + '”.';
            searchBox.appendChild(empty);
        }

        results.forEach(function (r, n) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'search-item';
            btn.id = 'busca-item-' + n;
            btn.setAttribute('role', 'option');
            btn.setAttribute('aria-selected', 'false');
            btn.tabIndex = -1;

            var section = document.createElement('span');
            section.className = 'search-item__section';
            section.textContent = r.item.section;

            btn.append(section, buildSnippet(r.item.text, r.pos, query.length));
            btn.addEventListener('click', function () { goToResult(r.item); });
            searchBox.appendChild(btn);
        });

        searchBox.hidden = false;
        searchInput.setAttribute('aria-expanded', 'true');
        closeMenu();
    }

    if (searchInput && searchBox) {
        // Índice: títulos e parágrafos do conteúdo (o formulário fica de fora)
        document.querySelectorAll('main h1, main h2, main h3, main p').forEach(function (el) {
            if (el.closest('.window')) return;
            var text = el.textContent.replace(/\s+/g, ' ').trim();
            if (text.length < 2) return;
            var section = el.closest('section');
            searchIndex.push({
                element: el,
                text: text,
                norm: normalize(text),
                section: (section && section.dataset.titulo) || 'Página'
            });
        });

        searchInput.addEventListener('input', runSearch);
        searchInput.addEventListener('focus', function () {
            if (searchInput.value.trim().length >= 2) runSearch();
        });

        searchInput.addEventListener('keydown', function (e) {
            var items = searchBox.querySelectorAll('.search-item');
            if (e.key === 'ArrowDown' && items.length) {
                e.preventDefault();
                setActive(searchActive + 1);
            } else if (e.key === 'ArrowUp' && items.length) {
                e.preventDefault();
                setActive(searchActive - 1);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                // Enter vai ao item destacado; sem destaque, ao primeiro resultado
                var chosen = items[searchActive < 0 ? 0 : searchActive];
                if (chosen) chosen.click();
            } else if (e.key === 'Escape') {
                closeSearch();
            }
        });

        document.addEventListener('click', function (e) {
            if (!e.target.closest('.navbar__search')) closeSearch();
        });
    }

    /* ---------- 4. ANIMAÇÕES DE ENTRADA ---------- */

    (function reveal() {
        var selector = [
            '.sobre__title', '.sobre__foto', '.sobre__content p',
            '.services__title', '.service-card',
            '.authority h2', '.authority__item',
            '.contact__intro h2', '.contact__newsletter', '.window',
            '.footer__container',
            '.servico__imagem', '.servico__texto'
        ].join(', ');

        var items = Array.prototype.slice.call(document.querySelectorAll(selector));
        // Sem animação: nada é escondido, o conteúdo aparece direto
        if (!items.length || reduceMotion || !('IntersectionObserver' in window)) return;

        items.forEach(function (el) { el.classList.add('reveal'); });

        var BASE = 0.1;     // respiro antes de começar a aparecer (s)
        var STEP = 0.14;    // intervalo entre itens que entram juntos (s)
        var LONGEST = 1.3;  // maior duração da transição no CSS (s)

        // Depois de revelado, o elemento larga as classes: assim os hovers
        // voltam a usar as próprias transições (sem o atraso da entrada).
        function show(el, delay) {
            el.style.setProperty('--reveal-delay', delay + 's');
            el.classList.add('is-visible');
            setTimeout(function () {
                el.classList.remove('reveal', 'is-visible');
                el.style.removeProperty('--reveal-delay');
            }, (delay + LONGEST + 0.1) * 1000);
        }

        var observer = new IntersectionObserver(function (entries) {
            // Entram os que chegaram à tela — e também o que já ficou para cima
            // (ex.: a pessoa pulou direto para #contato pelo menu).
            var batch = entries.filter(function (entry) {
                return entry.isIntersecting || entry.boundingClientRect.bottom < 0;
            });

            // Quem entrou junto aparece em sequência, de cima para baixo e da
            // esquerda para a direita; quem entra sozinho só espera o respiro.
            batch.sort(function (a, b) {
                return (a.boundingClientRect.top - b.boundingClientRect.top) ||
                    (a.boundingClientRect.left - b.boundingClientRect.left);
            });

            var order = 0;
            batch.forEach(function (entry) {
                var above = !entry.isIntersecting;
                show(entry.target, above ? 0 : BASE + (order++) * STEP);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

        items.forEach(function (el) { observer.observe(el); });
    })();

    /* ---------- 5. UTILIDADES ---------- */

    // Ano do rodapé sempre atual
    document.querySelectorAll('[data-ano]').forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });
})();
