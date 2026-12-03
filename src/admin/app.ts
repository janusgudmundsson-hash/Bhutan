// Viðmót stjórnborðs. Einföld síðuleiðsögn með #/slóðum; allt efni fer um /api/admin/*.
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
type User = { id: number; email: string; name: string; role: 'admin' | 'editor'; must_change: number };
type FieldDef = {
  key: string; label: string; type: string; bilingual?: boolean; required?: boolean;
  options?: { value: string; label: string }[]; help?: string;
};
type CollectionDef = { key: string; label: string; itemLabel: string; titleField: string; sortByDate?: string; fields: FieldDef[] };
type Item = Record<string, Json> & { _id: number; _published: boolean; _sort: number };

const LANGS = ['is', 'en'] as const;
const LANG_NAME = { is: 'ÍSLENSKA', en: 'ENSKA' };

// ---------- Hjálparföll ----------
const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;

type Attrs = Record<string, unknown> & { on?: Record<string, (e: Event) => void> };
function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs | null = null, ...kids: (Node | string | null | undefined | false)[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'on') for (const [ev, fn] of Object.entries(v as Record<string, EventListener>)) el.addEventListener(ev, fn);
      else if (k === 'class') el.className = String(v);
      else if (k === 'text') el.textContent = String(v);
      else if (v === true) el.setAttribute(k, '');
      else if (v !== false && v !== null && v !== undefined) {
        if (k in el && k !== 'list' && k !== 'type') (el as unknown as Record<string, unknown>)[k] = v;
        else el.setAttribute(k, String(v));
      }
    }
  }
  for (const c of kids) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}

class ApiError extends Error { constructor(msg: string, public status: number) { super(msg); } }

async function api(path: string, init: RequestInit & { json?: unknown } = {}): Promise<Json> {
  const { json, ...rest } = init;
  const res = await fetch(`/api/admin/${path}`, {
    ...rest,
    credentials: 'same-origin',
    headers: json !== undefined ? { 'Content-Type': 'application/json', ...(rest.headers || {}) } : rest.headers,
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  let data: Json = null;
  try { data = await res.json(); } catch { /* tómt svar */ }
  if (res.status === 401 && path !== 'login') { showLogin(); throw new ApiError('Innskráning rann út.', 401); }
  if (!res.ok) throw new ApiError(data?.error || `Villa ${res.status}`, res.status);
  return data;
}

let toastTimer: number | undefined;
function toast(msg: string, isErr = false) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.toggle('err', isErr);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (t.hidden = true), isErr ? 6000 : 2500);
}
const fail = (e: unknown) => { if (!(e instanceof ApiError && e.status === 401)) toast(e instanceof Error ? e.message : String(e), true); };

function dialog(title: string, ...body: (Node | string)[]) {
  const d = $<HTMLDialogElement>('#dialog');
  $('#dialog-title').textContent = title;
  $('#dialog-body').replaceChildren(...body);
  d.showModal();
}

const fmt = (iso?: string | null) => (iso ? new Date(iso.endsWith('Z') ? iso : iso + 'Z').toLocaleString('is-IS', { dateStyle: 'medium', timeStyle: 'short' }) : '–');
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));

// ---------- Staða ----------
let me: User | null = null;
let pages: { key: string; label: string }[] = [];
let labels: Record<string, string> = {};
let collections: CollectionDef[] = [];
let dirty = false;

window.addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });

function setView(title: string, ...actions: Node[]) {
  $('#view-title').textContent = title;
  $('#view-actions').replaceChildren(...actions);
  document.title = `${title} · Stjórnborð`;
  const v = $('#view');
  v.replaceChildren();
  return v;
}

// ---------- Innskráning ----------
function showOnly(id: 'login' | 'must-change' | 'app') {
  for (const s of ['login', 'must-change', 'app']) $(`#${s}`).hidden = s !== id;
}
function showLogin() {
  dirty = false;
  showOnly('login');
  $<HTMLInputElement>('#login-form [name=email]').focus();
}

function formError(form: HTMLElement, msg: string | null) {
  const p = $('.form-error', form);
  p.hidden = !msg;
  p.textContent = msg || '';
}

$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget as HTMLFormElement;
  const fd = new FormData(f);
  formError(f, null);
  const btn = $<HTMLButtonElement>('button', f);
  btn.disabled = true;
  try {
    await api('login', { method: 'POST', json: { email: fd.get('email'), password: fd.get('password') } });
    f.reset();
    await boot();
  } catch (err) {
    formError(f, err instanceof Error ? err.message : String(err));
  } finally {
    btn.disabled = false;
  }
});

$('#must-change-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget as HTMLFormElement;
  const fd = new FormData(f);
  formError(f, null);
  if (fd.get('password') !== fd.get('password2')) return formError(f, 'Lykilorðin eru ekki eins.');
  try {
    await api('password', { method: 'POST', json: { current: fd.get('current'), password: fd.get('password') } });
    f.reset();
    await boot();
    toast('Nýtt lykilorð vistað.');
  } catch (err) {
    formError(f, err instanceof Error ? err.message : String(err));
  }
});

$('#logout').addEventListener('click', async () => {
  if (dirty && !confirm('Óvistaðar breytingar tapast. Skrá út?')) return;
  try { await api('logout', { method: 'POST' }); } catch { /* skiptir ekki máli */ }
  me = null;
  showLogin();
});

// Valmynd á litlum skjám
$('.menu-toggle').addEventListener('click', () => $('#sidebar').classList.add('open'));
$('.side-close').addEventListener('click', () => $('#sidebar').classList.remove('open'));

async function boot() {
  try {
    me = (await api('me')).user as User;
  } catch {
    return showLogin();
  }
  if (me.must_change) {
    showOnly('must-change');
    $<HTMLInputElement>('#must-change-form [name=current]').focus();
    return;
  }
  showOnly('app');
  $('#me-name').textContent = me.name || me.email;
  document.querySelectorAll<HTMLElement>('.admin-only').forEach((el) => (el.hidden = me!.role !== 'admin'));
  const [p, c] = await Promise.all([api('pages'), api('collections')]);
  pages = p.pages;
  labels = p.labels;
  collections = c.collections;
  $('#nav-pages').replaceChildren(...pages.map((pg) => h('li', null, h('a', { href: `#/page/${pg.key}`, text: pg.label }))));
  $('#nav-collections').replaceChildren(
    ...collections.map((col) => h('li', null, h('a', { href: `#/c/${col.key}`, text: col.label }))),
    h('li', null, h('a', { href: '#/media', text: 'Myndabanki' })),
  );
  refreshBadges();
  route();
}

async function refreshBadges() {
  try {
    const s = await api('summary');
    $('#b-apps').textContent = s.applications.new ? String(s.applications.new) : '';
    $('#b-msgs').textContent = s.messages ? String(s.messages) : '';
    return s;
  } catch (e) { fail(e); }
}

