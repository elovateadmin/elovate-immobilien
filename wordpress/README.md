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
O mesmo arquivo também registra `/wp-json/elovate/v1/contact`, que recebe os formulários de contato geral e de solicitação de orçamento e envia as mensagens para `info@elovate-immobilien.de`. O endpoint aplica validação, honeypot, verificação de origem e limite de envios por IP. Copie a versão atualizada do arquivo para o WordPress publicado para habilitar o envio.

## 3. Importar todos os campos da Home no ACF (1 clique)
No painel do WordPress:
1. Vá em **ACF -> Tools -> Import** (*Ferramentas -> Importar*).
2. Selecione o arquivo [`acf-elovate-export.json`](./acf-elovate-export.json) e clique em **Import JSON**.
3. Crie (ou edite) a página **`Home`** em Inglês (`slug: home`) e clique no `+` do Polylang para criar a tradução Alemã (`slug: home-de` ou `startseite`, idioma `de`).
4. Preencha os campos nas abas (**Hero**, **Numbers**, **Services**, **Properties**, **Partners**, **Testimonials**, **Sustainability**, **FAQ**, **Journal & Blog**, **Contact & Brand**).
   - Campos deixados em branco continuam usando os textos padrão já traduzidos no Next.js.
   - Em **Contact & Brand**, `Site Title Override` define o título da aba do navegador e `Site Tagline / SEO Description` define a descrição. Se estiverem vazios, o front usa **Configurações -> Geral** do WordPress.
   - Configure também o **Site Icon** nas configurações de identidade do site no WordPress. O favicon do Next foi removido: o ícone exibido é o `site_icon_url` que o WordPress publicar.
   - Se preferir não usar duas páginas pelo Polylang na Home, você também pode criar campos com sufixo `_en` / `_de` na mesma página `home`.
   - Na seção **Numbers**, o título e a introdução vêm das traduções locais em `app/lib/i18n.ts`. Os cards vêm dos itens publicados do CPT `numbers`: o título do post é o título do card e o campo `numbersValue`, do grupo GraphQL `NumbersAcf`, é o texto exibido. O único campo ACF adicional é `numbers_icon`, opcional, para escolher o ícone de cada item.
   - Na seção **About Us**, o repeater **Leadership Team** permite adicionar nome, cargo, foto e URL do LinkedIn de cada integrante.
   - Para essa consulta, deixe o CPT exposto no WPGraphQL com o nome singular `NumberCPT` e plural `NumbersCPT`. O front lista os IDs pela REST API e consulta os valores individuais pelo GraphQL para manter os idiomas separados.

## 4. Posts, Páginas e Menus por idioma
* **Posts (`/posts` e seção Journal na Home):** Ao publicar posts no Polylang marcando o idioma `English` ou `Deutsch`, o botão da navbar filtra e exibe automaticamente apenas os posts do idioma selecionado. Ao trocar de idioma dentro de um artigo que possui tradução vinculada, o site navega automaticamente para a versão traduzida.
* **Menus:** Crie menus nomeados com sufixo do idioma (ex.: `Primary EN` / `Primary DE`, `Footer EN` / `Footer DE`) caso queira sobrescrever os links padrão da navbar e do rodapé pelo WP Admin.
* **Páginas legais:** O front garante os links para `/impressum`, `/terms-conditions` e `/privacy-policy`, que são páginas locais e não dependem de páginas publicadas no WordPress.

## 5. Campos ACF da Homepage no front
O front consulta o grupo GraphQL `homepage` diretamente na página traduzida (`homepage` em inglês, `startseite` em alemão). Os campos ACF devem estar habilitados em **Show in GraphQL**. Se também quiser consumir os campos pela REST API, habilite **Show in REST API** nas configurações do grupo; sem isso, a resposta REST contém `acf: []`.

Cada campo deve ter um **GraphQL Field Name único**. Nomes repetidos no grupo, como `mainCtaLabelCopy` ou `titleFirstLineCopy`, fazem vários campos disputarem o mesmo campo no schema e impedem que o front leia cada valor separadamente. Use nomes distintos para cada label, link e linha do título.
