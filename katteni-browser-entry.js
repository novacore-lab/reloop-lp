(() => {
  const source = document.querySelector('a[data-katteni-trial]');
  if (!source) return;

  for (const guide of document.querySelectorAll('[data-katteni-browser-entry]')) {
    const copy = guide.querySelector('button');
    const manual = guide.querySelector('label');
    const field = manual.querySelector('input');
    const status = guide.querySelector('[role="status"]');
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(source.href);
        document.dispatchEvent(new Event('katteni-trial-link-copied'));
        manual.hidden = true;
        status.textContent = '紹介リンクをコピーしました。SafariやChromeのアドレス欄に貼り付けてください。';
      } catch {
        manual.hidden = false;
        field.value = source.href;
        field.focus();
        field.select();
        status.textContent = '表示した紹介リンクを端末の操作でコピーしてください。';
      }
    });
  }
})();
