const trxProject = {
  title: 'The Repo Exchange',
  tagline: 'A simulated stock market for GitHub repos',
  description:
    "A simulated market where GitHub repos trade like stocks. Every hour, one versioned formula prices each repo by its size and how fast it's gaining stars. The Node ledger, the Python worker and the Next.js frontend each implement that formula and test it against the same fixtures, and every listing page works its price out line by line and says where each number came from. Orders are re-priced on the server, rejected if the price moved more than 1% since the ticket opened, and filled in a single row-locked transaction. You can also open calls: even-money stakes on a repo reaching a star count by a date, settled against GitHub. A demo account lets you trade without an email address.",
  longform: [
    "TRX turns GitHub into a market. Every repo is a listing, and its price is its size times how fast it's growing. Size comes from its stars, forks, watchers, open PRs and open issues. Growth comes from the stars it gained in the last week and the last day, so a price falls when growth slows, even while stars are still coming in. Open PRs and issues are log-scaled, so 5,000 open PRs add about $8.50 to a repo's size instead of $5,000. GitHub only shows today's star count, so the two earlier ones come from TRX's own hourly readings. Each listing page says where every number came from, and its lines add up to the price you trade at.",
    "A Python worker reprices everything once an hour on GitHub Actions, pulling the main listings from four GitHub searches. It reads a repo's open PR count from the pagination header of a one-item page, so counting 5,000 PRs costs a single request, backs off exponentially on rate limits (GitHub's Retry-After wins when it sends one), and commits each listing on its own so a run that gets cut off keeps what it already priced. The same formula lives in the ledger and the frontend too, and all three copies run against one fixture file. Wiring that up caught two places where the Node and Python copies of an earlier formula disagreed: one measured recency in fractional days and the other in whole days, and they rounded half-cents differently.",
    "The formula is on its third version, PRICING-3. Moving to it changed every price at once, and that shouldn't hand anyone a gain or a loss. So each listing switches in a transaction that also scales the average price of everyone holding it by the same ratio, and every holding stays up or down by the percentage it was. Trading carries on meanwhile: an order on a listing that's mid-switch waits, then fills at the new price or gets refused because the price changed. Running the script twice changes nothing, and it can put everything back.",
    "A repo's owner controls its issues and PRs, so they can move its price. On an empty repo, closing 20 issues and opening 50 PRs multiplies it by about 4.5. So the ledger limits how much of a repo an account can buy: $0.10 per star from 5,000 stars up, and $100 in total across smaller repos and ones people added in the last week. An owner can still earn something from moving a price, and the README works out how much.",
    "The client's price is never trusted. On every order the ledger re-reads the price, rejects the order if it moved more than 1%, and fills it in one transaction that locks the listing, then the account, then the holding, so two orders can't spend the same cash; if Postgres aborts it to break a deadlock, it retries. The browser never queries the database at all: every read and write goes through the ledger, which verifies the Supabase token, with row-level security on every table as a second layer. Accounts are email and password or Google on Supabase Auth, with reset emails sent through Resend and Cloudflare Turnstile on sign-up, sign-in and reset. A demo account needs no email: it gets its own $100,000 and shares in up to four listings, trades by the same rules, and is deleted when you sign out or after seven days.",
    "Calls let you stake cash on a repo reaching a star count by a date, at even money. Even money only works if the target isn't a sure thing, so the ledger sets a floor on it. The floor takes the fastest of the repo's recent paces (the last week's, the last day's, and 60% of the last six hours'), projects it to the deadline, and slows it down as the gain gets large next to the repo's size. On TRX's hourly counts from November 10 to December 23, 2026, a call of up to 30 days at the floor would have won about three times in ten. An hourly job settles expired calls, claiming rows with SKIP LOCKED so overlapping runs split the work instead of paying twice, and each call settles inside its own savepoint so one bad row can't hold up the rest.",
    "Prices change once an hour, so the listings page asks for them every five minutes and stops while its tab is hidden. It used to ask every five seconds, and I'd rather not get a denial-of-wallet invoice from my own frontend. Opening an order ticket asks too, so the ticket starts from the current price. The ledger caches that response for five seconds and makes requests that land mid-refresh wait on the same query, so Postgres sees at most one listings query every five seconds however many tabs are open.",
    "Then Railway's free trial ran out mid-production and the API went dark. Rebuilding it on Render surfaced a bug where the API worked locally and 500'd in prod with two different errors: Supabase's direct database hostname is IPv6-only, and Render couldn't route IPv6 at all. Supabase's connection pooler fixed it, and while the hood was open I audited the git history for leaked keys and cleared every flagged Dependabot alert, 27 of them across three ecosystems.",
    "The next outage was quieter. GitHub's own schedule was running the hourly job about every four hours, so I gave a small Cloudflare Worker the job of starting it on time. Its token wasn't allowed to start workflows, GitHub refused every request, and the only record was in the Worker's own logs. Pricing stopped for 44 days, from September 27 to November 10. Now a separate workflow checks the newest price every three hours, and if it's more than three hours old the run fails and GitHub emails me.",
  ],
  highlights: [
    {
      skill: 'Transactions',
      title: 'Orders that can’t double-spend',
      proof: 'The server re-prices every order, rejects it if the price moved more than 1%, and fills it in one transaction that locks the listing, then the account. Deadlocks retry on their own.',
    },
    {
      skill: 'Concurrency',
      title: 'Settlement that can’t pay out twice',
      proof: 'Expired calls are claimed with SKIP LOCKED, so overlapping jobs split the work, and each one settles inside its own savepoint so a bad row can’t stall the rest.',
    },
    {
      skill: 'Testing',
      title: 'One pricing formula in three languages, kept in sync',
      proof: 'The Node, Python and TypeScript copies run one shared fixture suite on every push. Setting it up caught two real mismatches in an earlier formula, one of them half-cent rounding.',
    },
    {
      skill: 'Migrations',
      title: 'A new formula that left every return the same',
      proof: 'Each listing switches in one transaction that scales its holders’ average prices by the same ratio, so every percentage gain or loss stays put. It’s safe to run twice and can be reversed.',
    },
    {
      skill: 'Market design',
      title: 'A limit on trading your own repo',
      proof: 'An owner can move a price with issues and PRs, so the ledger limits what an account can buy: $0.10 a star from 5,000 stars up, and $100 in total across smaller or newly added repos.',
    },
    {
      skill: 'Security',
      title: 'The browser never touches the database',
      proof: 'Every read and write goes through the ledger, which verifies the Supabase token. Row-level security backs it up, and Turnstile guards sign-up, sign-in, resets and demo accounts.',
    },
    {
      skill: 'Data pipeline',
      title: 'A GitHub ingester that survives rate limits',
      proof: 'Hourly on GitHub Actions, with backoff that honors Retry-After, a single request to count even 5,000 open PRs, and per-listing commits so a cut-off run keeps its work.',
    },
  ],
  tech: ['Next.js', 'Node / Express', 'Python', 'PostgreSQL', 'Supabase Auth', 'Google OAuth', 'Resend', 'GitHub Actions', 'Cloudflare Workers', 'Vercel', 'Render'],
  github: 'https://github.com/zakiaminn/TheRepoExchange',
  live: 'https://therepo.exchange',
  liveLabel: 'therepo.exchange',
  demoVideo: '/TRX-demo.mp4',
  poster: '/posters/trx.webp',
  demoSize: [1920, 1080],
  demoDuration: 18,
  pullQuote:
    "The API worked locally and died in prod with two different errors: Supabase's direct DB hostname is IPv6-only, and Render couldn't route IPv6 at all.",
};

