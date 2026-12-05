// The gallery of the universe: every story, character, place, element, style and film, to look at.
// Nothing is picked here. Films are made by the paper-theatre skill; the 怎么使用 button says how,
// and every card can hand over its name to paste into the sentence given to Step 5.
// The row of styles at the top redraws the whole library in that style: the pictures are the same
// drawings made once per style by tools/catalog.mjs --all-styles (catalog/<style>/...).
const $ = (id) => document.getElementById(id);
// B: where the page is served from ('/' locally, '/papertheatre/' on the website).
// LIVE: the local preview server is there to rebuild the catalogue and play scenes; the website copy is pictures and films only.
const B = import.meta.env.BASE_URL;
const LIVE = !import.meta.env.PROD;
const cat = await loadCatalog();
// The catalogue (the list of everything, with its pictures) is generated, not stored in the repo.
// On a fresh copy it is not there yet: build it, say so, and open the page when it is ready.
async function loadCatalog() {
  const get = async () => { const r = await fetch(`${B}catalog/catalog.json?${Date.now()}`); if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) throw new Error('none'); return r.json(); };
  try { return await get(); } catch { /* first run */ }
  const say = (html) => { $('view').innerHTML = `<div class="first">${html}</div>`; };
  say('<h2>第一次打开，正在生成素材目录…</h2><p>要给全部角色、地点、元素和故事各画一张图，大约需要 3 到 4 分钟，只需要这一次。完成后页面会自动打开。</p><p class="id">等同于在仓库目录里运行 node tools/catalog.mjs</p>');
  try {
    const r = await (await fetch('/api/rebuild', { method: 'POST' })).json();
    if (r.error) throw new Error(r.error);
    return await get();
  } catch (err) {
    say(`<h2>素材目录没有生成出来</h2><p>请确认两个本地服务都开着（<code>npm start</code>），然后在仓库目录里运行 <code>node tools/catalog.mjs</code>，再刷新这个页面。</p><p class="id">${String(err.message).replace(/[&<]/g, (c) => ({ '&': '&amp;', '<': '&lt;' }[c]))}</p>`);
    return new Promise(() => {});   // stay on this message
  }
}
$('view').innerHTML = '';
// styles in the order they are usually shown: the house style first
const ORDER = ['paper', 'watercolor', 'gouache', 'crayon', 'pencil'];
cat.styles.sort((a, b) => ((ORDER.indexOf(a.id) + 1) || 99) - ((ORDER.indexOf(b.id) + 1) || 99));
const v = `?${cat.built}`;
const KINDS = ['characters', 'places', 'elements', 'styles'];
const byId = Object.fromEntries(KINDS.map((k) => [k, new Map(cat[k].map((x) => [x.id, x]))]));
const stories = new Map(cat.stories.map((s) => [s.id, s]));
const films = new Map(cat.films.map((f) => [f.name, f]));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ready = (a) => a.filter((x) => x.status !== 'planned');
const clock = (s) => (s == null ? '' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`);
const drawn = new Set(['paper', ...(cat.styled ?? [])]);   // styles the whole library exists in
// the same picture in the style being shown
const look = (src) => (state.style !== 'paper' && /^catalog\/(char|set|el|story)\//.test(src) ? src.replace('catalog/', `catalog/${state.style}/`) : src);
const raw = (src) => `<img loading="lazy" decoding="async" src="${B}${src}${v}" alt="">`;
const img = (src) => raw(look(src));
// on the website the cards in the grids load a small copy of the picture (made by tools/export-site.mjs); details load the full one
const small = (src) => (LIVE || !src || !/^catalog\/(?:[a-z]+\/)?(char|set|story|film)\/[^/]+$/.test(src) || /-(head|sheet)\.[a-z]+$/.test(src) ? src : src.replace(/\.(jpg|png|webp)$/, '.sm.webp'));
const thumb = (src) => raw(small(look(src)));
// films still spoken by the Mac's built-in voices say so next to their title
const voiced = (f) => (f.voice === 'mac' ? '（Mac 电子音）' : '');

const TABS = [['characters', '角色', ready(cat.characters).length], ['places', '地点', ready(cat.places).length], ['elements', '元素', cat.elements.length], ['styles', '画风', cat.styles.length], ['stories', '故事', cat.stories.length], ['films', '成片', cat.films.length]];
const state = { tab: TABS.some(([id]) => id === location.hash.slice(1)) ? location.hash.slice(1) : 'characters', story: null, group: null, q: '', style: drawn.has(localStorage.getItem('style')) ? localStorage.getItem('style') : 'paper' };
$('stat').textContent = `${cat.stories.length} 个故事 · ${ready(cat.characters).length} 个角色 · ${ready(cat.places).length} 个地点 · ${cat.elements.length} 个元素 · ${cat.styles.length} 种画风`;
$('built').textContent = `目录更新于 ${new Date(cat.built).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`;

// ---- cards (each tab is built once, the first time it is opened; filters only hide cards) ----
const attrs = (kind, x, extra = '') => `data-kind="${kind}" data-id="${esc(x.id ?? x.name)}" data-find="${esc(`${x.name ?? ''} ${x.title ?? ''} ${x.id ?? ''}`.toLowerCase())}"${extra} tabindex="0" role="button"`;
function card(kind, x) {
  if (x.status === 'planned') return `<div class="card planned" data-find="${esc(`${x.name} ${x.id}`.toLowerCase())}" data-stories="${x.stories.join(' ')}"><div class="pic todo">待制作</div><div class="name">${esc(x.name)}</div><div class="id">${x.id}</div></div>`;
  const storyTags = (x.stories ?? []).map((s) => stories.get(s)?.title);
  const tags = kind === 'characters' ? [x.skeleton?.split('（')[0], ...storyTags] : kind === 'places' ? [`${x.marks.length} 个站位`, ...storyTags] : [];
  const extra = kind === 'elements' ? ` data-group="${x.group}"` : ` data-stories="${(x.stories ?? []).join(' ')}"`;
  const title = kind === 'elements' ? '' : `<div class="name">${esc(x.name)}</div>`;
  return `<div class="card" ${attrs(kind, x, extra)}>
    <div class="pic${kind === 'places' ? ' land' : kind === 'characters' ? ' char' : ''}"${kind === 'styles' ? ` style="background:${x.ground}"` : ''}>${kind === 'characters' && state.style === 'paper' && (x.art || x.portrait) ? raw(small(x.portrait ?? x.art)) : thumb(x.thumb)}</div>
    ${title}<div class="id">${x.id}</div>
    ${tags.length ? `<div class="tags">${tags.filter(Boolean).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}</div>`;
}
function storyCard(s) {
  const cast = s.cast.map((c) => byId.characters.get(c.actor)).filter((x) => x?.head);
  return `<div class="card story" ${attrs('stories', s)}>
    <div class="cover">${s.thumb ? thumb(s.thumb) : ''}${s.film ? `<span class="badge">已有成片</span><span class="play" data-film-open="${s.film}" title="播放成片"></span>${films.get(s.film)?.seconds ? `<span class="len">${clock(films.get(s.film).seconds)}</span>` : ''}` : ''}</div>
    <div class="body"><div class="ttl"><h3>${esc(s.title)}</h3><span>${esc(s.author)}${s.year ? ` · ${s.year}` : ''}</span></div><div class="log">${esc(s.logline)}</div>
      <div class="faces">${cast.map((x) => img(x.head)).join('')}<span>${s.cast.length} 个角色 · ${s.places.length} 个地点</span></div></div></div>`;
}
// a style is shown by what it does to one scene: the opening shot of the mermaid's story
const SHOT = cat.stories.find((s) => s.id === 'little-mermaid') ?? cat.stories.find((s) => s.covers);
function styleCard(x) {
  const pic = SHOT?.covers?.[x.id];
  return `<div class="card story" ${attrs('styles', x)}>
    <div class="cover" style="background:${x.ground}">${raw(pic ?? x.thumb)}</div>
    <div class="body"><div class="ttl"><h3>${esc(x.name)}</h3><span>${x.id}</span></div></div></div>`;
}
function filmCard(f) {
  const sub = [f.style, f.tall ? '竖屏' : null, `${(f.bytes / 1e6).toFixed(1)} MB`].filter(Boolean).join(' · ');
  return `<div class="card story film" ${attrs('films', { ...f, id: f.name })}>
    <div class="cover">${raw(small(f.poster))}<span class="play"></span>${f.seconds ? `<span class="len">${clock(f.seconds)}</span>` : ''}</div>
    <div class="body"><div class="name" style="margin:0">${esc(f.title + voiced(f))}</div><div class="id">${esc(sub)}</div></div></div>`;
}
const BUILD = {
  stories: () => `<div class="grid big">${cat.stories.map(storyCard).join('')}</div>`,
  characters: () => `<div class="grid">${[...ready(cat.characters), ...cat.characters.filter((x) => x.status === 'planned')].map((x) => card('characters', x)).join('')}</div>`,
  places: () => `<div class="grid wide">${[...ready(cat.places), ...cat.places.filter((x) => x.status === 'planned')].map((x) => card('places', x)).join('')}</div>`,
  elements: () => `<div class="grid small">${cat.elements.map((x) => card('elements', x)).join('')}</div>`,
  styles: () => `<div class="grid big">${cat.styles.map(styleCard).join('')}</div><p class="empty" style="padding:18px 0 0">同一个镜头、同一份代码，只换了画风文件。点开任何一个故事，也可以在五种画风之间切换它的封面。</p>`,
  films: () => (cat.films.length ? `<div class="grid big">${cat.films.map(filmCard).join('')}</div>` : '<p class="empty">还没有成片。</p>'),
};
let panels = {};
// ---- the style of everything ---------------------------------------------------------
function styleBar() {
  $('looks').innerHTML = `<span class="lbl">画风</span>${cat.styles.map((st) => `<button class="sty${st.id === state.style ? ' on' : ''}${drawn.has(st.id) ? '' : ' off'}" data-style="${st.id}" title="${drawn.has(st.id) ? `把全部素材换成${esc(st.name)}` : '这种画风的素材还没有生成，点一下开始生成'}">${raw(st.thumb)}${esc(st.name)}</button>`).join('')}<span class="lbl" id="lookhint">同一份代码，换一种画法</span>`;
}
async function setStyle(id) {
  if (!drawn.has(id)) {
    if ($('lookhint').dataset.busy) return toast('正在生成，请稍等。');
    $('lookhint').dataset.busy = 1; $('lookhint').textContent = '正在把全部素材画成另外四种画风，大约一刻钟。可以先继续看，完成后页面会自动刷新。';
    try { const r = await (await fetch('/api/rebuild?all=1', { method: 'POST' })).json(); if (r.error) throw new Error(r.error); localStorage.setItem('style', id); location.reload(); }
    catch (err) { delete $('lookhint').dataset.busy; $('lookhint').textContent = `没有生成出来：${err.message}。也可以在仓库目录里运行 node tools/catalog.mjs --all-styles`; }
    return;
  }
  state.style = id; localStorage.setItem('style', id);
  panels = {}; $('view').innerHTML = '';   // every picture changes: build the tabs again as they are opened
  styleBar(); show();
}
$('tabs').innerHTML = TABS.map(([id, name, n]) => `<button class="tab" data-tab="${id}">${name}<small>${n}</small></button>`).join('');

function show() {
  for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === state.tab);
  if (!panels[state.tab]) { const p = document.createElement('div'); p.innerHTML = BUILD[state.tab](); $('view').appendChild(p); panels[state.tab] = p; }
  for (const [id, p] of Object.entries(panels)) p.hidden = id !== state.tab;
  let chips = '';
  if (['characters', 'places'].includes(state.tab)) chips = [`<span class="chip${state.story ? '' : ' on'}" data-story="">全部故事</span>`, ...cat.stories.map((s) => `<span class="chip${state.story === s.id ? ' on' : ''}" data-story="${s.id}">${esc(s.title)}</span>`)].join('');
  if (state.tab === 'elements') { const groups = [...new Map(cat.elements.map((e) => [e.group, e.groupName])).entries()]; chips = [`<span class="chip${state.group ? '' : ' on'}" data-group="">全部</span>`, ...groups.map(([g, n]) => `<span class="chip${state.group === g ? ' on' : ''}" data-group="${g}">${esc(n)}</span>`)].join(''); }
  $('filters').innerHTML = chips;
  // hide what the search box and the chips leave out
  const q = state.q.trim().toLowerCase();
  let shown = 0;
  for (const c of panels[state.tab].querySelectorAll('.card')) {
    const ok = (!q || c.dataset.find.includes(q))
      && (!state.story || !('stories' in c.dataset) || c.dataset.stories.split(' ').includes(state.story))
      && (!state.group || !('group' in c.dataset) || c.dataset.group === state.group);
    c.hidden = !ok; if (ok) shown++;
  }
  let none = panels[state.tab].querySelector('.empty.none');
  if (!shown && !none) { none = document.createElement('p'); none.className = 'empty none'; none.textContent = '没有找到。换个词试试。'; panels[state.tab].appendChild(none); }
  if (none) none.hidden = shown > 0;
}

// ---- the close look ------------------------------------------------------------------
let toastTimer;
function toast(text) { document.querySelector('.toast')?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.textContent = text; (($('dlg').open ? $('dlg') : document.body)).appendChild(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 2200); }
function copy(text) { navigator.clipboard.writeText(text).then(() => toast(`已复制：${text}`), () => toast(`复制失败，请手动复制：${text}`)); }
const sayBox = (text) => `<div class="say"><code>${esc(text)}</code><button class="btn ghost" data-copy="${esc(text)}">复制</button></div>`;
function open(html) { $('dlgbody').innerHTML = html; if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0; }

function detail(kind, id) {
  if (kind === 'stories') return storyDetail(stories.get(id));
  if (kind === 'films') {
    const f = films.get(id);
    return open(`<div class="in"><h2>${esc(f.title + voiced(f))}</h2><p class="id">${esc([f.style, clock(f.seconds), f.file].filter(Boolean).join(' · '))}</p><video controls autoplay poster="${B}${f.poster}${v}" src="${B}${f.file}" style="${f.tall ? 'max-height:70vh;width:auto;margin:auto' : ''}"></video></div>`);
  }
  const x = byId[kind].get(id);
  const name = kind === 'elements' ? x.id : `${x.name} (${x.id})`;
  const big = kind === 'characters' ? (state.style === 'paper' && x.sheet ? x.sheet : look(x.thumb)) : kind === 'elements' ? look(LIVE ? x.svg : x.thumb) : kind === 'styles' ? (SHOT?.covers?.[x.id] ?? x.thumb) : look(x.thumb);
  const extra = kind === 'characters' ? `<p>骨骼：${esc(x.skeleton)}<br>表情：${x.moods.map(esc).join('、')}<br>动作：${x.poses.map(esc).join('、')}</p>`
    : kind === 'places' ? `<p>大小 ${x.size.join(' × ')} · 站位：${x.marks.map(esc).join('、')}<br>用到 ${x.elements.length} 个元素 ${LIVE ? `· <a href="/play.html?set=${x.id}" target="_blank">看它动起来</a>` : ''}</p>`
    : kind === 'elements' ? `<p>${esc(x.groupName)} · ${x.size.join(' × ')}${x.usedIn.length ? ` · 用在：${x.usedIn.map((p) => esc(byId.places.get(p)?.name ?? p)).join('、')}` : ''}</p>`
    : `<p>同一个角色、同一段戏，只换这一个文件。出片时在那句话里写上"${esc(x.name)}画风"就行。${LIVE ? `<a href="/play.html?story=hook&style=${x.id}" target="_blank">看这个镜头动起来</a>` : ''}</p>`;
  const from = (x.stories ?? []).map((s) => stories.get(s)).filter(Boolean);
  open(`<div class="in"><h2>${esc(kind === 'elements' ? x.name : x.name)} <span class="id">${x.id}</span></h2>${extra}
    ${kind === 'characters' && (x.art || x.portrait) ? `<div class="looks">${[[x.art, '画像'], [x.portrait, '彩纸参考图'], [look(x.thumb), '纸偶']].filter(([s]) => s).map(([s, t]) => `<figure><img src="${B}${s}${v}" alt="${t}"><figcaption>${t}</figcaption></figure>`).join('')}</div>` : ''}
    <img class="big" src="${B}${big}${v}" alt="" style="${kind === 'styles' ? `background:${x.ground}` : ''}">
    ${from.length ? `<div class="tags">${from.map((s) => `<span class="tag" style="cursor:pointer" data-open="stories:${s.id}">出自《${esc(s.title)}》</span>`).join('')}</div>` : ''}
    <div class="acts">${kind === 'styles' ? `<button class="btn" data-style="${x.id}">用这种画风看全部素材</button>` : ''}<button class="btn${kind === 'styles' ? ' ghost' : ''}" data-copy="${esc(name)}">复制名字</button></div><p class="id">${esc(x.file)}</p></div>`);
}
function storyDetail(s) {
  const film = s.film ? films.get(s.film) : null;
  const ask = `用纸上剧场做一支一分钟的《${s.title}》`;
  const looks = cat.styles.filter((st) => s.covers?.[st.id]);
  const now = s.covers?.[state.style] ? state.style : 'paper';
  open(`<div class="hero" id="hero">${s.thumb ? `<img src="${B}${s.covers?.[now] ?? s.thumb}${v}" alt="">` : ''}${film ? `<button class="watch" data-film="${film.file}">▶ 看成片 ${clock(film.seconds)}</button>` : ''}
      ${looks.length > 1 ? `<div class="looks">${looks.map((st) => `<button class="look${st.id === now ? ' on' : ''}" data-look="${s.covers[st.id]}">${esc(st.name)}</button>`).join('')}</div>` : ''}</div>
    <div class="in"><h2>${esc(s.title)}</h2><p class="id" style="font-family:inherit;font-size:13px">${esc(s.author)}${s.year ? ` · ${s.year}` : ''}${film ? ` · 成片 ${clock(film.seconds)}` : ''}</p><p style="font-size:17px">${esc(s.logline)}</p>
    <h4>角色</h4><div class="people">${s.cast.map((c) => { const x = byId.characters.get(c.actor); return x?.head ? `<div class="person" data-open="characters:${x.id}">${img(x.head)}<div><b>${esc(x.name)}</b>${c.role === x.name ? '' : `<i>${esc(c.role)}</i>`}</div></div>` : `<div class="person"><div><b>${esc(c.role)}</b><i>待制作</i></div></div>`; }).join('')}</div>
    <h4>地点</h4><div class="spots">${s.places.map((p) => { const x = byId.places.get(p.set); return x?.thumb ? `<div class="spot" data-open="places:${x.id}">${img(x.thumb)}<span>${esc(p.use)}</span></div>` : `<div class="spot"><span>${esc(p.use)}（待制作）</span></div>`; }).join('')}</div>
    ${s.outline?.length ? `<h4>故事线</h4><ol class="line">${s.outline.map((o) => `<li>${esc(o.what)}</li>`).join('')}</ol>` : ''}
    <h4>把它做成片子：在 OpenCode 里对 Step 5 说</h4>${sayBox(ask)}
    <div class="acts"><button class="btn ghost" data-filter="${s.id}">只看它的角色和地点</button><button class="btn ghost" id="how2">还没装 Skill？</button></div></div>`);
}
function howTo() {
  const repo = cat.repo || '<仓库地址>';
  const dir = repo.split('/').pop().replace(/\.git$/, '') || 'paper-theatre';
  open(`<div class="in"><h2>安装 Skill</h2>
    <p style="font-size:16px">这个页面只用来看素材。做片子靠一个 Skill：<b>paper-theatre</b>，它和全部素材都在仓库里。装好以后，在 OpenCode 里对 <b>Step 5</b> 说一句话，它就会写故事、画角色、看镜头、配旁白、出片。</p>
    <ol class="steps">
      <li><b>下载仓库</b><p>Skill 叫 <code>paper-theatre</code>，跟着仓库一起下载，下载下来就装好了。需要 Node 22 以上、Chrome 和 ffmpeg；旁白用 macOS 自带的语音。</p>${sayBox(`git clone ${repo}\ncd ${dir} && npm install && npm start`)}</li>
      <li><b>装 OpenCode，登录 StepFun</b><p>登录时选 StepFun，填上自己的 API Key。完整的介绍和用法，看<a href="https://my.feishu.cn/wiki/QL8BwyoZNiTWmMkGWXPcYMDmnig" target="_blank" rel="noopener">这篇文章</a>。</p>${sayBox('curl -fsSL https://opencode.ai/install | bash\nopencode auth login')}</li>
      <li><b>在仓库目录里打开，模型选 Step 5</b><p>Step 5 会按 Skill 里写的步骤做：先写大纲，再写剧本，看静帧，配音，最后出片到 <code>out/</code>。</p>${sayBox('opencode -m stepfun-ai/step-5')}</li>
      <li><b>说一句话</b><p>说清楚做哪个故事就行。时长、画风、横竖屏、用哪些角色和地点都可以写进去，不写就用默认的。</p>
        ${sayBox('用纸上剧场做一支一分钟的《丑小鸭》')}${sayBox('用纸上剧场做一支《卖火柴的小女孩》，水彩画风，竖屏，两分钟')}${sayBox('用纸上剧场写一个新故事：格尔达 (gerda-g) 和纸舞女 (paper-dancer-g) 在夜里的玩具房 (toy-room) 相遇')}${sayBox('给纸上剧场加一个新角色：一个戴红围巾的小樵夫')}</li>
    </ol>
    <p style="color:var(--soft)">不想开对话，也可以一条命令跑完：</p>${sayBox('opencode run -m stepfun-ai/step-5 "用纸上剧场做一支一分钟的《丑小鸭》"')}
    <p style="color:var(--soft)">小提示：点开任何一张卡片，都有"复制名字"。把名字贴进那句话里，Step 5 就会用上这个角色、地点或元素。</p></div>`);
}

// ---- events --------------------------------------------------------------------------
document.addEventListener('click', (e) => {
  const t = e.target;
  if (t.dataset.tab) { state.tab = t.dataset.tab; history.replaceState(null, '', `#${state.tab}`); show(); return window.scrollTo({ top: 0 }); }
  if (t.classList.contains('chip')) { if ('story' in t.dataset) state.story = t.dataset.story || null; if ('group' in t.dataset) state.group = t.dataset.group || null; return show(); }
  if (t.dataset.filmOpen) return detail('films', t.dataset.filmOpen);   // the play button on a story's cover
  if (t.dataset.copy) return copy(t.dataset.copy);
  if (t.id === 'how2') return howTo();
  const sty = t.closest('[data-style]');
  if (sty) { if ($('dlg').open) $('dlg').close(); return setStyle(sty.dataset.style); }
  if (t.dataset.look) { $('hero').querySelector('img').src = `${B}${t.dataset.look}${v}`; for (const b of t.parentNode.children) b.classList.toggle('on', b === t); return; }
  if (t.dataset.film) { $('hero').innerHTML = `<video controls autoplay src="${B}${t.dataset.film}"></video>`; return; }
  if (t.dataset.filter) { state.story = t.dataset.filter; state.tab = 'characters'; history.replaceState(null, '', '#characters'); $('dlg').close(); return show(); }
  const jump = t.closest('[data-open]');
  if (jump) { const [kind, id] = jump.dataset.open.split(':'); return detail(kind, id); }
  const c = t.closest('.card[data-kind]');
  if (c) detail(c.dataset.kind, c.dataset.id);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches?.('.card[data-kind]')) detail(e.target.dataset.kind, e.target.dataset.id); });
