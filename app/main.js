import { deals as sourceDeals } from "./data.js";
import { dealPage, homePage } from "./views.js";

const app = document.getElementById("app");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const deals = sourceDeals.map(function (deal) {
  const discountPct = Math.round(((deal.was - deal.price) / deal.was) * 100);
  const saved = Math.round((deal.was - deal.price) * 100) / 100;
  const verdict = discountPct >= 40 ? "STRONG" : discountPct >= 25 ? "REAL" : "WEAK";
  return Object.assign({}, deal, { discountPct: discountPct, saved: saved, verdict: verdict });
});
const state = { query: "", category: "", store: "", minimum: 0, realOnly: false, sort: "discount" };
const categories = Array.from(new Set(deals.map(function (deal) { return deal.category; }))).sort();
const stores = Array.from(new Set(deals.map(function (deal) { return deal.store; }))).sort();

function stats() {
  const totalPct = deals.reduce(function (sum, deal) { return sum + deal.discountPct; }, 0);
  return {
    count: deals.length,
    average: Math.round(totalPct / deals.length),
    stores: stores.length,
    spotlight: deals.slice().sort(function (a, b) {
      return b.discountPct - a.discountPct || b.saved - a.saved;
    })[0]
  };
}

function filteredDeals() {
  const query = state.query.trim().toLowerCase();
  const result = deals.filter(function (deal) {
    return (!query || deal.title.toLowerCase().includes(query)) &&
      (!state.category || deal.category === state.category) &&
      (!state.store || deal.store === state.store) &&
      deal.discountPct >= state.minimum &&
      (!state.realOnly || deal.discountPct >= 25);
  });
  if (state.sort === "price") result.sort(function (a, b) { return a.price - b.price || b.discountPct - a.discountPct; });
  else if (state.sort === "saved") result.sort(function (a, b) { return b.saved - a.saved || b.discountPct - a.discountPct; });
  else result.sort(function (a, b) { return b.discountPct - a.discountPct || b.saved - a.saved; });
  return result;
}

function paintResults() {
  const results = filteredDeals();
  const list = document.getElementById("deal-grid");
  const count = document.getElementById("result-count");
  const showing = document.getElementById("result-summary");
  count.textContent = String(results.length);
  showing.textContent = "of " + deals.length + " checked deals";
  if (!results.length) {
    list.innerHTML = '<div class="no-results"><b>No deals match those filters.</b><span>Try a wider discount or clear a filter.</span><button type="button" id="clear-filters">Reset filters</button></div>';
    document.getElementById("clear-filters").addEventListener("click", function () {
      state.query = "";
      state.category = "";
      state.store = "";
      state.minimum = 0;
      state.realOnly = false;
      state.sort = "discount";
      bindHome();
    });
    return;
  }
  list.innerHTML = results.map(function (deal) {
    return '<article class="deal-card">' +
      '<div class="card-top"><span class="store-label">' + deal.store + '</span><span class="category-label">' + deal.category + '</span></div>' +
      '<div class="card-heading"><a class="card-title" href="#/deal/' + encodeURIComponent(deal.id) + '">' + deal.title + '</a>' +
      '<span class="discount-badge">' + deal.discountPct + '%<small>OFF</small></span></div>' +
      '<div class="price-row"><strong class="sale-price">' + money.format(deal.price) + '</strong><span class="was-price">was <s>' + money.format(deal.was) + '</s></span></div>' +
      '<div class="card-value"><span class="saved-value">' + money.format(deal.saved) + ' saved</span><span class="verdict verdict-' + deal.verdict.toLowerCase() + '">' + (deal.verdict === "WEAK" ? "WEAK" : deal.verdict + " DEAL") + '</span></div>' +
      '<div class="card-bottom"><a class="store-link" href="' + deal.url + '" target="_blank" rel="noopener noreferrer">View at ' + deal.store + ' <span aria-hidden="true">↗</span></a>' +
      '<a class="source-link" href="' + (deal.sourceUrl || deal.url) + '" target="_blank" rel="noopener noreferrer">Price source</a></div>' +
      '<div class="checked-line">Checked ' + deal.checked + '</div>' +
      '</article>';
  }).join("");
}

function bindHome() {
  const snapshot = stats();
  app.innerHTML = homePage({
    stats: snapshot,
    deals: deals,
    categories: categories,
    stores: stores,
    state: state,
    money: money
  });
  document.getElementById("deal-search").addEventListener("input", function (event) {
    state.query = event.target.value;
    paintResults();
  });
  document.getElementById("category-filter").addEventListener("change", function (event) {
    state.category = event.target.value;
    paintResults();
  });
  document.getElementById("store-filter").addEventListener("change", function (event) {
    state.store = event.target.value;
    paintResults();
  });
  document.getElementById("discount-filter").addEventListener("change", function (event) {
    state.minimum = Number(event.target.value);
    paintResults();
  });
  document.getElementById("sort-filter").addEventListener("change", function (event) {
    state.sort = event.target.value;
    paintResults();
  });
  document.getElementById("real-only").addEventListener("change", function (event) {
    state.realOnly = event.target.checked;
    paintResults();
  });
  paintResults();
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find(function (deal) { return deal.id === decodeURIComponent(match[1]); });
    document.title = (found ? found.title : "Deal not found") + " | TrueDeal Friday";
    app.innerHTML = found ? dealPage(found, money) : '<section class="not-found"><h1>Deal not found</h1><a href="#/">Return to all checked deals</a></section>';
  } else {
    document.title = "TrueDeal Friday — Black Friday deals, checked";
    bindHome();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
