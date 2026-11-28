const escapeHtml = function (value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[character];
  });
};

const storeSlug = function (store) {
  return String(store).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
};

const checkedTime = function (iso) {
  const date = new Date(iso);
  return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC";
};

const verdictText = function (deal) {
  return deal.verdict === "WEAK" ? "WEAK" : deal.verdict + " DEAL";
};

const badge = function (deal) {
  return '<span class="verdict verdict-' + deal.verdict.toLowerCase() + '">' + verdictText(deal) + '</span>';
};

const spotlightHtml = function (deal, money) {
  return '<section class="spotlight" aria-label="Biggest discount spotlight">' +
    '<div class="spotlight-glow" aria-hidden="true"></div>' +
    '<div class="spotlight-copy"><div class="eyebrow"><span class="spark">✦</span> THE BOARD\'S BIGGEST CUT <span class="eyebrow-divider">/</span> VERIFIED TODAY</div>' +
    '<a class="spotlight-title" href="#/deal/' + encodeURIComponent(deal.id) + '">' + escapeHtml(deal.title) + '</a>' +
    '<div class="spotlight-meta"><span class="store-dot store-dot-' + storeSlug(deal.store) + '"></span>' + escapeHtml(deal.store) + ' <i>·</i> ' + escapeHtml(deal.category) + ' <i>·</i> ' + money.format(deal.saved) + ' saved</div>' +
    '<div class="spotlight-price"><b>' + money.format(deal.price) + '</b><s>' + money.format(deal.was) + '</s>' + badge(deal) +
    '<a class="spotlight-link" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener noreferrer">SHOP THE CUT <span aria-hidden="true">↗</span></a></div></div>' +
    '<div class="spotlight-side"><span class="spotlight-side-label">TOP CUT</span><div class="spotlight-percent"><strong>' + deal.discountPct + '%</strong><span>OFF</span></div><span class="spotlight-side-save">' + money.format(deal.saved) + ' back in your pocket</span></div>' +
    '</section>';
};

const leaderboardHtml = function (deals, money) {
  return '<section class="leaderboard" aria-labelledby="leaderboard-title">' +
    '<div class="overview-heading"><h2 id="leaderboard-title">TOP 10 <span>BIGGEST CUTS</span></h2><span>% OFF / THEN $ SAVED</span></div>' +
    '<div class="cuts-columns" aria-hidden="true"><span>#</span><span>PRODUCT</span><span>STORE</span><span>CUT</span><span>SAVED</span><span>VERDICT</span></div>' +
    '<ol class="cuts-list">' + deals.map(function (deal, index) {
      return '<li><a class="cut-row" href="#/deal/' + encodeURIComponent(deal.id) + '">' +
        '<span class="cut-rank">' + String(index + 1).padStart(2, "0") + '</span>' +
        '<span class="cut-title" title="' + escapeHtml(deal.title) + '">' + escapeHtml(deal.title) + '</span>' +
        '<span class="cut-store">' + escapeHtml(deal.store) + '</span>' +
        '<strong class="cut-discount">' + deal.discountPct + '%<small> OFF</small></strong>' +
        '<span class="cut-saved">' + money.format(deal.saved) + '<small> saved</small></span>' + badge(deal) +
        '</a></li>';
    }).join("") + '</ol></section>';
};

const storeSummariesHtml = function (summaries, selectedStore) {
  return '<section class="store-summary" aria-labelledby="store-summary-title">' +
    '<div class="overview-heading"><h2 id="store-summary-title">STORE <span>SCORECARDS</span></h2><span>CLICK TO FILTER</span></div>' +
    '<div class="store-summary-grid">' + summaries.map(function (summary) {
      return '<button type="button" class="store-summary-card store-' + storeSlug(summary.store) + '" data-store="' + escapeHtml(summary.store) + '" aria-pressed="' + (selectedStore === summary.store) + '" aria-controls="deal-grid" title="Filter the board to ' + escapeHtml(summary.store) + '">' +
        '<span class="store-summary-name"><span class="store-dot"></span>' + escapeHtml(summary.store) + '<span aria-hidden="true">↘</span></span>' +
        '<span class="store-summary-metrics"><span><b>' + summary.count + '</b><small>DEALS</small></span><span><b>' + summary.best.discountPct + '%</b><small>BEST CUT</small></span><span><b>' + summary.average.toFixed(1) + '%</b><small>AVG CUT</small></span></span>' +
        '<span class="store-summary-best" title="' + escapeHtml(summary.best.title) + '"><small>BEST DEAL</small>' + escapeHtml(summary.best.title) + '</span></button>';
    }).join("") + '</div></section>';
};

