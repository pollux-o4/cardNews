// 편집기와 시작 안내. 원래 아티팩트의 편집기 코드를 Next.js 페이지에서 돌리도록 옮긴 것
import {uid,THEMES,TPL,PURP,tplColors,fromTpl} from '../cards/catalog.js';
import {W,tFont,draw as coreDraw} from '../cards/render.js';
import {snap as coreSnap,tplCover,FONTS_READY} from '../cards/covers.js';
import {KEYS,EVENTS} from '../deckStore.js';

export function initEditor(){
const $=id=>document.getElementById(id);
if(!$('cv')||$('cv').dataset.init)return; $('cv').dataset.init='1';
const Store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,String(v))}catch(e){}}};
const FIELDS={kicker:'머리말',title:'제목',body:'본문'};
const normField=(f,v)=>f==='kicker'?v.replace(/\n/g,' '):v;          // 머리말은 한 줄
const wrapEm=(v,a,b)=>({v:v.slice(0,a)+'*'+v.slice(a,b)+'*'+v.slice(b),a:a+1,b:b+1}); // *강조*
const setType=(s,t)=>{s.type=t;if(t==='quote'||t==='cta')s.layout='center'};
let S=null;
const imgs=new Map();
try{S=JSON.parse(Store.get(KEYS.deck))}catch(e){}
if(!S){try{ // 이전 버전에서 쓰던 내용 옮기기
  const o=JSON.parse(Store.get(KEYS.v2))||JSON.parse(Store.get(KEYS.v1));
  if(o&&o.slides&&o.slides.length){
    const t=TPL.find(x=>x.id===o.tpl)||TPL[0];
    S={tpl:t.id,colors:tplColors(t),font:o.font==='Noto Sans KR'?'Pretendard':(o.font||t.font),size:o.size||100,h:o.h||1350,handle:o.handle||'',cur:0,
      slides:o.slides.map((s,i)=>({id:s.id||uid(),type:i===0?'cover':'body',kicker:'',title:s.title||'',body:s.body||'',layout:s.layout||'top',dim:s.dim??45}))};
  }}catch(e){}}
let hist=[],lastJ=null,pend=null,ht;
const store=()=>{const j=JSON.stringify(S);
  if(lastJ&&j!==lastJ){if(pend===null)pend=lastJ;clearTimeout(ht);ht=setTimeout(()=>{hist.push(pend);if(hist.length>40)hist.shift();pend=null;updUndo()},450)}
  lastJ=j;clearTimeout(store.t);store.t=setTimeout(saveNow,300)};
const saveNow=()=>{clearTimeout(store.t);if(!lastJ)return;
  if(Store.get(KEYS.deck)!==lastJ){Store.set(KEYS.deck,lastJ);Store.set(KEYS.deckAt,Date.now()); // 바뀐 때만 시각을 남기고 계정 저장에 알린다
    try{dispatchEvent(new CustomEvent(EVENTS.changed,{detail:{deck:JSON.parse(lastJ)}}))}catch(e){}}};
addEventListener('pagehide',saveNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});
function updUndo(){const b=document.getElementById('undo');if(b)b.disabled=!hist.length&&pend===null}
function undo(){clearTimeout(ht);if(pend!==null){hist.push(pend);pend=null}const p=hist.pop();if(!p)return;
  S=JSON.parse(p);lastJ=p;if(edit)closeInline(true);render();toast('되돌렸어요')}
const draw=(c,D,i,hits)=>coreDraw(c,D,i,hits,imgs);
const snap=(D,i,q)=>coreSnap(D,i,q,imgs);

// ---------- 템플릿 목록 ----------
let tplImgs={};
function tplCards(list,sel){
  return list.map(t=>`<button class="tcard" data-tpl="${t.id}" data-tag="${t.tag}" ${sel?`aria-pressed="${t.id===sel}"`:''}><img alt="" src="${tplImgs[t.id]||''}"><strong>${t.n}</strong><small>${t.d}</small></button>`).join('');
}
// 목록은 한 번만 만들고 이후에는 그림과 선택 표시만 바꾼다 (요소를 갈아끼우면 높이가 바뀌어 화면이 끌려간다)
function fillCards(box,list,sel){
  if(box.children.length!==list.length||[...box.children].some((b,i)=>b.dataset.tpl!==list[i].id))box.innerHTML=tplCards(list,sel);
  [...box.children].forEach(b=>{const im=b.querySelector('img'),src=tplImgs[b.dataset.tpl]||'';if(im.getAttribute('src')!==src)im.src=src;if(sel!==undefined)b.setAttribute('aria-pressed',b.dataset.tpl===sel)});
}
function renderAllTpl(){
  TPL.forEach(t=>{tplImgs[t.id]=tplCover(t)});
  if(curView==='start'&&$('obGrid').children.length)fillCards($('obGrid'),[...$('obGrid').children].map(b=>TPL.find(t=>t.id===b.dataset.tpl)),OB.tpl);
  if(S)renderEdTpl();
}
const applyTpl=t=>{Object.assign(S,{tpl:t.id,colors:tplColors(t),font:t.font})};
const openTpl=id=>{
  const t=TPL.find(x=>x.id===id);if(!t)return;
  if(S&&S.slides){applyTpl(t);store();go('editor');toast(`${t.n} 템플릿을 적용했어요`);return}
  S=fromTpl(t);imgs.clear();store();go('editor');
};

