# Portfólio do Maicon Filho

Portfólio em React, TypeScript e Vite, com páginas em português, inglês e espanhol. O build gera HTML para cada rota publicada, incluindo os metadados da prévia de compartilhamento.

## Rodar no computador

Use Node.js 22 LTS, a partir de 22.12. Abra o PowerShell na pasta do projeto.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra o endereço indicado pelo Vite. Para testar o resultado de produção, gere o build e abra a prévia.

```powershell
npm.cmd run build
npm.cmd run preview
```

Em macOS e Linux, use `npm` no lugar de `npm.cmd`. A pasta `dist` contém as páginas e os arquivos para deploy.

## Editar os dados e textos

| O que editar | Arquivo ou pasta |
| --- | --- |
| Nome, contatos, experiência, formação, cursos e links dos projetos | [src/data/portfolio.ts](src/data/portfolio.ts) |
| Textos da home, rótulos e controles | [src/i18n/locales](src/i18n/locales) |
| Títulos, descrições, funcionalidades, arquitetura e tecnologias dos projetos | [src/i18n/locales/projects](src/i18n/locales/projects) |
| Resumo profissional, experiência, competências e cursos | [src/i18n/locales/career](src/i18n/locales/career) |
| Arquivos, medidas e descrições das imagens de projeto | [src/data/projectGalleries.ts](src/data/projectGalleries.ts) |
| Caminhos dos PDFs | [src/data/resumes.ts](src/data/resumes.ts) |

Em cada catálogo, `pt.json` é o português do Brasil, `en.json` é o inglês e `es.json` é o espanhol. Ao editar um texto com variáveis como `{{interactionCards}}`, mantenha o mesmo nome da variável nas três versões.

O bacharelado aparece com a instituição Unoesc Chapecó nas listagens de cursos. Os indicadores da home calculam as horas e a quantidade a partir das formações complementares.

### Publicar um projeto ou uma carta

1. No registro do projeto em `src/data/portfolio.ts`, confira o link, as categorias e os selos em `statuses`.
2. Edite o registro com o mesmo `slug` nos três catálogos da pasta `src/i18n/locales/projects` e ajuste a galeria.
3. Defina `published: true` e gere o build. O projeto entra na home, na biblioteca e no sitemap.

O CheckSmart e os dois projetos demonstrativos já têm registros de rascunho. Para publicar uma recomendação, preencha a lista `testimonials` com nome, empresa, iniciais e um registro por idioma com cargo, trecho e parágrafos da carta. A seção da home e a rota de recomendações aparecem com a primeira carta cadastrada.

### Trocar as imagens e os PDFs

- Substitua as imagens em `public/projetos/<slug>/`. As galerias usam a primeira imagem como capa. Em `src/data/projectGalleries.ts`, registre o nome do arquivo, a largura, a altura e a descrição nos três idiomas. Altere `placeholder` para `false` ao usar o print real.
- Atualize `public/docs/curriculo-maicon-pt.pdf` e, quando disponível, adicione `public/docs/curriculo-maicon-en.pdf`. Reinicie o Vite ou gere outro build para que a página de carreira detecte os arquivos. As páginas em inglês e espanhol indicam quando o PDF está em português.
- A prévia de compartilhamento usa [os JPEGs em public/og](public/og), nas dimensões 1200 × 630. O favicon está em [public/favicon.svg](public/favicon.svg).

## Endereços e SEO

A versão brasileira fica na raiz. As versões em inglês e espanhol usam os prefixos `/en/` e `/es/`, inclusive nas páginas dos projetos. Uma URL como `/projetos/interamed/?lang=en&tab=tecnico` abre a versão inglesa na aba técnica e passa a usar o caminho localizado.

O build inclui título, descrição, canonical, hreflang, Open Graph, Twitter Card e dados estruturados de Pessoa e Site. `sitemap.xml`, `robots.txt` e `404.html` são gerados em `dist`. Para conferir uma prévia depois do deploy, abra a URL pública correspondente ao idioma e verifique o HTML e o carregamento da imagem Open Graph.

Configure `VITE_SITE_URL` com o endereço público escolhido, por exemplo `https://maiconfilho.github.io/`. O endereço também define o caminho-base dos arquivos publicados. O projeto usa esse domínio do GitHub Pages como padrão e pode usar o domínio de produção fornecido pela Vercel.

## Publicar no GitHub Pages

1. Crie o repositório `MaiconFilho/maiconfilho.github.io` e envie os arquivos do projeto para a branch `main`.
2. No repositório, abra **Settings → Pages** e selecione **GitHub Actions** como origem da publicação.
3. O [workflow de Pages](.github/workflows/pages.yml) instala as dependências, gera o build e publica `dist` quando há push em `main`. Também pode ser executado pela aba **Actions**.

Para o primeiro envio a um repositório vazio, rode os comandos na pasta do portfólio.

```powershell
git init -b main
git add .
git commit -m "Adicionar portfólio"
git remote add origin https://github.com/MaiconFilho/maiconfilho.github.io.git
git push -u origin main
```

Use o endereço de publicação mostrado pelo GitHub. [Documentação do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Publicar na Vercel

1. Importe o repositório na Vercel e use a raiz deste projeto como **Root Directory**.
2. Selecione Node.js 22. O [vercel.json](vercel.json) define o preset Vite, o comando de build e a saída `dist`.
3. Em **Settings → Environment Variables**, defina `VITE_SITE_URL` com o domínio público de produção, por exemplo `https://meu-portfolio.vercel.app/`. Gere o deploy depois de configurar o endereço.

As rotas usam os arquivos HTML de cada página e de cada idioma, com acesso direto após o deploy. [Documentação da Vercel para Vite](https://vercel.com/docs/frameworks/frontend/vite)
