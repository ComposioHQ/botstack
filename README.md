# Botstack

Botstack is a template for running your own AI bots: a Next.js app where each person creates bots that
chat on the web, in Slack, Telegram and iMessage, use tools through [Composio](https://composio.dev), and
remember across conversations.

## Create your bot

```bash
npx create-botstack
```

The CLI asks for a name, a default model, the channels you want and a memory preset, then:

- copies the app and removes the channels and options you did not pick;
- creates a private GitHub repository and pushes the app to it;
- creates a Vercel project linked to that repository, with Postgres (Neon) and Redis (Upstash) from the
  Vercel Marketplace, or your own database and Redis URLs;
- saves your keys and channel secrets as Vercel environment variables, runs the database migrations and
  deploys;
- sets up each channel you picked (see below).

### Prerequisites

- Node.js 26.15.0 or later
- git and the [GitHub CLI](https://cli.github.com) (`gh`), signed in or ready to sign in
- A [Vercel](https://vercel.com) account; models run through the Vercel AI Gateway
- A [Composio](https://composio.dev) API key, for tools, connections and Slack
- For iMessage or Telegram, a [Photon](https://photon.codes) account

## Options and re-runs

With no `.botstack/setup.json` in the folder, `npx create-botstack` creates a bot. With one, it continues
that bot. `npx create-botstack resume` is the same command; errors print it as the next step.
`--dir <path>` points at another folder (errors repeat it in the next command), `--yes` asks nothing
(every answer comes from the environment, see below), `--answers <file>` reads answers from JSON,
`--template <ref>` installs another Botstack version or a local checkout (default: the CLI's own version),
and `--verbose` shows causes and command output.

Every step is safe to run again. A step that has nothing to do prints `already done` and skips. A finished
deploy is skipped unless something changed. When something did change, setup always builds a new production
deployment rather than reusing one an earlier run made. A run that changed something and stopped before
deploying is remembered in `.botstack/setup.json`, so the next run deploys.

Keys and channel secrets you enter are saved to the Vercel project's environment variables as soon as they
are checked, never on this computer. A run that stops later reads them back from Vercel and prints
`✓ Composio API key: already saved` instead of asking again. A key set in your shell still wins, and a saved
one that no longer works is asked for again.

### Adding a channel later

Run the same command in the bot's folder. Channels already on are locked in the channel list: setup can't
remove one. Tick the new channel, or set `BOTSTACK_CHANNELS` to a comma-separated list of the recorded
channels plus the new one (for example `telegram,slack`). Leaving a recorded channel out of
`BOTSTACK_CHANNELS` is an error. Setup restores the channel's code, commits "Add the <X> channel", pushes,
sets the channel up and redeploys.

Every run checks each picked channel. A channel whose files (its folder, the channel list, `package.json`
and `pnpm-lock.yaml`) are committed and match GitHub's `main` needs nothing, costs no download and no git
write, and doesn't care which branch you are on or what else you haven't pushed. Otherwise setup finishes the
restore that stopped part way (unsaved changes, a push conflict, a channel list you edited). That commit goes
on `main`, the branch Vercel builds: setup stops if the bot's folder is on another branch, or if `main` has
commits that aren't on GitHub other than its own "Add the <X> channel" ones. Switch to `main`, or push or
drop those commits, then run setup again. If you
edited `src/modules/channels/index.ts` and setup asks you to add the channel to it, commit and push your
edit before running setup again.

On the first deploy Vercel may give the project a different address than the `<name>.vercel.app` setup
guessed. Setup then points the Composio webhook subscription and the Photon webhook at the real address and
says "Composio now sends Slack messages to <url>." and "Photon now sends messages to <url>." without
stopping: neither secret changes with the address, so no second deploy is needed.

### What each channel asks of you

- **iMessage and Telegram (Photon).** Both go through one Photon Beta project. Setup talks to Photon's API
  itself: it opens Photon's sign-in page and waits while you approve the code in your browser (the sign-in
  lasts only for that run and is never saved), or uses `PHOTON_API_TOKEN` (a Photon account service key)
  when it is set. With several Photon organizations it asks which one, or reads `PHOTON_ORGANIZATION_ID`. It creates or reuses a Photon project (`<name>`), makes the app's API
  key and the webhook that sends messages to `/api/channels/photon`, and saves `PHOTON_PROJECT_ID`,
  `PHOTON_API_KEY` and `PHOTON_WEBHOOK_SECRET` to Vercel. Photon shows the key and the webhook's secret only
  once, so a re-run reuses them while Photon still has them, and replaces one only after the new value is
  saved. If you mark `PHOTON_API_KEY` or `PHOTON_WEBHOOK_SECRET` sensitive in Vercel, setup can't read it: it
  keeps it while Photon still has the key or webhook, and otherwise stops and asks you to delete the
  variable.
  - **iMessage** needs nothing more at setup. Each person adds their own phone number in Settings and gets
    the number their bot answers on. They text it first; the bot can't text them before they do.
  - **Telegram** also needs a Telegram bot, which you make in the Telegram app on your phone: setup prints
    a link, you open it on your phone, tap Start, then Create bot (Telegram Web can't finish this step).
    Setup waits up to an hour and saves the bot's username as `PHOTON_TELEGRAM_BOT_USERNAME`; Ctrl-C leaves
    the bot's setup open, and the next run continues it. Each person then connects in Settings with Open in
    Telegram, or by sending the bot the code Settings shows.
- **Slack.** Nothing to install or paste: Slack goes through Composio's managed Slack bot, with the
  Composio key from the keys step. Setup makes a Composio Slack auth config (`botstack-<name>`, saved as
  `COMPOSIO_SLACK_AUTH_CONFIG_ID`) and the Composio project's webhook subscription, which sends events to
  `/api/composio/triggers` (its secret is saved as `COMPOSIO_WEBHOOK_SECRET`). Each person connects their
  own Slack in Settings. A Composio project has one webhook subscription; if it already sends somewhere
  else, setup stops and says so. Use a Composio project of the bot's own, delete that subscription, or set
  `BOTSTACK_COMPOSIO_TAKE_WEBHOOK=1` to point it at this bot.

With `--yes`, setup asks nothing:

- **iMessage and Telegram:** set `PHOTON_API_TOKEN` (and `PHOTON_ORGANIZATION_ID` if you belong to
  several Photon organizations), or run at a terminal, where setup opens Photon's sign-in page and waits. Telegram's bot
  still needs you on your phone, so under `--yes` setup prints the link and waits at a terminal, and stops
  without a terminal until a run with one has made the bot.
- **Slack:** nothing beyond the Composio key.

| Variable                         | Meaning                                                                     |
| -------------------------------- | --------------------------------------------------------------------------- |
| `BOTSTACK_CHANNELS`              | Comma-separated channels to have on, recorded included                      |
| `BOTSTACK_COMPOSIO_TAKE_WEBHOOK` | `1` points a Composio webhook subscription that sends elsewhere at this bot |

## Local development

The app starts from a [create-t3-app](https://create.t3.gg/) scaffold (Next.js App Router, tRPC, Prisma,
Better Auth, Tailwind CSS) and keeps its conventions, except that the tRPC client is
`@trpc/tanstack-react-query`: `useTRPC()` in client components, `trpc`, `prefetch` and `HydrateClient` from
`src/trpc/server.tsx` in server components.

You need Node.js 26.15.0 or later (`.nvmrc`), pnpm 12 (`corepack enable` picks up the version in
`package.json`), Postgres and Redis. `./start-database.sh` starts a local Postgres in Docker or Podman from
the `DATABASE_URL` in `.env`.

```bash
pnpm install
cp .env.example .env   # then fill in every value; src/env.js says what each one needs
pnpm db:migrate
pnpm dev
```

The app runs at http://localhost:3000.

## Database

Prisma 7 reads `prisma/schema.prisma`; `pnpm install` generates the client to `src/generated/prisma/`
(gitignored). Migrations are committed and applied with `prisma migrate deploy`: `pnpm build` runs it
first, and `pnpm db:migrate` runs it alone. After changing the schema,
`pnpm db:generate --create-only --name <change>` writes the next migration; review its SQL, then run
`pnpm db:generate` to apply it.

Some indexes are SQL that Prisma cannot model, so they are hand-appended to a migration: the
`bot_one_main_per_owner` partial unique index and Better Memory's bm25 search indexes. Prisma treats an
index it does not model as drift and puts a `DROP INDEX` for it into the next migration it generates.
Prisma 7.10.1 happens to skip partial and expression indexes (both of ours are), but it drops a plain or
BRIN index, and an upgrade can change what it skips. So `pnpm test` includes a guard
(`src/server/testing/migration-guard.test.ts`) that fails when a committed migration drops a
hand-appended index without re-creating it. If it fails, delete that `DROP INDEX` from the new
migration's SQL.

Tests need no Postgres: they run on an in-memory PGlite database with pgvector and the committed
migrations (`src/server/testing/test-db.ts`).

## Design system

The UI is built from `src/design-system/`, Botstack's own design system: tokens, a Tailwind theme and
React components on UI SDK (`@ui-sdk/react`) for behavior. It holds only the components the app uses.

- `src/design-system/INDEX.md` lists every component and when to use it; read it before building UI. `src/design-system/README.md` has the rules (tokens only, no raw palette classes, no
  hex, no `dark:`).
- Icons are [Lucide](https://lucide.dev/), imported from `~/design-system/icons`, never from
  `lucide-react` directly.
- UI SDK is in beta, so `@ui-sdk/react` and `@ui-sdk/core` are pinned to one exact version; upgrade them
  together and check the screens that use them.
- To re-theme, change the token values in `src/design-system/styles/tokens.css` (light and dark).

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) is the contributors guide: commands, layout, conventions and how to add a channel. Run
`pnpm check` (oxlint, Prettier, TypeScript, Vitest and knip, as CI runs them) before opening a pull request.

## Security

Report vulnerabilities privately as [SECURITY.md](SECURITY.md) describes, not in a public issue.

## License

MIT, see [LICENSE](LICENSE). `packages/open-bot-avatar` is Dominik Scholz's MIT-licensed open-bot-avatar, kept as source with
changes; see its README. The app started from [create-t3-app](https://github.com/t3-oss/create-t3-app) (MIT), and
`start-database.sh` is its script.