// ---------- Leiðsögn ----------
let lastHash = location.hash;
window.addEventListener('hashchange', () => {
  if (dirty && !confirm('Þú ert með óvistaðar breytingar. Fara samt?')) {
    history.replaceState(null, '', lastHash || '#/');
    return;
  }
  dirty = false;
  route();
});

function route() {
  if (!me) return;
  lastHash = location.hash;
  $('#sidebar').classList.remove('open');
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  document.querySelectorAll<HTMLAnchorElement>('.sidebar nav a').forEach((a) => {
    const target = a.getAttribute('href') || '';
    const cur = '#/' + parts.slice(0, 2).join('/');
    a.classList.toggle('active', target === cur || (target === '#/' && parts.length === 0));
  });
  window.scrollTo(0, 0);
  const [a, b, c] = parts;
  const run = async () => {
    if (!a) return viewDashboard();
    if (a === 'applications') return viewApplications();
    if (a === 'messages') return viewMessages();
    if (a === 'page' && b) return viewPage(b);
    if (a === 'c' && b && c) return viewItem(b, c);
    if (a === 'c' && b) return viewCollection(b);
    if (a === 'media') return viewMedia();
    if (a === 'users') return viewUsers();
    if (a === 'account') return viewAccount();
    setView('Fannst ekki').append(h('p', { text: 'Þessi síða er ekki til.' }));
  };
  run().catch(fail);
}

// ---------- Yfirlit ----------
async function viewDashboard() {
  const v = setView('Yfirlit');
  const s = await refreshBadges();
  const apps = s?.applications || {};
  const members = (apps.approved || 0) + (apps.paid || 0);
  const tile = (href: string, n: number | string, label: string) => h('a', { class: 'card tile', href }, h('strong', { text: String(n) }), h('span', { text: label }));
  v.append(
    h('div', { class: 'tiles' },
      tile('#/applications', apps.new || 0, 'nýjar umsóknir'),
      tile('#/applications', members, 'félagar (samþykktir og greitt)'),
      tile('#/messages', s?.messages || 0, 'óafgreiddar fyrirspurnir'),
    ),
    h('div', { class: 'card help' },
      h('h2', { text: 'Hvernig virkar þetta?' }),
      h('ul', null,
        h('li', null, h('strong', { text: 'Texti á síðum: ' }), 'veldu síðu í valmyndinni og breyttu íslenska og enska textanum hlið við hlið. Ýttu á „Vista“ og breytingin birtist strax á vefnum.'),
        h('li', null, h('strong', { text: 'Efni: ' }), 'fréttir, viðburðir, stjórn og áherslusvið. Þar geturðu bætt við, breytt, falið og eytt atriðum, og sett inn myndir af stjórnarmönnum.'),
        h('li', null, h('strong', { text: 'Umsóknir: ' }), 'samþykktu eða synjaðu umsóknum, merktu greitt og sæktu félagaskrá sem CSV-skrá fyrir Excel.'),
        me?.role === 'admin' ? h('li', null, h('strong', { text: 'Notendur: ' }), 'bættu við stjórnarmönnum. Þeir fá bráðabirgðalykilorð sem þú kemur til þeirra og velja sér nýtt við fyrstu innskráningu.') : null,
        h('li', null, 'Í lengri texta má nota einfalt snið: ', h('code', { text: '**feitletrað**' }), ', ', h('code', { text: '## Millifyrirsögn' }), ', ', h('code', { text: '- punktur' }), ' og ', h('code', { text: '[tengill](https://…)' }), '.'),
      ),
    ),
  );
}

// ---------- Umsóknir ----------
const STATUS: Record<string, string> = { new: 'Ný', approved: 'Samþykkt', paid: 'Greitt', rejected: 'Synjað', resigned: 'Úrsögn' };
const APP_LABELS: Record<string, string> = {
  name: 'Nafn', email: 'Netfang', phone: 'Sími', country: 'Land', address: 'Heimilisfang', kennitala: 'Kennitala',
  student: 'Námsmaður', school: 'Skóli', interests: 'Áhugasvið', connection: 'Tengsl', heard_from: 'Heyrði af félaginu',
  newsletter: 'Fréttabréf', agree_bylaws: 'Samþ. samþykktir', agree_privacy: 'Samþ. persónuvernd', lang: 'Tungumál',
  org_name: 'Fyrirtæki', org_reg_no: 'Kt./skráningarnr.', org_country: 'Land fyrirtækis', org_address: 'Heimilisfang fyrirtækis', org_website: 'Vefsíða', org_field: 'Starfssvið',
  contact_title: 'Starfsheiti tengiliðar', rep1_name: 'Fulltrúi 1', rep1_email: 'Netfang fulltrúa 1', rep1_title: 'Starfsheiti fulltrúa 1',
  rep2_name: 'Fulltrúi 2', rep2_email: 'Netfang fulltrúa 2', rep2_title: 'Starfsheiti fulltrúa 2', in_kind: 'Framlag í stað gjalds', org_terms: 'Samþ. skilmála um merki',
};
const show = (v: unknown) => (Array.isArray(v) ? v.join(', ') : typeof v === 'boolean' ? (v ? 'Já' : 'Nei') : String(v ?? ''));

