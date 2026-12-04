(() => {
  const form = document.querySelector('#recruit-calculator');
  const output = form.querySelector('#recruit-result');
  const fields = ['ad-cost', 'extra-cost', 'applicants', 'interviewed']
    .map(name => form.querySelector('#recruit-' + name));
  const number = new Intl.NumberFormat('ja-JP');
  const percent = new Intl.NumberFormat('ja-JP', { style: 'percent', maximumFractionDigits: 1 });
  const yen = amount => `${number.format(Math.round(amount))}円`;

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) {
      output.textContent = '金額と人数は0以上の整数で入力してください。';
      return;
    }
    const [adCost, extraCost, applicants, interviewed] = fields.map(field => field.valueAsNumber);
    if (interviewed > applicants) {
      output.textContent = '同じ求人について、応募した人数と面接を実施した人数を確認してください。';
      return;
    }

    const total = adCost + extraCost;
    const lines = [`掲載料と追加費用の合計は${yen(total)}。`];
    if (applicants > 0) {
      lines.push(`応募${number.format(applicants)}人、1人あたり${yen(total / applicants)}。`);
      lines.push(`面接実施${number.format(interviewed)}人（応募の${percent.format(interviewed / applicants)}）。`);
    } else {
      lines.push('応募・面接実施ともに0人。');
    }
    if (interviewed > 0) lines.push(`面接1人あたり${yen(total / interviewed)}。`);
    output.textContent = lines.join(' ');
    document.dispatchEvent(new Event('recruit-estimate-ready'));
  });

  form.addEventListener('input', () => { output.textContent = ''; });
  form.querySelector('button[type="submit"]').disabled = false;
})();
