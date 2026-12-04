(() => {
  const form = document.querySelector('#payment-cost-form');
  const output = form.querySelector('#payment-result');
  const number = new Intl.NumberFormat('ja-JP');
  const fields = ['sales', 'current-rate', 'new-rate', 'current-monthly', 'new-monthly', 'switching']
    .map(field => form.querySelector('#payment-' + field));
  const yen = value => number.format(value) + '円';

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) {
      output.textContent = '入力した金額と手数料率を確認してください。';
      return;
    }
    const [sales, currentRate, newRate, currentMonthly, newMonthly, switching] = fields.map(field => field.valueAsNumber);
    const fee = rate => Math.round(sales * Math.round(rate * 100) / 10000);
    const current = fee(currentRate) + currentMonthly;
    const proposed = fee(newRate) + newMonthly;
    const firstYearDifference = (proposed - current) * 12 + switching;
    const effect = firstYearDifference === 0 ? '同額になる' : yen(Math.abs(firstYearDifference)) + (firstYearDifference < 0 ? '下がる' : '上がる');
    output.textContent = `現在は月${yen(current)}、変更後は月${yen(proposed)}です。初年度は切替費用を含めて${effect}試算です。`;
    document.dispatchEvent(new Event('payment-cost-estimate-ready'));
  });
  form.addEventListener('input', () => { output.textContent = ''; });
  form.querySelector('button[type="submit"]').disabled = false;
})();

(() => {
  const form = document.querySelector('#payment-settlement-form');
  if (!form) return;
  const output = form.querySelector('#payment-settlement-result');
  const fields = form.elements;
  const number = new Intl.NumberFormat('ja-JP');
  const calendar = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short',
  });
  const shortage = amount => amount > 0 ? number.format(amount) + '円不足します' : '入力した条件では不足しません';

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) {
      output.textContent = '支払日・振込予定日と金額を確認してください。';
      return;
    }
    const before = Math.max(0, fields.dueAmount.valueAsNumber - fields.available.valueAsNumber);
    const after = Math.max(0, before - fields.depositAmount.valueAsNumber);
    const due = fields.due.value;
    const deposit = fields.depositDate.value;
    const dates = `支払日 ${calendar.format(new Date(due))}、振込予定日 ${calendar.format(new Date(deposit))}。`;
    let result;
    if (before === 0) {
      result = '入力した条件では、入金前に使える額で支払えます。';
    } else if (deposit < due) {
      result = `予定どおり振り込まれれば、${shortage(after)}。\n支払いまでに振込が反映されなければ、${shortage(before)}。`;
    } else if (deposit > due) {
      result = `振込予定日は支払日のあとです。支払日に${shortage(before)}。`;
    } else if (after === before) {
      result = `振込と支払いは同じ日で、支払日に${shortage(before)}。`;
    } else {
      result = `支払いが先なら、${shortage(before)}。\n振込が先なら、${shortage(after)}。\n振込の反映時刻と支払期限を確認してください。`;
    }
    output.textContent = `${dates}\n${result}`;
    document.dispatchEvent(new Event('payment-settlement-ready'));
  });
  form.addEventListener('input', () => { output.textContent = ''; });
  form.querySelector('button[type="submit"]').disabled = false;
})();