// ---------- 시작 안내 ----------
const OB={step:1,purp:null,tpl:null,h:1350};
let obShown=0;
function renderOb(){
  [...$('prog').children].forEach((x,i)=>x.classList.toggle('on',i<OB.step));
  const stepChanged=obShown!==OB.step,back=OB.step<obShown;obShown=OB.step;
  ['ob1','ob2','ob3'].forEach((id,i)=>{const el=$(id),on=i+1===OB.step;el.hidden=!on;
    if(on&&stepChanged){el.style.setProperty('--from',back?'-24px':'24px');el.classList.remove('s-in');void el.offsetWidth;el.classList.add('s-in')}});
  if(!$('purp').children.length)$('purp').innerHTML=PURP.map(p=>`<button data-k="${p.k}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${p.ic}</svg><strong>${p.t}</strong><span>${p.s}</span></button>`).join('');
  for(const b of $('purp').children)b.setAttribute('aria-pressed',OB.purp===b.dataset.k);
  if((stepChanged||!$('obGrid').children.length)&&OB.step===2)fillCards($('obGrid'),[...TPL].sort((a,b)=>(b.tag===OB.purp)-(a.tag===OB.purp)),OB.tpl);
  else if($('obGrid').children.length)fillCards($('obGrid'),[...$('obGrid').children].map(b=>TPL.find(t=>t.id===b.dataset.tpl)),OB.tpl);
  for(const b of $('obRatio').children)b.setAttribute('aria-pressed',+b.dataset.v===OB.h);
  $('obBack').textContent=OB.step===1?'홈으로':'이전';
  $('obNext').textContent=OB.step===3?'편집 시작하기':'다음';
  $('obNext').disabled=(OB.step===1&&!OB.purp)||(OB.step===2&&!OB.tpl);
  $('obNext').style.opacity=$('obNext').disabled?.4:1;
  if(stepChanged)window.scrollTo({top:0,behavior:'smooth'}); // 단계가 바뀔 때만 위로, 고르기만 할 때는 그대로
}
$('purp').onclick=e=>{const b=e.target.closest('button');if(!b)return;OB.purp=b.dataset.k;OB.tpl=(TPL.find(t=>t.tag===OB.purp)||TPL[0]).id;renderOb()};
$('obGrid').onclick=e=>{const b=e.target.closest('.tcard');if(!b)return;OB.tpl=b.dataset.tpl;renderOb()};
$('obRatio').onclick=e=>{const b=e.target.closest('button');if(b){OB.h=+b.dataset.v;renderOb()}};
$('obBack').onclick=()=>{if(OB.step===1)go('home');else{OB.step--;renderOb()}};
$('obNext').onclick=()=>{
  if(OB.step<3){OB.step++;renderOb();return}
  const t=TPL.find(x=>x.id===OB.tpl)||TPL[0];
  S=fromTpl({...t,deck:OB.purp||t.deck},{handle:$('obHandle').value.trim(),h:OB.h});imgs.clear();store();go('editor');
};

