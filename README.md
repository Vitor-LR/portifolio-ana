# Ana Fraes — branding & estratégia

Site de portfólio da **Ana Fraes** (Social Media e estratégia de conteúdo):
apresentação, serviços, experiência e contato, com uma página de detalhe para
cada serviço.

**Stack: HTML5 + CSS3 + JavaScript puro — sem frameworks, sem dependências,
sem build.**

O visual segue a identidade do site atual da Ana
([anafraes.com.br](https://www.anafraes.com.br/)): vermelho `#7d0000`, creme
`#ffebb9`, fundo "papel" `#e7e7e7`, título em Perandory SemiCondensed e textos
em Montserrat. O código foi escrito do zero.

---

## O que o site tem

**Página única** — hero → sobre mim → o que eu faço (3 serviços) →
experiência & autoridade → contato (formulário + newsletter) → rodapé.

**Interface**

- Navbar flutuante que acompanha a rolagem, com a seção atual marcada no menu
  (scroll-spy) e menu hambúrguer animado no mobile
- Busca no próprio site: ignora acentos, mostra o trecho encontrado com o
  termo destacado, funciona pelo teclado (setas, Enter, Esc) e rola até o
  resultado
- Animações de entrada ao rolar (IntersectionObserver) e efeito elástico no
  fim da rolagem, sem vão nas bordas (o hero e o rodapé têm uma "sobra"
  escondida que aparece no puxão) — ambos desligados em
  `prefers-reduced-motion`
- Janela "retrô" do formulário desenhada em CSS, para o formulário se adaptar
  a qualquer largura de tela

**Formulário de contato sem backend**

- Ao clicar em ENVIAR abre um popup "Não sou um robô"; só depois de marcar a
  caixa a mensagem é enviada por AJAX via [Web3Forms](https://web3forms.com/),
  sem sair da página. O agradecimento aparece no próprio popup e o formulário
  volta limpo
- Anti-spam em camadas: confirmação no popup, honeypot e destino do envio
  fora do HTML do formulário (fica só no script)
- Máscara de celular no padrão brasileiro

**Responsivo** — quatro faixas: desktop, até 1180px, até 900px (uma coluna,
menu suspenso, cards de serviço em linha foto | texto) e até 600px (cards
empilhados). Campos com fonte de 16px para o iOS não dar zoom ao focar.

**SEO & performance**

- Meta tags completas (description, Open Graph, Twitter Card), canonical,
  dados estruturados schema.org (`Person`), `sitemap.xml` e `robots.txt`
- Páginas de serviço em HTML estático (indexáveis, com URL própria)
- Fontes auto-hospedadas com `preload`; imagens em WebP com `width`/`height`
  definidos e `loading="lazy"` fora da primeira dobra

---

## Estrutura do projeto

```
portifolio-ana/
├── index.html                → página principal (todas as seções)
├── servicos/                 → uma página por serviço
│   ├── diagnostico-de-posicionamento.html
│   ├── acompanhamento-mensal.html
│   └── social-media.html
├── assets/
│   ├── css/style.css         → todo o estilo (cores e fontes no :root, no topo)
│   ├── fonts/                → Montserrat (variável) e Perandory SemiCondensed
│   └── img/                  → imagens em WebP, favicon e og.jpg
├── js/
│   ├── script.js             → navbar, menu mobile, scroll-spy, busca e
│   │                           animações de entrada
│   ├── contact-form.js       → formulário: popup "não sou um robô", envio
│   │                           por AJAX (Web3Forms) e máscara do celular
│   └── elastic-scroll.js     → efeito elástico no fim da rolagem
├── sitemap.xml
└── robots.txt
```

## Como editar

- **Cores e fontes**: variáveis no topo de `assets/css/style.css` (`:root`).
- **Textos da home**: direto no `index.html`, cada seção está comentada.
- **Serviços**: o card fica no `index.html` (seção "SERVIÇOS") e o texto
  completo na página correspondente em `servicos/`.
- **Destino do formulário**: é definido pela chave do Web3Forms, na constante
  `ACCESS_KEY` no topo de `js/contact-form.js`. Para trocar o e-mail que
  recebe as mensagens, gere uma chave nova em web3forms.com e substitua o
  valor.
- **Efeito elástico**: o deslocamento máximo (`MAX` em `js/elastic-scroll.js`)
  precisa ser menor que a variável `--overscroll` do CSS, senão o vão volta.
- **Depois de mudar CSS ou JS**: aumente o `?v=5` nas tags `<link>`/`<script>`
  para o navegador dos visitantes baixar a versão nova.

## Como rodar localmente

Não há build nem dependências — é um site estático:

```bash
# dentro da pasta do projeto
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

## Antes de publicar

- **Domínio**: `canonical`, Open Graph, `sitemap.xml` e `robots.txt` apontam
  para `https://www.anafraes.com.br`. Se o site for publicado em outro
  endereço, troque nesses lugares. No GitHub Pages com domínio próprio,
  crie também um arquivo `CNAME` com o domínio.
- **Fonte do título**: a Perandory SemiCondensed tem licença própria —
  confirme que a licença cobre o uso no site.

---

> O conteúdo do site (textos, fotos e marca) pertence à Ana Fraes.
