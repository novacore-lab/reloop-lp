(() => {
  const form = document.querySelector('#recruit-calculator');
  const output = form.querySelector('#recruit-result');
  const nextStep = form.querySelector('#recruit-next-step');
  const staffFields = form.querySelector('#recruit-staff-fields');
  const staffMinutes = form.querySelector('#recruit-staff-minutes');
  const staffHourly = form.querySelector('#recruit-staff-hourly');
  const staffResult = form.querySelector('#recruit-staff-result');
  const taxBasis = form.querySelector('#recruit-tax-basis');
  const memo = document.getElementById('recruit-consult-memo') && window.createStoreConsultMemo?.('recruit');
  const fields = ['ad-cost', 'extra-cost', 'applicants', 'interviewed']
    .map(name => form.querySelector('#recruit-' + name));
  const number = new Intl.NumberFormat('ja-JP');
  const percent = new Intl.NumberFormat('ja-JP', { style: 'percent', maximumFractionDigits: 1 });
  const yen = amount => `${number.format(Math.round(amount))}円`;

  function showNextStep(text = '') {
    if (!nextStep) return;
    nextStep.textContent = text;
    nextStep.hidden = !text;
  }

  staffFields?.addEventListener('invalid', () => { staffFields.open = true; }, true);

  form.addEventListener('submit', event => {
    event.preventDefault();
    memo?.clear();
    showNextStep();
    if (staffResult) staffResult.hidden = true;
    if (!form.checkValidity()) {
      output.textContent = '金額と人数は0以上の整数で入力してください。';
      return;
    }
    const [adCost, extraCost, applicants, interviewed] = fields.map(field => field.valueAsNumber);
    if (interviewed > applicants) {
      output.textContent = '同じ求人について、応募した人数と面接を実施した人数を確認してください。';
      return;
    }

    const includesStaff = staffFields && (staffMinutes.value !== '' || staffHourly.value !== '');
    if (includesStaff && (!Number.isFinite(staffMinutes.valueAsNumber) || !Number.isFinite(staffHourly.valueAsNumber))) {
      staffFields.open = true;
      output.textContent = '作業時間も比較するときは、合計時間と1時間あたりの費用を両方入力してください。';
      (staffMinutes.value === '' ? staffMinutes : staffHourly).focus();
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
    if (interviewed === 0) showNextStep(applicants === 0
      ? '掲載費と応募0人を記録します。次に、掲載ページが表示されているか、勤務地・募集時間帯・時給が伝わるかを確認してください。'
      : '掲載費と応募・面接の人数を記録します。次に、応募受付から初回連絡までの時間と、面接候補日をいつ伝えたかを確認してください。');
    const staffLines = [];
    if (includesStaff && staffResult) {
      const workCost = staffMinutes.valueAsNumber * staffHourly.valueAsNumber / 60;
      const combined = total + workCost;
      const staffTotal = `店内作業${number.format(staffMinutes.valueAsNumber)}分の費用換算は${yen(workCost)}。掲載料・追加費用と合わせて${yen(combined)}。`;
      staffResult.querySelector('#recruit-staff-total').textContent = staffTotal;
      const unitCosts = [];
      if (applicants > 0) unitCosts.push(`応募1人あたり${yen(combined / applicants)}。`);
      if (interviewed > 0) unitCosts.push(`面接1人あたり${yen(combined / interviewed)}。`);
      staffResult.querySelector('#recruit-staff-per-person').textContent = unitCosts.join(' ');
      staffResult.hidden = false;
      staffLines.push(`作業1時間あたりの費用 ${yen(staffHourly.valueAsNumber)}`, staffTotal, ...unitCosts);
    }
    memo?.show([
      '求人費の試算について相談したいです。',
      `掲載料 ${yen(adCost)}、追加費用 ${yen(extraCost)}`,
      `掲載料・追加費用の表記 ${taxBasis?.value ?? '未指定'}`,
      ...lines,
      ...staffLines,
    ].join('\n'));
    document.dispatchEvent(new Event('recruit-estimate-ready'));
  });

  form.addEventListener('input', () => {
    output.textContent = '';
    showNextStep();
    if (staffResult) staffResult.hidden = true;
    memo?.clear();
  });
  form.querySelector('button[type="submit"]').disabled = false;
})();
