# Integração Bilíngue WordPress (EN + DE) — Elovate Immobilien

Este diretório contém os arquivos prontos para ativar o gerenciamento completo dos textos em **Inglês (EN)** e **Alemão (DE)** no painel do WordPress e servi-los via API para o site Next.js.

## 1. Plugins recomendados no WordPress
No painel do WordPress (`Plugins -> Adicionar novo`):
1. **Polylang** (gratuito) — para gerenciar Posts, Páginas e Menus em Inglês (`en`) e Alemão (`de`).
2. **Advanced Custom Fields (ACF)** (já instalado) — para os campos estruturados da Home.
3. *(Opcional)* **WPGraphQL** (já instalado).

## 2. Ativar suporte do Polylang na API REST (1 arquivo)
Copie o arquivo [`elovate-headless-polylang.php`](./elovate-headless-polylang.php) para dentro da pasta do seu WordPress local em:
`wp-content/mu-plugins/elovate-headless-polylang.php` *(crie a pasta `mu-plugins` se não existir)*.

Isso faz automaticamente com que `/wp-json/wp/v2/posts` e `/wp-json/wp/v2/pages` exponham `lang`, `translations` (linkando o slug EN <-> DE entre si) e o filtro `?lang=en` / `?lang=de` mesmo no Polylang gratuito.

## 3. Importar todos os campos da Home no ACF (1 clique)
No painel do WordPress:
1. Vá em **ACF -> Tools -> Import** (*Ferramentas -> Importar*).
2. Selecione o arquivo [`acf-elovate-export.json`](./acf-elovate-export.json) e clique em **Import JSON**.
3. Crie (ou edite) a página **`Home`** em Inglês (`slug: home`) e clique no `+` do Polylang para criar a tradução Alemã (`slug: home-de` ou `startseite`, idioma `de`).
4. Preencha os campos nas abas (**Hero**, **Numbers**, **Services**, **Properties**, **Partners**, **Testimonials**, **Sustainability**, **FAQ**, **Journal & Blog**, **Contact & Brand**).
   - Campos deixados em branco continuam usando os textos padrão já traduzidos no Next.js.
   - Se preferir não usar duas páginas pelo Polylang na Home, você também pode criar campos com sufixo `_en` / `_de` na mesma página `home`.

## 4. Posts, Páginas e Menus por idioma
* **Posts (`/posts` e seção Journal na Home):** Ao publicar posts no Polylang marcando o idioma `English` ou `Deutsch`, o botão da navbar filtra e exibe automaticamente apenas os posts do idioma selecionado. Ao trocar de idioma dentro de um artigo que possui tradução vinculada, o site navega automaticamente para a versão traduzida.
* **Menus:** Crie menus nomeados com sufixo do idioma (ex.: `Primary EN` / `Primary DE`, `Footer EN` / `Footer DE`) caso queira sobrescrever os links padrão da navbar e do rodapé pelo WP Admin.
* **Páginas Legais:** Páginas publicadas com slugs `terms-and-conditions` / `agb`, `privacy-policy` / `datenschutz`, `cookie-policy` / `cookie-richtlinie`, `imprint` / `impressum` passam a abrir automaticamente em `/pages/[slug]`.
