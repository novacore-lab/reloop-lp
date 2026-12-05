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
  const memo = document.querySelector('#order-consult-memo');
  const memoText = document.querySelector('#order-consult-text');
  const memoCopy = document.querySelector('#order-consult-copy');
  const memoStatus = document.querySelector('#order-consult-status');
  const submit = form.querySelector('button[type="submit"]');
  const fields = ['count', 'minutes-before', 'minutes-after', 'hourly-cost', 'added-monthly', 'setup-cost']
    .map(field => form.querySelector('#order-' + field));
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

  function orderThreshold(extraPayment, minutesSaved, hourlyCost, months) {
    if (extraPayment <= 0) return '支払増なし';
    const orders = Math.ceil(extraPayment * 60 / (minutesSaved * hourlyCost * months));
    return `月${number.format(orders)}件以上`;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) {
      summary.hidden = true;
      memo.hidden = true;
      validationMessage.textContent = '入力した件数、時間と費用を確認してください。';
      return;
    }
    const [count, minutesBefore, minutesAfter, hourlyCost, addedMonthly, setupCost] = fields.map(field => field.valueAsNumber);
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
      breakEven.hidden = minutesSaved <= 0 || hourlyCost === 0 || (addedMonthly <= 0 && firstYearPayment <= 0);
      if (!breakEven.hidden) {
        breakEvenMonthly.textContent = orderThreshold(addedMonthly, minutesSaved, hourlyCost, 1);
        breakEvenAnnual.textContent = orderThreshold(firstYearPayment, minutesSaved, hourlyCost, 12);
      }
    }
    summary.hidden = false;
    memoText.value = [
      '注文受付の試算メモ',
      `月の注文件数　${number.format(count)}件`,
      `月の受付時間　${workTime.textContent}（${workTimeDifference.textContent}）`,
      `月の支払額の差　${monthlyPayment.textContent}`,
      `初年度の支払額の差　${annualPayment.textContent}`,
    ].join('\n');
    memoStatus.textContent = '';
    memo.hidden = false;
    document.dispatchEvent(new Event('store-order-estimate-ready'));
  });
  form.addEventListener('input', () => {
    summary.hidden = true;
    validationMessage.textContent = '';
    memo.hidden = true;
    memoText.value = '';
    memoStatus.textContent = '';
  });
  memoCopy.addEventListener('click', async () => {
    const text = memoText.value;
    if (!text || memo.hidden) return;
    memoCopy.disabled = true;
    memoStatus.textContent = '試算メモをコピーしています。';
    try {
      await navigator.clipboard.writeText(text);
      memoStatus.textContent = !memo.hidden && text === memoText.value
        ? 'コピーしました。必要な部分をLINEの相談文に貼り付けてください。'
        : '変更前の試算メモがコピーされました。最新の条件で試算し、メモをコピーし直してください。';
    } catch {
      if (!memo.hidden && text === memoText.value) {
        memoText.focus();
        memoText.select();
        memoStatus.textContent = 'メモを選択しました。端末の操作でコピーしてください。';
      }
    } finally {
      memoCopy.disabled = false;
    }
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
