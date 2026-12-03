# GameVault Front

Frontend das Fases 1–5 do GameVault: autenticação com cookies JWT, catálogo, biblioteca, reviews, listas, rankings, perfis, follows, feed, notificações, estatísticas, recomendações, conquistas e exportação.

## Stack

- React 18 + TypeScript + Vite
- React Router
- Tailwind CSS
- TanStack Query
- React Hook Form + Zod
- Recharts (estatísticas)
- @dnd-kit (reordenação de listas)
- Lucide React
- Axios (`withCredentials: true`)
- Vitest (utils)

## Como rodar

```bash
npm install
npm run dev
```

App em `http://localhost:5173`.

A API precisa estar disponível (padrão `http://localhost:8000/api/v1`).

## Variáveis de ambiente

Copie `.env.example` para `.env`:

```bash
cp .env.example .env
```

| Variável | Descrição | Default |
| --- | --- | --- |
| `VITE_API_URL` | Base URL da API (sem barra final) | `http://localhost:8000/api/v1` |

No Vercel, defina `VITE_API_URL` nas Environment Variables do projeto (Production/Preview).

## Build e scripts

```bash
npm run build
npm run preview
npm run test
npm run lint
```

## Deploy na Vercel

1. Importe o repositório do frontend na Vercel.
2. Framework preset: Vite.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Defina `VITE_API_URL` apontando para a API pública (ex.: `https://sua-api.onrender.com/api/v1`).
6. O arquivo `vercel.json` já reescreve rotas SPA para `index.html`.

### Cookies e CORS

A sessão usa cookies `httpOnly` com `withCredentials: true`. No backend:

- `FRONTEND_ORIGIN` (ou equivalente de CORS) deve bater exatamente com a URL do front (ex.: `https://gamevault.vercel.app`).
- Em produção, cookies precisam de `Secure` e `SameSite` compatíveis com o domínio da API.
- Se front e API estiverem em domínios diferentes, a API precisa permitir credenciais e o origin do front.

## Rotas

| Rota | Acesso | Descrição |
| --- | --- | --- |
| `/login` | visitante | Entrar |
| `/cadastro` | visitante | Criar conta |
| `/` | autenticado | Home com discovery + "Para você" |
| `/recomendacoes` | autenticado | Lista completa de recomendações |
| `/feed` | autenticado | Feed de atividades |
| `/explorar` | autenticado | Catálogo com busca e filtros |
| `/jogo/:slug` | autenticado | Detalhe do jogo |
| `/biblioteca` | autenticado | Biblioteca + export JSON |
| `/listas` | autenticado | Listas |
| `/listas/:id` | autenticado | Detalhe da lista |
| `/rankings` | autenticado | Rankings |
| `/estatisticas` | autenticado | KPIs e gráfico de gêneros |
| `/conquistas` | autenticado | Badges desbloqueadas/bloqueadas |
| `/u/:username` | autenticado | Perfil público |
| `/perfil` | autenticado | Configurações de perfil |
| `/configuracoes` | autenticado | Alias de `/perfil` |
| `/notificacoes` | autenticado | Notificações |

Navegação desktop: Início, Feed, Explorar, Biblioteca, Listas, Rankings, Estatísticas, Conquistas, Perfil.

No mobile, itens secundários (incluindo Estatísticas e Conquistas) ficam no menu **Mais**.

## API usada (Fase 5 · Refinamento)

- `GET /stats/me` — KPIs da biblioteca, notas, reviews, listas, horas e breakdown de gêneros
- `GET /recommendations/me` — jogos recomendados com `reason`
- `GET /achievements/me` — conquistas unlocked/locked
- `GET /library/export` — download JSON da biblioteca (blob)

Endpoints das fases anteriores continuam em uso (auth, games, library, ratings, reviews, lists, rankings, users, follows, feed, notifications).

## A11y e mobile

- Link "Ir para o conteúdo" no shell
- Controles interativos com `aria-label` em pt-BR quando o texto visível não basta
- Foco visível global (`:focus-visible`)
- Bottom nav com drawer/menu Mais usável em telas pequenas
- `prefers-reduced-motion` reduz animações e hover scale
- Contraste de texto secundário ajustado na paleta GameVault

## Auth

Sessão via cookies `httpOnly` (`access_token`, `refresh_token`). O client envia `withCredentials: true`. Em `401`, tenta `POST /auth/refresh` e repete a request uma vez. Nenhum token fica em `localStorage`.