const categoryBestHtml = function (bestDeals, money) {
  return '<section class="category-best" aria-labelledby="category-best-title"><div class="overview-heading"><h2 id="category-best-title">BEST IN <span>EVERY CATEGORY</span></h2><span>' + bestDeals.length + ' CATEGORIES · CLICK FOR DETAILS</span></div>' +
    '<div class="category-best-grid">' + bestDeals.map(function (deal) {
      return '<a class="category-best-card" href="#/deal/' + encodeURIComponent(deal.id) + '"><span class="category-best-name">' + escapeHtml(deal.category) + '</span><strong title="' + escapeHtml(deal.title) + '">' + escapeHtml(deal.title) + '</strong><span class="category-best-metrics"><b>' + deal.discountPct + '% OFF</b><span>' + money.format(deal.saved) + ' saved</span></span></a>';
    }).join("") + '</div></section>';
};

const honestyStripHtml = function (counts) {
  return '<p class="honesty-strip"><b>' + counts.STRONG + ' STRONG · ' + counts.REAL + ' REAL · ' + counts.WEAK + ' WEAK</b><span>— weak deals shown honestly, not hidden.</span></p>';
};

const savingsChartHtml = function (deals, money) {
  const maximum = deals.reduce(function (max, deal) { return Math.max(max, deal.saved); }, 0);
  return '<section class="insight-panel savings-chart" aria-labelledby="savings-chart-title"><div class="insight-heading"><h2 id="savings-chart-title">TOP 5 BIGGEST SAVINGS</h2><span>BY $ SAVED</span></div><ol class="savings-list">' + deals.map(function (deal) {
    const width = maximum ? Math.round(deal.saved / maximum * 1000) / 10 : 0;
    return '<li><a class="savings-bar" data-deal-id="' + escapeHtml(deal.id) + '" href="#/deal/' + encodeURIComponent(deal.id) + '"><span class="savings-bar-head"><strong>' + escapeHtml(deal.title) + '</strong><b>' + money.format(deal.saved) + '</b></span><span class="savings-bar-store">' + escapeHtml(deal.store) + '</span><span class="savings-bar-track" aria-hidden="true"><span style="width:' + width + '%"></span></span></a></li>';
  }).join("") + '</ol></section>';
};

const under50Html = function (deals, money) {
  return '<section class="insight-panel under50" aria-labelledby="under50-title"><div class="insight-heading"><h2 id="under50-title">BEST UNDER $50</h2><span>SALE PRICE · TOP 5</span></div><ol class="under50-list">' + deals.map(function (deal) {
    return '<li><a class="under50-row" data-deal-id="' + escapeHtml(deal.id) + '" href="#/deal/' + encodeURIComponent(deal.id) + '"><span class="under50-title"><strong>' + escapeHtml(deal.title) + '</strong><small>' + escapeHtml(deal.store) + '</small></span><span class="under50-cut"><b>' + deal.discountPct + '%</b><small>OFF</small></span><span class="under50-price"><b>' + money.format(deal.price) + '</b><small>SAVE ' + money.format(deal.saved) + '</small></span></a></li>';
  }).join("") + '</ol></section>';
};

