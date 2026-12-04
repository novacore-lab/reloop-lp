(() => {
  const source = document.querySelector('a[data-katteni-trial]');
  if (!source) return;
  const url = source.href;

  for (const guide of document.querySelectorAll('[data-katteni-browser-entry]')) {
    const copy = guide.querySelector('button');
    const manual = guide.querySelector('label');
    const field = manual.querySelector('input');
    const status = guide.querySelector('[role="status"]');
    field.value = url;
    manual.hidden = false;
    field.addEventListener('focus', () => field.select());
    if (typeof navigator.clipboard?.writeText !== 'function') continue;
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      copy.disabled = true;
      status.textContent = '紹介リンクをコピーしています。下の欄から手動でもコピーできます。';
      try {
        await navigator.clipboard.writeText(url);
        document.dispatchEvent(new Event('katteni-trial-link-copied'));
        status.textContent = '紹介リンクをコピーしました。SafariやChromeのアドレス欄に貼り付けてください。';
      } catch {
        field.focus();
        status.textContent = '表示した紹介リンクを端末の操作でコピーしてください。';
      } finally {
        copy.disabled = false;
      }
    });
  }
})();
