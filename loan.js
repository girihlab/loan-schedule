// Loan repayment schedules in whole minor units (tiyin, cents).
(function (root) {
  /**
   * @param {object} o
   * @param {number} o.principal   loan amount, for example 50000000
   * @param {number} o.annualRate  yearly interest in percent, for example 24
   * @param {number} o.months      term
   * @param {'annuity'|'differential'} [o.type]
   * @param {number} [o.extra]     extra principal paid every month
   */
  function schedule({ principal, annualRate, months, type = 'annuity', extra = 0 }) {
    let balance = Math.round(principal * 100);
    const extraMinor = Math.round(extra * 100);
    if (!(balance > 0) || balance > 1e15) throw new RangeError('principal');
    if (!(annualRate >= 0 && annualRate <= 1000)) throw new RangeError('annualRate');
    if (!Number.isInteger(months) || months < 1 || months > 600) throw new RangeError('months');
    if (!(extraMinor >= 0)) throw new RangeError('extra');
    if (type !== 'annuity' && type !== 'differential') throw new RangeError('type');

    const r = annualRate / 1200;
    const annuity = (sum, n) => (r === 0 ? sum / n : (sum * r) / (1 - (1 + r) ** -n));
    const fixedPayment = Math.round(annuity(balance, months));
    const fixedPrincipal = Math.round(balance / months);
    const rows = [];
    let totalInterest = 0;
    for (let month = 1; month <= months && balance > 0; month++) {
      const interest = Math.round(balance * r);
      const left = months - month + 1;
      // Without extra payments, spread the rounding over the term so that the loan ends exactly on time.
      const regular = type === 'annuity'
        ? Math.max(0, (extraMinor ? fixedPayment : Math.round(annuity(balance, left))) - interest)
        : extraMinor ? fixedPrincipal : Math.round(balance / left);
      // The last payment clears whatever rounding left behind.
      const paid = month === months ? balance : Math.min(balance, regular + extraMinor);
      balance -= paid;
      totalInterest += interest;
      rows.push({ month, payment: (paid + interest) / 100, principal: paid / 100, interest: interest / 100, balance: balance / 100 });
    }
    return { rows, totalInterest: totalInterest / 100, totalPaid: (Math.round(principal * 100) + totalInterest) / 100 };
  }

  function toCsv({ rows }) {
    return ['month,payment,principal,interest,balance', ...rows.map((r) => [r.month, ...[r.payment, r.principal, r.interest, r.balance].map((n) => n.toFixed(2))].join(','))].join('\n') + '\n';
  }

  const api = { schedule, toCsv };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Loan = api;
})(globalThis);
