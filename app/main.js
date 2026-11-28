import { deals as sourceDeals } from "./data.js";
import { dealPage, homePage } from "./views.js";

const app = document.getElementById("app");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const escapeHtml = function (value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[character];
  });
};
const storeSlug = function (store) {
  return String(store).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
};
const deals = sourceDeals.map(function (deal) {
  const discountPct = Math.round(((deal.was - deal.price) / deal.was) * 100);
  const saved = Math.round((deal.was - deal.price) * 100) / 100;
  const verdict = discountPct >= 40 ? "STRONG" : discountPct >= 25 ? "REAL" : "WEAK";
  return Object.assign({}, deal, { discountPct: discountPct, saved: saved, verdict: verdict });
});
const state = { query: "", category: "", store: "", minimum: 0, budget: 0, realOnly: false, sort: "discount" };
const pickedDeals = new Set();
const categories = Array.from(new Set(deals.map(function (deal) { return deal.category; }))).sort();
const stores = Array.from(new Set(deals.map(function (deal) { return deal.store; }))).sort();
const saleEndsAt = Date.parse("2026-11-30T23:59:59Z");
let countdownTimer = null;

function countdownText(now) {
  const secondsLeft = Math.floor((saleEndsAt - now) / 1000);
  if (secondsLeft <= 0) return "SALE ENDED";
  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;
  return String(days) + "d / " + String(hours).padStart(2, "0") + "h / " + String(minutes).padStart(2, "0") + "m / " + String(seconds).padStart(2, "0") + "s";
}

function haulTotals() {
  return deals.reduce(function (sum, deal) {
    if (!pickedDeals.has(deal.id)) return sum;
    sum.count += 1;
    sum.price += Math.round(deal.price * 100);
    sum.saved += Math.round(deal.saved * 100);
    return sum;
  }, { count: 0, price: 0, saved: 0 });
}

function paintHaulSummary() {
  const count = document.getElementById("haul-count");
  if (!count) return;
  const totals = haulTotals();
  count.textContent = String(totals.count);
  document.getElementById("haul-price").textContent = money.format(totals.price / 100);
  document.getElementById("haul-saved").textContent = money.format(totals.saved / 100);
  const empty = document.getElementById("haul-empty");
  empty.hidden = totals.count !== 0;
  const values = document.getElementById("haul-values");
  values.hidden = totals.count === 0;
  document.querySelectorAll(".haul-toggle").forEach(function (button) {
    const picked = pickedDeals.has(button.dataset.dealId);
    button.setAttribute("aria-pressed", String(picked));
    button.textContent = picked ? "IN YOUR HAUL ✓" : "ADD TO HAUL +";
  });
}

function syncCategoryChips() {
  document.querySelectorAll(".category-jump").forEach(function (chip) {
    chip.setAttribute("aria-pressed", String(chip.dataset.category === state.category));
  });
}

function byDiscount(a, b) {
  return b.discountPct - a.discountPct || b.saved - a.saved;
}

function stats() {
  const totalPct = deals.reduce(function (sum, deal) { return sum + deal.discountPct; }, 0);
  const ranked = deals.slice().sort(byDiscount);
  const verdictCounts = deals.reduce(function (counts, deal) {
    counts[deal.verdict] += 1;
    return counts;
  }, { STRONG: 0, REAL: 0, WEAK: 0 });
  return {
    count: deals.length,
    average: Math.round(totalPct / deals.length),
    stores: stores.length,
    totalSavings: Math.round(deals.reduce(function (sum, deal) { return sum + Math.round(deal.saved * 100); }, 0)) / 100,
    verdictCounts: verdictCounts,
    topSavings: deals.slice().sort(function (a, b) { return b.saved - a.saved || b.discountPct - a.discountPct; }).slice(0, 5),
    bestUnder50: deals.filter(function (deal) { return deal.price < 50; }).sort(byDiscount).slice(0, 5),
    retailerRanking: stores.map(function (store) {
      const listings = deals.filter(function (deal) { return deal.store === store; });
      return {
        store: store,
        strongCount: listings.filter(function (deal) { return deal.verdict === "STRONG"; }).length,
        count: listings.length,
        bestDiscount: Math.max.apply(null, listings.map(function (deal) { return deal.discountPct; }))
      };
    }).sort(function (a, b) {
      return b.strongCount - a.strongCount || b.bestDiscount - a.bestDiscount;
    }),
    spotlight: ranked[0],
    topCuts: ranked.slice(0, 10),
    categoryBest: categories.map(function (category) {
      return ranked.find(function (deal) { return deal.category === category; });
    }),
    storeSummaries: stores.map(function (store) {
      const listings = ranked.filter(function (deal) { return deal.store === store; });
      return {
        store: store,
        count: listings.length,
        best: listings[0],
        average: Math.round(listings.reduce(function (sum, deal) { return sum + deal.discountPct; }, 0) / listings.length * 10) / 10
      };
    })
  };
}