const retailerRankingHtml = function (retailers, selectedStore) {
  return '<section class="insight-panel retailer-ranking" aria-labelledby="retailer-ranking-title"><div class="insight-heading"><h2 id="retailer-ranking-title">WHO HAS THE MOST STRONG DEALS</h2><span>CLICK TO FILTER</span></div><ol class="retailer-rank-list">' + retailers.map(function (retailer, index) {
    return '<li><button type="button" class="retailer-rank-row" data-store="' + escapeHtml(retailer.store) + '" aria-pressed="' + (selectedStore === retailer.store) + '" aria-controls="deal-grid" title="Filter the board to ' + escapeHtml(retailer.store) + '"><span class="retailer-rank">' + String(index + 1).padStart(2, "0") + '</span><strong class="retailer-rank-name">' + escapeHtml(retailer.store) + '</strong><span class="retailer-rank-strong"><b>' + retailer.strongCount + '</b><small>STRONG</small></span><span class="retailer-rank-total"><b>' + retailer.count + '</b><small>TOTAL</small></span><span class="retailer-rank-best"><b>' + retailer.bestDiscount + '%</b><small>BEST</small></span></button></li>';
  }).join("") + '</ol></section>';
};

const faqHtml = function () {
  return '<section class="faq" aria-labelledby="faq-title"><h2 id="faq-title">QUESTIONS, ANSWERED</h2>' +
    '<details><summary>How are prices checked?</summary><p>Prices were checked Nov 28, 2026 on the retailers’ own listings. Each deal page shows its check time.</p></details>' +
    '<details><summary>What do STRONG / REAL / WEAK mean?</summary><p>STRONG is at least 40%, REAL is 25–39%, and WEAK is below 25%. The app computes each discount from the retailer’s sale and regular prices, rounded to the nearest percent.</p></details>' +
    '<details><summary>Why do you show weak deals?</summary><p>We show every checked deal, including weak ones, instead of hiding them.</p></details>' +
    '<details><summary>How do I verify before buying?</summary><p>Open the store link from a deal page and confirm stock and the final checkout price. Prices can change.</p></details>' +
    '<details><summary>Are these the lowest prices ever?</summary><p>No. Sale and regular prices are what the retailer displayed, not independent price-history lows.</p></details>' +
    '<details><summary>When does the sale end?</summary><p>The Black Friday / Cyber Monday sale ends Monday, Nov 30, 2026, at 23:59 UTC. The countdown is in the hero.</p></details>' +
    '<details><summary>Can I trust the $ saved?</summary><p>The app computes it as the retailer-displayed regular price minus the sale price.</p></details></section>';
};

