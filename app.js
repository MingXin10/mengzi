{
const $ = id => document.getElementById(id);
const sp = $('sp'), sc = $('sc'), m = $('m');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// 「字（ㄅㄆˊ）」→ 字右側直式注音
const zy = s => esc(s).replace(/(.)（([˙ㄅ-ㄩ]+)([ˊˇˋ]?)）/g,
  '<span class="r">$1<span class="b"><span class="s">$2</span><span class="tn">$3</span></span></span>');

let toc = [], pians = [], i = 0;
const cache = {};
const hashOf = c => `p${pians.indexOf(c.pian) + 1}-${c.ch}`;
const label = c => c ? `${c.pian} 第 ${c.ch} 章` : '';
const load = f => cache[f] ??= fetch(`chapters/${f}.json`).then(r => r.json());

async function show() {
  const c = toc[i];
  sp.value = c.pian;
  sc.innerHTML = toc.filter(x => x.pian === c.pian).map(x => `<option value="${x.ch}">第 ${x.ch} 章</option>`).join('');
  sc.value = c.ch;
  const d = await load(c.f);
  if (toc[i] !== c) return; // 讀取期間已換章
  const pv = toc[i - 1], nx = toc[i + 1];
  m.innerHTML = `<h1>${esc(c.pian)} 第 ${c.ch} 章</h1>` +
    d.paras.map(p => `<section class="p"><p class="o">${zy(p.orig)}</p><p class="t">${esc(p.trans)}</p>` +
      (p.notes?.length ? `<ul>${p.notes.map(n => `<li>${zy(n)}</li>`).join('')}</ul>` : '') + '</section>').join('') +
    `<nav><button id="bp" ${pv ? '' : 'hidden'}>← ${esc(label(pv))}</button><button id="bn" ${nx ? '' : 'hidden'}>${esc(label(nx))} →</button></nav>`;
  $('bp').onclick = () => go(i - 1);
  $('bn').onclick = () => go(i + 1);
  if (nx) load(nx.f); // 預先載入下一章
}

function go(k) { if (k >= 0 && k < toc.length) location.hash = hashOf(toc[k]); }
function fromHash() {
  const k = toc.findIndex(c => '#' + hashOf(c) === location.hash);
  i = k < 0 ? 0 : k;
  show().catch(() => { m.innerHTML = '<p class="pian">這一章載入失敗，請重新整理。</p>'; });
  scrollTo(0, 0);
}

// 顯示／隱藏白話，記在瀏覽器裡
const tt = $('tt');
function setT(on) {
  document.body.classList.toggle('no-t', !on);
  tt.textContent = on ? '隱藏白話' : '顯示白話';
  tt.setAttribute('aria-pressed', on);
  try { localStorage.setItem('showTrans', on ? '1' : '0'); } catch {}
}
try { setT(localStorage.getItem('showTrans') !== '0'); } catch { setT(true); }
tt.onclick = () => setT(document.body.classList.contains('no-t'));

sp.onchange = () => go(toc.findIndex(c => c.pian === sp.value));
sc.onchange = () => go(toc.findIndex(c => c.pian === sp.value && c.ch == sc.value));
addEventListener('hashchange', fromHash);
addEventListener('keydown', e => {
  if (e.target.tagName === 'SELECT') return;
  if (e.key === 'ArrowLeft') go(i - 1);
  if (e.key === 'ArrowRight') go(i + 1);
});

fetch('toc.json').then(r => r.json()).then(t => {
  toc = t;
  pians = [...new Set(t.map(c => c.pian))];
  sp.innerHTML = pians.map(p => `<option>${esc(p)}</option>`).join('');
  fromHash();
}).catch(() => { m.innerHTML = '<p class="pian">目錄載入失敗，請重新整理。</p>'; });
}