// ---------- 편집기 ----------
const cv=$('cv'),ctx=cv.getContext('2d');
function slide(dir){ // 카드 넘김 방향대로 움직임을 다시 건다
  const w=cv.parentNode;w.dataset.dir=dir;w.removeAttribute('data-anim');void w.offsetWidth;w.dataset.anim=dir;
}
const goCard=i=>{if(i===S.cur||i<0||i>=S.slides.length)return;slide(i>S.cur?'next':'prev');S.cur=i;render()};
let tabShown=null;
function inkTab(){const b=[...$('tabs').children].find(x=>x.dataset.t===tab),ink=$('tabs').querySelector('.tab-ink');if(!b||!ink)return;ink.style.width=b.offsetWidth+'px';ink.style.transform=`translateX(${b.offsetLeft}px)`}
let tab='text',hits=[],edit=null;
function renderEdTpl(){
  $('edTpl').innerHTML=TPL.map(t=>`<button data-tpl="${t.id}" aria-pressed="${S.tpl===t.id}" aria-label="${t.n}"><img alt="" src="${tplImgs[t.id]||''}"></button>`).join('');
}
function render(){
  if(!S)return;render.n=(render.n||0)+1;
  S.cur=Math.min(S.cur,S.slides.length-1);
  hits=[];draw(ctx,S,S.cur,hits);
  cv.parentNode.style.setProperty('--ar',W/S.h);
  const s=S.slides[S.cur],type=s.type||(S.cur===0?'cover':'body');
  $('count').textContent=`${S.cur+1} / ${S.slides.length}`;
  if(document.activeElement!==$('handle'))$('handle').value=S.handle;
  $('layoutBox').hidden=type==='quote'||type==='cta';
  $('dim').value=s.dim??45;$('font').value=S.font;$('size').value=S.size;
  for(const b of $('type').children)b.setAttribute('aria-pressed',b.dataset.v===type);
  for(const b of $('layout').children)b.setAttribute('aria-pressed',b.dataset.v===(s.layout||'top'));
  for(const b of $('ratio').children)b.setAttribute('aria-pressed',+b.dataset.v===S.h);
  [...$('themes').children].forEach((b,i)=>b.setAttribute('aria-pressed',THEMES[i].bg===S.colors.bg&&THEMES[i].acc===S.colors.acc));
  for(const b of $('edTpl').children)b.setAttribute('aria-pressed',b.dataset.tpl===S.tpl);
  $('del').disabled=S.slides.length<2;$('prev').disabled=S.cur===0;$('next').disabled=S.cur===S.slides.length-1;
  for(const b of $('tabs').children)b.setAttribute('aria-selected',b.dataset.t===tab);
  for(const p of document.querySelectorAll('.pane')){const on=p.dataset.p===tab;
    if(on&&tabShown!==null&&tabShown!==tab){p.classList.remove('p-in');void p.offsetWidth;p.classList.add('p-in')}p.hidden=!on}
  tabShown=tab;inkTab();
  store();updUndo();
  if(edit)placeInline();
  if(!sh.hidden){if(document.activeElement!==ta&&edit)ta.value=S.slides[S.cur][edit]||'';renderChips()}
  clearTimeout(render.t);render.t=setTimeout(strip,160);
}
let stripN=-1,lastCur=-1;
function strip(){ // 다시 만들지 않고 그림만 바꿔서 깜빡임과 화면 튐을 막는다
  const box=$('strip');
  if(stripN!==S.slides.length){
    box.innerHTML=S.slides.map((s,i)=>`<button class="th" data-i="${i}" aria-label="${i+1}번 카드"><img alt="" width="64" height="${Math.round(64*S.h/W)}"></button>`).join('')+'<button class="add" data-add="1" aria-label="카드 추가">+</button>';
    if(stripN>0&&S.slides.length>stripN){const nb=box.children[S.cur];if(nb)nb.classList.add('t-new')}
    stripN=S.slides.length;
  }
  [...box.querySelectorAll('.th')].forEach((b,i)=>{b.setAttribute('aria-current',i===S.cur);const im=b.firstChild,src=snap(S,i,.5);if(im.src!==src)im.src=src});
  if(lastCur!==S.cur){lastCur=S.cur;const cur=box.children[S.cur];
    if(cur){ // 목록 자기 좌표로 계산해 고른 칸을 가운데로
      const br=box.getBoundingClientRect(),cr=cur.getBoundingClientRect(),vertical=matchMedia('(min-width:1000px)').matches;
      if(vertical)box.scrollTo({top:box.scrollTop+(cr.top-br.top)+cr.height/2-box.clientHeight/2,behavior:'smooth'});
      else box.scrollTo({left:box.scrollLeft+(cr.left-br.left)+cr.width/2-box.clientWidth/2,behavior:'smooth'})}}
}
$('themes').innerHTML=THEMES.map(t=>`<button style="background:linear-gradient(135deg,${t.bg} 62%,${t.acc===t.bg?t.ink:t.acc} 62%)" aria-label="${t.n}"></button>`).join('');
$('themes').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=THEMES[[...$('themes').children].indexOf(b)];S.colors={bg:t.bg,ink:t.ink,acc:t.acc,hl:t.hl};render()};
$('edTpl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=TPL.find(x=>x.id===b.dataset.tpl);applyTpl(t);document.fonts.load(tFont(t.font,40)).then(render,render)};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){closeIf();tab=b.dataset.t;render()}};
// 입력칸의 고른 부분을 *강조*로 감싼다 (패널, 카드 위 도구, 하단 도구, 키패드가 함께 쓴다)
function emIn(el,focus=true){const r=wrapEm(el.value,el.selectionStart,el.selectionEnd);el.value=r.v;
  if(focus)el.focus({preventScroll:true});el.setSelectionRange(r.a,r.b);el.dispatchEvent(new Event('input'))}

$('type').onclick=e=>{const b=e.target.closest('button');if(!b)return;setType(S.slides[S.cur],b.dataset.v);render()};
$('dim').oninput=e=>{S.slides[S.cur].dim=+e.target.value;render()};
$('font').onchange=e=>{S.font=e.target.value;document.fonts.load(tFont(S.font,40)).then(render,render)};
$('size').oninput=e=>{S.size=+e.target.value;render()};
$('handle').oninput=e=>{S.handle=e.target.value;render()};
$('layout').onclick=e=>{const b=e.target.closest('button');if(b){S.slides[S.cur].layout=b.dataset.v;render()}};
$('ratio').onclick=e=>{const b=e.target.closest('button');if(b){S.h=+b.dataset.v;render()}};
$('img').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{imgs.set(S.slides[S.cur].id,im);render()};im.src=URL.createObjectURL(f);e.target.value=''};
$('noImg').onclick=()=>{imgs.delete(S.slides[S.cur].id);render()};
const addCard=()=>{closeIf();S.slides.splice(S.cur+1,0,{id:uid(),type:'body',kicker:'',title:'새 카드 *제목*',body:'내용을 적어 주세요.',layout:'top',dim:45});S.cur++;tab='text';slide('next');render();toast('카드를 추가했어요')};
$('strip').onclick=e=>{const b=e.target.closest('button');if(!b)return;closeIf();if(b.dataset.add)addCard();else goCard(+b.dataset.i)};
$('add').onclick=addCard;
$('dup').onclick=()=>{const s=S.slides[S.cur],n={...s,id:uid()};if(imgs.has(s.id))imgs.set(n.id,imgs.get(s.id));S.slides.splice(S.cur+1,0,n);S.cur++;slide('next');render();toast('복제했어요')};
$('del').onclick=()=>{if(S.slides.length<2)return;imgs.delete(S.slides[S.cur].id);S.slides.splice(S.cur,1);S.cur=Math.max(0,S.cur-1);slide('prev');render();toast('삭제했어요')};
const move=d=>{const j=S.cur+d;if(j<0||j>=S.slides.length)return;const a=S.slides;[a[S.cur],a[j]]=[a[j],a[S.cur]];S.cur=j;render()};
$('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);
$('prev').onclick=()=>{closeIf();goCard(S.cur-1)};
$('next').onclick=()=>{closeIf();goCard(S.cur+1)};
cv.onclick=e=>{
  const r=cv.getBoundingClientRect(),k=W/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k;
  const h=hits.find(h=>x>=h.x-24&&x<=h.x+h.w+24&&y>=h.y-18&&y<=h.y+h.h+18);
  if(h)openInline(h.f);else toast('글자를 누르면 바로 고칠 수 있어요');
};
const ta=$('inl'),itb=$('itb');
// ---------- 두벌식 한글 조합기 ----------
const HG=(()=>{
  const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',JUNG='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',JONG=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const VV={'ㅗㅏ':'ㅘ','ㅗㅐ':'ㅙ','ㅗㅣ':'ㅚ','ㅜㅓ':'ㅝ','ㅜㅔ':'ㅞ','ㅜㅣ':'ㅟ','ㅡㅣ':'ㅢ'};
  const CC={'ㄱㅅ':'ㄳ','ㄴㅈ':'ㄵ','ㄴㅎ':'ㄶ','ㄹㄱ':'ㄺ','ㄹㅁ':'ㄻ','ㄹㅂ':'ㄼ','ㄹㅅ':'ㄽ','ㄹㅌ':'ㄾ','ㄹㅍ':'ㄿ','ㄹㅎ':'ㅀ','ㅂㅅ':'ㅄ'};
  const SH={'ㅂ':'ㅃ','ㅈ':'ㅉ','ㄷ':'ㄸ','ㄱ':'ㄲ','ㅅ':'ㅆ','ㅐ':'ㅒ','ㅔ':'ㅖ'};
  const isC=k=>CHO.includes(k)||(JONG.includes(k)&&k!==''),isV=k=>JUNG.includes(k);
  const syl=(c,v,j)=>c&&v&&CHO.includes(c)?String.fromCharCode(0xAC00+(CHO.indexOf(c)*21+JUNG.indexOf(v))*28+JONG.indexOf(j||'')):(c||'')+(v||'');
  // keys: 조합 중인 자모 목록 → out(끝난 글), block(조합 중 글자), keys(조합 중 글자의 키)
  function feed(keys){
    let out='',c=null,v=null,j=null,jk=[],bk=[];
    const flush=()=>{out+=syl(c,v,j);c=v=j=null;jk=[];bk=[]};
    for(const k of keys){
      if(isC(k)){
        if(!c&&!v){c=k;bk=[k]}
        else if(c&&!v){flush();c=k;bk=[k]}
        else if(v&&!j){if(c&&JONG.includes(k)){j=k;jk=[k];bk.push(k)}else{flush();c=k;bk=[k]}}
        else{const cc=jk.length===1&&CC[j+k];if(cc){j=cc;jk.push(k);bk.push(k)}else{flush();c=k;bk=[k]}}
      }else if(isV(k)){
        if(c&&!v){v=k;bk.push(k)}
        else if(v&&!j){const vv=VV[v+k];if(vv){v=vv;bk.push(k)}else{flush();v=k;bk=[k]}}
        else if(j){const mv=jk.length===2?jk[1]:j,keep=jk.length===2?jk[0]:null;j=keep;flush();c=mv;v=k;bk=[mv,k]}
        else{v=k;bk=[k]}
      }else{flush();out+=k}
    }
    return {out,block:syl(c,v,j),keys:bk};
  }
  return {feed,shift:k=>SH[k]||k,isJamo:k=>isC(k)||isV(k)};
})();
// 낱말 하나의 강조를 켜고 끈다
function toggleEm(text,idx){
  const toks=text.split(/(\s+)/);let n=-1;
  return toks.map(t=>{if(/^\s*$/.test(t))return t;n++;if(n!==idx)return t;
    if(/^\*[^*]+\*$/.test(t))return t.slice(1,-1);return '*'+t.replace(/\*/g,'')+'*'}).join('');
}
// 휴대폰: 키보드 위 하단 입력창 (화면을 스크롤하지 않는다)
const sh=$('sheet'); // 휴대폰: 카드 위 입력칸 + 떠 있는 키패드

// 편집 중 카드: 키보드 높이에 따라 매 프레임 줄어들지 않게, 남은 위쪽 공간에 한 번만 맞춘다
let H0=innerHeight,W0=innerWidth,kbGuess=0,kbT=0;
kbGuess=+Store.get(KEYS.kbh)||0;
function stableH(){const ed=document.activeElement&&/TEXTAREA|INPUT/.test(document.activeElement.tagName);
  if(innerWidth!==W0||(!ed&&sh.hidden)||innerHeight>H0){H0=innerHeight;W0=innerWidth}
  document.documentElement.style.setProperty('--stage',Math.round(H0*.54)+'px')}
stableH();addEventListener('resize',stableH);
// 키패드가 열리면 카드를 헤더 바로 아래로 한 번에 옮기고, 키패드 위 남은 공간보다 크면 그만큼만 줄인다.
// 계산은 순수 함수 하나(fitPlan), 적용은 한 프레임에 한 번(fitEdit)이라 여러 번 불려도 한 번만 움직인다.
const fitPlan=({top,cardTop,cardH,sheetTop})=>({dy:Math.round(cardTop-top),scale:Math.min(1,Math.round((sheetTop-top-8)/cardH*1000)/1000)});
let fitQ=0;
function fitEdit(){if(fitQ)return;fitQ=requestAnimationFrame(()=>{fitQ=0;const w=cv.parentNode;
  if(sh.hidden||!edit){w.style.transform='';return}
  w.style.transform='';const r=w.getBoundingClientRect();if(!r.height)return;
  const bar=document.querySelector('.ed-bar'),b=bar?bar.getBoundingClientRect().bottom:0;
  const kb=kbMode==='app'?0:(kbGuess||0),p=fitPlan({top:Math.max(0,b)+8,cardTop:r.top,cardH:r.height,sheetTop:H0-sh.offsetHeight-kb});
  document.documentElement.style.setProperty('--shh',sh.offsetHeight+'px');
  if(p.scale<1){w.style.transformOrigin='50% 0';w.style.transform=`scale(${p.scale})`}
  if(Math.abs(p.dy)>1)scrollBy(0,p.dy)})}
const showEditing=fitEdit;
function kbSettle(real){if(kbMode==='app'||real<80)return;clearTimeout(kbT);
  kbT=setTimeout(()=>{if(Math.abs(real-kbGuess)<16)return;kbGuess=real;Store.set(KEYS.kbh,real);showEditing()},180)}
const isPhone=()=>matchMedia('(max-width:999px)').matches;
// 키보드를 따라갈 때 위치(bottom)를 바꾸지 않고 transform만 바꿔 다시 배치하는 일을 없앤다. 한 프레임에 한 번만 계산한다.
let psq=0;
function placeSheet(){if(sh.hidden||psq)return;psq=requestAnimationFrame(()=>{psq=0;if(sh.hidden)return;
  if(kbMode==='app'){sh.style.setProperty('--kb','0px');return}
  if(vk&&vk.boundingRect&&vk.boundingRect.height){const k=Math.round(vk.boundingRect.height);sh.style.setProperty('--kb',k+'px');kbSettle(k);return}
  const vv=window.visualViewport,kb=vv?Math.max(0,innerHeight-vv.height-(vv.offsetTop||0)):0;sh.style.setProperty('--kb',Math.round(kb)+'px');
  kbSettle(Math.round(kb+Math.max(0,H0-innerHeight)))})}
// 안드로이드 크롬: 키보드 정보를 직접 받아 키보드 움직임과 함께 움직인다
const vk=navigator.virtualKeyboard||null;
if(vk){try{vk.overlaysContent=true;vk.addEventListener('geometrychange',placeSheet)}catch(e){}}
function openSheet(f){
  if(edit!==f)commitComp();
  edit=f;const s=S.slides[S.cur];
  ta.value=s[f]||'';ta.hidden=false;itb.hidden=true;ta.setAttribute('aria-label',FIELDS[f]);
  for(const b of document.querySelectorAll('.fields [data-f]'))b.setAttribute('aria-selected',b.dataset.f===f);
  $('shType').value=s.type||'body';
  const was=sh.hidden;sh.hidden=false;document.body.classList.add('sheet-open');kbApply();renderChips();
  placeInline();placeSheet();
  ta.focus({preventScroll:true});ta.setSelectionRange(ta.value.length,ta.value.length);showEditing();
  if(was&&window.visualViewport&&!openSheet.bound){openSheet.bound=1;visualViewport.addEventListener('resize',placeSheet);visualViewport.addEventListener('scroll',placeSheet)}
}
function closeSheet(){sh.hidden=true;cv.parentNode.style.transform='';document.body.classList.remove('sheet-open');ta.removeAttribute('inputmode');ta.blur()}
let rq=0;const renderSoon=()=>{if(rq)return;rq=requestAnimationFrame(()=>{rq=0;render()})}; // 빠르게 쳐도 한 프레임에 한 번만 그린다
for(const box of document.querySelectorAll('.fields'))box.innerHTML=Object.entries(FIELDS).map(([f,n])=>`<button type="button" role="tab" data-f="${f}" aria-selected="false">${n}</button>`).join('');
for(const box of document.querySelectorAll('.fields'))box.onclick=e=>{const b=e.target.closest('[data-f]');if(b)openInline(b.dataset.f)};
// 바깥을 누르면 닫는다 (카드 위 글자를 누르면 그 칸으로 옮겨 간다)
document.addEventListener('pointerdown',e=>{if(!edit)return;const t=e.target;
  if(t===ta||t===cv||sh.contains(t)||itb.contains(t))return;closeInline()},true);
// 손잡이: 누르거나 아래로 밀면 접는다
{const g=$('shGrab');let y0=null,dy=0;
  g.onclick=()=>{if(Math.abs(dy)<6)closeInline()};
  g.addEventListener('pointerdown',e=>{y0=e.clientY;dy=0;g.setPointerCapture&&g.setPointerCapture(e.pointerId)});
  g.addEventListener('pointermove',e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);sh.style.setProperty('--drag',dy+'px')});
  const end=()=>{if(y0===null)return;y0=null;if(dy>60){sh.style.setProperty('--drag','0px');closeInline();return}
    sh.classList.add('snap');sh.style.setProperty('--drag','0px');setTimeout(()=>sh.classList.remove('snap'),300)};
  g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end)}