async function viewApplications() {
  const csv = h('a', { class: 'btn btn-ghost btn-sm', href: '/api/admin/applications.csv?status=paid', text: 'Sækja félagaskrá (CSV)' });
  const csvAll = h('a', { class: 'btn btn-ghost btn-sm', href: '/api/admin/applications.csv', text: 'Allar umsóknir (CSV)' });
  const v = setView('Umsóknir', csv, csvAll);
  const filter = h('select', null,
    h('option', { value: 'all', text: 'Allar' }), h('option', { value: 'new', text: 'Nýjar' }),
    h('option', { value: 'members', text: 'Félagar (samþ. og greitt)' }),
    ...Object.entries(STATUS).filter(([k]) => k !== 'new').map(([k, l]) => h('option', { value: k, text: l })));
  const search = h('input', { type: 'search', placeholder: 'Leita…' });
  const list = h('ul', { class: 'list' });
  v.append(h('div', { class: 'toolbar' }, h('label', null, 'Sýna', filter), search), list);
  let items: Json[] = (await api('applications')).items;

  const render = () => {
    const f = filter.value;
    const q = search.value.trim().toLowerCase();
    const shown = items.filter((a) =>
      (f === 'all' || (f === 'members' ? a.status === 'approved' || a.status === 'paid' : a.status === f)) &&
      (!q || `${a.name} ${a.email} ${a.org_name ?? ''} ${a.country}`.toLowerCase().includes(q)));
    list.replaceChildren(...(shown.length ? shown.map(appCard) : [h('p', { class: 'empty', text: 'Engar umsóknir.' })]));
  };
  const reload = async () => { items = (await api('applications')).items; render(); refreshBadges(); };
  const appCard = (a: Json) => {
    const d = a.data || {};
    const note = h('textarea', { rows: 2, placeholder: 'Athugasemd stjórnar (sést aðeins hér)', value: a.board_note || '' });
    const dl = h('dl', { class: 'data' });
    for (const [k, val] of Object.entries(d)) {
      if (val === '' || val === false || (Array.isArray(val) && !val.length)) continue;
      dl.append(h('dt', { text: APP_LABELS[k] || k }), h('dd', { text: show(val) }));
    }
    if (a.decided_by) dl.append(h('dt', { text: 'Síðast breytt af' }), h('dd', { text: a.decided_by }));
    const upd = (body: object) => api(`applications/${a.id}`, { method: 'POST', json: body }).then(reload).then(() => toast('Vistað.')).catch(fail);
    const tags = [a.type === 'organization' ? 'Aðildarfyrirtæki' : 'Einstaklingur', a.country, d.student ? 'Námsmaður' : '', a.email].filter(Boolean);
    return h('li', { class: 'card item' },
      h('div', { class: 'item-head' },
        h('div', null, h('h3', { text: a.type === 'organization' ? `${a.org_name} – ${a.name}` : a.name }), h('p', { class: 'meta', text: `${fmt(a.created_at)} · ${tags.join(' · ')}` })),
        h('span', { class: 'status', 'data-s': a.status, text: STATUS[a.status] || a.status })),
      h('details', null, h('summary', { text: 'Allar upplýsingar' }), dl),
      note,
      h('div', { class: 'actions' },
        ...(['approved', 'paid', 'rejected', 'resigned'] as const).map((s) =>
          h('button', { class: 'btn btn-ghost btn-sm', type: 'button', disabled: a.status === s, text: { approved: 'Samþykkja', paid: 'Merkja greitt', rejected: 'Synja', resigned: 'Úrsögn' }[s], on: { click: () => upd({ status: s, board_note: note.value }) } })),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: 'Vista athugasemd', on: { click: () => upd({ board_note: note.value }) } }),
        h('a', { class: 'btn btn-ghost btn-sm', href: `mailto:${encodeURIComponent(a.email)}`, text: 'Senda tölvupóst' }),
        h('button', { class: 'btn btn-ghost btn-sm danger', type: 'button', text: 'Eyða', on: { click: async () => {
          if (!confirm(`Eyða umsókn frá ${a.name} varanlega?`)) return;
          await api(`applications/${a.id}`, { method: 'DELETE' }).then(reload).catch(fail);
        } } }),
      ));
  };
  filter.addEventListener('change', render);
  search.addEventListener('input', render);
  render();
}

// ---------- Fyrirspurnir ----------
async function viewMessages() {
  const v = setView('Fyrirspurnir');
  const showHandled = h('input', { type: 'checkbox' });
  const list = h('ul', { class: 'list' });
  v.append(h('div', { class: 'toolbar' }, h('label', null, showHandled, 'Sýna afgreiddar')), list);
  let items: Json[] = (await api('messages')).items;
  const reload = async () => { items = (await api('messages')).items; render(); refreshBadges(); };
  const render = () => {
    const shown = items.filter((m) => showHandled.checked || !m.handled);
    list.replaceChildren(...(shown.length ? shown.map((m) => h('li', { class: 'card item' },
      h('div', { class: 'item-head' },
        h('div', null, h('h3', { text: m.subject || '(ekkert efni)' }), h('p', { class: 'meta', text: `${fmt(m.created_at)} · ${m.name} · ${m.email}` })),
        h('span', { class: 'status', 'data-s': m.handled ? 'paid' : 'new', text: m.handled ? `Afgreitt${m.handled_by ? ` (${m.handled_by})` : ''}` : 'Ný' })),
      h('p', { class: 'msg-body', text: m.message }),
      h('div', { class: 'actions' },
        h('a', { class: 'btn btn-ghost btn-sm', href: `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Re: ' + (m.subject || ''))}`, text: 'Svara' }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: m.handled ? 'Merkja óafgreitt' : 'Merkja afgreitt', on: { click: () => api(`messages/${m.id}`, { method: 'POST', json: { handled: !m.handled } }).then(reload).catch(fail) } }),
        h('button', { class: 'btn btn-ghost btn-sm danger', type: 'button', text: 'Eyða', on: { click: () => confirm('Eyða fyrirspurn varanlega?') && api(`messages/${m.id}`, { method: 'DELETE' }).then(reload).catch(fail) } }),
      ))) : [h('p', { class: 'empty', text: 'Engar fyrirspurnir.' })]));
  };
  showHandled.addEventListener('change', render);
  render();
}

// ---------- Texti á síðum ----------
// Almennur ritill: gengur í gegnum uppbyggingu sjálfgefins texta og sýnir íslensku og ensku hlið við hlið.
type Path = (string | number)[];
const getAt = (o: Json, p: Path) => p.reduce((x, k) => (x == null ? undefined : x[k]), o);
function setAt(o: Json, p: Path, v: unknown) {
  let x = o;
  for (let i = 0; i < p.length - 1; i++) x = x[p[i]] ??= typeof p[i + 1] === 'number' ? [] : {};
  x[p[p.length - 1]] = v;
}
const humanize = (k: string) => labels[k] || k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
function blank<T>(tpl: T): T {
  if (typeof tpl === 'string') return '' as T;
  if (Array.isArray(tpl)) return (tpl.length && typeof tpl[0] !== 'object' ? tpl.map(blank) : []) as T;
  if (tpl && typeof tpl === 'object') return Object.fromEntries(Object.entries(tpl).map(([k, v]) => [k, blank(v)])) as T;
  return tpl;
}

function textInput(value: string, sample: string, key: string, onInput: (v: string) => void): HTMLElement {
  const long = key === 'body' || sample.length > 90 || sample.includes('\n') || value.includes('\n');
  if (!long) return h('input', { type: 'text', value, on: { input: (e) => onInput((e.target as HTMLInputElement).value) } });
  const rows = Math.min(24, Math.max(3, Math.ceil(Math.max(value.length, sample.length) / 70) + (value.match(/\n/g)?.length || 0)));
  return h('textarea', { rows, value, on: { input: (e) => onInput((e.target as HTMLTextAreaElement).value) } });
}