const batinProject = {
  title: 'Batin',
  tagline: 'Options flow, split by who is behind it',
  phase: 'Closed until 2028',
  status: 'Research build, private repo',
  writeup: '/batin/',
  comingSoon: false,
  description:
    "An options order-flow engine built around one question: does big money trading against the crowd say where a stock goes next? A nightly Python ETL, TimescaleDB and FastAPI ran on one free ARM server, behind a Next.js terminal. Then I tested the signal: point-in-time backtests, then billions of option trades under rules committed in advance, with a held-out year scored once. Twelve analyses found no usable edge, and I said so. A thirteenth, a separate, narrow pre-earnings rule on fresh data, passed its locked test thinly: right 50.6% of the time, about even odds it is real. A second test of it, on 2026 to 2028 data, was locked in October 2026 and has not been read. Batin carries no predictive claim.",
  longform: [
    "Batin started as a product idea: read the options market, work out when big money is on the other side of the crowd, and score it. Two numbers came out: a Batin Index for the divergence, bounded at ±100, and a Trap Score from 0 to 100 for how sharply the two sides oppose. I positioned it as a tool firms could license, and never sold it. Before anyone paid for it, I wanted to know whether the score says anything about what a stock does next. Twelve analyses (five end-of-day backtests, two locked trade-level tests, three wider explorations, two screens of published ideas) found no usable edge. A thirteenth, a separate, narrow pre-earnings rule, passed its locked test thinly (right 50.6% of the time, about even odds it is real). A second locked test of that rule waits on data that did not exist when I locked it.",
    "The system came first. Every weekday evening until November 2026, after the data vendor ThetaData's 17:15 ET report, a Python ETL loaded about 140,000 contract rows into TimescaleDB, over 25 million in all. The database and a FastAPI engine ran under Docker Compose on an Oracle ARM VM that cost $0 a month. The vendor's SDK ships no ARM wheel, so the Docker build compiles it from its Rust source. All the scoring lives in one math module with 87 unit tests, after an audit found three copies of the formulas that could drift apart. A cache built after each nightly load took the screener from about 26 seconds a request to well under one.",
    "Then I tested it the way I'd want anyone's signal tested. In August 2026 I rebuilt the score point-in-time, with no look-ahead, and measured where each stock went next, net of the market's own move. Five backtests on end-of-day data agreed, and re-testing after two fixes to the math moved nothing. On 12 mega-caps the five-day hit rate was 53.6%, with a confidence interval of 49.6% to 57.5%: a coin flip. Higher Trap Scores did worse, not better. A wider run across 519 tickers, with its rules written down first, put the hit rate for Trap Scores of 60 and up at 43.6% (29.3% to 59.0%). It did not validate.",
    "End-of-day data folds a whole day of trading into one row per contract, so a big total could be one order or many small ones. In October 2026 I moved to ThetaData's trade-level tier ($80 a month): every US option trade, with the quote just before it. A pilot of 118.4 million trades checked the feed first: volume matched the end-of-day totals (median ratio 1.000). Then I pre-registered the test, committing its rules before computing a single later return: 100 tickers set by option volume in a week before the test period, a development year, and a held-out year that alone decides pass or fail. Split orders are glued back together, big means the top 0.1% of orders for that stock, and multi-leg spread trades are dropped.",
    "Locked rules can only change through dated amendments, and the one that mattered came from a smoke test. Delta (how far an option moves with the stock) was meant to come from each day's 17:15 report. But for contracts expiring that day (53% of SPY's trades) that delta is just the outcome: about 1 if they finished in the money, 0 if not. That leaks the day's result into the test: using it would have dropped 22% of SPY's trades, the losing ones. Delta now comes from the previous trading day. Then the backfill: about 2.55 billion trades in 18.6 hours, four API requests at a time, resumable with atomic writes, pausing itself while the nightly ETL ran. Its only two failed ticker-days were symbol-change days, fixed in another amendment.",
    "The development year was the rehearsal, and it showed big money getting more wrong as the Trap Score rose. That suggested a second idea: bet against big money (fade it) at the biggest standoffs. I pre-registered it before the held-out year was scored, with a stricter interval for running two tests (Bonferroni), and disclosed where the idea came from. Then the held-out year was scored once, on October 8, 2026. Following big money was right 49.4% of the time (47.9% to 50.8%) over 11,389 events. Fading it was right 51.1% (47.5% to 54.3%) over 2,565. Both intervals include 50%. Both fail. A coin flip both ways, on a year the rules had never seen.",
    "Then a wider question: does this data predict anything? I re-pulled both years at the order level, about 2.57 billion trades rebuilt into orders, and explored the development year only. The strongest idea in the literature is flow pressure, heavy buying minus heavy selling (Muravyev, Journal of Finance, 2016). The option's next-day return, hedged against the stock's move, was +5.5 basis points (0.055%, t = 0.69): no different from zero, against a median bid-ask spread of 2.6% to 3.4%. A test of demand for volatility pointed the wrong way. Across 1.69 million single-leg orders of $100,000 or more, bullish-leaning days beat bearish ones by 4 basis points over five days (−15 to +26). I sliced that about 25 ways. Nearly every interval included zero, about what chance gives.",
    "One exception, how big orders lean before earnings, had an economic story, so it got its own locked test. The held-out year was already scored and could not be reused, so I pulled two fresh years, 2022 to 2024: about 1.68 billion more trades, about 4.25 billion in all. I stress-tested the rules, then locked five pass/fail gates in a commit. Before scoring, I checked earnings dates against the companies' own releases (yfinance had Costco off by a week) and corrected six in a dated amendment. The development year's own numbers would fail the gates. Scored once, on October 10, 2026, the rule passed all five. Before earnings, bullish-leaning days beat bearish ones by 56 basis points over five days, net of the market (95% interval: 5 to 108).",
    "A thin pass: that interval clears zero by 5 basis points. The rule was right 50.6% of the time, so the gap comes from the size of the moves, not from being right more often. One stock, Carvana, supplies about a quarter of it. It is not a trading system, and Batin still carries no predictive claim. After a hard review I put the odds it is real at 40 to 50%, so it needed a second test on data nobody had seen. I first built a nightly tracker for it, then withdrew it before its first entry: keeping the data feed on for two years would have cost about $1,900 to settle an effect too small to trade.",
    "Before that, I screened two ideas from published research on data I had already used, with the rules locked before scoring. Option volume against stock volume showed nothing: +1.9 basis points over a week (−26 to +30). Earnings-reaction drift met three of its four gates and failed the fourth, a check that removes each stock's own average return. Only after scoring did I see that this check is unfair to a signal that is itself a price move, because the average contains the stock's own earnings jumps. I reported it as a fail anyway. A locked test is scored once, under the rules it was locked with.",
    "The second test of the pre-earnings rule costs one month of data instead of two years. Everything that could be chosen (the rule, the code that builds and scores the orders, the stock lists, the dates and the pass bars) was pinned by hash in October 2026, before any of its data existed. In October 2028 the trades get pulled from the vendor's history, and the result is read once after four earnings seasons and once after eight, against stop and confirm rules fixed in advance. The hashes that fix it are public, posted about three weeks late with a dated note saying so. Until the read the summary is short: one rule passed one pre-registered test on 2022 to 2024 data, and a second test on 2026 to 2028 data is locked and unread. No money is traded.",
  ],
  highlights: [
    {
      skill: 'Data engineering',
      title: '4.25 billion option trades on a free server',
      proof: 'Four years of trade-level data, 103,200 ticker-days with zero failures, pulled four API requests at a time with resumable, atomic writes on an ARM VM with 2 cores and 12 GB of RAM.',
    },
    {
      skill: 'Market microstructure',
      title: 'Orders rebuilt from raw exchange trades',
      proof: 'Trades are marked buys or sells from the quote just before them, and trades on the same contract and side within 10 ms are glued into one order. Rebuilt volume matched official end-of-day totals.',
    },
    {
      skill: 'Statistics',
      title: 'A pre-registered test that said no',
      proof: 'Two tests had their rules committed before the held-out year was scored, and it was scored once. Following big money was right 49.4% of the time (47.9% to 50.8%) over 11,389 events. Both failed.',
    },
    {
      skill: 'Research integrity',
      title: 'A look-ahead leak caught before it counted',
      proof: 'Same-day data would have given contracts expiring that day, 53% of SPY’s trades, a delta that is just the day’s outcome. A smoke test caught it, and the fix went in as a dated amendment.',
    },
    {
      skill: 'Research design',
      title: 'A thin pass, and a second test locked before its data exists',
      proof: 'One narrow rule passed its locked test thinly: right 50.6% of the time, about even odds it is real. Its second test, on 2026 to 2028 data, had the rule, code, stock lists and pass bars pinned by hash in October 2026. It has not been read.',
    },
  ],
  pipeline: [
    { stage: 'Ingest', nodes: ['ThetaData', 'yfinance'], note: 'Nightly ETL after the 17:15 ET report, plus resumable trade-level pulls' },
    { stage: 'Store', nodes: ['TimescaleDB', 'Parquet'], note: 'Over 25 million nightly rows in hypertables, 262 million rebuilt orders in Parquet' },
    { stage: 'Score', nodes: ['FastAPI engine'], note: 'One shared math module, 87 unit tests' },
    { stage: 'Show', nodes: ['Next.js terminal', 'Landing demo'], note: 'The landing demo gets derived signals only, through a cached proxy' },
    { stage: 'Test', nodes: ['Point-in-time backtests', 'Locked held-out tests', 'Deferred locked test'], note: 'Twelve analyses, no usable edge. One narrow rule passed a locked test thinly (right 50.6% of the time, about even odds). A second test on 2026 to 2028 data is locked and unread' },
  ],
  pipelineNote: 'One ARM server at $0 a month ran the database, the engine and the multi-billion-trade pulls. Only derived signals ever reach the landing demo, because raw vendor data can’t be redistributed.',
  tech: ['Python', 'pandas / NumPy', 'FastAPI', 'TimescaleDB', 'PostgreSQL', 'Parquet', 'Next.js', 'Docker Compose', 'Linux', 'Oracle Cloud (ARM)'],
  demoVideo: '/Batin-demo.mp4',
  poster: '/posters/batin.webp',
  demoSize: [1600, 900],
  demoDuration: 14.3,
  // The recording opens on the sales page, so this says what it is wherever the recording shows.
  demoNote: 'The product I meant to license to trading firms. Its signal failed my tests, and I never sold it.',
  demoCaption: 'Recorded on the real engine, with the board as of the Sep 25, 2026 close. No sample data.',
  pullQuote: 'Twelve analyses said no. The thirteenth cleared its bar by 5 basis points, so I call it about even odds and locked a second test for 2028.',
};

