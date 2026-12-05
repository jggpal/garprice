/* GarPrice v1.0.2 field-transparency and warning-logic patch */
(function () {
  'use strict';

  function num(id) {
    const el = document.getElementById(id);
    const value = el ? parseFloat(el.value) : NaN;
    return Number.isFinite(value) ? value : null;
  }

  function dollars(value) {
    return '$' + value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  window.calc = function calcV102() {
    const msrp = num('msrp');
    const sell = num('sell');
    const term = num('term');
    const payment = num('payment');
    const due = num('due');
    const mf = num('mf');
    const baseMF = num('basemf');
    const residual = num('res');
    const trade = num('trade');
    const payoff = num('payoff');
    const tradeApplied = num('tradeapplied');
    const results = [];
    const missing = [];

    if (msrp != null && sell != null) {
      const discount = msrp - sell;
      results.push(['Dealer discount', dollars(discount) + ' (' + (discount / msrp * 100).toFixed(1) + '%)']);
    } else if (msrp == null && sell == null) {
      missing.push(['Critical', 'MSRP and selling price', 'Needed to establish the pricing benchmark and assess the negotiated vehicle price.']);
    } else if (msrp == null) {
      missing.push(['Critical', 'MSRP', 'Needed as the vehicle pricing benchmark. The selling price is available.']);
    } else {
      missing.push(['Critical', 'Selling price', 'Needed to calculate dealer discount and assess negotiated vehicle pricing. MSRP is available.']);
    }

    if (term && payment != null && due != null) {
      const remainingPayments = Math.max(0, term - 1);
      const cashOutlay = due + remainingPayments * payment;
      results.push(['Known lease-period cash outlay', dollars(cashOutlay)]);
      results.push(['Effective monthly cash cost', dollars(cashOutlay / term)]);
    } else {
      missing.push(['Critical', 'Term, monthly payment or due at signing', 'Needed for normalized lease cash-cost analysis.']);
    }

    if (mf != null) {
      results.push(['Quoted MF approximate APR', (mf * 2400).toFixed(2) + '%']);
      if (baseMF != null) {
        results.push(['MF comparison', mf > baseMF ? 'Potential markup of ' + (mf - baseMF).toFixed(5) : 'No markup detected vs. entered base MF']);
      } else {
        missing.push(['High', 'Base/buy-rate money factor', 'GarPrice can evaluate quoted financing cost but cannot determine whether the quoted MF is marked up.']);
      }
    } else {
      missing.push(['High', 'Quoted money factor', 'Needed to reconstruct the financing portion of the lease.']);
    }

    if (msrp != null && residual != null) {
      results.push(['Calculated residual', dollars(msrp * residual / 100)]);
    } else {
      missing.push(['High', 'Residual percentage', 'Without residual, GarPrice cannot independently reconstruct depreciation.']);
    }

    const tradeIndicated = trade != null || payoff != null || tradeApplied != null;
    if (trade != null && payoff != null) {
      const equity = trade - payoff;
      results.push(['Net trade equity', dollars(equity)]);
      if (equity < 0) {
        missing.push(['High', 'Negative equity', dollars(Math.abs(equity)) + ' of prior-vehicle debt may be entering the new transaction. Confirm how it is reflected in gross capitalized cost.']);
      }
      if (tradeApplied != null) results.push(['Trade-adjusted equity consumed', dollars(tradeApplied)]);
    } else if (tradeIndicated) {
      missing.push(['Moderate', 'Trade allowance/payoff', 'A trade is indicated, but both allowance and payoff are needed to assess trade economics.']);
    }

    const resultsElement = document.getElementById('results');
    resultsElement.innerHTML = results.length
      ? results.map(item => '<div class="metric"><span>' + item[0] + '</span><b>' + item[1] + '</b></div>').join('')
      : '<div class="status unk">Enter available deal information to calculate results.</div>';

    const classes = { Critical: 'bad', High: 'bad', Moderate: 'warn', Low: 'unk' };
    document.getElementById('missing').innerHTML = missing.length
      ? missing.map(item => '<div class="status ' + classes[item[0]] + '"><b>' + item[0] + ' impact: ' + item[1] + '</b><br>' + item[2] + '</div>').join('')
      : '<div class="status ok">No material missing information detected in the current prototype fields.</div>';
  };

  function applyV102Defaults() {
    const banner = document.querySelector('#pwaTools b');
    if (banner) banner.textContent = 'GarPrice v1.0.2';

    const mileage = document.getElementById('miles');
    let provenance = {};
    try { provenance = JSON.parse(localStorage.getItem('garpriceProvenance') || '{}'); } catch (_) {}
    if (mileage && mileage.value === '10000' && !provenance.miles) {
      mileage.value = '';
      mileage.defaultValue = '';
      mileage.removeAttribute('value');
    }

    window.calc();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyV102Defaults, { once: true });
  } else {
    applyV102Defaults();
  }
})();