function filteredDeals() {
  const query = state.query.trim().toLowerCase();
  const result = deals.filter(function (deal) {
    return (!query || (deal.title + " " + deal.category + " " + deal.store).toLowerCase().includes(query)) &&
      (!state.category || deal.category === state.category) &&
      (!state.store || deal.store === state.store) &&
      deal.discountPct >= state.minimum &&
      (!state.budget || deal.price < state.budget) &&
      (!state.realOnly || deal.discountPct >= 25);
  });
  if (state.sort === "price") result.sort(function (a, b) { return a.price - b.price || b.discountPct - a.discountPct; });
  else if (state.sort === "saved") result.sort(function (a, b) { return b.saved - a.saved || b.discountPct - a.discountPct; });
  else result.sort(byDiscount);
  return result;
}

function paintResults() {
  const results = filteredDeals();
  const list = document.getElementById("deal-grid");
  const count = document.getElementById("result-count");
  const showing = document.getElementById("result-summary");
  count.textContent = String(results.length);
  showing.textContent = "of " + deals.length + " checked deals";
  document.querySelectorAll(".store-summary-card, .retailer-rank-row").forEach(function (button) {
    button.setAttribute("aria-pressed", String(button.dataset.store === state.store));
  });
  if (!results.length) {
    list.innerHTML = '<div class="no-results"><b>No deals match those filters.</b><span>Try a wider discount or clear a filter.</span><button type="button" id="clear-filters">Reset filters</button></div>';
    document.getElementById("clear-filters").addEventListener("click", function () {
      state.query = "";
      state.category = "";
      state.store = "";
      state.minimum = 0;
      state.budget = 0;
      state.realOnly = false;
      state.sort = "discount";
      bindHome();
    });
    return;
  }
  list.innerHTML = results.map(function (deal, index) {
    return '<article class="deal-card store-' + storeSlug(deal.store) + '">' +
      '<div class="card-top"><span class="card-rank">CHECK ' + String(index + 1).padStart(2, "0") + '</span><span class="store-label"><span class="store-dot store-dot-' + storeSlug(deal.store) + '"></span>' + escapeHtml(deal.store) + '</span></div>' +
      '<div class="card-heading"><div class="card-title-wrap"><span class="category-label">' + escapeHtml(deal.category) + '</span><a class="card-title" href="#/deal/' + encodeURIComponent(deal.id) + '">' + escapeHtml(deal.title) + '</a></div>' +
      '<span class="discount-badge"><b>' + deal.discountPct + '%</b><small>OFF</small></span></div>' +
      '<div class="price-row"><strong class="sale-price">' + money.format(deal.price) + '</strong><span class="was-price">was <s>' + money.format(deal.was) + '</s></span></div>' +
      '<div class="card-value"><span class="saved-value">SAVE ' + money.format(deal.saved) + '</span><span class="verdict verdict-' + deal.verdict.toLowerCase() + '">' + (deal.verdict === "WEAK" ? "WEAK" : deal.verdict + " DEAL") + '</span></div>' +
      '<div class="discount-meter" role="img" aria-label="' + deal.discountPct + '% discount"><span style="width:' + deal.discountPct + '%"></span><b>' + deal.discountPct + '%</b></div>' +
      '<button type="button" class="haul-toggle" data-deal-id="' + escapeHtml(deal.id) + '" aria-pressed="' + pickedDeals.has(deal.id) + '">' + (pickedDeals.has(deal.id) ? "IN YOUR HAUL ✓" : "ADD TO HAUL +") + '</button>' +
      '<div class="card-bottom"><a class="store-link" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener noreferrer">SHOP AT ' + escapeHtml(deal.store.toUpperCase()) + ' <span aria-hidden="true">↗</span></a>' +
      '<a class="source-link" href="' + escapeHtml(deal.sourceUrl || deal.url) + '" target="_blank" rel="noopener noreferrer">DIRECT SOURCE</a></div>' +
      '<div class="checked-line"><span class="check-mark">✓</span> Checked ' + escapeHtml(deal.checked) + '</div>' +
      '</article>';
  }).join("");
  document.querySelectorAll(".haul-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
      const id = button.dataset.dealId;
      if (pickedDeals.has(id)) pickedDeals.delete(id);
      else pickedDeals.add(id);
      paintHaulSummary();
    });
  });
}

