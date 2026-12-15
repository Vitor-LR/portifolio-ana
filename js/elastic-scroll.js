/* ============================================================
   Overscroll elástico (rubber-band) — DISCRETO e SEM VÃO.
   Ao chegar ao topo/fim e continuar puxando, o conteúdo estica
   um pouco e volta com mola.

   O que se move: o <main> inteiro e o conteúdo do rodapé.
   O que NÃO deixa vão aparecer (ver "overscroll" no style.css):
   - topo: o hero se estende alguns px acima da página; ao puxar
     para baixo, é o próprio fundo dele que aparece;
   - fim: a foto do rodapé fica parada e se estende por baixo da
     seção de contato; ao puxar para cima, é ela que aparece.
   Por isso o deslocamento máximo (MAX) tem de ser menor que a
   variável --overscroll do CSS.

   Entradas: roda do mouse/trackpad nas duas pontas; toque apenas
   no fim da página (no topo, o celular usa "puxar para atualizar").

   A navbar flutuante fica de fora. Em repouso, o transform e o
   will-change são removidos por completo.
   Desligado em prefers-reduced-motion.
   ============================================================ */
(function () {
    'use strict';

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var main = document.querySelector('main');
    var footer = document.querySelector('.footer');
    if (!main || !footer) return;

    // main + filhos do rodapé (o rodapé em si fica parado: é ele que cobre o vão)
    var targets = [main].concat(Array.prototype.slice.call(footer.children));

    var MAX = 26;          // deslocamento máximo (px) — menor que --overscroll (30px)
    var EASE = 0.16;
    var SPRING = 0.86;

    var target = 0, rendered = 0, holding = false, ticking = false;

    function clamp(v) { return v < -MAX ? -MAX : (v > MAX ? MAX : v); }
    function atTop() { return window.scrollY <= 0; }
    function atBottom() {
        return Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 1;
    }
    // com um popup aberto a página fica travada: nada de elástico por trás dele
    function locked() { return document.documentElement.classList.contains('is-locked'); }

    function apply(v) {
        var t = 'translate3d(0,' + v.toFixed(2) + 'px,0)';
        for (var i = 0; i < targets.length; i++) targets[i].style.transform = t;
    }
    function settle() {
        rendered = 0; target = 0; ticking = false;
        for (var i = 0; i < targets.length; i++) {
            targets[i].style.transform = '';
            targets[i].style.willChange = '';
        }
    }

    function loop() {
        if (!holding) target *= SPRING;
        rendered += (target - rendered) * EASE;
        if (!holding && Math.abs(target) < 0.25 && Math.abs(rendered) < 0.25) { settle(); return; }
        apply(rendered);
        requestAnimationFrame(loop);
    }
    function start() {
        if (ticking) return;
        ticking = true;
        for (var i = 0; i < targets.length; i++) targets[i].style.willChange = 'transform';
        requestAnimationFrame(loop);
    }

    window.addEventListener('wheel', function (e) {
        if (locked()) return;
        var dy = e.deltaY;
        var pulling = (atTop() && dy < 0) || (atBottom() && dy > 0);
        if (!pulling) return;
        var resist = 1 - Math.min(Math.abs(target) / MAX, 1);
        target = clamp(target + (-dy * 0.07 * resist));
        start();
    }, { passive: true });

    // Toque: só no FIM da página. No topo, o gesto de puxar para baixo fica com o
    // navegador ("puxar para atualizar" do celular) — o elástico não disputa com ele.
    var startY = 0;
    window.addEventListener('touchstart', function (e) { startY = e.touches[0].clientY; }, { passive: true });
    window.addEventListener('touchmove', function (e) {
        if (locked()) return;
        var dy = e.touches[0].clientY - startY;
        if (atBottom() && dy < 0) {
            holding = true;
            var resist = 1 - Math.min(Math.abs(dy) / 600, 0.8);
            target = clamp(dy * 0.14 * resist);
            start();
        } else if (holding) { holding = false; }
    }, { passive: true });
    window.addEventListener('touchend', function () { if (holding) { holding = false; start(); } }, { passive: true });
})();
