# loan-schedule

See what a loan really costs: a month-by-month schedule for equal (annuity) or falling (differential) payments, with optional extra payments. The page is in Uzbek and works offline. The JavaScript module has no dependencies.

*Kredit kalkulyatori: oylik toʻlov, jami foiz va toʻliq toʻlov jadvali. Internetsiz ishlaydi.*

## Use the calculator

Download this repository and open `index.html`. The schedule can be saved as CSV.

## Use the module

```js
const { schedule, toCsv } = require('./loan.js');

const loan = schedule({ principal: 100000, annualRate: 12, months: 12, type: 'annuity', extra: 0 });
loan.rows[0];        // { month: 1, payment: 8884.88, principal: 7884.88, interest: 1000, balance: 92115.12 }
loan.totalInterest;  // interest over the whole term
toCsv(loan);
```

Invalid input throws a `RangeError` whose message is the name of the wrong field. Run the tests with `npm test` (Node.js 20 or newer).

## Known limits

- Interest is one twelfth of the yearly rate each month. Banks that count days will differ slightly.
- Fees, insurance and penalties are not included. Your loan contract is what counts.
- Extra payments shorten the term. They do not lower the monthly payment.

## License

MIT