const zoneDocketProject = {
  title: 'ZoneDocket',
  tagline: 'Planning decisions near your project, and what’s coming up',
  description:
    "ZoneDocket shows builders, designers and planning consultants what the Committee of Adjustment decided around an address in Toronto, Oakville and Burlington, and sends a free Monday email of what's coming up for planning approval in five GTA towns. It reads agendas and minutes from Oakville, Burlington, Mississauga and Milton, plus Toronto's open data, and turns each planning item into a record: address, file number, ward, hearing time, height, applicant and decision. Anyone can check a Toronto address without an account. Paid plans add the full map of past decisions and email alerts on saved searches.",
  longform: [
    "ZoneDocket answers two questions for people who build in the GTA: what did the Committee of Adjustment decide near my project, and what's coming up? The committee rules on minor variances, which are permission to build a little outside the zoning by-law. Its decisions are public, but they're spread across city data files and meeting minutes in different portals and formats. ZoneDocket reads them into one database. Type a Toronto address and it shows how many variances were approved, refused or withdrawn within 250 metres since 2017, and the three nearest files. A paid plan adds the full list on a map and email alerts on saved searches, and a free Monday email lists what's coming up in five towns. Every item links back to the town's own page, and anything the town's text doesn't state is left empty instead of guessed.",
    "Oakville, Burlington, Mississauga and Milton all publish on the same meeting platform, eSCRIBE, so one connector covers all four. It calls the same meeting list endpoint the portal's own page uses, fetches each HTML agenda and minutes page, and splits it into items. The crawler names itself in its user agent with a contact address, reads robots.txt first, makes at most one request per second per host, and stores every raw page once, keyed by its sha256, so nothing is fetched twice. The first six-month Oakville sync came back with 51 meetings, 74 pages and 1,530 items.",
    "Then the limits. Every file on those portals (agenda PDFs, staff reports, public notices) sits behind a Cloudflare browser check, and Toronto's council site answers every automated request, robots.txt included, with a 403 from Akamai. Both are bot checks, and ZoneDocket doesn't work around bot checks: no faked browser, no headless browser. So it's built on the HTML agendas and minutes it is allowed to read, and links out to the PDFs, which open fine in a reader's own browser. Toronto comes in through the City's open data portal instead, which publishes both application datasets daily.",
    "Reading the pages is mostly learning each town's habits. Oakville's Committee of Adjustment agendas title a hearing with nothing but its file number and address, and the decision lives in the minutes as a motion. Council by-laws are listed by number only, and one motion under the last of them passes the whole list, sometimes \"with the exception of\" one, while a by-law that failed says so in its own title. Burlington's Committee of the Whole only recommends and council decides two weeks later, so its votes show as \"Recommended for approval\", never as a decision. File numbers come in shapes like A/026/2026, B 26/05, OPA.1315.13 and 24T-26002/1312, and the rules know each town's.",
    "A past decision only helps if you can find the ones nearby. Every address in an agenda or a city file is matched to the town's own address points, about 525,000 of them in Toronto, and the matcher never guesses between two streets that both fit: the free check asks which one you meant. PostGIS then finds the decided files from 100 metres to 5 kilometres away, narrowed by outcome, by how recent it is and, in Toronto, by kind of work. The same data runs a public page of totals. By mid-December 2026 Toronto's committee had decided 28,283 minor variance files since 2017, and it approved 92.2% of them.",
    "None of that counts until it's measured. A labelling page shows each stored item's text beside a form, and the land-use answer and the type always start empty, so a label is never just the rules' own answer copied back. 201 labelled items across the four eSCRIBE towns live in the repo, and a scorer grades the rules on them before and after every change: whether each item was split out whole, its type, and its address, file number and decision, where an empty field counts as right when the text doesn't state it. The targets are 95% for splitting and 90% for the rest. Every rule change gets a version number and its scores are recorded against it. On Oakville, decisions went from 9 of 17 right on the second version of the rules to every one. The rules now meet every target but one: they name the right type for 164 of the 201, or 82%.",
    "The scores carry a caveat I keep right next to them: the rules were written from the same six months of meetings the test sets come from, and 51 of the 201 labelled items share an item, an address or a file number with the rule tests. Leaving those out, the rules alone still score between 90% and 100% on address, file number and decision in Burlington, Mississauga and Milton. To keep that honest over time, a monthly check picks a fresh set only from meetings held after the rules were written, scores it beside the test set, and no rule is ever written from a fresh label.",
    "Toronto taught me to date things by when they appear. The City posts a Committee of Adjustment decision about a week after its hearing, and a new development file reaches the open data about two weeks after it was submitted. Both are dated by the day they happened, so a digest that looked seven days back missed most of them. Now each event keeps the time a sync first saw it, and the digest picks decisions and filings by that, so each one shows once, in the week it appeared, still carrying its hearing's day. A decision that changes, deferred and then approved, counts as new again, because that's news. Running the same files twice changes nothing.",
    "The Monday email goes out by itself. On Sunday evening I get a preview that says who gets what, and I can hold the issue. From 7 on Monday morning each reader gets their own copy, built from the towns and Toronto wards they picked, once. Alerts on saved searches follow the same rule: each match is written down before its email is sent, so nothing goes out twice. The emails themselves are HTML like it's 2005, with table layout and inline styles because mail apps strip most CSS, and a plain text version beside it.",
    "Accounts and payments came last. People sign in with an emailed link, a password, Google or Microsoft, and a new account gets 14 days of the paid plan without a card. After that Stripe takes the payment, and only Stripe's own signed message can change a plan. Each one is checked against the signing secret and refused if it's more than five minutes old, so nothing a browser says after checkout is trusted. The free address check is open to anyone, so it's limited to a few a day. It counts visitors by a scrambled code that starts over daily, and it never writes down the address they typed.",
    "It all runs on one server under Docker Compose: Postgres 16 with PostGIS, Redis, the FastAPI service, the arq workers and the Next.js site. The two ports it opens are bound to localhost, and zonedocket.com comes in through a Cloudflare Tunnel that dials out from the server, so nothing is open to the internet. One proxy decides who gets what on every request. The SSH tunnel and staff signed in through Cloudflare Access, whose token is checked against the team's keys, issuer, audience and expiry, get the whole app. Everyone else gets a fixed list of pages and forms, and anything off that list, the admin pages included, is a 404. A deploy ships only the last commit, and a source that keeps failing or brings nothing new for 14 days raises an alert on the admin page.",
  ],
  pullQuote:
    'The day after 30 Committee of Adjustment hearings, Toronto’s open data held one decision. A digest that looked a week back would have missed nearly all of them.',
  pipeline: [
    { stage: 'Fetch', nodes: ['eSCRIBE (4 towns)', 'Toronto open data'], note: 'HTML agendas and minutes, daily open data files' },
    { stage: 'Store', nodes: ['PostgreSQL / PostGIS'], note: 'Every raw page kept once, by sha256' },
    { stage: 'Read', nodes: ['Splitter', 'Extraction rules'], note: 'Graded against 201 labelled items' },
    { stage: 'Place', nodes: ['Address matcher'], note: 'Matched to each town’s own address points' },
    { stage: 'Serve', nodes: ['zonedocket.com', 'Monday email', 'Alerts'], note: 'Every item linked to the town’s own page' },
  ],
  pipelineNote: 'One server under Docker Compose, reached through a Cloudflare Tunnel with no open ports.',
  highlights: [
    {
      skill: 'Data pipeline',
      title: 'Five towns’ records, read into one schema',
      proof: 'Python workers read four towns’ agendas and minutes every three hours and Toronto’s open data every day, then pull out addresses, file numbers, hearing times and decisions.',
    },
    {
      skill: 'Maps and search',
      title: 'Decisions near an address, on a map',
      proof: 'Addresses are matched to the towns’ own address points, and PostGIS finds decided files from 100 metres to 5 kilometres away, by outcome and by year. Toronto goes back to 2017.',
    },
    {
      skill: 'Testing',
      title: 'Rules scored against labelled agendas',
      proof: '201 labelled items grade the rules before and after every change. More than 3,000 tests run on every push to main, across the Python service and the web app.',
    },
    {
      skill: 'Data integrity',
      title: 'Unknown stays empty',
      proof: 'If the town’s text doesn’t state a fact, the field is left blank instead of guessed. Imports are safe to run twice: reading the same files again changes nothing.',
    },
    {
      skill: 'Payments',
      title: 'Only Stripe can change a plan',
      proof: 'Plans change on Stripe’s signed webhook and nothing else. Each event’s signature is checked, and one more than five minutes old is refused.',
    },
    {
      skill: 'Infrastructure',
      title: 'A public site with no open ports',
      proof: 'Postgres with PostGIS, Redis, the FastAPI service and the Next.js site run under Docker Compose, and a Cloudflare Tunnel carries zonedocket.com in without exposing the server.',
    },
  ],
  tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Python', 'FastAPI', 'arq / Redis', 'PostgreSQL / PostGIS', 'SQLAlchemy / Alembic', 'BeautifulSoup', 'MapLibre', 'Stripe', 'Docker Compose', 'Cloudflare Tunnel', 'GitHub Actions'],
  live: 'https://www.zonedocket.com',
  liveLabel: 'zonedocket.com',
  demoVideo: '/ZoneDocket-demo.mp4',
  poster: '/posters/zonedocket.webp',
  demoSize: [1920, 1080],
  demoDuration: 14.9,
  demoCaption: 'Recorded on zonedocket.com: checking one Toronto address, then the committee’s numbers since 2017 and a past Monday email.',
  gallery: {
    images: [
      { src: '/media/zonedocket-phone-check.webp', size: [780, 1688], alt: 'An address check on a phone in light mode: 40 minor variance files near 560 Palmerston Ave, 33 of them approved' },
      { src: '/media/zonedocket-phone-email.webp', size: [780, 1688], alt: 'A past Monday email on a phone in dark mode: 105 planning items in four towns' },
    ],
    caption: 'An address check in light mode, and a past Monday email in dark mode.',
  },
  report: {
    text: `fields, on the 37 land-use items
                        stated   right   wrong  missed  made up
  address                   29      27       2       0        0
  file number               12      12       0       0        0
  decision                  19      17       0       2        0
  recommendation             0       0       0       0        0
  storeys                    7       5       0       2        0
  units                      1       0       0       1        0
  floor area                 0       0       0       0        0
  applicant                  1       0       0       1        0
  agent                      5       0       0       5        0

evidence
  0 of 103 quotes are not in their item's text`,
    caption: 'From the scorer’s report on Burlington’s 64 labelled items, rules-v29. “Made up” counts a value the town’s text never stated.',
  },
};

