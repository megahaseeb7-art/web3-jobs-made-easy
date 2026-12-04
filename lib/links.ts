const enc = encodeURIComponent;

export const xLatest = (q: string) => `https://x.com/search?q=${enc(q)}&src=typed_query&f=live`;
export const xPeople = (q: string) => `https://x.com/search?q=${enc(q)}&src=typed_query&f=user`;
export const xProfile = (h: string) => `https://x.com/${h}`;
export const linkedinPeople = (company: string) =>
  `https://www.linkedin.com/search/results/people/?keywords=${enc(`${company} marketing`)}`;
const linkedinJobs = (q: string) =>
  `https://www.linkedin.com/jobs/search/?keywords=${enc(q)}&f_WT=2&sortBy=DD`;

export interface Chip {
  label: string;
  href: string;
}
export interface Board {
  name: string;
  note: string;
  href: string;
  chips?: Chip[];
}

const getroChips = (base: string): Chip[] =>
  ["marketing", "partnerships", "community", "KOL", "growth"].map((q) => ({
    label: q === "KOL" ? "KOL" : q[0].toUpperCase() + q.slice(1),
    href: `${base}/jobs?q=${enc(q)}`,
  }));

export const BOARD_GROUPS: { title: string; intro: string; boards: Board[] }[] = [
  {
    title: "Big job boards",
    intro: "Where most niche roles get posted. Remote filters are on where the board has one.",
    boards: [
      {
        name: "LinkedIn",
        note: "Remote roles, newest first. The last chip finds hiring posts in the feed, which often go up before the job listing.",
        href: "https://www.linkedin.com/jobs/",
        chips: [
          { label: "KOL manager", href: linkedinJobs("web3 KOL manager") },
          { label: "Partnerships manager", href: linkedinJobs("web3 partnerships manager") },
          { label: "Collab manager", href: linkedinJobs("web3 collab manager") },
          { label: "Community manager", href: linkedinJobs("web3 community manager") },
          { label: "Marketing manager", href: linkedinJobs("web3 marketing manager") },
          { label: "BD manager", href: linkedinJobs("crypto business development") },
          {
            label: "Hiring posts",
            href: `https://www.linkedin.com/search/results/content/?keywords=${enc(
              '"hiring" (web3 OR crypto) (KOL OR partnerships OR "community manager" OR marketing)',
            )}&sortBy=${enc('"date_posted"')}`,
          },
        ],
      },
      {
        name: "web3.career",
        note: "The biggest Web3 board, with a page for almost every niche role.",
        href: "https://web3.career/",
        chips: [
          { label: "KOL", href: "https://web3.career/kol-jobs" },
          { label: "Partnerships", href: "https://web3.career/partnership-jobs" },
          { label: "Marketing", href: "https://web3.career/marketing-jobs" },
          { label: "Community", href: "https://web3.career/community-manager-jobs" },
          { label: "BD", href: "https://web3.career/business-development-jobs" },
          { label: "Social media", href: "https://web3.career/social-media-jobs" },
          { label: "Growth", href: "https://web3.career/growth-jobs" },
          { label: "Ambassador", href: "https://web3.career/ambassador-jobs" },
          { label: "Moderator", href: "https://web3.career/moderator-jobs" },
        ],
      },
      {
        name: "CryptoJobsList",
        note: "One of the oldest boards. Strong on growth, community and BD.",
        href: "https://cryptojobslist.com/",
        chips: [
          { label: "Marketing", href: "https://cryptojobslist.com/marketing" },
          { label: "Community", href: "https://cryptojobslist.com/community" },
          { label: "Community manager", href: "https://cryptojobslist.com/community-manager" },
          { label: "Social media", href: "https://cryptojobslist.com/social-media" },
          { label: "BD", href: "https://cryptojobslist.com/business-development" },
          { label: "Content", href: "https://cryptojobslist.com/content" },
        ],
      },
      {
        name: "Cryptocurrency Jobs",
        note: "Startups and protocols, lots of non-technical roles.",
        href: "https://cryptocurrencyjobs.co/",
        chips: [
          { label: "Marketing", href: "https://cryptocurrencyjobs.co/marketing/" },
          { label: "Sales & BD", href: "https://cryptocurrencyjobs.co/sales/" },
          { label: "Remote", href: "https://cryptocurrencyjobs.co/remote/" },
        ],
      },
      {
        name: "Wellfound",
        note: "Early-stage startups, often with equity. Useful when the crypto boards are quiet.",
        href: "https://wellfound.com/jobs",
        chips: [{ label: "Marketing manager", href: "https://wellfound.com/role/r/marketing-manager" }],
      },
      { name: "Remote3", note: "Remote-only Web3 roles, no hybrid noise.", href: "https://www.remote3.co/remote-web3-jobs" },
      { name: "crypto.jobs", note: "CeFi and DeFi roles across marketing, ops and sales.", href: "https://crypto.jobs/" },
      { name: "CryptoJobs.com", note: "Another large board worth a weekly check.", href: "https://www.cryptojobs.com/" },
      { name: "BeInCrypto Jobs", note: "Job board from the BeInCrypto media site.", href: "https://beincrypto.com/jobs/" },
      { name: "JobStash", note: "Aggregates jobs from crypto company career pages.", href: "https://jobstash.xyz/jobs" },
      { name: "Sail On Chain", note: "Smaller and vetted: exchanges, L1s, L2s, DeFi.", href: "https://sailonchain.com/" },
      { name: "Crypto Careers", note: "General crypto board.", href: "https://crypto-careers.com/" },
    ],
  },
  {
    title: "Ecosystem and investor boards",
    intro: "Chains and funds list jobs across their whole portfolio. Teams here usually have funding, so they hire.",
    boards: [
      { name: "Solana Jobs", note: "Every team building on Solana.", href: "https://jobs.solana.com/jobs", chips: getroChips("https://jobs.solana.com") },
      { name: "Avalanche Jobs", note: "Avalanche ecosystem projects.", href: "https://jobs.avax.network/jobs", chips: getroChips("https://jobs.avax.network") },
      { name: "Dragonfly portfolio", note: "Companies backed by Dragonfly.", href: "https://jobs.dragonfly.xyz/jobs", chips: getroChips("https://jobs.dragonfly.xyz") },
      {
        name: "Ethereum Job Board",
        note: "Ethereum ecosystem roles.",
        href: "https://www.ethereumjobboard.com/jobs",
        chips: [
          { label: "Marketing", href: "https://www.ethereumjobboard.com/jobs?q=marketing" },
          { label: "Community", href: "https://www.ethereumjobboard.com/jobs?q=community" },
          { label: "Partnerships", href: "https://www.ethereumjobboard.com/jobs?q=partnerships" },
        ],
      },
      { name: "Midnight", note: "Careers at Midnight Network.", href: "https://midnight.network/careers" },
      { name: "Block", note: "Careers at Block (Square, Cash App, Bitkey).", href: "https://block.xyz/careers/jobs" },
    ],
  },
  {
    title: "Gigs, bounties and contests",
    intro: "Paid one-off work. Good for proof of work while you look for a full-time role.",
    boards: [
      { name: "Superteam Earn", note: "Bounties and projects from Solana teams.", href: "https://earn.superteam.fun/all/?tab=bounties" },
      { name: "LaborX", note: "Contract gigs paid in crypto.", href: "https://laborx.com/" },
      { name: "Dework", note: "DAO bounties and contributor work.", href: "https://dework.xyz/" },
      { name: "Scribble", note: "Writing and content contests.", href: "https://scribble.network/" },
      { name: "Wizz", note: "Creator campaigns and bounties.", href: "https://wizzhq.xyz/" },
      { name: "First Dollar", note: "Paid tasks for creators and marketers.", href: "https://app.firstdollar.money/" },
      { name: "Rova", note: "Quests and campaigns.", href: "https://rova.xyz/" },
    ],
  },
];