sh.onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()}; // 버튼을 눌러도 키보드가 내려가지 않게
$('shEmph').onclick=()=>emIn(ta);
$('shType').onchange=e=>{const s=S.slides[S.cur];setType(s,e.target.value);render()};
$('shDone').onclick=()=>closeInline();
addEventListener('resize',placeSheet);
// ---------- 앱 키패드 ----------
let kbMode='app',kLang='ko',kShift=false,kSym=false,comp=[],compAt=-1,compLen=0;
if(Store.get(KEYS.kbd)==='device')kbMode='device';
const KO=[['ㅂ','ㅈ','ㄷ','ㄱ','ㅅ','ㅛ','ㅕ','ㅑ','ㅐ','ㅔ'],['ㅁ','ㄴ','ㅇ','ㄹ','ㅎ','ㅗ','ㅓ','ㅏ','ㅣ'],['ㅋ','ㅌ','ㅊ','ㅍ','ㅠ','ㅜ','ㅡ']];
const EN=[[...'qwertyuiop'],[...'asdfghjkl'],[...'zxcvbnm']];
const SYM=[[...'1234567890'],[...'-/:;()~&@"'],[...".,?!'#%"]];
function kpLayout(){
  const rows=kSym?SYM:kLang==='ko'?KO:EN;
  const lab=k=>kSym?k:kLang==='ko'?(kShift?HG.shift(k):k):(kShift?k.toUpperCase():k);
  const esc=t=>t.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  const keyHtml=k=>`<button type="button" class="k" data-k="${esc(lab(k))}">${esc(lab(k))}</button>`;
  $('kpad').innerHTML=
    `<div class="kr">${rows[0].map(keyHtml).join('')}</div>`+
    `<div class="kr">${rows[1].map(keyHtml).join('')}</div>`+
    `<div class="kr"><button type="button" class="k f" data-act="shift" aria-label="쉬프트" aria-pressed="${kShift}">⇧</button>${rows[2].map(keyHtml).join('')}<button type="button" class="k f" data-act="back" aria-label="지우기">⌫</button></div>`+
    `<div class="kr"><button type="button" class="k f" data-act="sym" aria-label="숫자와 기호">${kSym?'가':'123'}</button><button type="button" class="k f" data-act="lang" aria-label="한글 영어 바꾸기">${kLang==='ko'?'A':'한'}</button><button type="button" class="k f em" data-act="em" aria-label="강조">*강조*</button><button type="button" class="k sp" data-act="space" aria-label="띄어쓰기">띄어쓰기</button><button type="button" class="k f" data-act="enter" aria-label="줄바꿈">↵</button></div>`;
}
function kbApply(){
  const app=kbMode==='app';
  if(sh.hidden)ta.removeAttribute('inputmode');else ta.setAttribute('inputmode',app?'none':'text');$('kpad').hidden=!app;
  if(!sh.hidden)showEditing();
  $('shKbd').textContent=app?'⌨':'가';$('shKbd').setAttribute('aria-label',app?'기기 키보드로 바꾸기':'앱 키패드로 바꾸기');$('shKbd').setAttribute('aria-pressed',String(!app));
  if(app){kpLayout();sh.style.setProperty('--kb','0px')}
}
function commitComp(){comp=[];compAt=-1;compLen=0}
function kInsert(str,jamo){
  let v=ta.value;const a=ta.selectionStart,b=ta.selectionEnd;
  if(!(jamo&&comp.length&&a===b&&a===compAt+compLen))commitComp();
  if(jamo){
    let base=a,end=b;if(comp.length){base=compAt;end=compAt+compLen}
    const r=HG.feed([...comp,str]),ins=r.out+r.block;
    v=v.slice(0,base)+ins+v.slice(end);compAt=base+r.out.length;compLen=r.block.length;comp=r.keys;
    ta.value=v;const c=base+ins.length;ta.setSelectionRange(c,c);
  }else{v=v.slice(0,a)+str+v.slice(b);ta.value=v;const c=a+str.length;ta.setSelectionRange(c,c)}
  ta.oninput();
}
function kBack(){
  const a=ta.selectionStart,b=ta.selectionEnd,v=ta.value;
  if(comp.length&&a===b&&a===compAt+compLen){comp=comp.slice(0,-1);const blk=HG.feed(comp).block;
    ta.value=v.slice(0,compAt)+blk+v.slice(a);compLen=blk.length;const c=compAt+blk.length;ta.setSelectionRange(c,c);if(!comp.length)commitComp();ta.oninput();return}
  commitComp();
  if(a!==b){ta.value=v.slice(0,a)+v.slice(b);ta.setSelectionRange(a,a)}
  else if(a>0){const ch=[...v.slice(0,a)].pop(),n=a-ch.length;ta.value=v.slice(0,n)+v.slice(a);ta.setSelectionRange(n,n)}
  ta.oninput();
}
function kPress(el){
  const act=el.dataset.act,k=el.dataset.k;
  if(navigator.vibrate)try{navigator.vibrate(6)}catch(e){}
  if(k!==undefined){kInsert(k,!kSym&&kLang==='ko'&&HG.isJamo(k));if(kShift){kShift=false;kpLayout()}return}
  if(act==='back')kBack();
  else if(act==='space'){commitComp();kInsert(' ')}
  else if(act==='enter'){commitComp();if(edit!=='kicker')kInsert('\n')}
  else if(act==='shift'){kShift=!kShift;kpLayout()}
  else if(act==='lang'){commitComp();kLang=kLang==='ko'?'en':'ko';kSym=false;kShift=false;kpLayout()}
  else if(act==='sym'){commitComp();kSym=!kSym;kShift=false;kpLayout()}
  else if(act==='em'){commitComp();emIn(ta,false)}
}
let kRep=null;
$('kpad').addEventListener('pointerdown',e=>{const el=e.target.closest('.k');if(!el)return;e.preventDefault(); // 입력칸 선택과 화면 위치를 지킨다
  el.classList.add('on');kPress(el);
  if(el.dataset.act==='back'){clearTimeout(kRep);kRep=setTimeout(function go(){kBack();kRep=setTimeout(go,60)},420)}});
