// Sendir form[data-ajax] með fetch og sýnir niðurstöðu á síðunni.
// Ef JavaScript vantar er formið sent venjulega og þjónninn vísar til baka með ?status=.
type Msgs = { ok: string; error: string; captcha: string; fields: string; sending: string };

function show(form: HTMLFormElement, kind: 'ok' | 'error', text: string) {
  const box = form.parentElement!.querySelector<HTMLElement>('[data-form-status]')!;
  box.hidden = false;
  box.className = `form-status ${kind}`;
  box.textContent = text;
  box.focus();
}

for (const form of document.querySelectorAll<HTMLFormElement>('form[data-ajax]')) {
  const msgs = JSON.parse(form.dataset.msgs || '{}') as Msgs;
  const params = new URLSearchParams(location.search);
  const status = params.get('status');
  if (status === 'ok') { form.hidden = true; show(form, 'ok', msgs.ok); }
  else if (status) show(form, 'error', status === 'captcha' ? msgs.captcha : status === 'fields' ? msgs.fields : msgs.error);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const btn = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = msgs.sending;
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        form.hidden = true;
        show(form, 'ok', msgs.ok);
        form.parentElement!.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        show(form, 'error', data.error === 'captcha' ? msgs.captcha : data.error === 'fields' ? msgs.fields : msgs.error);
        // @ts-expect-error turnstile er hlaðið af Cloudflare
        window.turnstile?.reset();
      }
    } catch {
      show(form, 'error', msgs.error);
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });
}
