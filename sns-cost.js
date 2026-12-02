(() => {
  const form = document.querySelector('#cost-calculator');
  const output = form.querySelector('#cost-result');
  const monthlyVideos = form.querySelector('#videos-per-month');
  const minutesBefore = form.querySelector('#minutes-before');
  const minutesAfter = form.querySelector('#minutes-after');
  const hourlyCost = form.querySelector('#hourly-cost');
  const toolFee = form.querySelector('#tool-fee');
  const format = new Intl.NumberFormat('ja-JP');

  form.addEventListener('submit', event => {
    event.preventDefault();
    const laborDifference = (minutesAfter.valueAsNumber - minutesBefore.valueAsNumber)
      * monthlyVideos.valueAsNumber * hourlyCost.valueAsNumber / 60;
    const monthlyDifference = Math.round(toolFee.valueAsNumber + laborDifference);

    if (!Number.isSafeInteger(monthlyDifference)) {
      output.textContent = '入力した数字を確認してください。';
      return;
    }

    if (monthlyDifference === 0) {
      output.textContent = '月の費用は、今とほぼ同じになる試算です。';
      return;
    }

    const change = monthlyDifference > 0 ? '増える' : '下がる';
    output.textContent = `今と比べて、月の費用は約${format.format(Math.abs(monthlyDifference))}円${change}試算です。`;
  });

  form.addEventListener('input', () => { output.textContent = ''; });
  form.querySelector('button[type="submit"]').disabled = false;
})();
