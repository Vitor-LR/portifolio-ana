/* ============================================================
   FORMULÁRIO DE CONTATO — popup "não sou um robô" + envio AJAX
   Fluxo:
     1. A pessoa preenche e clica em ENVIAR  → abre o popup.
     2. Marca "Não sou um robô" e confirma   → a mensagem é enviada
        por AJAX (Web3Forms), sem sair da página.
     3. Deu certo → o próprio popup mostra o agradecimento e o
        formulário já fica limpo; "Voltar" fecha o popup.

   Anti-spam (em camadas):
   - nada é enviado sem marcar a caixa do popup;
   - o endereço de envio e a chave do Web3Forms NÃO ficam no HTML
     do formulário: só entram no envio feito por este script, então
     robôs que apenas leem o HTML e disparam o <form> não acham destino;
   - campo honeypot "botcheck" (invisível para pessoas).

   Para trocar o e-mail que recebe as mensagens: gere uma chave nova
   em web3forms.com e substitua ACCESS_KEY abaixo.
   ============================================================ */
(function () {
    'use strict';

    var ENDPOINT = 'https://api.web3forms.com/submit';
    var ACCESS_KEY = '08399bc3-6f5b-477c-ab38-59442c206fb1';

    var form = document.getElementById('form-contato');
    var modal = document.getElementById('modal-contato');
    if (!form || !modal) return;

    var phone = document.getElementById('contato-celular');
    var robot = document.getElementById('modal-robo');
    var sendBtn = document.getElementById('modal-enviar');
    var backBtn = document.getElementById('modal-voltar');
    var errorEl = modal.querySelector('.modal__error');
    var panels = modal.querySelectorAll('[data-painel]');
    var sending = false;

    /* ----- máscara do celular: (31) 91234-5678 ----- */
    function maskBR(value) {
        var d = value.replace(/\D/g, '').slice(0, 11);   // só dígitos, máx. 11
        if (!d) return '';
        if (d.length <= 2) return '(' + d;
        if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
        if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
        return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    }

    if (phone) {
        phone.addEventListener('input', function () {
            // Números internacionais (começam com +) ficam como a pessoa digitou
            if (phone.value.trim().charAt(0) === '+') return;
            var atEnd = phone.selectionStart === phone.value.length;
            phone.value = maskBR(phone.value);
            if (atEnd) {
                try { phone.setSelectionRange(phone.value.length, phone.value.length); } catch (e) { }
            }
        });
    }

    /* ----- popup ----- */

    // Mostra um dos painéis ("confirmar" ou "sucesso") e aponta o título dele
    function showPanel(name) {
        panels.forEach(function (panel) {
            var on = panel.getAttribute('data-painel') === name;
            panel.hidden = !on;
            if (on) modal.setAttribute('aria-labelledby', panel.querySelector('h2').id);
        });
    }

    function showError(message) {
        errorEl.textContent = message;
        errorEl.hidden = !message;
    }

    function setSending(on) {
        sending = on;
        sendBtn.disabled = on || !robot.checked;
        sendBtn.textContent = on ? 'ENVIANDO…' : 'ENVIAR MENSAGEM';
    }

    function openModal() {
        showPanel('confirmar');
        showError('');
        robot.checked = false;
        setSending(false);
        document.documentElement.classList.add('is-locked');   // trava a rolagem da página
        if (typeof modal.showModal === 'function') modal.showModal();
        else modal.setAttribute('open', '');                    // navegadores antigos
        robot.focus();
    }

    function closeModal() {
        if (sending) return;   // não fecha no meio do envio
        if (typeof modal.close === 'function') modal.close();
        else { modal.removeAttribute('open'); onClosed(); }
    }

    function onClosed() {
        document.documentElement.classList.remove('is-locked');
    }

    // O envio do formulário só abre o popup (a validação nativa dos campos
    // obrigatórios e do e-mail já aconteceu antes deste evento disparar).
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        openModal();
    });

    robot.addEventListener('change', function () {
        sendBtn.disabled = sending || !robot.checked;
    });

    modal.querySelectorAll('[data-modal-close]').forEach(function (el) {
        el.addEventListener('click', closeModal);
    });

    // clique fora da janela (no fundo escurecido) também fecha
    modal.addEventListener('click', function (e) {
        if (e.target === modal) closeModal();
    });

    // Esc: o <dialog> fecha sozinho — exceto durante o envio
    modal.addEventListener('cancel', function (e) {
        if (sending) e.preventDefault();
    });

    modal.addEventListener('close', onClosed);

    /* ----- envio ----- */
    sendBtn.addEventListener('click', function () {
        if (!robot.checked || sending) return;

        showError('');
        setSending(true);

        var data = new FormData(form);
        data.append('access_key', ACCESS_KEY);
        data.append('subject', 'Novo contato pelo site anafraes.com.br');
        data.append('from_name', 'Site Ana Fraes');

        fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Accept': 'application/json' },
            body: data
        })
            .then(function (response) {
                return response.json().catch(function () { return {}; });
            })
            .then(function (result) {
                if (!result || result.success !== true) {
                    throw new Error((result && result.message) || 'Falha no envio');
                }
                setSending(false);
                form.reset();            // formulário limpo para uma próxima mensagem
                showPanel('sucesso');
                backBtn.focus();
            })
            .catch(function () {
                setSending(false);
                showError('Não foi possível enviar agora. Tente novamente em instantes.');
            });
    });
})();
