# Web3 Jobs made easy by Haseeb

One tab for every Web3 collab, KOL, partnerships, BD, marketing, growth, community, social and ambassador job.

- **Live roles**, pulled every 30 minutes from public job feeds and filtered down to the niche
- **Early-project radar**: caller accounts, ready-made X searches and tools for finding projects before they post a job
- **Board shortcuts**: every other job board, already searched for the niche
- **Playbook**: cold DM template, follow-up, DM counter and safety checklist

Free, no sign-up, no database. Saved roles, applied marks and the DM counter live in each visitor's own browser.

---

## Deploy it on Vercel (free, about 10 minutes)

You need a free GitHub account and a free Vercel account. Log in to Vercel with GitHub.

### 1. Put the code on GitHub
1. Unzip this folder on your computer.
2. Go to https://github.com/new, name the repo `web3-jobs-made-easy`, leave everything else as is and click **Create repository**.
3. On the next page click **uploading an existing file**.
4. Open the unzipped folder, select **everything inside it** (including the `app`, `components`, `lib` and `assets` folders) and drag it into the GitHub page. Don't drag the outer folder itself, or the files end up one level too deep.
5. Click **Commit changes**.

### 2. Deploy on Vercel
1. Go to https://vercel.com/new and click **Import** next to `web3-jobs-made-easy`.
2. Vercel detects Next.js by itself. Don't change any settings.
3. Click **Deploy**. After about a minute you get a link like `web3-jobs-made-easy.vercel.app`. That's the site.

### 3. Optional: add web3.career (recommended)
web3.career is the biggest Web3 board. Its API is free but needs a token.

1. Go to https://web3.career/web3-jobs-api, enter your email and website, and copy your token.
2. In Vercel open your project, then **Settings > Environment Variables**.
3. Add a variable named `WEB3CAREER_TOKEN` with the token as its value and save.
4. Go to **Deployments**, open the three-dot menu on the latest one and click **Redeploy**.

The live roles list grows a lot once this is on. Keep the token private: never paste it into the code or a tweet. web3.career's terms say their job links must be used exactly as the API gives them, and this site already does that.

### Custom domain (optional)
In Vercel go to **Settings > Domains** and add your domain. Then add an environment variable `NEXT_PUBLIC_SITE_URL` set to the full address (for example `https://web3jobs.xyz`) and redeploy, so the preview image works when the link is shared on X.

---

## How it works

| Part | Where |
| --- | --- |
| Fetches and filters jobs | `lib/jobs.ts` |
| Which job titles count as "the niche" | `lib/classify.ts` |
| Board shortcuts, caller accounts, X searches, tools, DM template | `lib/links.ts` |
| Page layout and text | `app/page.tsx` |
| Colors and styles | `app/globals.css` |

**Live sources**
- cryptocurrencyjobs.co (public RSS feed)
- cryptojobslist.com (public RSS feed; also covers crypto.jobs, which shares it)
- web3.career (official API, only when `WEB3CAREER_TOKEN` is set)

Other boards (LinkedIn, Wellfound, Remote3, the Solana, Avalanche and Dragonfly boards and so on) don't offer a public feed, so the site links to them with searches already filled in.

Jobs refresh at most every 30 minutes. If a board is down, the rest of the site keeps working and the footer of the jobs list says which board isn't responding.

The JSON behind the list is also available at `/api/jobs`.

### Common edits
- **Add or remove a caller account:** edit `CALLERS` in `lib/links.ts`.
- **Add a board:** add an entry to `BOARD_GROUPS` in `lib/links.ts`. Boards with `chips` get a row of search buttons; boards without get a tile.
- **Change which roles count:** edit the patterns in `ROLES` (what to include) and `EXCLUDE` (what to always skip) in `lib/classify.ts`.

Edit files directly on GitHub (open the file, click the pencil icon, commit). Vercel redeploys by itself within a minute.

### Run it on your own computer (optional)
Needs Node.js 20 or newer.
```
npm install
npm run dev
```
Then open http://localhost:3000.

---

Built by [@0xhaseebkhan](https://x.com/0xhaseebkhan). Fonts: Bricolage Grotesque and Instrument Sans (SIL Open Font License). Not affiliated with any job board or project listed.
