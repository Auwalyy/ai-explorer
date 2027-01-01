# ExplorerKids

AI lessons for Nigerian children aged 9–14: 100 interactive lessons, four projects, a Python playground and a blocks playground, with parent accounts, payments and a full admin area.

The name is set by `NEXT_PUBLIC_BRAND_NAME`. Check trademarks before launch.

## Run it

You need Node 22.12 or newer. Nothing else: a local MongoDB is downloaded and started for you.

```bash
npm install
npm run dev
```

Open the address it prints (normally http://localhost:3000). Busy ports are skipped. If pages say that lessons or prices could not be loaded, the website is running without its API: stop it and run `npm run dev` again. Payments are pretend, and emails are kept in the database instead of being sent: read them at `/api/v1/dev/outbox?to=you@example.com`.

Create a staff account while `npm run dev` is running, using the database address it printed:

```bash
MONGODB_URI="mongodb://127.0.0.1:27018/ai-explorer" ADMIN_PASSWORD="a long passphrase" npm run admin:create -- "Your Name" you@example.com
```

There are no built-in demo accounts.

## Try it with demo families

```
npm run seed:demo
```

This fills a development database with 12 made-up families, 13 learners, projects, payments and support messages. It uses `MONGODB_URI` from `.env`. Run it again to put them back to how they started; it changes nothing else.

| Who | Sign in at | Use |
|---|---|---|
| Parent with three children | `/login` | `parent@demo.example` |
| Parent on the free lessons | `/login` | `free@demo.example` |
| Staff | `/login` | `super@demo.example`, `curriculum@demo.example`, `support@demo.example`, `finance@demo.example` |
| Musa, in Level 1 | `/play` | `bright-drum-1001` |
| Zainab, in Level 2 | `/play` | `bright-kite-1002` |
| Kamsi, finished | `/play` | `bright-rocket-1003` |

Password for parents and staff: `harmattan-lamp-77`. PIN for learners: `482913`.

These passwords are public, so `npm run seed:demo` is for development only, and the API refuses to start in production if they open any account.

For a trial of the live site, `npm run seed:live` loads the same families into the `explorerkids` database with a private password and PIN, kept in `.data/live-test-logins.json` on your computer. Their example payments count in the admin figures, so run `npm run seed:live -- --remove` before real families join.

## Check it

| Command | Checks |
|---|---|
| `npm run typecheck`, `npm run lint` | Types and code style |
| `npm test` | Unit and integration tests |
| `npm run test:e2e` | The whole site in a real browser, on desktop and phone (first time: `npx playwright install chromium`) |
| `npm run curriculum:validate` | All 100 lessons, including running every Python solution (needs Python 3) |

## Find your way

- `apps/web`: the website (Next.js)
- `apps/api`: the API (Express, MongoDB)
- `packages/shared`: types, validation, settings
- `packages/engine`: marking, simulations, block programs, unlocking rules
- `packages/curriculum`: lessons, quizzes, ebooks
- `infrastructure`: containers and Cloud Run
- `docs`: start with [what is done and what is not](docs/IMPLEMENTATION_PROGRESS.md), then [architecture](docs/ARCHITECTURE.md) and [deployment](docs/DEPLOYMENT.md)