const kUp=()=>{clearTimeout(kRep);kRep=null;document.querySelectorAll('#kpad .k.on').forEach(x=>x.classList.remove('on'))};
['pointerup','pointerleave','pointercancel'].forEach(t=>$('kpad').addEventListener(t,kUp));
$('kpad').addEventListener('click',e=>e.preventDefault());
ta.addEventListener('pointerdown',commitComp);ta.addEventListener('keydown',commitComp);
$('shKbd').onclick=()=>{kbMode=kbMode==='app'?'device':'app';Store.set(KEYS.kbd,kbMode);commitComp();kbApply();
  ta.blur();ta.focus({preventScroll:true})};
// 단어 칩: 낱말을 눌러 강조 켜고 끄기
function renderChips(){const box=$('chips');if(sh.hidden||!edit)return;
  const words=(S.slides[S.cur][edit]||'').split(/\s+/).filter(Boolean).slice(0,24);
  const esc=t=>t.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  const html=words.map((w,i)=>{const on=/^\*[^*]+\*$/.test(w),t=w.replace(/\*/g,'');return `<button type="button" data-i="${i}" data-w="${esc(t)}" aria-pressed="${on}">${esc(t)}</button>`}).join('');
  if(box.innerHTML!==html)box.innerHTML=html;box.hidden=!words.length}
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;commitComp();
  ta.value=toggleEm(S.slides[S.cur][edit]||'',+b.dataset.i);ta.oninput()};
