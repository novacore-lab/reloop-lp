(() => {
  const form = document.querySelector('#cost-calculator');
  const output = form.querySelector('#cost-result');
  const target = form.querySelector('#cost-break-even');
  const monthlyVideos = form.querySelector('#videos-per-month');
  const minutesBefore = form.querySelector('#minutes-before');
  const minutesAfter = form.querySelector('#minutes-after');
  const hourlyCost = form.querySelector('#hourly-cost');
  const replacedCost = form.querySelector('#replaced-cost');
  const toolFee = form.querySelector('#tool-fee');
  const planStatus = form.querySelector('#plan-selection-status');
  const format = new Intl.NumberFormat('ja-JP');
  const formatMinutes = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 1 });

  form.addEventListener('submit', event => {
    event.preventDefault();
    target.textContent = '';
    if (!form.checkValidity()) {
      output.textContent = '入力した数字を確認してください。';
      return;
    }

    const videos = monthlyVideos.valueAsNumber;
    const hourly = hourlyCost.valueAsNumber;
    const removedFees = replacedCost.valueAsNumber;
    const addedFees = toolFee.valueAsNumber - removedFees;
    const savedMinutes = minutesBefore.valueAsNumber - minutesAfter.valueAsNumber;
    const monthlyDifference = Math.round(addedFees - savedMinutes * videos * hourly / 60);
    if (!Number.isSafeInteger(monthlyDifference)) {
      output.textContent = '入力した数字を確認してください。';
      return;
    }

    if (monthlyDifference === 0) {
      output.textContent = '月の費用は、今とほぼ同じになる試算です。';
    } else {
      const change = monthlyDifference > 0 ? '増える' : '下がる';
      output.textContent = `今と比べて、月の費用は約${format.format(Math.abs(monthlyDifference))}円${change}試算です。`;
    }

    if (addedFees <= 0) {
      if (removedFees > 0) target.textContent = 'なくなる外注費・アプリ代でツールの月額をまかなえる試算です。作業時間も含めた差は上の結果をご確認ください。';
      return;
    }
    if (hourly === 0) {
      target.textContent = '作業費を0円とした場合、時間を短縮しても毎月の支払いの差額は変わりません。';
      return;
    }
    const requiredMinutes = Math.ceil(addedFees * 600 / hourly / videos) / 10;
    if (!Number.isFinite(requiredMinutes)) return;
    const threshold = `見直し後に増える月額分を作業時間で補う目安は、1本あたり約${formatMinutes.format(requiredMinutes)}分の短縮です。`;
    if (requiredMinutes > minutesBefore.valueAsNumber) {
      target.textContent = threshold + 'いまの作業時間をすべて削っても届かない試算です。';
      return;
    }
    const estimate = savedMinutes === 0
      ? '入力した条件では作業時間は同じです。'
      : `入力した条件では1本あたり${format.format(Math.abs(savedMinutes))}分${savedMinutes < 0 ? '長く' : '短く'}なります。`;
    target.textContent = threshold + estimate;
  });

  function clearEstimate() {
    output.textContent = '';
    target.textContent = '';
  }

  form.addEventListener('input', clearEstimate);
  toolFee.addEventListener('input', () => { planStatus.textContent = ''; });
  document.querySelectorAll('[data-plan-fee]').forEach(button => {
    button.addEventListener('click', () => {
      const fee = Number(button.dataset.planFee);
      toolFee.valueAsNumber = fee;
      clearEstimate();
      form.querySelector('h3').focus();
      planStatus.textContent = `${button.dataset.planName}プランの月額${format.format(fee)}円を入れました。`;
    });
    button.hidden = false;
  });
  form.querySelector('button[type="submit"]').disabled = false;
})();
