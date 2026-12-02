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
