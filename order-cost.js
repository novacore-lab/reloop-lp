(() => {
  const form = document.querySelector('#order-cost-form');
  const output = form.querySelector('#order-result');
  const submit = form.querySelector('button[type="submit"]');
  const fields = ['count', 'minutes-before', 'minutes-after', 'hourly-cost', 'added-monthly']
    .map(field => form.querySelector('#order-' + field));
  const number = new Intl.NumberFormat('ja-JP');

  function duration(minutes) {
    if (minutes < 60) return `${number.format(minutes)}分`;
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;
    return `${number.format(hours)}時間${remaining ? `${remaining}分` : ''}`;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) {
      output.textContent = '入力した件数、時間と費用を確認してください。';
      return;
    }
    const [count, minutesBefore, minutesAfter, hourlyCost, addedMonthly] = fields.map(field => field.valueAsNumber);
    const before = count * minutesBefore;
    const after = count * minutesAfter;
    const timeCostChange = (after - before) * hourlyCost / 60;
    const costChange = addedMonthly + Math.sign(timeCostChange) * Math.round(Math.abs(timeCostChange));
    const costEffect = costChange === 0
      ? '今と同額です'
      : `月${number.format(Math.abs(costChange))}円${costChange < 0 ? '下がる' : '上がる'}試算です`;
    output.textContent = `受付時間は月${duration(before)}から月${duration(after)}。作業時間を含めた費用は${costEffect}。`;
  });
  form.addEventListener('input', () => { output.textContent = ''; });
  submit.disabled = false;

  const source = new URLSearchParams(window.location.search).get('from');
  if (source === 'threads-pickup') {
    const consultation = document.querySelector('#line-order-consult');
    const draft = new URL(consultation.href);
    draft.search = encodeURIComponent('Threads向けの受取枠・注文受付の試算ページを見ました。今の受付方法を見直したいです。');
    consultation.href = draft.href;
  }
})();
