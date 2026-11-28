const escapeHtml = function (value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[character];
  });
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
    '<div class="spotlight-copy"><div class="eyebrow"><span class="spark">✦</span> BIGGEST CHECKED DISCOUNT</div>' +
    '<a class="spotlight-title" href="#/deal/' + encodeURIComponent(deal.id) + '">' + escapeHtml(deal.title) + '</a>' +
    '<div class="spotlight-meta">' + escapeHtml(deal.store) + ' <i>·</i> ' + escapeHtml(deal.category) + ' <i>·</i> ' + money.format(deal.saved) + ' saved</div>' +
    '<div class="spotlight-price"><b>' + money.format(deal.price) + '</b><s>' + money.format(deal.was) + '</s>' + badge(deal) +
    '<a class="spotlight-link" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener noreferrer">Shop at ' + escapeHtml(deal.store) + ' <span aria-hidden="true">↗</span></a></div></div>' +
    '<div class="spotlight-percent"><strong>' + deal.discountPct + '%</strong><span>OFF</span></div>' +
    '</section>';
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
  return '<div class="page-shell">' +
    '<section class="intro"><div><div class="eyebrow"><span class="gold-rule"></span> BLACK FRIDAY · CYBER WEEKEND</div><h1>Deals worth <em>the click.</em></h1>' +
    '<p>Live offers checked at the store. The discount math is right here.</p></div>' +
    '<div class="intro-stamp"><b>28</b><span>NOV<br>2026 · UTC</span></div></section>' +
    '<section class="stats-bar" aria-label="Deal board statistics">' +
    '<div class="stat"><strong>' + stats.count + '</strong><span>checked deals</span></div>' +
    '<div class="stat"><strong>' + stats.average + '<small>%</small></strong><span>average discount</span></div>' +
    '<div class="stat"><strong>' + stats.stores + '</strong><span>retailers checked</span></div>' +
    '<div class="stat-note"><b>' + categoriesCount + ' categories</b><span>Sorted by biggest cut</span></div></section>' +
    spotlightHtml(stats.spotlight, options.money) +
    '<section class="filter-panel" aria-label="Search and filter deals">' +
    '<label class="search-control"><span class="control-caption">SEARCH</span><input id="deal-search" type="search" value="' + escapeHtml(state.query) + '" placeholder="Find a product…" autocomplete="off"><span class="search-icon" aria-hidden="true">⌕</span></label>' +
    '<label class="select-control"><span class="control-caption">CATEGORY</span><select id="category-filter"><option value="">All categories</option>' + categoryOptions + '</select></label>' +
    '<label class="select-control"><span class="control-caption">STORE</span><select id="store-filter"><option value="">All stores</option>' + storeOptions + '</select></label>' +
    '<label class="select-control"><span class="control-caption">DISCOUNT</span><select id="discount-filter">' +
    '<option value="0"' + (state.minimum === 0 ? " selected" : "") + '>Any cut</option>' +
    '<option value="25"' + (state.minimum === 25 ? " selected" : "") + '>25% or more</option>' +
    '<option value="40"' + (state.minimum === 40 ? " selected" : "") + '>40% or more</option>' +
    '<option value="50"' + (state.minimum === 50 ? " selected" : "") + '>50% or more</option></select></label>' +
    '<label class="sort-control"><span class="control-caption">SORT BY</span><select id="sort-filter">' +
    '<option value="discount"' + (state.sort === "discount" ? " selected" : "") + '>Biggest discount</option>' +
    '<option value="price"' + (state.sort === "price" ? " selected" : "") + '>Price: low to high</option>' +
    '<option value="saved"' + (state.sort === "saved" ? " selected" : "") + '>$ saved</option></select></label>' +
    '<label class="real-toggle"><input id="real-only" type="checkbox"' + (state.realOnly ? " checked" : "") + '><span class="toggle-ui"></span><span>Real deals only</span><span class="toggle-help" title="Hides listings under 25% off the retailer-listed regular price">i</span></label>' +
    '</section>' +
    '<section class="results-heading"><div><span class="eyebrow">THE BOARD</span><h2>Checked deals <span class="slash">//</span> <span id="result-count">' + stats.count + '</span></h2></div>' +
    '<div class="result-meta"><span id="result-summary">of ' + stats.count + ' checked deals</span><span class="result-line"></span><span>USD · price checked today</span></div></section>' +
    '<div id="deal-grid" class="deal-grid" aria-live="polite"></div>' +
    '<p class="price-note">Verdict uses the retailer\'s displayed regular price: <b>STRONG</b> ≥40%, <b>REAL</b> 25–39%, <b>WEAK</b> below 25%. This board does not claim independent price-history lows.</p>' +
    '</div>';
}

export function dealPage(deal, money) {
  const sourceUrl = deal.sourceUrl || deal.url;
  return '<div class="page-shell detail-shell"><a class="back-link" href="#/">← BACK TO THE BOARD</a>' +
    '<section class="detail-panel"><div class="detail-heading"><div><div class="eyebrow"><span class="gold-rule"></span> RETAILER PRICE CHECK · ' + escapeHtml(deal.store.toUpperCase()) + '</div>' +
    '<h1>' + escapeHtml(deal.title) + '</h1><p class="detail-meta">' + escapeHtml(deal.category) + ' <i>·</i> Checked ' + checkedTime(deal.checked) + '</p></div>' +
    '<div class="detail-discount"><strong>' + deal.discountPct + '%</strong><span>OFF</span></div></div>' +
    '<div class="detail-pricebox"><div><span class="control-caption">SALE PRICE</span><strong class="detail-sale">' + money.format(deal.price) + '</strong></div>' +
    '<div><span class="control-caption">RETAILER REGULAR PRICE</span><strong class="detail-was">' + money.format(deal.was) + '</strong></div>' +
    '<div><span class="control-caption">YOU SAVE</span><strong class="detail-saved">' + money.format(deal.saved) + '</strong></div>' +
    '<div><span class="control-caption">VERDICT</span>' + badge(deal) + '</div></div>' +
    '<div class="detail-evidence"><div><span class="eyebrow">PRICE BASIS</span><p>The sale and regular prices were displayed by the retailer when checked. Discount and savings are calculated from those two prices.</p></div>' +
    '<div><span class="eyebrow">SOURCE</span><a href="' + escapeHtml(sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(deal.source) + ' ↗</a></div></div>' +
    '<a class="detail-shop" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener noreferrer">VIEW AT ' + escapeHtml(deal.store.toUpperCase()) + ' <span aria-hidden="true">↗</span></a></section>' +
    '<p class="detail-footnote">Prices and availability can change. Check the retailer page before checkout.</p></div>';
}