async function viewPage(key: string) {
  const page = await api(`pages/${key}`);
  const vals: Record<string, Json> = clone(page.values);
  const saveBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: 'Vista' });
  const actions: Node[] = [saveBtn];
  if (page.view) actions.unshift(h('a', { class: 'btn btn-ghost btn-sm', href: page.view, target: '_blank', rel: 'noopener', text: 'Skoða síðu ↗' }));
  const v = setView(`Texti: ${page.label}`, ...actions);
  const form = h('div', { class: 'ed' });
  const info = h('span', { class: 'ed-info', text: page.edited ? `Síðast breytt ${fmt(page.updated_at)} af ${page.updated_by}` : 'Sjálfgefinn texti – engu hefur verið breytt.' });
  const save2 = h('button', { class: 'btn btn-primary', type: 'button', text: 'Vista breytingar' });
  const reset = h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: 'Færa aftur í upphaflegan texta', hidden: !page.edited });
  const changed = () => { dirty = true; saveBtn.textContent = save2.textContent = 'Vista *'; };

  const renderNode = (path: Path, def: Json, label: string): HTMLElement => {
    // Strengur: íslenska og enska hlið við hlið
    if (typeof def === 'string' && /image/i.test(String(path[path.length - 1]))) {
      // Myndareitur: sama mynd á báðum tungumálum
      const cur = () => String(getAt(vals.is, path) || '');
      const img = h('img', { class: 'wide', alt: '', src: cur() ? `/media/${cur()}?s=t` : '', hidden: !cur() });
      const removeBtn = h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: 'Fjarlægja mynd', hidden: !cur() });
      const set = (id: string) => {
        for (const l of LANGS) setAt(vals[l], path, id);
        img.src = id ? `/media/${id}?s=t` : '';
        img.hidden = removeBtn.hidden = !id;
        changed();
      };
      removeBtn.addEventListener('click', () => set(''));
      return h('div', { class: 'fld' },
        h('div', { class: 'fld-label' }, label, h('span', { class: 'help-t', text: 'Höfundur myndar birtist sjálfkrafa úr myndabankanum.' })),
        h('div', { class: 'img-field' }, img, h('div', { class: 'actions' },
          h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: 'Velja úr myndabanka', on: { click: async () => { const m = await pickImage(); if (m) set(m.id); } } }),
          removeBtn)));
    }
    if (typeof def === 'string') {
      const isMd = path[path.length - 1] === 'body' && /\n|##|\*\*/.test(def);
      return h('div', { class: 'fld' },
        h('div', { class: 'fld-label' }, label, isMd ? h('span', { class: 'help-t', text: 'Snið: ## millifyrirsögn, **feitletrað**, - punktur, [tengill](https://…)' }) : null),
        h('div', { class: 'bi' }, ...LANGS.map((l) => h('label', null, h('span', { class: 'lang-tag', text: LANG_NAME[l] }),
          textInput(String(getAt(vals[l], path) ?? ''), def, String(path[path.length - 1]), (val) => { setAt(vals[l], path, val); changed(); })))));
    }
    // Listi: hægt að bæta við, færa og fjarlægja
    if (Array.isArray(def)) {
      const box = h('div', { class: 'grp' });
      const draw = () => {
        const n = Math.max(...LANGS.map((l) => (getAt(vals[l], path) || []).length));
        const tpl = def[0];
        const kids: HTMLElement[] = [];
        for (let i = 0; i < n; i++) {
          const move = (d: number) => {
            for (const l of LANGS) {
              const arr = getAt(vals[l], path) || [];
              if (i + d < 0 || i + d >= arr.length) continue;
              [arr[i], arr[i + d]] = [arr[i + d], arr[i]];
            }
            changed(); draw();
          };
          const remove = () => {
            if (!confirm('Fjarlægja þetta atriði (á báðum tungumálum)?')) return;
            for (const l of LANGS) (getAt(vals[l], path) || []).splice(i, 1);
            changed(); draw();
          };
          kids.push(h('div', { class: 'arr-item' },
            h('div', { class: 'arr-item-h' }, `#${i + 1}`, h('span', { class: 'btns' },
              h('button', { class: 'icon-btn', type: 'button', title: 'Upp', disabled: i === 0, text: '↑', on: { click: () => move(-1) } }),
              h('button', { class: 'icon-btn', type: 'button', title: 'Niður', disabled: i === n - 1, text: '↓', on: { click: () => move(1) } }),
              h('button', { class: 'icon-btn danger', type: 'button', title: 'Fjarlægja', text: '×', on: { click: remove } }))),
            tpl === undefined ? h('span') : renderNode([...path, i], tpl, typeof tpl === 'string' ? '' : '')));
        }
        box.replaceChildren(
          h('div', { class: 'grp-h' }, label),
          ...kids,
          tpl === undefined ? h('span') : h('div', null, h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: '+ Bæta við', on: { click: () => {
            for (const l of LANGS) {
              if (!Array.isArray(getAt(vals[l], path))) setAt(vals[l], path, []);
              getAt(vals[l], path).push(blank(tpl));
            }
            changed(); draw();
          } } })),
        );
      };
      draw();
      return box;
    }
    // Hlutur: flokkur af reitum
    if (def && typeof def === 'object') {
      const kids = Object.entries(def).map(([k, sub]) => renderNode([...path, k], sub, humanize(k)));
      if (!path.length) return h('div', { class: 'ed' }, ...kids);
      return h('div', { class: label ? 'grp' : 'ed' }, label ? h('div', { class: 'grp-h' }, label) : null, ...kids);
    }
    return h('span');
  };

  // Strengir í listum fá ekki heiti; þeir sýna sig sjálfir
  form.append(renderNode([], page.defaults.is, ''));
  const doSave = async () => {
    saveBtn.disabled = save2.disabled = true;
    try {
      await api(`pages/${key}`, { method: 'PUT', json: vals });
      dirty = false;
      saveBtn.textContent = 'Vista';
      save2.textContent = 'Vista breytingar';
      info.textContent = `Vistað ${fmt(new Date().toISOString())}`;
      reset.hidden = false;
      toast('Vistað – breytingin er komin á vefinn.');
    } catch (e) { fail(e); } finally { saveBtn.disabled = save2.disabled = false; }
  };
  saveBtn.addEventListener('click', doSave);
  save2.addEventListener('click', doSave);
  reset.addEventListener('click', async () => {
    if (!confirm('Henda öllum breytingum á þessari síðu og nota upphaflega textann?')) return;
    try { await api(`pages/${key}`, { method: 'DELETE' }); dirty = false; toast('Upphaflegur texti kominn aftur.'); viewPage(key); } catch (e) { fail(e); }
  });
  v.append(form, h('div', { class: 'ed-bar' }, save2, info, h('span', { class: 'spacer' }), reset));
}

// ---------- Söfn (fréttir, viðburðir, stjórn, áherslusvið) ----------
const colDef = (key: string) => collections.find((c) => c.key === key);
const titleOf = (def: CollectionDef, it: Item) => {
  const t = it[def.titleField];
  return (typeof t === 'string' ? t : t?.is) || '(án heitis)';
};