export function homePage(options) {
  const stats = options.stats;
  const state = options.state;
  const categoryOptions = options.categories.map(function (category) {
    return '<option value="' + escapeHtml(category) + '"' + (state.category === category ? " selected" : "") + '>' + escapeHtml(category) + '</option>';
  }).join("");
  const storeOptions = options.stores.map(function (store) {
    return '<option value="' + escapeHtml(store) + '"' + (state.store === store ? " selected" : "") + '>' + escapeHtml(store) + '</option>';
  }).join("");
  const categoriesCount = options.categories.length;
  const categoryJumps = options.categories.map(function (category) {
    return '<button type="button" class="category-jump" data-category="' + escapeHtml(category) + '" aria-pressed="' + (state.category === category) + '" title="Show ' + escapeHtml(category) + ' deals">' + escapeHtml(category) + '</button>';
  }).join("");
  const budgetChips = [25, 50, 100].map(function (amount) {
    return '<button type="button" class="budget-chip" data-budget="' + amount + '" aria-pressed="' + (state.budget === amount) + '">Under $' + amount + '</button>';
  }).join("");
  return '<div class="page-shell">' +
    '<section class="hero-grid"><div class="intro"><div><div class="eyebrow"><span class="gold-rule"></span> BLACK FRIDAY / CYBER WEEKEND / FIELD CHECK</div><h1>Find the cut.<br><em>Keep the receipt.</em></h1><p>Retailer prices checked today, sorted by the discount that earns your attention.</p></div><div class="hero-actions"><span class="hero-chip"><span class="pulse-dot"></span> LIVE BOARD</span><div class="countdown"><span>SALE ENDS IN</span><b id="countdown-value">' + escapeHtml(options.countdown) + '</b></div><div class="intro-stamp"><b>28</b><span>NOV<br>2026 · UTC</span></div></div></div><nav class="hero-category-nav" aria-label="Jump to a category">' + categoryJumps + '</nav><div class="hero-word" aria-hidden="true"><span>SALE</span><span>MODE</span></div></section>' +
    '<section class="stats-bar" aria-label="Deal board statistics and savings calculator">' +
    '<div class="stat"><span class="stat-icon">↘</span><div><strong>' + stats.count + '</strong><span>checked deals</span></div></div>' +
    '<div class="stat"><span class="stat-icon">%</span><div><strong>' + stats.average + '<small>%</small></strong><span>average discount</span></div></div>' +
    '<div class="stat"><span class="stat-icon">◈</span><div><strong>' + stats.stores + '</strong><span>retailers checked</span></div></div>' +
    '<div class="stat-note"><div><b>' + categoriesCount + ' categories</b><span>from tools to toys to tables</span></div><span class="stat-note-arrow">↗</span></div>' +
    '<div class="stat stat-total"><span class="stat-icon">$</span><div><strong>BUY THEM ALL,<br>SAVE ' + options.money.format(options.totalSavings) + '</strong><span>total listed savings</span></div></div>' +
    '<div class="haul-stat"><div class="haul-heading"><b>BUILD YOUR HAUL</b><span><b id="haul-count">' + options.haul.count + '</b> picked</span><button id="clear-haul" type="button">CLEAR ALL</button></div><p id="haul-empty"' + (options.haul.count ? ' hidden' : '') + '>Pick deals to see your total savings.</p><div class="haul-values" id="haul-values"' + (options.haul.count ? '' : ' hidden') + '><span>SALE TOTAL <b id="haul-price">' + options.money.format(options.haul.price / 100) + '</b></span><span>YOU SAVE <b id="haul-saved">' + options.money.format(options.haul.saved / 100) + '</b></span></div></div></section>' +
    '<div class="overview-grid">' + leaderboardHtml(stats.topCuts, options.money) + storeSummariesHtml(stats.storeSummaries, state.store) + '</div>' +
    honestyStripHtml(options.verdictCounts) +
    '<div class="v5-insights">' + savingsChartHtml(options.topSavings, options.money) + under50Html(options.bestUnder50, options.money) + retailerRankingHtml(options.retailerRanking, state.store) + '</div>' +
    categoryBestHtml(options.categoryBest, options.money) +
    spotlightHtml(stats.spotlight, options.money) +
    '<section id="board-filters" class="filter-panel" aria-label="Search and filter deals"><div class="filter-heading"><span class="eyebrow">THE SHORTLIST</span><span>Find your next win</span></div>' +
    '<label class="search-control"><span class="control-caption">SEARCH THE BOARD</span><input id="deal-search" type="search" value="' + escapeHtml(state.query) + '" placeholder="Product, brand, or category…" autocomplete="off"><span class="search-icon" aria-hidden="true">⌕</span></label>' +
    '<label class="select-control"><span class="control-caption">CATEGORY</span><select id="category-filter"><option value="">All categories</option>' + categoryOptions + '</select></label>' +
    '<label class="select-control"><span class="control-caption">STORE</span><select id="store-filter"><option value="">All stores</option>' + storeOptions + '</select></label>' +
    '<label class="select-control"><span class="control-caption">MINIMUM CUT</span><select id="discount-filter"><option value="0"' + (state.minimum === 0 ? " selected" : "") + '>Any cut</option><option value="25"' + (state.minimum === 25 ? " selected" : "") + '>25% or more</option><option value="40"' + (state.minimum === 40 ? " selected" : "") + '>40% or more</option><option value="50"' + (state.minimum === 50 ? " selected" : "") + '>50% or more</option></select></label>' +
    '<label class="sort-control"><span class="control-caption">SORT BY</span><select id="sort-filter"><option value="discount"' + (state.sort === "discount" ? " selected" : "") + '>Biggest discount</option><option value="saved"' + (state.sort === "saved" ? " selected" : "") + '>Biggest $ saved</option><option value="price"' + (state.sort === "price" ? " selected" : "") + '>Price: low to high</option></select></label>' +
    '<label class="real-toggle"><input id="real-only" type="checkbox"' + (state.realOnly ? " checked" : "") + '><span class="toggle-ui"></span><span>REAL DEALS ONLY</span><span class="toggle-help" title="Hides listings under 25% off the retailer-listed regular price">i</span></label>' +
    '<div class="budget-filters" aria-label="Quick price filters"><span class="control-caption">SALE PRICE</span>' + budgetChips + '</div></section>' +
    '<section class="results-heading"><div><span class="eyebrow"><span class="gold-rule"></span> THE BOARD</span><h2>Checked deals <span class="slash">//</span> <span id="result-count">' + stats.count + '</span></h2></div><div class="result-meta"><span id="result-summary">of ' + stats.count + ' checked deals</span><span class="result-line"></span><span>USD · checked Nov 28 UTC</span></div></section>' +
    '<div id="deal-grid" class="deal-grid" aria-live="polite"></div>' +
    '<p class="price-note"><b>HOW WE SCORE:</b> discount = (retailer regular − sale) ÷ regular. <b>STRONG</b> ≥40% · <b>REAL</b> 25–39% · <b>WEAK</b> below 25%. Retailer-listed references are not independent price-history lows.</p>' +
    '<section class="methodology" aria-labelledby="methodology-title"><h2 id="methodology-title">HOW WE CHECK</h2><p>Prices were checked Nov 28, 2026 from the retailers’ own listings.</p><p>Sale and regular prices are what the retailer displayed.</p><p>Discount and $ saved are computed in the app from those two prices.</p><p>These are retailer-listed references, not independent price-history lows.</p><p>Confirm the price at the store before buying.</p></section>' + faqHtml() +
    '</div>';
}