$('how').onclick = howTo;
const installLine = `git clone ${cat.repo || '<仓库地址>'}`;
$('installCmd').textContent = installLine;
$('installCopy').onclick = () => copy(installLine);
// The website's host does not answer range requests for the films, so the browser cannot jump around in them.
// On the website each film that opens is also fetched whole in the background; once it is in, the player switches
// to that copy at the same second and the bar can be dragged anywhere. (The local preview server can seek already.)
function seekable(v) {
  if (LIVE || v.dataset.whole) return;
  v.dataset.whole = 'loading';
  fetch(v.currentSrc || v.src).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((blob) => {
    if (!v.isConnected) return;
    const at = v.currentTime, playing = !v.paused && !v.ended, url = URL.createObjectURL(blob);
    v.addEventListener('loadedmetadata', () => { v.currentTime = at; if (playing) v.play().catch(() => {}); }, { once: true });
    v.src = url; v.dataset.whole = url;
  }).catch(() => { delete v.dataset.whole; });
}
new MutationObserver(() => document.querySelectorAll('#dlg video').forEach(seekable)).observe($('dlg'), { childList: true, subtree: true });
$('dlg').addEventListener('close', () => document.querySelectorAll('#dlg video').forEach((v) => { v.pause(); if (v.dataset.whole?.startsWith('blob:')) URL.revokeObjectURL(v.dataset.whole); }));
$('dlgx').onclick = () => $('dlg').close();
$('dlg').addEventListener('click', (e) => { if (e.target === $('dlg')) $('dlg').close(); });
$('dlg').addEventListener('close', () => { $('dlgbody').innerHTML = ''; });   // stops a film that is playing
$('q').oninput = (e) => { state.q = e.target.value; show(); };
if (!LIVE) $('rebuild').hidden = true;
$('rebuild').onclick = async () => {
  $('rebuild').disabled = true; $('rebuild').textContent = '正在刷新…';
  try { const r = await (await fetch('/api/rebuild', { method: 'POST' })).json(); if (r.error) throw new Error(r.error); location.reload(); }
  catch (err) { toast(`刷新目录失败：${err.message}`); $('rebuild').disabled = false; $('rebuild').textContent = '刷新目录'; }
};
styleBar();
show();