async function viewCollection(key: string) {
  const def = colDef(key);
  if (!def) return setView('Fannst ekki');
  const v = setView(def.label, h('a', { class: 'btn btn-primary btn-sm', href: `#/c/${key}/new`, text: `+ Nýr ${def.itemLabel}`.replace('Nýr frétt', 'Ný frétt') }));
  let items: Item[] = (await api(`collections/${key}`)).items;
  const hasDate = def.fields.some((f) => f.key === 'date');
  const imgKey = def.fields.find((f) => f.type === 'image')?.key ?? '';
  const hasPhoto = !!imgKey;
  const draw = () => {
    if (!items.length) {
      v.replaceChildren(h('p', { class: 'empty', text: `Ekkert hér enn. Smelltu á „+ Nýr ${def.itemLabel}“ til að bæta við.` }));
      return;
    }
    const move = async (i: number, d: number) => {
      const arr = [...items];
      [arr[i], arr[i + d]] = [arr[i + d], arr[i]];
      items = arr;
      draw();
      await api(`collections/${key}/reorder`, { method: 'POST', json: { ids: items.map((x) => x._id) } }).catch(fail);
    };
    const togglePub = async (it: Item) => {
      const data = Object.fromEntries(Object.entries(it).filter(([k]) => !k.startsWith('_')));
      await api(`collections/${key}/${it._id}`, { method: 'PUT', json: { data, published: !it._published } }).catch(fail);
      items = (await api(`collections/${key}`)).items;
      draw();
    };
    v.replaceChildren(h('div', { class: 'table-wrap' }, h('table', { class: 'table' },
      h('thead', null, h('tr', null, hasPhoto ? h('th', null) : null, h('th', { text: 'Heiti' }), hasDate ? h('th', { text: 'Dagsetning' }) : null, h('th', { text: 'Staða' }), h('th'))),
      h('tbody', null, ...items.map((it, i) => h('tr', null,
        hasPhoto ? h('td', null, it[imgKey] ? h('img', { class: 'thumb', src: `/media/${it[imgKey]}?s=t`, alt: '' }) : h('span', { class: 'thumb', style: 'display:inline-block' })) : null,
        h('td', null, h('a', { href: `#/c/${key}/${it._id}`, text: titleOf(def, it) })),
        hasDate ? h('td', { text: it.date ? new Date(it.date).toLocaleDateString('is-IS') : '' }) : null,
        h('td', null, h('span', { class: 'status', 'data-s': it._published ? 'paid' : 'draft', text: it._published ? 'Birt' : 'Falið' })),
        h('td', { class: 'row-actions' },
          !def.sortByDate ? h('button', { class: 'icon-btn', type: 'button', title: 'Upp', disabled: i === 0, text: '↑', on: { click: () => move(i, -1) } }) : null, ' ',
          !def.sortByDate ? h('button', { class: 'icon-btn', type: 'button', title: 'Niður', disabled: i === items.length - 1, text: '↓', on: { click: () => move(i, 1) } }) : null, ' ',
          h('button', { class: 'icon-btn', type: 'button', text: it._published ? 'Fela' : 'Birta', on: { click: () => togglePub(it) } }), ' ',
          h('a', { class: 'icon-btn', href: `#/c/${key}/${it._id}`, text: 'Breyta', style: 'text-decoration:none' }), ' ',
          h('button', { class: 'icon-btn danger', type: 'button', text: 'Eyða', on: { click: async () => {
            if (!confirm(`Eyða „${titleOf(def, it)}“ varanlega?`)) return;
            await api(`collections/${key}/${it._id}`, { method: 'DELETE' }).catch(fail);
            items = items.filter((x) => x._id !== it._id);
            draw();
            toast('Eytt.');
          } } }),
        ))))),
      def.sortByDate ? null : h('p', { class: 'muted small', text: 'Röðin hér ræður röðinni á vefnum.' })));
  };
  draw();
}

/** Minnkar mynd í vafranum og skilar JPEG. */
function toJpeg(bmp: ImageBitmap, max: number, quality: number): Promise<Blob> {
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Tókst ekki að vinna myndina.'))), 'image/jpeg', quality));
}

type Media = {
  id: string; name: string | null; alt_is: string | null; alt_en: string | null; credit: string | null;
  width: number | null; height: number | null; size: number | null; created_at: string; created_by: string | null; used?: string[];
};

/** Hleður mynd í myndabanka: minnkuð í mest 2000 px og smámynd búin til. */
async function uploadImage(file: File, meta: { credit?: string } = {}): Promise<string> {
  if (!/^image\/(jpeg|png|webp|gif|avif|heic|heif)$/.test(file.type) && !/\.(jpe?g|png|webp|heic|avif)$/i.test(file.name)) {
    throw new Error(`${file.name}: ekki myndaskrá.`);
  }
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(file); } catch { throw new Error(`${file.name}: vafrinn getur ekki lesið þessa mynd. Prófaðu JPEG.`); }
  let max = 2000;
  let main = await toJpeg(bmp, max, 0.85);
  if (main.size > 1_600_000) main = await toJpeg(bmp, (max = 1800), 0.75);
  if (main.size > 1_700_000) main = await toJpeg(bmp, (max = 1600), 0.68);
  const thumb = await toJpeg(bmp, 480, 0.8);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const fd = new FormData();
  fd.append('file', main, 'mynd.jpg');
  fd.append('thumb', thumb, 'smamynd.jpg');
  fd.append('name', file.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').slice(0, 120));
  fd.append('width', String(Math.round(bmp.width * scale)));
  fd.append('height', String(Math.round(bmp.height * scale)));
  if (meta.credit) fd.append('credit', meta.credit);
  return (await api('media', { method: 'POST', body: fd })).id;
}

/** Opnar glugga; lokast með close(). */
function modal(title: string, wide = false) {
  const d = h('dialog', { class: `dialog${wide ? ' dialog-wide' : ''}` });
  const body = h('div', { class: 'modal-body' });
  const close = () => { d.close(); d.remove(); };
  d.append(h('div', { class: 'modal-head' }, h('h2', { text: title }), h('button', { class: 'icon-btn', type: 'button', text: '×', 'aria-label': 'Loka', on: { click: close } })), body);
  d.addEventListener('cancel', () => d.remove());
  document.body.append(d);
  d.showModal();
  return { body, close };
}

/** Velja mynd úr myndabanka (eða hlaða upp nýrri). */
function pickImage(): Promise<Media | null> {
  return new Promise((resolve) => {
    const m = modal('Velja mynd úr myndabanka', true);
    let done = false;
    const finish = (x: Media | null) => { if (!done) { done = true; resolve(x); } m.close(); };
    m.body.closest('dialog')!.addEventListener('close', () => { if (!done) { done = true; resolve(null); } });
    const grid = h('div', { class: 'media-grid pick' });
    const up = h('input', { type: 'file', accept: 'image/*', hidden: true });
    let items: Media[] = [];
    const load = async () => {
      items = (await api('media')).items;
      grid.replaceChildren(...(items.length ? items.map((it) => h('button', { class: 'media-card', type: 'button', title: it.name || '', on: { click: () => finish(it) } },
        h('img', { src: `/media/${it.id}?s=t`, alt: it.alt_is || '', loading: 'lazy' }),
        h('span', { class: 'media-name', text: it.name || 'Án heitis' }))) : [h('p', { class: 'empty', text: 'Myndabankinn er tómur. Hladdu upp mynd.' })]));
    };
    up.addEventListener('change', async () => {
      const f = up.files?.[0];
      if (!f) return;
      try {
        toast('Hleð upp mynd…');
        const id = await uploadImage(f);
        await load();
        finish(items.find((x) => x.id === id) || null);
      } catch (e) { fail(e); }
    });
    m.body.append(h('div', { class: 'toolbar' }, h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: '+ Hlaða upp nýrri mynd', on: { click: () => up.click() } }), up), grid);
    load().catch(fail);
  });
}