$('chips').addEventListener('pointerdown',e=>e.preventDefault());

function openInline(f){
  if(isPhone()){openSheet(f);return}
  if(edit&&edit!==f)closeInline(true);
  edit=f;ta.value=S.slides[S.cur][f]||'';ta.hidden=false;itb.hidden=false;
  ta.setAttribute('aria-label',FIELDS[f]);
  for(const b of document.querySelectorAll('.fields [data-f]'))b.setAttribute('aria-selected',b.dataset.f===f);
  $('itype').value=S.slides[S.cur].type||'body';
  placeInline();ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);
  setTimeout(()=>{const r=ta.getBoundingClientRect(),vh=(window.visualViewport||window).height||innerHeight;if(r.top<70||r.bottom>vh-20)ta.scrollIntoView({block:'center',behavior:'smooth'})},320);
}
function placeInline(){
  const h=hits.find(x=>x.f===edit);if(!h)return;
  const k=cv.clientWidth/W,C=S.colors;
  Object.assign(ta.style,{left:h.x*k-8+'px',top:h.y*k-8+'px',width:h.w*k+16+'px',fontSize:Math.max(16,h.fs*k)+'px',
    color:imgs.has(S.slides[S.cur].id)?'#fff':C.ink,background:imgs.has(S.slides[S.cur].id)?'rgba(0,0,0,.82)':C.bg,borderColor:C.acc==C.bg?C.ink:C.acc,
    fontFamily:edit==='title'?`"${S.font}",Pretendard`:'Pretendard',fontWeight:edit==='title'?'800':'500',minHeight:Math.max(44,h.h*k+16)+'px'});
  ta.style.height='auto';ta.style.height=ta.scrollHeight+'px';
  const top=h.y*k-8,above=top-56;
  itb.style.top=(above>=4?above:top+ta.offsetHeight+8)+'px';
}
function closeInline(keep){edit=null;ta.hidden=true;itb.hidden=true;if(!sh.hidden)closeSheet();if(!keep)render()}
ta.oninput=()=>{if(!edit)return;S.slides[S.cur][edit]=normField(edit,ta.value);renderSoon()};
ta.onblur=e=>{if(e.relatedTarget&&(itb.contains(e.relatedTarget)||sh.contains(e.relatedTarget)))return;setTimeout(()=>{if(document.activeElement!==ta&&!itb.contains(document.activeElement)&&!sh.contains(document.activeElement)&&sh.hidden&&edit)closeInline()},120)};
ta.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();closeInline()}};
itb.onmousedown=e=>{if(e.target.tagName!=='SELECT')e.preventDefault()};
$('iemph').onclick=()=>emIn(ta);
$('itype').onchange=e=>{setType(S.slides[S.cur],e.target.value);render();ta.focus()};
$('idone').onclick=()=>closeInline();
const closeIf=()=>{if(edit)closeInline(true)};
addEventListener('resize',()=>{if(edit)placeInline()});
$('edHome').onclick=()=>{closeIf();go('home')};
$('undo').onclick=undo;
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='z'&&location.hash==='#editor'&&document.activeElement.tagName!=='TEXTAREA'&&document.activeElement.tagName!=='INPUT'){e.preventDefault();undo()}});
$('edNew').onclick=()=>{OB.step=1;OB.purp=null;OB.tpl=null;go('start')};
document.addEventListener('keydown',e=>{
  if(location.hash!=='#editor'||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.key==='ArrowLeft')$('prev').click();if(e.key==='ArrowRight')$('next').click();
});
let tx=0;cv.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
cv.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)(d<0?$('next'):$('prev')).click()});

