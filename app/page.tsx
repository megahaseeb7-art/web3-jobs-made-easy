import { getJobs } from "@/lib/jobs";
import {
  ALPHA_GROUPS,
  BOARD_GROUPS,
  CALLERS,
  CALLER_FEEDS,
  DM_TEMPLATE,
  FOLLOW_UP,
  SAVED_SEARCHES,
  TG_BOTS,
  TOOLS,
  xLatest,
  xProfile,
} from "@/lib/links";
import HeroTicker from "@/components/HeroTicker";
import JobScreener from "@/components/JobScreener";
import CopyButton from "@/components/CopyButton";
import DmTracker from "@/components/DmTracker";
import { XLogo } from "@/components/Icons";

// Re-fetch the job boards at most every 30 minutes.
export const revalidate = 1800;

export default async function Home() {
  const { jobs, sources, fetchedAt } = await getJobs();
  const tickerJobs = jobs.slice(0, 6);
  const sourceNames = sources.filter((s) => s.enabled).map((s) => s.name);
  const sourceList =
    sourceNames.length > 1 ? `${sourceNames.slice(0, -1).join(", ")} and ${sourceNames[sourceNames.length - 1]}` : sourceNames[0];

  return (
    <>
      <a className="skip" href="#jobs">
        Skip to jobs
      </a>
      <header className="nav">
        <a className="wordmark" href="#top" aria-label="Web3 Jobs made easy by Haseeb, home">
          <span className="wordmark-main">Web3 Jobs made easy</span>
          <span className="wordmark-by">by Haseeb</span>
        </a>
        <nav aria-label="Sections">
          <a href="#jobs">Jobs</a>
          <a href="#radar">Early projects</a>
          <a href="#boards">Boards</a>
          <a href="#playbook">Playbook</a>
        </nav>
        <a className="nav-live" href="#jobs">
          <span className="live-dot" aria-hidden="true" />
          {jobs.length} live roles
        </a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <h1>One tab for every Web3 collab, KOL and marketing job.</h1>
            <p className="lede">
              Live roles from the top crypto job boards, filtered for the people who grow projects. Plus the X searches
              that surface new projects before they post a job, and a playbook for landing one.
            </p>
            <div className="hero-ctas">
              <a className="btn btn-apply btn-lg" href="#jobs">
                Browse {jobs.length} live roles
              </a>
              <a className="btn btn-ghost btn-lg" href="#radar">
                Find early projects
              </a>
            </div>
            <p className="hero-foot">Free for everyone. No sign-up, no tracking.</p>
          </div>
          <HeroTicker jobs={tickerJobs} fetchedAt={fetchedAt} />
        </section>

        <section id="jobs" className="section">
          <div className="section-head">
            <h2>Live roles</h2>
            <p>
              Collab, KOL, partnerships, BD, marketing, growth, community, social and ambassador roles. Star the ones you
              like, tick them once you apply, and use the X and LinkedIn buttons to find the team and DM them directly.
            </p>
          </div>
          <JobScreener jobs={jobs} sources={sources} />
        </section>

        <section id="radar" className="section">
          <div className="section-head">
            <h2>Early-project radar</h2>
            <p>
              Most collab and KOL gigs never reach a job board. They go to whoever gets to the team first. These accounts
              and searches surface projects while the team is still small and still hiring its first marketers.
            </p>
          </div>

          <div className="radar-grid">
            <div className="panel callers">
              <h3>Callers to watch</h3>
              <p className="panel-note">These accounts call early projects. Check their latest posts once or twice a day.</p>
              <ul className="caller-list">
                {CALLERS.map((h) => (
                  <li key={h}>
                    <a className="caller-handle" href={xProfile(h)} target="_blank">
                      @{h}
                    </a>
                    <a className="btn btn-ghost btn-sm" href={xLatest(`from:${h}`)} target="_blank">
                      <XLogo size={12} /> Latest posts
                    </a>
                  </li>
                ))}
              </ul>
              <div className="caller-feeds">
                {CALLER_FEEDS.map((f, i) => (
                  <a key={f.label} className={`btn ${i === 0 ? "btn-apply" : "btn-ghost"}`} href={f.href} target="_blank">
                    {f.label}
                  </a>
                ))}
              </div>

              <h3 className="sub-h">Make it your own X List</h3>
              <ol className="steps-mini">
                <li>Open a caller&apos;s profile, tap the three-dot menu and choose &ldquo;Add/remove from Lists&rdquo;.</li>
                <li>Create a private List called &ldquo;Early calls&rdquo; and add all five.</li>
                <li>Pin the List so it sits next to your home timeline.</li>
              </ol>
            </div>

            <div className="panel searches">
              <h3>Saved X searches</h3>
              <p className="panel-note">Each one opens on the Latest tab. Bookmark the ones you use and refresh them daily.</p>
              <ul className="search-list">
                {SAVED_SEARCHES.map((s) => (
                  <li key={s.title}>
                    <div className="search-text">
                      <strong>{s.title}</strong>
                      <span>{s.why}</span>
                    </div>
                    <div className="search-actions">
                      <a className="btn btn-apply btn-sm" href={xLatest(s.query)} target="_blank">
                        Run on X
                      </a>
                      <CopyButton text={s.query} label="Copy query" />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="panel">
              <h3>Check a project before you pitch</h3>
              <p className="panel-note">
                Paste a new project into one of these. If five or more smart accounts (VCs, KOLs, founders) already follow
                it, it&apos;s worth a closer look.
              </p>
              <ul className="link-list">
                {TOOLS.map((t) => (
                  <li key={t.handle}>
                    <a href={xProfile(t.handle)} target="_blank">
                      {t.name}
                    </a>
                    <span>{t.note}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="panel">
              <h3>Where alpha shows up first</h3>
              <p className="panel-note">Communities where OGs share projects before they trend. Apply to join their Discords.</p>
              <ul className="handle-row">
                {ALPHA_GROUPS.map((g) => (
                  <li key={g.handle}>
                    <a href={xProfile(g.handle)} target="_blank">
                      @{g.handle}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="panel-note">Telegram bots the community uses:</p>
              <ul className="handle-row">
                {TG_BOTS.map((b) => (
                  <li key={b.name}>
                    <a href={b.href} target="_blank">
                      {b.name}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="warn">Never connect a wallet to a bot or share a seed phrase with one. Check who runs it first.</p>
            </div>
          </div>
        </section>

        <section id="boards" className="section">
          <div className="section-head">
            <h2>Every other board, already searched</h2>
            <p>
              The roles above come from boards with public feeds. For everything else, each chip opens the board already
              searched for your niche, so it&apos;s one click instead of ten.
            </p>
          </div>
          {BOARD_GROUPS.map((g) => (
            <div key={g.title} className="board-group">
              <div className="board-group-head">
                <h3>{g.title}</h3>
                <p>{g.intro}</p>
              </div>
              {g.boards.some((b) => b.chips?.length) ? (
                <ul className="boards">
                  {g.boards
                    .filter((b) => b.chips?.length)
                    .map((b) => (
                      <li key={b.name} className="board">
                        <div className="board-info">
                          <a className="board-name" href={b.href} target="_blank">
                            {b.name}
                          </a>
                          <span className="board-note">{b.note}</span>
                        </div>
                        <div className="board-chips">
                          {b.chips!.map((c) => (
                            <a key={c.label} className="chip chip-link" href={c.href} target="_blank">
                              {c.label}
                            </a>
                          ))}
                        </div>
                      </li>
                    ))}
                </ul>
              ) : null}
              {g.boards.some((b) => !b.chips?.length) ? (
                <ul className="board-tiles">
                  {g.boards
                    .filter((b) => !b.chips?.length)
                    .map((b) => (
                      <li key={b.name}>
                        <a className="tile" href={b.href} target="_blank">
                          <span className="board-name">{b.name}</span>
                          <span className="board-note">{b.note}</span>
                        </a>
                      </li>
                    ))}
                </ul>
              ) : null}
            </div>
          ))}
        </section>

        <section id="playbook" className="section">
          <div className="section-head">
            <h2>How to actually land it</h2>
            <p>
              Applying on a board puts you in a pile that bots filter. The people who get hired fastest go around the pile
              and talk to the team.
            </p>
          </div>

          <ol className="steps">
            <li>
              <h3>Spot the opening</h3>
              <p>Here, on X, or in a project&apos;s Discord. Apply on the board too, but don&apos;t stop there.</p>
            </li>
            <li>
              <h3>Find the people</h3>
              <p>
                Search the project on X, follow the founder and the marketing lead, join their Discord. The X and LinkedIn
                buttons next to each role do the searching for you.
              </p>
            </li>
            <li>
              <h3>DM with a reason</h3>
              <p>
                Point out one problem you noticed, offer the fix, ask for a small yes. Three short paragraphs at most, and
                make the first line about them, not you.
              </p>
            </li>
            <li>
              <h3>Follow up once</h3>
              <p>Wait three or four days, then bump it. Plenty of founders only clear their DMs once a week.</p>
            </li>
          </ol>

          <div className="playbook-grid">
            <div className="panel template">
              <div className="template-head">
                <h3>Cold DM template</h3>
                <CopyButton text={DM_TEMPLATE} />
              </div>
              <pre>{DM_TEMPLATE}</pre>
              <div className="template-head">
                <h3>Follow-up</h3>
                <CopyButton text={FOLLOW_UP} />
              </div>
              <pre>{FOLLOW_UP}</pre>
            </div>

            <div className="stack">
              <div className="panel">
                <h3>It&apos;s a numbers game</h3>
                <p className="panel-note">
                  Ten DMs a day is 70 a week and about 300 a month. It&apos;s hard to send 300 good DMs and hear nothing
                  back.
                </p>
                <DmTracker />
              </div>
              <div className="panel">
                <h3>No experience yet?</h3>
                <p className="panel-note">
                  Join a project as a mod. Learn how communities actually run, show up every day, and the next role
                  usually comes from inside.
                </p>
              </div>
            </div>

            <div className="panel">
              <h3>Show proof of work</h3>
              <ul className="ticks">
                <li>Tailor your CV for every role. One generic CV loses to one written for the job.</li>
                <li>Turn your CV into a simple portfolio site and put the link in your X bio.</li>
                <li>Make your X profile the proof: pin your best result and keep client feedback in your highlights.</li>
                <li>
                  Send free samples. Find a project with a good product and weak content, make one post or thread for them,
                  and send it to the founder with an offer to do it monthly.
                </li>
              </ul>
            </div>

            <div className="panel">
              <h3>Stay safe</h3>
              <ul className="ticks">
                <li>Check the company before you send anything: website, team, and how old their X account is.</li>
                <li>Never pay to apply, for training or for a &ldquo;starter kit&rdquo;.</li>
                <li>Never connect a wallet, sign a transaction or install software for a test task.</li>
                <li>Don&apos;t send ID documents until you have a written offer.</li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>
          Built by{" "}
          <a href="https://x.com/0xhaseebkhan" target="_blank">
            @0xhaseebkhan
          </a>
          . Free to use and share.
        </p>
        <p className="footer-note">
          Jobs come from the public feeds of {sourceList}, and every listing links to its original post. Not affiliated with any board or project listed here. Always do your own
          checks before applying.
        </p>
      </footer>
    </>
  );
}