export function dealPage(deal, money) {
  const sourceUrl = deal.sourceUrl || deal.url;
  return '<div class="page-shell detail-shell"><a class="back-link" href="#/">← BACK TO THE BOARD</a>' +
    '<section class="detail-panel"><div class="detail-ribbon"><span>RETAILER PRICE CHECK</span><span>' + escapeHtml(deal.store.toUpperCase()) + '</span><span>VERIFIED NOV 28, 2026</span></div>' +
    '<div class="detail-heading"><div><div class="eyebrow"><span class="gold-rule"></span> ONE DEAL / FULL RECEIPT</div><h1>' + escapeHtml(deal.title) + '</h1><p class="detail-meta"><span class="store-dot store-dot-' + storeSlug(deal.store) + '"></span>' + escapeHtml(deal.category) + ' <i>·</i> Checked ' + checkedTime(deal.checked) + '</p></div><div class="detail-discount"><strong>' + deal.discountPct + '%</strong><span>OFF</span></div></div>' +
    '<div class="detail-pricebox"><div><span class="control-caption">SALE PRICE</span><strong class="detail-sale">' + money.format(deal.price) + '</strong></div><div><span class="control-caption">RETAILER REGULAR</span><strong class="detail-was">' + money.format(deal.was) + '</strong></div><div><span class="control-caption">YOU SAVE</span><strong class="detail-saved">' + money.format(deal.saved) + '</strong></div><div><span class="control-caption">VERDICT</span>' + badge(deal) + '</div></div>' +
    '<div class="detail-lower"><div class="detail-evidence"><span class="evidence-number">01</span><div><span class="eyebrow">PRICE BASIS</span><p>The sale and regular prices were displayed by the retailer at the check time. Discount and savings are calculated from those two prices in the app.</p></div></div><div class="detail-evidence"><span class="evidence-number">02</span><div><span class="eyebrow">SOURCE PAGE</span><a href="' + escapeHtml(sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(deal.source) + ' ↗</a><p class="detail-source-note">Direct product URL · verify stock and final checkout price before buying.</p></div></div></div>' +
    '<a class="detail-shop" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener noreferrer">VIEW AT ' + escapeHtml(deal.store.toUpperCase()) + ' <span aria-hidden="true">↗</span></a></section>' +
    '<p class="detail-footnote">Prices and availability can change. This page captures the retailer-listed offer checked on Nov 28, 2026.</p></div>';
}