// ---------- 튜토리얼 (집중 표시) ----------
const COACH=[
  {el:()=>cvTitle(),t:'글자를 눌러 바로 고쳐요',b:'제목이나 본문을 누르면 그 자리에서 입력해요. 위에 뜨는 도구로 강조와 형식을 바꿔요.'},
  {el:()=>$('strip'),t:'카드 고르기와 추가',b:'여기서 카드를 고르고 +로 새 카드를 넣어요. 미리보기를 옆으로 밀어도 넘어가요.'},
  {el:()=>$('tabs').children[1],t:'디자인은 한 번에',b:'템플릿, 색, 글꼴, 사진은 아래 탭에서 바꿔요. 모든 카드에 함께 적용돼요.'},
  {el:()=>$('saveAll'),t:'다 되면 전체 저장',b:'카드가 순서대로 PNG로 저장돼요. 실수했다면 되돌리기를 누르세요.'}
];
let ci=-1;
function cvTitle(){ // 캔버스 속 제목 영역을 화면 좌표로
  const h=hits.find(x=>x.f==='title'),r=cv.getBoundingClientRect();
  if(!h)return cv;
  const k=r.width/W;return {getBoundingClientRect:()=>({left:r.left+h.x*k,top:r.top+h.y*k,width:h.w*k,height:h.h*k,right:r.left+(h.x+h.w)*k,bottom:r.top+(h.y+h.h)*k}),scrollIntoView:o=>cv.scrollIntoView(o)};
}
function placeCoach(){
  if(ci<0||ci>=COACH.length)return;
  const el=COACH[ci].el(),r0=el.getBoundingClientRect(),m=8,E=12,box=$('coach'),sp=$('spot');
  const vw=innerWidth,vh=innerHeight,bw=Math.min(380,vw-32);
  // 테두리와 바깥 효과가 잘리지 않도록 화면 안쪽 여백(E) 안으로 자른다
  const L=Math.max(E,r0.left-m),T=Math.max(E,r0.top-m),R=Math.min(vw-E,r0.right-0+m),B=Math.min(vh-E,r0.bottom-0+m);
  const r={left:L+m,top:T+m,right:R-m,bottom:B-m,width:Math.max(0,R-L-m*2),height:Math.max(0,B-T-m*2)};
  Object.assign(sp.style,{left:L+'px',top:T+'px',width:Math.max(24,R-L)+'px',height:Math.max(24,B-T)+'px'});
  box.style.width=bw+'px';
  box.style.left=Math.min(vw-bw-16,Math.max(16,r.left+r.width/2-bw/2))+'px';
  const below=vh-r.bottom-m,above=r.top-m,bh=box.offsetHeight||190;
  if(below>=bh+20){box.style.top=r.bottom+m+14+'px';box.style.bottom='auto'}
  else if(above>=bh+20){box.style.top='auto';box.style.bottom=vh-r.top+m+14+'px'}
  else{box.style.top='auto';box.style.bottom='16px'}
}
function coach(){
  const on=ci>=0&&ci<COACH.length;
  $('coach').hidden=$('spot').hidden=$('shade').hidden=!on;
  document.body.classList.toggle('touring',on);
  if(!on){Store.set(KEYS.tour,'1');return}
  closeIf();
  if(ci===2&&matchMedia('(max-width:999px)').matches)$('tabs').scrollIntoView({block:'center'});
  else{const el=COACH[ci].el();el.scrollIntoView({block:'center',inline:'nearest'})}
  $('coachN').textContent=`${ci+1} / ${COACH.length}`;
  $('coachT').textContent=COACH[ci].t;$('coachB').textContent=COACH[ci].b;
  $('coachNext').textContent=ci===COACH.length-1?'시작하기':'다음';
  $('coachPrev').hidden=ci===0;
  requestAnimationFrame(()=>requestAnimationFrame(placeCoach));
}
const startTour=()=>{ci=0;coach()};
$('coachNext').onclick=()=>{ci++;if(ci>=COACH.length)ci=-1;coach()};
$('coachPrev').onclick=()=>{ci=Math.max(0,ci-1);coach()};
$('coachSkip').onclick=()=>{ci=-1;coach()};
$('shade').onclick=()=>{$('coach').animate&&$('coach').animate([{transform:'scale(1)'},{transform:'scale(1.03)'},{transform:'scale(1)'}],{duration:220})};
$('tourAgain').onclick=startTour;
let pcq=0;const pcRaf=()=>{if(pcq)return;pcq=1;requestAnimationFrame(()=>{pcq=0;placeCoach()})};
addEventListener('resize',pcRaf);let scT;addEventListener('scroll',()=>{document.body.classList.add('scrolling');clearTimeout(scT);scT=setTimeout(()=>document.body.classList.remove('scrolling'),150);pcRaf()},{capture:true,passive:true});if(window.visualViewport)visualViewport.addEventListener('resize',pcRaf);
document.addEventListener('keydown',e=>{if(ci<0)return;if(e.key==='Escape')$('coachSkip').click();if(e.key==='Enter'||e.key==='ArrowRight'){e.preventDefault();$('coachNext').click()}});

