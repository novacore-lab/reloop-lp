(() => {
  const form = document.querySelector('#order-cost-form');
  const summary = form.querySelector('#order-summary');
  const validationMessage = form.querySelector('#order-error');
  const monthlyPayment = form.querySelector('#order-monthly-payment');
  const workTime = form.querySelector('#order-work-time');
  const workTimeDifference = form.querySelector('#order-work-time-difference');
  const monthlyTotal = form.querySelector('#order-monthly-total');
  const annualPayment = form.querySelector('#order-annual-payment');
  const annualTotal = form.querySelector('#order-annual-total');
  const breakEven = form.querySelector('#order-break-even');
  const breakEvenMonthly = form.querySelector('#order-break-even-monthly');
  const breakEvenAnnual = form.querySelector('#order-break-even-annual');
  const memo = window.createStoreConsultMemo?.('order');
  const submit = form.querySelector('button[type="submit"]');
  const fields = ['count', 'minutes-before', 'minutes-after', 'hourly-cost', 'added-monthly', 'setup-cost']
    .map(field => form.querySelector('#order-' + field));
  const feeInput = form.querySelector('#order-fee-per-order');
  const number = new Intl.NumberFormat('ja-JP');

  function duration(minutes) {
    if (minutes < 60) return `${number.format(minutes)}分`;
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;
    return `${number.format(hours)}時間${remaining ? `${remaining}分` : ''}`;
  }

  function costDifference(amount) {
    if (amount === 0) return '差額なし';
    const rounded = Math.round(Math.abs(amount));
    const change = amount < 0 ? '減' : '増';
    return rounded ? `${number.format(rounded)}円${change}` : `1円未満の${change}`;
  }

  function orderThreshold(fixedPayment, savingsNumerator, months) {
    if (savingsNumerator < 0 && fixedPayment <= 0) {
      const orders = Math.abs(Math.floor(fixedPayment * 60 / (savingsNumerator * months)));
      return `月${number.format(orders)}件まで`;
    }
    if (fixedPayment <= 0) return '費用増なし';
    if (savingsNumerator <= 0) return '費用増を補える件数なし';
    const orders = Math.ceil(fixedPayment * 60 / (savingsNumerator * months));
    return `月${number.format(orders)}件以上`;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) {
      summary.hidden = true;
      memo?.clear();
      validationMessage.textContent = '入力した件数、時間と費用を確認してください。';
      return;
    }
    const [count, minutesBefore, minutesAfter, hourlyCost, fixedMonthly, setupCost] = fields.map(field => field.valueAsNumber);
    const feePerOrder = feeInput?.valueAsNumber ?? 0;
    const addedMonthly = fixedMonthly + count * feePerOrder;
    const before = count * minutesBefore;
    const after = count * minutesAfter;
    const timeChange = after - before;
    const timeCostChange = timeChange * hourlyCost / 60;
    const monthlyChange = addedMonthly + timeCostChange;
    const firstYearPayment = addedMonthly * 12 + setupCost;
    const firstYearChange = firstYearPayment + timeCostChange * 12;
    validationMessage.textContent = '';
    monthlyPayment.textContent = costDifference(addedMonthly);
    workTimeDifference.textContent = timeChange === 0 ? '変化なし' : `${duration(Math.abs(timeChange))}${timeChange < 0 ? '減' : '増'}`;
    workTime.textContent = `${duration(before)} → ${duration(after)}`;
    monthlyTotal.textContent = costDifference(monthlyChange);
    annualPayment.textContent = costDifference(firstYearPayment);
    annualTotal.textContent = costDifference(firstYearChange);
    const minutesSaved = minutesBefore - minutesAfter;
    if (breakEven) {
      const firstYearFixed = fixedMonthly * 12 + setupCost;
      // Keep the numerator in whole units so thresholds do not round the cost per order.
      const savingsNumerator = minutesSaved * hourlyCost - feePerOrder * 60;
      const hasFixedIncrease = fixedMonthly > 0 || firstYearFixed > 0;
      breakEven.hidden = feePerOrder === 0 && (savingsNumerator <= 0 || !hasFixedIncrease);
      if (!breakEven.hidden) {
        breakEvenMonthly.textContent = orderThreshold(fixedMonthly, savingsNumerator, 1);
        breakEvenAnnual.textContent = orderThreshold(firstYearFixed, savingsNumerator, 12);
      }
    }
    summary.hidden = false;
    memo?.show([
      '注文受付の試算メモ',
      `月の注文件数　${number.format(count)}件`,
      feePerOrder ? `月の固定費の差　${costDifference(fixedMonthly)}／注文1件あたりの手数料差　${costDifference(feePerOrder)}` : '',
      `月の受付時間　${workTime.textContent}（${workTimeDifference.textContent}）`,
      `月の支払額の差　${monthlyPayment.textContent}`,
      `初年度の支払額の差　${annualPayment.textContent}`,
    ].filter(Boolean).join('\n'));
    document.dispatchEvent(new Event('store-order-estimate-ready'));
  });
  form.addEventListener('input', () => {
    summary.hidden = true;
    validationMessage.textContent = '';
    memo?.clear();
  });
  submit.disabled = false;

  const sourceEntries = new URLSearchParams(window.location.search).getAll('from');
  const consultationSources = new Map([
    ['threads-pickup', ['#line-order-consult', 'Threads向けの受取枠・注文受付の試算ページを見ました。今の受付方法を見直したいです。', 'Threadsで注文受付の投稿を見ました。']],
    ['threads-reservation', ['#line-reservation-consult', 'Threadsで予約窓口の切替の投稿を見ました。予約窓口の移行を相談したいです。今の受付方法：', 'Threadsで予約窓口の切替の投稿を見ました。']],
    ['x-reservation', ['#line-reservation-consult', 'Xで予約窓口の切替の投稿を見ました。予約窓口の移行を相談したいです。今の受付方法：', 'Xで予約窓口の切替の投稿を見ました。']],
  ]);
  const source = sourceEntries.length === 1 ? sourceEntries[0] : undefined;
  const sourceDetails = consultationSources.get(source);
  if (!sourceDetails) return;
  const [selector, message, sourceLabel] = sourceDetails;
  const consultation = document.querySelector(selector);
  if (consultation) {
    const draft = new URL(consultation.href);
    draft.search = encodeURIComponent(message);
    consultation.href = draft.href;
  }
  for (const link of document.querySelectorAll('a[data-store-cost-line]')) {
    const draft = new URL(link.href);
    const originalMessage = decodeURIComponent(draft.search.slice(1));
    draft.search = encodeURIComponent(`${sourceLabel}\n${originalMessage}`);
    link.href = draft.href;
  }
  for (const link of document.querySelectorAll('a[href^="sns-cost.html#"]')) {
    const destination = new URL(link.href);
    destination.searchParams.set('from', source);
    link.href = destination.href;
  }
})();