function bindHome() {
  const snapshot = stats();
  app.innerHTML = homePage({
    stats: snapshot,
    deals: deals,
    categories: categories,
    stores: stores,
    state: state,
    categoryBest: snapshot.categoryBest,
    totalSavings: snapshot.totalSavings,
    verdictCounts: snapshot.verdictCounts,
    topSavings: snapshot.topSavings,
    bestUnder50: snapshot.bestUnder50,
    retailerRanking: snapshot.retailerRanking,
    countdown: countdownText(Date.now()),
    haul: haulTotals(),
    money: money
  });
  document.getElementById("deal-search").addEventListener("input", function (event) {
    state.query = event.target.value;
    paintResults();
  });
  document.getElementById("category-filter").addEventListener("change", function (event) {
    state.category = event.target.value;
    syncCategoryChips();
    paintResults();
  });
  document.getElementById("store-filter").addEventListener("change", function (event) {
    state.store = event.target.value;
    paintResults();
  });
  document.querySelectorAll(".store-summary-card, .retailer-rank-row").forEach(function (button) {
    button.addEventListener("click", function () {
      state.store = button.dataset.store;
      document.getElementById("store-filter").value = state.store;
      paintResults();
      document.getElementById("board-filters").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  document.querySelectorAll(".category-jump").forEach(function (button) {
    button.addEventListener("click", function () {
      state.category = button.dataset.category;
      document.getElementById("category-filter").value = state.category;
      syncCategoryChips();
      paintResults();
      document.getElementById("board-filters").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  document.querySelectorAll(".budget-chip").forEach(function (button) {
    button.addEventListener("click", function () {
      const budget = Number(button.dataset.budget);
      state.budget = state.budget === budget ? 0 : budget;
      document.querySelectorAll(".budget-chip").forEach(function (chip) {
        chip.setAttribute("aria-pressed", String(Number(chip.dataset.budget) === state.budget));
      });
      paintResults();
    });
  });
  document.getElementById("clear-haul").addEventListener("click", function () {
    pickedDeals.clear();
    paintHaulSummary();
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
  paintHaulSummary();
  paintResults();
  if (countdownTimer !== null) window.clearInterval(countdownTimer);
  countdownTimer = window.setInterval(function () {
    const target = document.getElementById("countdown-value");
    if (!target) return;
    const text = countdownText(Date.now());
    target.textContent = text;
    if (text === "SALE ENDED" && countdownTimer !== null) {
      window.clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }, 1000);
}

function render() {
  window.__shotReady = false;
  if (countdownTimer !== null) {
    window.clearInterval(countdownTimer);
    countdownTimer = null;
  }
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