// ---------- 저장 ----------
let dl=null;
let tt;function toast(m){let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,1600)}
const blobOf=i=>new Promise(r=>{const o=document.createElement('canvas');draw(o.getContext('2d'),S,i);o.toBlob(r,'image/png')});
const fname=i=>`cardnews-${String(i+1).padStart(2,'0')}.png`;
function dialog(title,body,blobs){
  $('dlgT').textContent=title;$('dlgB').textContent=body;
  const box=$('dlgImgs');box.textContent='';
  (blobs||[]).forEach(b=>{const im=document.createElement('img');im.src=URL.createObjectURL(b);im.alt='카드 이미지';box.appendChild(im)});
  box.hidden=!(blobs&&blobs.length);
  $('dlg').showModal();
}
async function saveIdx(list){
  const blobs=await Promise.all(list.map(blobOf));
  const manual=b=>dialog('이미지를 길게 눌러 저장하세요','컴퓨터에서는 이미지를 마우스 오른쪽 버튼으로 눌러 저장하세요.',b);
  if(!dl){ // claude.ai 밖: 브라우저 내려받기, 막히면 이미지를 길게 눌러 저장
    list.forEach((i,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blobs[n]);a.download=fname(i);document.body.appendChild(a);a.click();a.remove()});
    dialog('저장했어요','내려받기가 시작되지 않았다면 아래 이미지를 길게 누르거나(휴대폰) 마우스 오른쪽 버튼으로 눌러 저장하세요.',blobs);return}
  for(let n=0;n<list.length;n++){
    try{await dl.save({filename:fname(list[n]),data:blobs[n]})}
    catch(e){if(e&&e.code==='declined'){toast('저장을 취소했어요');return}manual(blobs.slice(n));return}
  }
  dialog('저장했어요',list.length>1?`카드 ${list.length}장이 순서대로 저장됐어요. 인스타그램에서 여러 장 선택으로 올리세요.`:'카드 1장이 저장됐어요.');
}
$('saveOne').onclick=()=>saveIdx([S.cur]);
$('saveAll').onclick=()=>saveIdx(S.slides.map((_,i)=>i));
$('dlgClose').onclick=()=>$('dlg').close();
// claude.ai 밖이라 dl은 비어 있고, 브라우저 내려받기를 쓴다


// ---------- 화면 전환: /editor 안에서 시작 안내(#start)와 편집기(#editor) ----------
const VIEWS=['start','editor'];
function go(v){if(v==='home'){location.assign('/');return}if(location.hash!=='#'+v)location.hash=v;else route()}
let curView=null;
function route(){
  let v=location.hash.slice(1);
  if(!VIEWS.includes(v))v=S?'editor':'start';
  if(v==='editor'&&!S){location.replace('#start');return}
  const changed=curView!==v;curView=v;
  document.querySelectorAll('[data-view]').forEach(s=>{const on=s.dataset.view===v;s.hidden=!on;
    if(on&&changed){s.classList.remove('v-in');void s.offsetWidth;s.classList.add('v-in')}});
  document.body.classList.toggle('in-editor',v==='editor');
  if(v==='editor'){renderEdTpl();render();
    const seen=!!Store.get(KEYS.tour);
    if(!seen)setTimeout(startTour,400)}
  else if(ci>=0){ci=-1;coach()}
  if(v==='start'){obShown=OB.step;renderOb()}
  if(changed)window.scrollTo(0,0);
  if(v==='editor')requestAnimationFrame(inkTab);
}
addEventListener('hashchange',route);
addEventListener('resize',()=>{if(curView==='editor')inkTab()});
// 로그인 후 계정의 카드로 바뀌면 다시 읽는다 (lib/deckStore.js replaceDeck)
addEventListener(EVENTS.replaced,()=>{let d=null;try{d=JSON.parse(Store.get(KEYS.deck))}catch(e){}
  if(!d||!Array.isArray(d.slides)||!d.slides.length)return;if(edit)closeInline(true);
  S=d;S.cur=Math.min(S.cur||0,S.slides.length-1);imgs.clear();hist=[];pend=null;lastJ=JSON.stringify(S);stripN=-1;updUndo();route();if(curView==='editor')render()});
// 소개 페이지에서 템플릿을 누르고 왔을 때 (/editor/?tpl=hl)
const askTpl=new URLSearchParams(location.search).get('tpl');
if(askTpl&&TPL.some(t=>t.id===askTpl)){history.replaceState(null,'',location.pathname+'#editor');openTpl(askTpl)}
route();
renderAllTpl();
FONTS_READY().then(()=>{renderAllTpl();if(curView==='editor')render()});
return {toast};
}
