# Âmbar — site de fotógrafo

Página única para um fotógrafo de casamentos, retratos e marcas, com serviço de edição e presets.
A marca "Âmbar" e todos os nomes de clientes são fictícios; as fotos são de demonstração (Unsplash).

## Rodar

```
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

## Publicar (GitHub Pages)

O workflow `.github/workflows/deploy.yml` gera o site e publica a cada envio para a `main`, em
`https://celiopedro.github.io/shooter/`. Ativação única: no repositório, **Settings → Pages → Source: GitHub Actions**.

- O site é gerado com `BASE_PATH=/shooter/`. Caminhos de arquivos em `public/` dentro do código usam
  `import.meta.env.BASE_URL` (veja `img()` em `src/lib/photos.ts`), nunca `/` fixo.
- Com domínio próprio: crie `public/CNAME` com o domínio, troque `BASE_PATH` por `/` no workflow e atualize
  `og:url`, `og:image`, `canonical` e o JSON-LD no `index.html`.

## Antes de publicar para um fotógrafo de verdade

1. **Contato** em `src/lib/site.ts`: WhatsApp (só dígitos, com 55 e DDD), e-mail, cidade, Instagram.
   Enquanto o WhatsApp estiver vazio, os botões de WhatsApp levam ao formulário de contato.
2. **Formulário** em `src/sections/cta.ts`: hoje só valida e mostra uma confirmação. Ligue a um serviço
   de formulários (Formspree, Netlify Forms, um endpoint próprio) ou troque por um link de WhatsApp.
3. **Fotos**: troque os arquivos em `public/img/lg` (1600 px) e `public/img/sm` (640 px) mantendo os nomes,
   ou edite a lista em `src/lib/photos.ts`. Apague `creditos.html` (e a entrada dele em `vite.config.ts`) e o link no rodapé.
4. **Textos e preços**: cada seção está em `src/sections/<seção>.ts`. Preços ficam em `pricing.ts`
   e os "a partir de" dos cards em `features.ts`; mantenha os dois iguais.
5. **SEO** em `index.html`: título, descrição, `og:image` com URL absoluta e o bloco JSON-LD
   (dados do negócio, nota e número de avaliações reais).

## Seções

| Âncora | Seção | Arquivo |
|---|---|---|
| — | Faixa, menu | `header.ts` |
| — | Abertura com mural de fotos 3D | `hero.ts`, `lib/hero-grid.ts` |
| `#edicao` | Laboratório de edição (antes/depois) | `playground.ts` |
| `#servicos` | Serviços | `features.ts` |
| `#processo` | Processo em 3 etapas | `agentic.ts` |
| `#portfolio` | Trabalhos recentes | `shipped.ts` |
| — | Histórias | `sites.ts` |
| — | Depoimentos | `testimonials.ts` |
| `#investimento` | Pacotes e valores | `pricing.ts` |
| `#presets` | Presets grátis | `newsletter.ts` |
| `#faq` | Dúvidas frequentes | `faq.ts` |
| `#contato` | Contato | `cta.ts` |
| — | Rodapé | `footer.ts` |

Animações: GSAP + ScrollTrigger, rolagem suave com Lenis. Com "reduzir movimento" ativado no sistema,
as revelações aparecem prontas e as rotações param.