export const featuredProjects = [trxProject, zoneDocketProject, batinProject];

export const projects = [
  {
    title: 'BetterNotchOut',
    tagline: 'Your Mac’s notch, turned into a panel of tools',
    summary:
      'A free, open-source Mac app in Swift, now in beta. Point at the notch and it opens into your music, calendar, clipboard history, files and timers.',
    description:
      "A free, open-source Mac app, written in Swift and SwiftUI, that turns the notch into a panel of tools. Closed, it shows what's happening: a song, a timer, the next meeting. Point at it and it opens into a player, a calendar, clipboard history, a file shelf and timers, with more to switch on in Settings. On a display without a notch, it's a floating pill. It's built to stay quiet at rest: with the island closed, the limit is 0.3% of one processor core and 50 MB of memory, and a script in the repo measures the running app against it. It's an early beta that has only been run on one Mac so far.",
    highlights: [
      {
        skill: 'Systems programming',
        title: 'Reads what’s playing without polling',
        proof: 'Since macOS 15.4, only processes Apple has approved can ask what’s playing. A small Objective-C library loaded into the system’s own Perl still gets an answer, and it sends a message only when something changes.',
      },
      {
        skill: 'Architecture',
        title: 'Features that register themselves',
        proof: 'Each tool is a folder. The build finds the folders and the app finds the classes at launch, so adding a tool means editing no shared list.',
      },
      {
        skill: 'Testing',
        title: 'One test that covers every feature',
        proof: 'It starts and stops each feature the app finds, and fails if one leaves a timer, observer or window behind. A new feature is covered as soon as its folder exists.',
      },
    ],
    tech: ['Swift 6', 'SwiftUI', 'Objective-C', 'SQLite / GRDB', 'Swift Testing', 'GitHub Actions'],
    github: 'https://github.com/zakiaminn/BetterNotchOut',
    live: 'https://zakiaminn.github.io/BetterNotchOut/',
    poster: '/posters/betternotchout.webp',
    posterAlt: 'The BetterNotchOut website, with the music player open from the notch at the top of the screen',
    demoSize: [1600, 1000],
    gallery: {
      stacked: true,
      images: [
        {
          src: '/media/betternotchout-clipboard.webp',
          alt: 'The clipboard history tab: five recent copies, including a link, a color and a git command, with a search field above',
          size: [1860, 846],
        },
        {
          src: '/media/betternotchout-calendar.webp',
          alt: 'The calendar tab: two days of events, with Join buttons on the video calls',
          size: [1860, 756],
        },
      ],
      caption: 'Clipboard history and the calendar, shown with sample data.',
    },
  },
  {
    title: 'DOMolition',
    tagline: 'A UI you’re allowed to break',
    summary:
      'A published npm package that breaks any piece of UI, seven different ways, from React or plain JavaScript. Break this column to see one.',
    description:
      "A published npm package that breaks any piece of UI, as a React component or as one plain JavaScript function that needs no framework. It captures the live element to a bitmap with html-to-image (computed styles and all) and hands it to one of seven engines. Five are physical: they cut the picture into pieces and give each one to matter-js as a body with real mass, friction and restitution. Glass cracks first and holds for 250ms before shattering along a Voronoi tessellation, grid blows apart into clean rectangles, implode drags every piece into the center and crushes it, collapse gives way from the bottom up, and slice makes one diagonal cut. The other two, melt and disintegrate, are drawn straight to the canvas with no physics. The render loop stops itself once everything settles, and reduced motion swaps the whole thing for a short fade. Because sometimes centering a div deserves consequences.",
    highlights: [
      {
        skill: 'Open source',
        title: 'Published on npm, for React and plain JavaScript',
        proof: 'A typed wrapper component for React, one framework-free function for everything else, seven engines, and reduced-motion support built in.',
      },
      {
        skill: 'Computational geometry',
        title: 'Glass that fractures along a Voronoi diagram',
        proof: 'Shards come from a jittered Voronoi tessellation (d3-delaunay), and the UI cracks and holds for 250ms before it breaks.',
      },
      {
        skill: 'Rendering',
        title: 'Physics painted from a live DOM capture',
        proof: 'The element is rasterized with its computed styles, then every matter-js body is drawn through a canvas clipping mask until the simulation settles.',
      },
    ],
    tech: ['React', 'TypeScript', 'matter-js', 'd3-delaunay', 'html-to-image', 'Canvas', 'npm'],
    breakable: true,
    github: 'https://github.com/zakiaminn/DOMolition',
    npm: 'https://www.npmjs.com/package/domolition',
    demoVideo: '/DOMolition-demo.mp4',
    demoLoop: true,
    demoCaption: 'Melt, glass, then disintegrate: three of the seven engines, recorded on the demo page, which breaks a copy of ZoneDocket’s front page.',
    poster: '/posters/domolition.webp',
    demoSize: [1600, 1000],
  },
  {
    title: 'Wallbreak',
    tagline: 'Tower defense where walling in the base doesn’t save you',
    summary:
      'A tower-defense game in Java and libGDX. Enemies route through your maze with A*, and if you wall the base in, they find the cheapest wall and break through it.',
    description:
      "A wave-based tower-defense game in Java and libGDX, where libGDX only draws the frames and the pathfinding, targeting, waves and game loop are hand-written. Enemies path with A* across a 20x12 grid and re-plan every time a wall breaks. Wall the base in completely and they switch to a breach search, where walls are passable but cost 50 each, so they pick the cheapest one and hit it until it falls. The pathfinder is tested against a brute-force BFS and a Dijkstra search on 500 random grids each, which caught a real bug: changing a node's cost while it sat inside Java's PriorityQueue broke the heap order and gave breach paths that weren't the cheapest.",
    highlights: [
      {
        skill: 'Algorithms',
        title: 'A* with a breach mode',
        proof: 'With no open route, walls become passable at +50 each, so enemies break through as few as possible, and every enemy re-plans the moment one falls.',
      },
      {
        skill: 'Testing',
        title: 'Pathfinding checked against brute force',
        proof: '36 JUnit tests, including A* against BFS and breach mode against Dijkstra on 500 random grids each. They caught a heap-ordering bug in the priority queue.',
      },
      {
        skill: 'Architecture',
        title: 'Game logic written from scratch',
        proof: 'libGDX only draws the frames. Pathfinding, targeting, wave scaling, the PREP/DEFEND state machine and the auto-tiled walls are hand-written Java.',
      },
    ],
    tech: ['Java', 'libGDX', 'A* Pathfinding', 'JUnit', 'OOP'],
    github: 'https://github.com/zakiaminn/Wallbreak',
    demoVideo: '/Wallbreak-demo.mp4',
    demoLoop: true,
    demoCaption: 'A maze, a full wall around the base, then a brute breaks through the top. Rendered frame by frame from the game.',
    poster: '/posters/wallbreak.webp',
    demoSize: [1280, 824],
  },
  {
    title: 'FrankenSorter',
    tagline: 'A local AI that cleans up after you',
    summary:
      'A desktop app that files your documents with an on-device LLM. The model reads every file, and a regex overrules it when the filename already gives the answer.',
    description:
      "A privacy-first desktop app that reads your files and sorts them for you, running entirely on-device with no cloud and no API key. A local Qwen2.5 7B model reads every file: its name, plus a sample of the text from PDF, Word and PowerPoint documents, or the sheet names from an Excel workbook. It answers under a JSON schema at temperature zero, with the category constrained to an enum, so it can only pick from five top-level folders. Then a regex layer gets the last word: a course code or a word like \"syllabus\" in the filename makes it a school file, whatever the model said. A file that can't be parsed is sorted by its name alone, and one the model can't answer for goes to Unsorted. Parsing and inference run off the main thread, so the interface stays responsive while it works.",
    highlights: [
      {
        skill: 'Applied LLMs',
        title: 'A model held to five categories',
        proof: 'It answers under a JSON schema at temperature zero, with the category constrained to an enum. If it gives no usable answer, the file goes to Unsorted under its own name.',
      },
      {
        skill: 'Systems design',
        title: 'A regex that overrules the model',
        proof: 'The model reads every file, but a course code in the filename files it under that course, whatever the model said. Scanner names like scan0042 look like course codes, so they’re blocklisted.',
      },
      {
        skill: 'Data engineering',
        title: 'Text out of PDF, Word and PowerPoint',
        proof: 'It samples the opening text of each document, or the sheet names of an Excel workbook. A malformed file is logged and sorted by its name instead of stopping the run.',
      },
    ],
    tech: ['Python', 'Ollama / Qwen2.5 7B', 'CustomTkinter', 'Regex + ETL', 'JSON Schema'],
    github: 'https://github.com/zakiaminn/FrankenSorter',
    live: 'https://zakiaminn.github.io/FrankenSorter/',
    demoVideo: '/FrankenSorter-demo.mp4',
    poster: '/posters/frankensorter.webp',
    demoSize: [2030, 1190],
  },
];