// ---------- Myndabanki ----------
async function viewMedia() {
  const up = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
  const v = setView('Myndabanki', h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: '+ Hlaða upp myndum', on: { click: () => up.click() } }));
  const credit = h('input', { type: 'text', placeholder: 'T.d. Ljósmynd: Hákon …', style: 'max-width:22rem' });
  const search = h('input', { type: 'search', placeholder: 'Leita…' });
  const drop = h('div', { class: 'dropzone' },
    h('div', null, h('strong', { text: 'Dragðu myndir hingað' }), ' eða ',
      h('button', { class: 'linkish', type: 'button', text: 'veldu skrár', on: { click: () => up.click() } })),
    h('div', { class: 'muted small', text: 'Myndir eru minnkaðar sjálfkrafa í mest 2000 px. Notaðu aðeins myndir sem félagið hefur leyfi til að birta.' }),
    h('label', { class: 'drop-credit' }, 'Höfundur/heimild fyrir nýjar myndir (valfrjálst):', credit));
  const progress = h('p', { class: 'muted', hidden: true });
  const grid = h('div', { class: 'media-grid' });
  v.append(drop, progress, h('div', { class: 'toolbar' }, search), grid, up);
  let items: Media[] = [];

  const draw = () => {
    const q = search.value.trim().toLowerCase();
    const shown = items.filter((it) => !q || `${it.name} ${it.credit} ${it.alt_is} ${it.alt_en}`.toLowerCase().includes(q));
    grid.replaceChildren(...(shown.length ? shown.map((it) => h('button', { class: 'media-card', type: 'button', on: { click: () => edit(it) } },
      h('img', { src: `/media/${it.id}?s=t`, alt: it.alt_is || '', loading: 'lazy' }),
      h('span', { class: 'media-name', text: it.name || 'Án heitis' }),
      h('span', { class: 'media-meta', text: [it.width && it.height ? `${it.width}×${it.height}` : '', it.credit || ''].filter(Boolean).join(' · ') }),
      it.used?.length ? h('span', { class: 'media-used', text: `Í notkun: ${it.used.join(', ')}` }) : null,
    )) : [h('p', { class: 'empty', text: items.length ? 'Engin mynd passar við leitina.' : 'Engar myndir enn.' })]));
  };
  const load = async () => { items = (await api('media')).items; draw(); };

  const uploadMany = async (files: File[]) => {
    if (!files.length) return;
    progress.hidden = false;
    let ok = 0;
    for (const [i, f] of files.entries()) {
      progress.textContent = `Hleð upp ${i + 1} af ${files.length}: ${f.name}…`;
      try { await uploadImage(f, { credit: credit.value.trim() }); ok++; } catch (e) { fail(e); }
    }
    progress.hidden = true;
    toast(`${ok} ${ok === 1 ? 'mynd komin' : 'myndir komnar'} í myndabankann.`);
    await load();
  };

  const edit = (it: Media) => {
    const m = modal(it.name || 'Mynd', true);
    const name = h('input', { type: 'text', value: it.name || '' });
    const cr = h('input', { type: 'text', value: it.credit || '', placeholder: 'Ljósmynd: …' });
    const altIs = h('input', { type: 'text', value: it.alt_is || '' });
    const altEn = h('input', { type: 'text', value: it.alt_en || '' });
    const url = `${location.origin}/media/${it.id}`;
    m.body.append(h('div', { class: 'media-edit' },
      h('a', { href: `/media/${it.id}`, target: '_blank', rel: 'noopener' }, h('img', { src: `/media/${it.id}`, alt: '' })),
      h('div', { class: 'ed' },
        h('label', { class: 'f' }, 'Heiti (sést aðeins hér)', name),
        h('label', { class: 'f' }, 'Ljósmyndari / heimild', cr),
        h('label', { class: 'f' }, 'Lýsing á íslensku (fyrir skjálesara)', altIs),
        h('label', { class: 'f' }, 'Lýsing á ensku', altEn),
        h('p', { class: 'muted small', text: `${it.width ?? '?'}×${it.height ?? '?'} px · ${it.size ? Math.round(it.size / 1024) + ' KB' : ''} · ${fmt(it.created_at)}${it.created_by ? ' · ' + it.created_by : ''}` }),
        it.used?.length ? h('p', { class: 'small', text: `Í notkun: ${it.used.join(', ')}` }) : null,
        h('div', { class: 'actions' },
          h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: 'Vista', on: { click: async () => {
            try {
              await api(`media/${it.id}`, { method: 'PUT', json: { name: name.value, credit: cr.value, alt_is: altIs.value, alt_en: altEn.value } });
              toast('Vistað.'); m.close(); await load();
            } catch (e) { fail(e); }
          } } }),
          h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: 'Afrita slóð', on: { click: async () => {
            try { await navigator.clipboard.writeText(url); toast('Slóð afrituð.'); } catch { prompt('Slóð myndar:', url); }
          } } }),
          h('button', { class: 'btn btn-ghost btn-sm danger', type: 'button', text: 'Eyða mynd', on: { click: async () => {
            if (!confirm('Eyða þessari mynd varanlega?')) return;
            try { await api(`media/${it.id}`, { method: 'DELETE' }); toast('Mynd eytt.'); m.close(); await load(); } catch (e) { fail(e); }
          } } }),
        ))));
  };

  up.addEventListener('change', () => { uploadMany([...(up.files || [])]); up.value = ''; });
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.classList.remove('over');
    uploadMany([...(e.dataTransfer?.files || [])].filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic)$/i.test(f.name)));
  });
  search.addEventListener('input', draw);
  await load();
}

