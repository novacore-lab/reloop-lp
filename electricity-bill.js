(() => {
  const form = document.getElementById('electricity-usage');
  const result = document.getElementById('electricity-usage-result');
  const status = document.getElementById('electricity-usage-status');
  const next = document.getElementById('electricity-usage-next');
  const change = document.getElementById('electricity-usage-change');
  const changeValues = change?.querySelectorAll('dd');
  const memo = window.createStoreConsultMemo?.('electricity');
  const dailyUsage = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 2 });
  const difference = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 2, signDisplay: 'exceptZero' });
  const recordedValue = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 20 });
  const { beforeDays, beforeUsage, currentDays, currentUsage } = form.elements;
  const usageFactors = '営業時間や営業日、冷暖房・厨房機器を動かした時間';
  const costFactors = '基本料金、電力量単価、調整額・賦課金、値引き';

  form.addEventListener('input', () => {
    result.hidden = true;
    status.textContent = '';
    memo?.clear();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const previousDays = beforeDays.valueAsNumber;
    const recentDays = currentDays.valueAsNumber;
    if (!Number.isSafeInteger(previousDays) || !Number.isSafeInteger(recentDays)) {
      status.textContent = '使用期間は明細に記載された日数を整数で入力してください。';
      return;
    }

    const previousUsage = beforeUsage.valueAsNumber;
    const recentUsage = currentUsage.valueAsNumber;
    const before = previousUsage / previousDays;
    const current = recentUsage / recentDays;
    const formattedBefore = dailyUsage.format(before);
    const formattedCurrent = dailyUsage.format(current);
    const sameAtDisplayedPrecision = formattedBefore === formattedCurrent;
    const assessment = sameAtDisplayedPrecision ? '表示上、1日あたりの使用量は同じ水準です。'
      : current > before ? '1日あたりの使用量が増えています。'
        : '1日あたりの使用量が減っています。';
    const guidance = !sameAtDisplayedPrecision && current > before
      ? `${usageFactors}に変化があったか確かめます。請求額の差を見るときは、${costFactors}も比べます。`
      : `請求額が上がっている場合は、${costFactors}が変わったかを比べます。`;

    const beforeLine = `比較する前の明細：${recordedValue.format(previousDays)}日で${recordedValue.format(previousUsage)} kWh（1日 ${formattedBefore} kWh）`;
    const currentLine = `今回の明細：${recordedValue.format(recentDays)}日で${recordedValue.format(recentUsage)} kWh（1日 ${formattedCurrent} kWh）`;
    const totalChange = recentUsage - previousUsage;
    const daysChange = before * (recentDays - previousDays);
    const changes = [totalChange, daysChange, totalChange - daysChange];
    const showChange = change && previousDays !== recentDays && changes.every(Number.isFinite);
    let changeLine = '';
    if (change) change.hidden = !showChange;
    if (showChange) {
      const formattedChanges = changes.map(value => difference.format(value) + ' kWh');
      changeValues.forEach((cell, index) => { cell.textContent = formattedChanges[index]; });
      changeLine = `合計使用量の差 ${formattedChanges[0]}（日数の差 ${formattedChanges[1]}、1日あたりの使用量の差による分 ${formattedChanges[2]}）`;
    }
    next.textContent = guidance;
    result.hidden = false;
    status.textContent = `前の明細は1日 ${formattedBefore} kWh、今回の明細は1日 ${formattedCurrent} kWh。 ${assessment}`;
    memo?.show(['電気代の比較メモ', beforeLine, currentLine, assessment, changeLine, '次に確認する項目：' + guidance].filter(Boolean).join('\n'));
    document.dispatchEvent(new Event('electricity-estimate-ready'));
  });

  form.hidden = false;
})();