// ---------------------------------------------------------------- early-project radar
export const CALLERS = ["Alfa_or_Not", "jikannians", "weingfo", "supraEVM", "roulacase1"];

const fromAll = `(${CALLERS.map((h) => `from:${h}`).join(" OR ")})`;

export const CALLER_FEEDS: Chip[] = [
  { label: "All five in one feed", href: xLatest(fromAll) },
  {
    label: "Only their project calls",
    href: xLatest(`${fromAll} (early OR alpha OR gem OR launch OR mint OR whitelist OR testnet OR airdrop OR "just launched")`),
  },
];

export interface SavedSearch {
  title: string;
  why: string;
  query: string;
}

export const SAVED_SEARCHES: SavedSearch[] = [
  {
    title: "Early project calls",
    why: "New projects people are calling early. Pitch them before they have a team.",
    query: '("early project" OR "early alpha" OR "alpha call" OR "new gem" OR "just launched" OR "seed round") -rug -scam',
  },
  {
    title: "Teams hiring your role",
    why: "Hiring tweets often go out days before a job board listing, or never reach one.",
    query:
      '("we\'re hiring" OR "we are hiring" OR "now hiring" OR "join our team") (KOL OR collab OR partnerships OR "community manager" OR marketing) (web3 OR crypto OR NFT) -filter:replies',
  },
  {
    title: "Looking for collab or KOL managers",
    why: "Founders asking for exactly what you do.",
    query: '("collab manager" OR "collab managers" OR "KOL manager" OR "partnership manager") (hiring OR "looking for" OR DM) -filter:replies',
  },
  {
    title: "Projects open for collabs",
    why: "They want collabs but may have no one running them yet. Offer to.",
    query: '("open for collabs" OR "collabs open" OR "DM for collabs" OR "accepting collabs") -filter:replies',
  },
  {
    title: "Fresh funding",
    why: "A team that just raised is about to hire.",
    query: '("raised" OR "seed round" OR "pre-seed") (web3 OR crypto) "led by" -filter:replies',
  },
];