async function viewItem(key: string, id: string) {
  const def = colDef(key);
  if (!def) return setView('Fannst ekki');
  const isNew = id === 'new';
  let item: Item | undefined;
  if (!isNew) {
    item = ((await api(`collections/${key}`)).items as Item[]).find((x) => String(x._id) === id);
    if (!item) return setView('Fannst ekki').append(h('p', { text: 'Þetta atriði er ekki til lengur.' }));
  }
  const data: Record<string, Json> = {};
  for (const f of def.fields) {
    const cur = item?.[f.key];
    data[f.key] = f.type === 'gallery' ? (Array.isArray(cur) ? cur.map((g: Json) => ({ id: g.id, caption: { is: g.caption?.is ?? '', en: g.caption?.en ?? '' } })) : []) : f.bilingual ? { is: cur?.is ?? '', en: cur?.en ?? '' } : cur ?? (f.type === 'select' ? f.options?.[0]?.value ?? '' : f.type === 'date' && isNew ? new Date().toISOString().slice(0, 10) : '');
  }
  const published = h('input', { type: 'checkbox', checked: item ? item._published : true });
  const saveBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button', text: 'Vista' });
  const v = setView(isNew ? `Nýr ${def.itemLabel}`.replace('Nýr frétt', 'Ný frétt') : titleOf(def, item!), h('a', { class: 'btn btn-ghost btn-sm', href: `#/c/${key}`, text: '← Til baka' }), saveBtn);
  const changed = () => (dirty = true);

  const field = (f: FieldDef): HTMLElement => {
    const lbl = h('div', { class: 'fld-label' }, f.label + (f.required ? ' *' : ''),
      f.help ? h('span', { class: 'help-t', text: f.help }) : null,
      f.type === 'markdown' ? h('span', { class: 'help-t', text: 'Snið: ## millifyrirsögn, **feitletrað**, - punktur, [tengill](https://…)' }) : null);
    const mk = (val: string, set: (s: string) => void) => {
      const on = { input: (e: Event) => { set((e.target as HTMLInputElement).value); changed(); } };
      if (f.type === 'textarea') return h('textarea', { rows: 4, value: val, on });
      if (f.type === 'markdown') return h('textarea', { rows: 12, value: val, on });
      if (f.type === 'select') {
        const s = h('select', { on: { change: on.input } }, ...(f.options || []).map((o) => h('option', { value: o.value, text: o.label })));
        s.value = val;
        return s;
      }
      const type = f.type === 'date' ? 'date' : f.type === 'time' ? 'time' : f.type === 'url' ? 'url' : 'text';
      return h('input', { type, value: val, placeholder: f.type === 'url' ? 'https://' : '', on });
    };
    if (f.type === 'gallery') {
      const list: { id: string; caption: { is: string; en: string } }[] = data[f.key];
      const box = h('div', { class: 'gallery-ed' });
      const files = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
      const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; changed(); draw(); };
      const draw = () => box.replaceChildren(
        ...list.map((g, i) => h('div', { class: 'gal-row' },
          h('img', { src: `/media/${g.id}?s=t`, alt: '' }),
          h('div', { class: 'gal-cap' }, ...LANGS.map((l) => h('label', null, h('span', { class: 'lang-tag', text: LANG_NAME[l] }),
            h('input', { type: 'text', value: g.caption[l], placeholder: 'Myndatexti', on: { input: (e: Event) => { g.caption[l] = (e.target as HTMLInputElement).value; changed(); } } })))),
          h('div', { class: 'gal-act' },
            h('button', { class: 'icon-btn', type: 'button', text: '↑', title: 'Færa upp', disabled: i === 0, on: { click: () => move(i, -1) } }),
            h('button', { class: 'icon-btn', type: 'button', text: '↓', title: 'Færa niður', disabled: i === list.length - 1, on: { click: () => move(i, 1) } }),
            h('button', { class: 'icon-btn', type: 'button', text: '×', title: 'Taka úr fréttinni', on: { click: () => { list.splice(i, 1); changed(); draw(); } } })))),
        list.length ? '' : h('p', { class: 'muted small', text: 'Engar myndir enn.' }));
      files.addEventListener('change', async () => {
        const fl = [...(files.files || [])];
        for (const [n, x] of fl.entries()) {
          try { toast(`Hleð upp mynd ${n + 1} af ${fl.length}…`); list.push({ id: await uploadImage(x), caption: { is: '', en: '' } }); changed(); draw(); } catch (e) { fail(e); }
        }
        files.value = '';
        toast('Myndir komnar – mundu að vista.');
      });
      draw();
      return h('div', { class: 'fld' }, lbl, box, h('div', { class: 'actions' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: '+ Velja úr myndabanka', on: { click: async () => { const m = await pickImage(); if (m) { list.push({ id: m.id, caption: { is: '', en: '' } }); changed(); draw(); } } } }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: '+ Hlaða upp myndum', on: { click: () => files.click() } }), files));
    }
    if (f.type === 'image') {
      const wide = key !== 'board';
      const img = h('img', { alt: '', class: wide ? 'wide' : '', src: data[f.key] ? `/media/${data[f.key]}?s=t` : '', hidden: !data[f.key] });
      const file = h('input', { type: 'file', accept: 'image/*', hidden: true });
      const removeBtn = h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: 'Fjarlægja mynd', hidden: !data[f.key] });
      const setImg = (m: { id: string; credit?: string | null; alt_is?: string | null; alt_en?: string | null }) => {
        data[f.key] = m.id;
        img.src = `/media/${m.id}?s=t`;
        img.hidden = removeBtn.hidden = false;
        // Fylla út höfund og lýsingu úr myndabanka ef þeir reitir eru tómir
        let filled = false;
        if ('credit' in data && !data.credit && m.credit) { data.credit = m.credit; filled = true; }
        if (data.alt && typeof data.alt === 'object') {
          if (!data.alt.is && m.alt_is) { data.alt.is = m.alt_is; filled = true; }
          if (!data.alt.en && m.alt_en) { data.alt.en = m.alt_en; filled = true; }
        }
        changed();
        if (filled) render();
      };
      file.addEventListener('change', async () => {
        const fl = file.files?.[0];
        if (!fl) return;
        try {
          toast('Hleð upp mynd…');
          setImg({ id: await uploadImage(fl) });
          toast('Mynd komin í myndabankann – mundu að vista.');
        } catch (e) { fail(e); } finally { file.value = ''; }
      });
      removeBtn.addEventListener('click', () => { data[f.key] = ''; img.hidden = removeBtn.hidden = true; changed(); });
      return h('div', { class: 'fld' }, lbl, h('div', { class: 'img-field' }, img, h('div', { class: 'actions' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: 'Velja úr myndabanka', on: { click: async () => { const m = await pickImage(); if (m) setImg(m); } } }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: 'Hlaða upp nýrri', on: { click: () => file.click() } }),
        removeBtn, file)));
    }
    if (f.bilingual) {
      return h('div', { class: 'fld' }, lbl, h('div', { class: 'bi' }, ...LANGS.map((l) =>
        h('label', null, h('span', { class: 'lang-tag', text: LANG_NAME[l] }), mk(data[f.key][l], (s) => (data[f.key][l] = s))))));
    }
    return h('div', { class: 'fld' }, lbl, mk(String(data[f.key] ?? ''), (s) => (data[f.key] = s)));
  };

  const save = async () => {
    saveBtn.disabled = true;
    try {
      const body = { data, published: published.checked };
      if (isNew) {
        await api(`collections/${key}`, { method: 'POST', json: body });
      } else {
        await api(`collections/${key}/${id}`, { method: 'PUT', json: body });
      }
      dirty = false;
      toast('Vistað – komið á vefinn.');
      location.hash = `#/c/${key}`;
    } catch (e) { fail(e); } finally { saveBtn.disabled = false; }
  };
  saveBtn.addEventListener('click', save);
  published.addEventListener('change', changed);
  const render = () => v.replaceChildren(h('div', { class: 'ed' },
    ...def.fields.map(field),
    h('label', { class: 'check-row' }, published, 'Birt á vefnum'),
    h('div', { class: 'ed-bar' }, h('button', { class: 'btn btn-primary', type: 'button', text: 'Vista', on: { click: save } }), h('a', { class: 'btn btn-ghost btn-sm', href: `#/c/${key}`, text: 'Hætta við' })),
  ));
  render();
}

