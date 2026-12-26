# Newsroom Jobs

Open newsroom jobs from news organizations, gathered in one place. Made by [Villa Studio](https://villa.studio/).

**Live site:** [newsroomjobs.villa.studio](https://newsroomjobs.villa.studio/)

## What it does

- Lists jobs by the day they were added, newest first
- Searches job titles, and filters by employer, place and the past 7 days
- Keeps every search in the web address, so it can be shared or bookmarked
- Saves jobs in the reader's own browser, with no account
- Links straight to the employer's own posting
- Warns readers when the listings have not been refreshed lately
- Points to [other job boards](https://newsroomjobs.villa.studio/job-boards) worth checking

"Added" is the day this site first found a job. The employer may have posted it earlier.

## How it works

1. A self-hosted [n8n](https://n8n.io/) workflow collects jobs from employers' job boards once a day. The workflow is not part of this repo.
2. The site reads the results from a private n8n webhook on the server, so the credentials never reach the browser.
3. Pages are built ahead of time and cached. Calling `/api/revalidate` refreshes them. If the feed is down or empty, the last good pages stay up.

Built with [Next.js 16](https://nextjs.org/) (App Router), React 19, TypeScript and [Tailwind CSS 4](https://tailwindcss.com/).

## Local setup

You need Node 22 and [pnpm](https://pnpm.io/installation). With [nvm](https://github.com/nvm-sh/nvm), `nvm install` picks the right Node version.

```bash
git clone https://github.com/luciovilla/journo-jobs.git
cd journo-jobs
nvm install
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). With no other setup, the site shows sample jobs.

### Using a real feed

Copy the example file, then replace every value in it:

```bash
cp .env.example .env.local
```

| Variable                | Description                                      |
| ----------------------- | ------------------------------------------------ |
| `N8N_JOBS_ENDPOINT`     | Private n8n webhook URL                          |
| `N8N_AUTH_HEADER_NAME`  | Header name configured in n8n (e.g. `x-api-key`) |
| `N8N_AUTH_HEADER_VALUE` | Secret header value configured in n8n            |
| `REVALIDATE_SECRET`     | Secret that protects `/api/revalidate`           |

## Scripts

```bash
pnpm dev     # start the dev server
pnpm build   # production build
pnpm start   # serve the production build
pnpm lint    # check code with Biome
pnpm format  # format code with Biome
```

## Endpoints

| Route                 | What it does                                                                    |
| --------------------- | ------------------------------------------------------------------------------- |
| `GET /api/jobs`       | Returns the jobs feed as JSON                                                   |
| `GET /api/revalidate` | Refreshes the cached pages. Needs an `Authorization: Bearer <REVALIDATE_SECRET>` header |

## Where things are

| Path                        | What is there                                |
| --------------------------- | -------------------------------------------- |
| `app/lib/feed.ts`           | Fetches the feed and keeps a cached copy     |
| `app/lib/jobs.ts`           | Turns the feed into one consistent format    |
| `app/lib/places.ts`         | Tidies place names                           |
| `app/lib/search.ts`         | Reads and writes searches in the web address |
| `app/hooks/useSavedJobs.ts` | Keeps saved jobs in the browser              |
| `app/lib/job-boards.ts`     | The list on the Job boards page              |
| `app/components/`           | The interface                                |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