export const TOOLS: { name: string; handle: string; note: string }[] = [
  { name: "Frontrun", handle: "frontrunpro", note: "Chrome extension that shows which smart accounts follow a project." },
  { name: "Moni", handle: "getmoni_io", note: "Daily alpha reports and smart-follower scores." },
  { name: "Alphagate", handle: "alphagate_io", note: "X extension and Telegram bot for early projects." },
  { name: "Orbital", handle: "orbitalxyz", note: "Early project radar." },
];

export const ALPHA_GROUPS: { handle: string; note: string }[] = [
  { handle: "V3LCOR3", note: "Alpha community" },
  { handle: "BR4ted", note: "Alpha community" },
  { handle: "0xAlphaGEMs", note: "Alpha community" },
  { handle: "EmperorJournal_", note: "Alpha community" },
];

export const TG_BOTS: { name: string; href: string }[] = [
  { name: "SilentAlphaBot", href: "https://t.me/SilentAlphaBot" },
  { name: "redactedsystemsbot", href: "https://t.me/redactedsystemsbot" },
  { name: "alphadonalds", href: "https://t.me/alphadonalds" },
  { name: "DeG3nAlphas", href: "https://t.me/DeG3nAlphas" },
];

export const DM_TEMPLATE = `Hey [name], been following [project] since [your testnet / first thread]. The product looks solid, but [one specific gap you noticed, e.g. posts get 20 likes and there's no collab activity before mint].

That's what I fix. I've [your best result, e.g. closed 500+ collabs for X, or grew Y from 2K to 15K]. I can get [project] in front of the right communities and KOLs in the first week.

Happy to send a free 3-step plan for [project], no strings. Want it?`;

export const FOLLOW_UP = `Hey [name], bumping this in case it got buried. I put together a few quick ideas for [project]'s [launch / collabs], happy to send them over if useful.`;
