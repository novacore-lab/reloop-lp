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
    if (deposit < due) {
      output.textContent = '支払日の前に予定どおり振り込まれれば、' + shortage(after) + '。';
    } else if (deposit > due) {
      output.textContent = '振込予定日は支払日のあとです。入金前に使える額で支払うと、' + shortage(before) + '。';
    } else {
      output.textContent = '振込と支払いが同じ日です。支払いが先なら' + shortage(before) +
        '。振込が先なら' + shortage(after) + '。反映時刻と支払期限を確認してください。';
    }
    document.dispatchEvent(new Event('payment-settlement-ready'));
  });
  form.addEventListener('input', () => { output.textContent = ''; });
  form.querySelector('button[type="submit"]').disabled = false;
})();
