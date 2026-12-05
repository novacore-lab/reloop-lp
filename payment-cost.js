(() => {
  const form = document.querySelector('#payment-cost-form');
  const output = form.querySelector('#payment-result');
  const memo = window.createStoreConsultMemo?.('payment');
  const number = new Intl.NumberFormat('ja-JP');
  const fields = ['sales', 'current-rate', 'new-rate', 'current-monthly', 'new-monthly', 'switching']
    .map(field => form.querySelector('#payment-' + field));
  const transfer = form.querySelector('#payment-transfer');
  const transferFields = [...(transfer?.querySelectorAll('fieldset') ?? [])]
    .map(group => [...group.querySelectorAll('input')]);
  const updateTransferRequirements = () => {
    for (const [fee, count] of transferFields) {
      fee.required = count.valueAsNumber > 0;
      count.required = fee.valueAsNumber > 0;
    }
  };
  const yen = value => number.format(value) + '円';

  form.addEventListener('submit', event => {
    event.preventDefault();
    updateTransferRequirements();
    if (!form.checkValidity()) {
      memo?.clear();
      output.textContent = '入力した金額と手数料率を確認してください。';
      return;
    }
    const [sales, currentRate, newRate, currentMonthly, newMonthly, switching] = fields.map(field => field.valueAsNumber);
    const fee = rate => Math.round(sales * Math.round(rate * 100) / 10000);
    const [[currentTransferFee, currentTransferCount] = [0, 0], [newTransferFee, newTransferCount] = [0, 0]] =
      transferFields.map(pair => pair.map(field => field.valueAsNumber || 0));
    const currentTransferCost = currentTransferFee * currentTransferCount;
    const newTransferCost = newTransferFee * newTransferCount;
    const current = fee(currentRate) + currentMonthly + currentTransferCost;
    const proposed = fee(newRate) + newMonthly + newTransferCost;
    const monthlyDifference = proposed - current;
    const firstYearDifference = monthlyDifference * 12 + switching;
    const effect = firstYearDifference === 0 ? '同額になる' : yen(Math.abs(firstYearDifference)) + (firstYearDifference < 0 ? '下がる' : '上がる');
    const monthlyEffect = monthlyDifference === 0 ? '毎月の費用は同額です。'
      : `毎月の費用は${yen(Math.abs(monthlyDifference))}${monthlyDifference < 0 ? '減ります' : '増えます'}。`;
    const payback = monthlyDifference < 0 && switching > 0
      ? `切替費用${yen(switching)}を回収できる目安は、同じ条件が続く場合の${number.format(Math.ceil(switching / -monthlyDifference))}か月目です。`
      : '';
    const transferBreakdown = currentTransferCost || newTransferCost
      ? `振込手数料の月額は、現在${yen(currentTransferCost)}、変更後${yen(newTransferCost)}です。`
      : '';
    output.textContent = [
      `現在は月${yen(current)}、変更後は月${yen(proposed)}です。`,
      transferBreakdown,
      monthlyEffect,
      `初年度は切替費用を含めて${effect}試算です。`,
      payback,
    ].filter(Boolean).join('\n');
    memo?.show([
      '決済費の試算メモ',
      `月のキャッシュレス決済額　${yen(sales)}`,
      `手数料率　${number.format(currentRate)}％ → ${number.format(newRate)}％`,
      `その他の月額費用　${yen(currentMonthly)} → ${yen(newMonthly)}`,
      transferBreakdown && `振込手数料（1回あたり×月の回数）　${yen(currentTransferFee)}×${number.format(currentTransferCount)}回 → ${yen(newTransferFee)}×${number.format(newTransferCount)}回`,
      `切替費用　${yen(switching)}`,
      output.textContent,
    ].filter(Boolean).join('\n'));
    document.dispatchEvent(new Event('payment-cost-estimate-ready'));
  });
  form.addEventListener('input', () => {
    updateTransferRequirements();
    output.textContent = '';
    memo?.clear();
  });
  if (transfer) {
    transfer.addEventListener('invalid', () => { transfer.open = true; }, true);
    transfer.hidden = false;
  }
  form.querySelector('button[type="submit"]').disabled = false;
})();

(() => {
  const form = document.querySelector('#payment-settlement-form');
  if (!form) return;
  const output = form.querySelector('#payment-settlement-result');
  const memo = window.createStoreConsultMemo?.('settlement');
  const fields = form.elements;
  const number = new Intl.NumberFormat('ja-JP');
  const calendarDay = 86_400_000;
  const calendar = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short',
  });
  const shortage = amount => amount > 0 ? number.format(amount) + '円不足します' : '入力した条件では不足しません';

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) {
      memo?.clear();
      output.textContent = '支払日・振込予定日と金額を確認してください。';
      return;
    }
    const before = Math.max(0, fields.dueAmount.valueAsNumber - fields.available.valueAsNumber);
    const after = Math.max(0, before - fields.depositAmount.valueAsNumber);
    const due = fields.due.valueAsNumber;
    const deposit = fields.depositDate.valueAsNumber;
    const daysBetween = (deposit - due) / calendarDay;
    const interval = daysBetween === 0 ? ''
      : `（暦日で支払日の${number.format(Math.abs(daysBetween))}日${daysBetween < 0 ? '前' : '後'}）`;
    const dates = `支払日 ${calendar.format(due)}、振込予定日 ${calendar.format(deposit)}${interval}。`;
    let result;
    if (before === 0) {
      result = '入力した条件では、入金前に使える額で支払えます。';
    } else if (daysBetween < 0) {
      result = `予定どおり振り込まれれば、${shortage(after)}。\n支払いまでに振込が反映されなければ、${shortage(before)}。`;
    } else if (daysBetween > 0) {
      result = `支払日に${shortage(before)}。`;
    } else if (after === before) {
      result = `振込と支払いは同じ日で、支払日に${shortage(before)}。`;
    } else {
      result = `支払いが先なら、${shortage(before)}。\n振込が先なら、${shortage(after)}。\n振込の反映時刻と支払期限を確認してください。`;
    }
    output.textContent = `${dates}\n${result}`;
    memo?.show('入金日と支払日の試算メモ\n' + output.textContent);
    document.dispatchEvent(new Event('payment-settlement-ready'));
  });
  form.addEventListener('input', () => {
    output.textContent = '';
    memo?.clear();
  });
  form.querySelector('button[type="submit"]').disabled = false;
})();