// ---------- Notendur ----------
function showPassword(title: string, email: string, pw: string) {
  dialog(title,
    h('p', null, 'Bráðabirgðalykilorð fyrir ', h('strong', { text: email }), ':'),
    h('p', { class: 'pw', text: pw }),
    h('p', { class: 'muted small', text: 'Komdu lykilorðinu til viðkomandi (t.d. í síma eða skilaboðum). Það birtist aðeins núna. Viðkomandi skráir sig inn á /admin og velur sér nýtt lykilorð.' }),
  );
}

async function viewUsers() {
  if (me?.role !== 'admin') return setView('Notendur').append(h('p', { text: 'Aðeins stjórnendur hafa aðgang að þessari síðu.' }));
  const v = setView('Notendur');
  const draw = async () => {
    const { items } = await api('users');
    const name = h('input', { type: 'text', name: 'name', required: true, placeholder: 'Fullt nafn' });
    const email = h('input', { type: 'email', name: 'email', required: true, placeholder: 'netfang@dæmi.is' });
    const role = h('select', { name: 'role' }, h('option', { value: 'editor', text: 'Ritstjóri – getur breytt efni og séð umsóknir' }), h('option', { value: 'admin', text: 'Stjórnandi – getur líka haft umsjón með notendum' }));
    const form = h('form', { class: 'card narrow-form' },
      h('h2', { text: 'Bæta við notanda' }),
      h('label', { class: 'f' }, 'Nafn', name), h('label', { class: 'f' }, 'Netfang', email), h('label', { class: 'f' }, 'Hlutverk', role),
      h('button', { class: 'btn btn-primary', type: 'submit', text: 'Búa til aðgang' }));
    form.classList.add('ed');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const r = await api('users', { method: 'POST', json: { name: name.value, email: email.value, role: role.value } });
        showPassword('Notandi stofnaður', email.value.trim().toLowerCase(), r.password);
        draw();
      } catch (err) { fail(err); }
    });
    const rows = (items as Json[]).map((u) => {
      const sel = h('select', { disabled: u.id === me!.id, style: 'width:auto' }, h('option', { value: 'editor', text: 'Ritstjóri' }), h('option', { value: 'admin', text: 'Stjórnandi' }));
      sel.value = u.role;
      sel.addEventListener('change', () => api(`users/${u.id}`, { method: 'PUT', json: { role: sel.value, name: u.name } }).then(() => toast('Hlutverki breytt.')).catch((e) => { fail(e); sel.value = u.role; }));
      return h('tr', null,
        h('td', null, h('strong', { text: u.name }), u.id === me!.id ? h('span', { class: 'muted', text: ' (þú)' }) : null, h('div', { class: 'meta', text: u.email })),
        h('td', null, sel),
        h('td', { class: 'small', text: u.must_change ? 'Hefur ekki valið lykilorð' : `Síðast inni: ${fmt(u.last_login)}` }),
        h('td', { class: 'row-actions' },
          u.id !== me!.id ? h('button', { class: 'icon-btn', type: 'button', text: 'Nýtt lykilorð', on: { click: async () => {
            if (!confirm(`Búa til nýtt bráðabirgðalykilorð fyrir ${u.name}? Núverandi lykilorð hættir að virka.`)) return;
            try { const r = await api(`users/${u.id}/reset`, { method: 'POST' }); showPassword('Nýtt lykilorð', u.email, r.password); draw(); } catch (e) { fail(e); }
          } } }) : null, ' ',
          u.id !== me!.id ? h('button', { class: 'icon-btn danger', type: 'button', text: 'Eyða', on: { click: async () => {
            if (!confirm(`Eyða aðgangi ${u.name}?`)) return;
            try { await api(`users/${u.id}`, { method: 'DELETE' }); toast('Notanda eytt.'); draw(); } catch (e) { fail(e); }
          } } }) : null));
    });
    v.replaceChildren(
      h('div', { class: 'table-wrap' }, h('table', { class: 'table' },
        h('thead', null, h('tr', null, h('th', { text: 'Notandi' }), h('th', { text: 'Hlutverk' }), h('th', { text: 'Staða' }), h('th'))),
        h('tbody', null, ...rows))),
      h('div', { style: 'height:2rem' }),
      form,
    );
  };
  await draw();
}

// ---------- Aðgangurinn minn ----------
function viewAccount() {
  const v = setView('Aðgangurinn minn');
  const cur = h('input', { type: 'password', autocomplete: 'current-password', required: true });
  const pw = h('input', { type: 'password', autocomplete: 'new-password', minLength: 10, required: true });
  const pw2 = h('input', { type: 'password', autocomplete: 'new-password', minLength: 10, required: true });
  const form = h('form', { class: 'card narrow-form ed' },
    h('p', null, h('strong', { text: me!.name }), h('br'), h('span', { class: 'muted', text: `${me!.email} · ${me!.role === 'admin' ? 'Stjórnandi' : 'Ritstjóri'}` })),
    h('h2', { text: 'Skipta um lykilorð' }),
    h('label', { class: 'f' }, 'Núverandi lykilorð', cur),
    h('label', { class: 'f' }, 'Nýtt lykilorð (a.m.k. 10 stafir)', pw),
    h('label', { class: 'f' }, 'Nýtt lykilorð aftur', pw2),
    h('button', { class: 'btn btn-primary', type: 'submit', text: 'Vista lykilorð' }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (pw.value !== pw2.value) return toast('Lykilorðin eru ekki eins.', true);
    try {
      await api('password', { method: 'POST', json: { current: cur.value, password: pw.value } });
      form.reset();
      toast('Nýtt lykilorð vistað. Þú hefur verið skráð(ur) út á öðrum tækjum.');
    } catch (err) { fail(err); }
  });
  v.append(form);
}

boot();
