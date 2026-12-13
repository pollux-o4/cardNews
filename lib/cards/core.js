// 카드 그리기와 템플릿 정의. 편집기와 소개 페이지가 함께 쓴다 (원래 아티팩트의 그리기 코드 그대로)
export const uid=()=>Math.random().toString(36).slice(2);
// 색 견본 (bg 바탕, ink 글자, acc 포인트, hl 형광펜)
const THEMES=[
  {n:'화이트',bg:'#ffffff',ink:'#111111',acc:'#111111',hl:'#ffe14d'},
  {n:'주홍',bg:'#ff4b2b',ink:'#ffffff',acc:'#111111',hl:'#111111'},
  {n:'잉크',bg:'#101114',ink:'#f5f5f5',acc:'#ff8a3d',hl:'#ff8a3d'},
  {n:'베이지',bg:'#efe6d8',ink:'#231a12',acc:'#b8321a',hl:'#e9c9a8'},
  {n:'종이',bg:'#fffdf6',ink:'#222222',acc:'#e5484d',hl:'#cfe8ff'},
  {n:'회색',bg:'#f2f3f5',ink:'#111111',acc:'#2f5bff',hl:'#2f5bff'},
  {n:'보라',bg:'#2f1f7a',ink:'#ffffff',acc:'#ffcf3d',hl:'#ffcf3d'},
  {n:'민트',bg:'#dff4e8',ink:'#0f3a28',acc:'#0b8a55',hl:'#b8ebcf'},
  {n:'핑크',bg:'#ffd9e2',ink:'#3a0f1c',acc:'#e0245e',hl:'#ffffff'},
  {n:'노랑',bg:'#ffcf3d',ink:'#141414',acc:'#141414',hl:'#ffffff'}
];
const DECKS={
  tips:[
    {type:'cover',kicker:'월급 관리 꿀팁',title:'월급 300만 원으로\n*1년에 1천만 원*\n모으는 법',body:'돈 새는 구멍부터 막아요',layout:'bottom'},
    {type:'list',kicker:'',title:'이것부터 끊으세요',body:'안 보는 *OTT 구독*\n습관처럼 시키는 *배달 음식*\n쓰지도 않는 *통신 부가서비스*',layout:'top'},
    {type:'body',kicker:'',title:'월급날 *자동이체*가\n핵심이에요',body:'월급이 들어오는 날 저축 통장으로 먼저 옮기세요.\n남은 돈으로만 생활하면 *저절로* 모여요.',layout:'top'},
    {type:'body',kicker:'',title:'*비상금*은 따로 두기',body:'월급 1~2달치는 꺼내기 불편한 통장에 두세요. 갑자기 돈이 필요해도 적금을 깨지 않아요.',layout:'top'},
    {type:'cta',kicker:'',title:'저장해 두고\n*하나씩* 해 보세요',body:'도움이 됐다면 팔로우해 주세요',layout:'center'}],
  info:[
    {type:'cover',kicker:'2027 달라지는 것',title:'모르면 손해 보는\n*생활 정보 3가지*',body:'저장해 두고 확인하세요',layout:'bottom'},
    {type:'body',kicker:'',title:'첫 번째 소식을\n*한 줄로* 적어요',body:'바뀌는 내용을 한두 문장으로 정리해 주세요. *날짜*와 *대상*을 함께 쓰면 좋아요.',layout:'top'},
    {type:'list',kicker:'',title:'한눈에 정리',body:'누가: *대상*을 적어 주세요\n언제: *시작 날짜*를 적어 주세요\n무엇이: *달라지는 점*을 적어 주세요',layout:'top'},
    {type:'cta',kicker:'',title:'친구에게도\n*공유*해 주세요',body:'더 궁금한 점은 댓글로 남겨 주세요',layout:'center'}],
  brand:[
    {type:'cover',kicker:'NEW',title:'이번 주 새로 나온\n*시그니처 메뉴*',body:'주말 한정 혜택까지 확인하세요',layout:'bottom'},
    {type:'list',kicker:'',title:'이런 분께 추천해요',body:'달지 않은 *디저트*를 찾는 분\n오후에 *가볍게* 쉬고 싶은 분\n*선물*할 곳을 찾는 분',layout:'top'},
    {type:'body',kicker:'',title:'*주말 한정* 혜택',body:'혜택 내용과 기간을 여기에 적어 주세요.',layout:'top'},
    {type:'cta',kicker:'',title:'찾아오시는 길',body:'매장 위치와 영업 시간을 적어 주세요',layout:'center'}],
  quote:[
    {type:'quote',kicker:'',title:'완벽한 때를 기다리지 말고\n*지금 있는 곳*에서\n시작하자',body:'오늘의 문장',layout:'center'},
    {type:'quote',kicker:'',title:'작은 습관이\n*큰 차이*를 만든다',body:'하루 10분이면 충분해요',layout:'center'},
    {type:'cta',kicker:'',title:'오늘 하루도\n*수고했어요*',body:'공감되면 저장해 두세요',layout:'center'}]
};
// look: em 강조 방식, deco 장식, list 목록 표시
const TPL=[
  {id:'hl',n:'형광펜',d:'꿀팁 · 리스트',deck:'tips',tag:'tips',t:0,font:'Pretendard',look:{em:'hl',deco:'none',list:'num'}},
  {id:'pop',n:'볼드 팝',d:'꿀팁 · 리스트',deck:'tips',tag:'tips',t:1,font:'Black Han Sans',look:{em:'box',deco:'bar',list:'check'}},
  {id:'report',n:'다크 리포트',d:'정보 · 뉴스',deck:'info',tag:'info',t:2,font:'Pretendard',look:{em:'color',deco:'number',list:'num'}},
  {id:'mag',n:'매거진',d:'정보 · 뉴스',deck:'info',tag:'info',t:3,font:'Gowun Batang',look:{em:'underline',deco:'number',list:'dot'}},
  {id:'note',n:'노트',d:'꿀팁 · 리스트',deck:'tips',tag:'tips',t:4,font:'Do Hyeon',look:{em:'hl',deco:'paper',list:'check'}},
  {id:'grid',n:'그리드',d:'가게 · 브랜드',deck:'brand',tag:'brand',t:5,font:'Pretendard',look:{em:'box',deco:'grid',list:'num'}},
  {id:'quote',n:'오늘의 문장',d:'글귀 · 명언',deck:'quote',tag:'quote',t:6,font:'Gowun Batang',look:{em:'color',deco:'none',list:'dot'}},
  {id:'mini',n:'미니멀',d:'가게 · 브랜드',deck:'brand',tag:'brand',t:0,font:'Pretendard',look:{em:'color',deco:'minimal',list:'dot'},c:{bg:'#ffffff',ink:'#111111',acc:'#ff4b2b',hl:'#ff4b2b'}},
  {id:'frame',n:'프레임',d:'가게 · 브랜드',deck:'brand',tag:'brand',t:7,font:'Do Hyeon',look:{em:'hl',deco:'frame',list:'check'}},
  {id:'pink',n:'소프트 핑크',d:'글귀 · 명언',deck:'quote',tag:'quote',t:8,font:'Do Hyeon',look:{em:'hl',deco:'none',list:'dot'}}
];
const tplColors=t=>{const c=t.c||THEMES[t.t];return {bg:c.bg,ink:c.ink,acc:c.acc,hl:c.hl}};
const PURP=[
  {k:'tips',t:'꿀팁 · 리스트',s:'방법, 순서, 추천 목록',ic:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'},
  {k:'info',t:'정보 · 뉴스',s:'바뀐 제도, 소식 정리',ic:'<path d="M5 4h11l3 3v13H5zM9 10h7M9 14h7M9 18h4" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>'},
  {k:'brand',t:'가게 · 브랜드',s:'신메뉴, 이벤트, 공지',ic:'<path d="M4 9l2-5h12l2 5M4 9h16v11H4zM9 20v-6h6v6" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>'},
  {k:'quote',t:'글귀 · 명언',s:'오늘의 문장, 감성 글',ic:'<path d="M5 17c0-5 2-8 6-9M13 17c0-5 2-8 6-9" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>'}
];
export const fromTpl=(t,extra={})=>({tpl:t.id,colors:tplColors(t),font:t.font,size:100,h:1350,handle:'',cur:0,
  slides:DECKS[t.deck].map(s=>({...s,id:uid(),dim:45})),...extra});
export const lookOf=D=>(TPL.find(t=>t.id===D.tpl)||TPL[0]).look;

// ---------- 그리기 ----------
const W=1080;
const tFont=(f,px)=>`${f==='Pretendard'?'800 ':f==='Gowun Batang'?'700 ':''}${Math.round(px)}px "${f}"`;
const bFont=px=>`500 ${Math.round(px)}px Pretendard`;
// *별표*로 감싼 부분을 강조 조각으로 나눈다
function words(para){
  const out=[];let cur=[];
  para.split('*').forEach((seg,si)=>{
    const em=si%2===1;
    seg.split(' ').forEach((part,j)=>{
      if(j>0&&cur.length){out.push(cur);cur=[]}
      if(part)cur.push({t:part,em});
    });
  });
  if(cur.length)out.push(cur);
  return out;
}
function wrapRich(c,text,max){
  const lines=[],sp=c.measureText(' ').width;
  const ww=w=>w.reduce((a,p)=>a+c.measureText(p.t).width,0);
  for(const para of String(text||'').split('\n')){
    let line=[],lw=0;
    for(let w of words(para)){
      let width=ww(w);
      if(width>max){ // 너무 긴 낱말은 글자 단위로 자른다
        for(const p of w)for(const ch of p.t){
          const cw=c.measureText(ch).width;
          if(lw+cw>max&&line.length){lines.push(line);line=[];lw=0}
          if(!line.length)line.push([]);
          const last=line[line.length-1];last.push({t:ch,em:p.em});lw+=cw;
        }
        continue;
      }
      if(line.length&&lw+sp+width>max){lines.push(line);line=[];lw=0}
      lw+=(line.length?sp:0)+width;line.push(w);
    }
    lines.push(line);
  }
  return lines;
}
function lineW(c,line){const sp=c.measureText(' ').width;return line.reduce((a,w,i)=>a+(i?sp:0)+w.reduce((b,p)=>b+c.measureText(p.t).width,0),0)}
function drawLine(c,line,x,y,size,align,P){
  const sp=c.measureText(' ').width,total=lineW(c,line);
  let cx=align==='center'?x-total/2:x;
  c.textAlign='left';c.textBaseline='top';
  const bgFor=(x0,w)=>{
    if(P.em==='hl'){c.fillStyle=P.hl;c.fillRect(x0-4,y+size*.5,w+8,size*.44)}
    else if(P.em==='box'){c.fillStyle=P.hl;c.fillRect(x0-10,y-size*.06,w+20,size*1.16)}
    else if(P.em==='underline'){c.fillStyle=P.acc;c.fillRect(x0,y+size*1.02,w,Math.max(4,size*.08))}
  };
  // 1단계: 자리와 강조 바탕을 모두 정한다. 2단계: 글자를 그린다. 바탕이 앞 글자를 덮어 잘리는 일이 없다.
  const bgs=[],txt=[];
  line.forEach((w,wi)=>{
    if(wi){const prev=line[wi-1][line[wi-1].length-1],next=w[0];
      if(prev.em&&next.em&&P.em!=='color')bgs.push([cx,sp]); // 강조가 이어지면 띄어쓰기 칸도 칠한다
      cx+=sp}
    for(const p of w){const pw=c.measureText(p.t).width;if(p.em&&P.em!=='color')bgs.push([cx,pw]);
      txt.push([p.t,cx,p.em?(P.em==='color'?P.acc:P.em==='box'?P.boxInk:P.ink):P.ink]);cx+=pw}
  });
  for(const [x0,w] of bgs)bgFor(x0,w);
  for(const [t,x0,col] of txt){c.fillStyle=col;c.fillText(t,x0,y)}
}
const lum=h=>{const m=/^#([0-9a-f]{6})$/i.exec(h);if(!m)return 1;const n=parseInt(m[1],16);return((n>>16)*.299+((n>>8)&255)*.587+(n&255)*.114)/255};
const on=h=>lum(h)<.55?'#ffffff':'#111111';
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill()}
const plain=t=>String(t||'').replace(/\*/g,'');

function draw(c,D,i,hits,imgs=new Map()){
  const L=lookOf(D),C=D.colors||tplColors(TPL[0]);
  const s=D.slides[i],N=D.slides.length,H=D.h,k=(D.size||100)/100;
  const type=s.type||(i===0?'cover':'body');
  const pad=L.deco==='frame'?120:88;
  c.canvas.width=W;c.canvas.height=H;
  c.fillStyle=C.bg;c.fillRect(0,0,W,H);
  const im=imgs.get(s.id);
  const P={ink:C.ink,acc:C.acc,hl:C.hl,em:L.em,boxInk:on(C.hl)};
  if(im){
    const r=Math.max(W/im.width,H/im.height),w=im.width*r,h=im.height*r;
    c.drawImage(im,(W-w)/2,(H-h)/2,w,h);
    const g=c.createLinearGradient(0,0,0,H);const d=(s.dim??45)/100;
    g.addColorStop(0,`rgba(0,0,0,${d*.7})`);g.addColorStop(1,`rgba(0,0,0,${Math.min(.92,d*1.3)})`);
    c.fillStyle=g;c.fillRect(0,0,W,H);
    Object.assign(P,{ink:'#ffffff',acc:'#ffe14d',hl:P.em==='hl'?'rgba(255,225,77,.55)':'#ffe14d',boxInk:'#111111'});
  }else if(L.deco==='paper'){
    c.fillStyle=C.ink;c.globalAlpha=.07;for(let y=150;y<H-60;y+=72)c.fillRect(0,y,W,2);
    c.globalAlpha=.45;c.fillStyle=C.acc;c.fillRect(pad-36,0,3,H);c.globalAlpha=1;
  }else if(L.deco==='grid'){
    c.fillStyle=C.ink;c.globalAlpha=.13;for(let y=30;y<H;y+=60)for(let x=30;x<W;x+=60){c.beginPath();c.arc(x,y,2.6,0,7);c.fill()}c.globalAlpha=1;
  }
  if(L.deco==='frame'){c.strokeStyle=P.acc;c.lineWidth=6;c.strokeRect(52,52,W-104,H-104)}

  // 머리: 계정, 쪽
  const hy=pad+24;
  if(D.handle){
    c.fillStyle=P.acc;c.beginPath();c.arc(pad+24,hy,24,0,7);c.fill();
    c.fillStyle=on(P.acc);c.font='800 24px Pretendard';c.textAlign='center';c.textBaseline='middle';
    c.fillText((D.handle.replace('@','')[0]||'C').toUpperCase(),pad+24,hy+1);
    c.fillStyle=P.ink;c.globalAlpha=.88;c.font='600 28px Pretendard';c.textAlign='left';c.fillText(D.handle,pad+62,hy+1);c.globalAlpha=1;
  }
  c.font='700 24px Pretendard';const pt=`${i+1} / ${N}`,pw=c.measureText(pt).width+36;
  c.fillStyle=P.ink;c.globalAlpha=.1;rr(c,W-pad-pw,hy-22,pw,44,22);c.globalAlpha=.85;
  c.textAlign='center';c.textBaseline='middle';c.fillText(pt,W-pad-pw/2,hy+1);c.globalAlpha=1;

  // 본문 영역
  const top=pad+96,bottom=H-pad-(type==='cover'?110:type==='cta'?250:60);
  const center=type==='quote'||type==='cta'||(type==='cover'&&s.layout==='center');
  const x=center?W/2:pad,maxW=W-pad*2,align=center?'center':'left';
  const numIdx=D.slides.slice(0,i+1).filter(x=>(x.type||'body')==='body'||x.type==='list').length;
  function build(sc){
    const it=[];
    if(s.kicker&&type!=='quote'){
      if(L.deco==='minimal')it.push({f:'kicker',fs:30*sc,h:34*sc,g:30*sc,d:y=>{c.font=`700 ${Math.round(30*sc)}px Pretendard`;c.fillStyle=P.acc;c.textAlign=align;c.textBaseline='top';c.fillText(s.kicker,x,y)}});
      else it.push({f:'kicker',fs:30*sc,h:58*sc,g:34*sc,d:y=>{c.font=`700 ${Math.round(30*sc)}px Pretendard`;const tw=c.measureText(s.kicker).width+44*sc;
        const x0=center?x-tw/2:x;c.fillStyle=P.acc;rr(c,x0,y,tw,58*sc,29*sc);
        c.fillStyle=on(P.acc);c.textAlign='center';c.textBaseline='middle';c.fillText(s.kicker,x0+tw/2,y+30*sc)}});
    }
    if(L.deco==='number'&&(type==='body'||type==='list')&&!s.kicker)
      it.push({h:118*sc,g:18*sc,d:y=>{c.font=`800 ${Math.round(130*sc)}px Pretendard`;c.fillStyle=P.acc;c.textAlign=align;c.textBaseline='top';c.fillText(String(numIdx).padStart(2,'0'),x,y-14*sc)}});
    if(type==='quote')
      it.push({h:110*sc,g:20*sc,d:y=>{c.font=`700 ${Math.round(240*sc)}px "Gowun Batang"`;c.fillStyle=P.acc;c.textAlign='center';c.textBaseline='top';c.fillText('“',x,y-20*sc)}});
    if(L.deco==='bar'&&(type==='cover'||type==='body'||type==='list')&&!s.kicker)
      it.push({h:14,g:40*sc,d:y=>{c.fillStyle=P.acc;c.fillRect(center?x-48:x,y,96,14)}});
    const ts=({cover:108,body:82,list:74,quote:78,cta:86}[type]||82)*k*sc;
    c.font=tFont(D.font,ts);const tl=wrapRich(c,s.title,maxW);const tlh=ts*1.22;
    it.push({f:'title',fs:ts,h:tl.length*tlh,g:0,d:y=>{c.font=tFont(D.font,ts);tl.forEach((l,j)=>drawLine(c,l,x,y+j*tlh,ts,align,P))}});
    if(s.body&&type==='list'){
      const bs=42*k*sc,ms=54*sc,ind=ms+26*sc;c.font=bFont(bs);
      const items=String(s.body).split('\n').filter(l=>l.trim()).map(l=>wrapRich(c,l,maxW-ind));
      const blh=bs*1.5;
      const hs=items.map(ls=>Math.max(ms,ls.length*blh));
      it[it.length-1].g=52*sc;
      it.push({f:'body',fs:bs,h:hs.reduce((a,b)=>a+b,0)+(items.length-1)*30*sc,g:0,d:y=>{
        items.forEach((ls,j)=>{
          const cy=y+ms/2;
          c.fillStyle=P.acc;
          if(L.list==='dot'){c.beginPath();c.arc(pad+12*sc,y+blh/2,9*sc,0,7);c.fill()}
          else{c.beginPath();c.arc(pad+ms/2,cy,ms/2,0,7);c.fill();c.fillStyle=on(P.acc);
            if(L.list==='check'){c.strokeStyle=c.fillStyle;c.lineWidth=6*sc;c.lineCap='round';c.lineJoin='round';c.beginPath();
              c.moveTo(pad+ms*.28,cy);c.lineTo(pad+ms*.44,cy+ms*.16);c.lineTo(pad+ms*.74,cy-ms*.16);c.stroke()}
            else{c.font=`800 ${Math.round(28*sc)}px Pretendard`;c.textAlign='center';c.textBaseline='middle';c.fillText(j+1,pad+ms/2,cy+1)}}
          const ty=y+Math.max(0,(ms-blh)/2)*(ls.length===1?1:0);
          c.font=bFont(bs);ls.forEach((l,q)=>drawLine(c,l,pad+(L.list==='dot'?40*sc:ind),ty+q*blh+bs*.18,bs,'left',P));
          y+=hs[j]+30*sc;
        });
      }});
    }else if(s.body){
      const quoteLike=type==='quote'||type==='cta';
      const bs=(type==='cover'?40:quoteLike?36:42)*k*sc;c.font=bFont(bs);
      const text=type==='quote'?'— '+s.body:s.body;
      const bl=wrapRich(c,text,maxW),blh=bs*1.6;
      it[it.length-1].g=(type==='cover'?32:44)*sc;
      it.push({f:'body',fs:bs,h:bl.length*blh,g:0,d:y=>{c.font=bFont(bs);c.globalAlpha=type==='body'?.9:.78;bl.forEach((l,j)=>drawLine(c,l,x,y+j*blh,bs,align,P));c.globalAlpha=1}});
    }
    return it;
  }
  let sc=1,it=build(1),tot=()=>it.reduce((a,b)=>a+b.h+b.g,0);
  while(tot()>bottom-top&&sc>.55){sc-=.05;it=build(sc)}
  const total=tot(),lay=center&&type!=='cover'?'center':(s.layout||'top');
  let y=lay==='top'?top:lay==='bottom'?bottom-total:top+(bottom-top-total)/2;
  const y0=y;
  for(const t of it){t.d(y);if(hits&&t.f)hits.push({f:t.f,x:pad,y,w:maxW,h:t.h,fs:t.fs});y+=t.h+t.g}
  if(hits){ // 편집 화면에서만 보이는 빈 칸 자리 (저장 이미지에는 안 나옴)
    const ghost=(gx,gy,gw,gh,label)=>{c.save();c.globalAlpha=.55;c.strokeStyle=P.ink;c.lineWidth=3;c.setLineDash([12,10]);
      c.beginPath();if(c.roundRect)c.roundRect(gx,gy,gw,gh,16);else c.rect(gx,gy,gw,gh);c.stroke();
      c.fillStyle=P.ink;c.font='600 30px Pretendard';c.textAlign='center';c.textBaseline='middle';c.fillText(label,gx+gw/2,gy+gh/2+1);c.restore()};
    if(!s.body&&y+30+90<H-pad-40){const fs=(type==='list'?42:type==='cover'?40:42)*k;ghost(pad,y+30,maxW,90,'+ 본문 추가');hits.push({f:'body',x:pad,y:y+30,w:maxW,h:90,fs})}
    if(type==='cover'&&!s.kicker&&y0-84>pad+60){const gw=220;ghost(center?W/2-gw/2:pad,y0-84,gw,60,'+ 머리말');hits.push({f:'kicker',x:pad,y:y0-84,w:maxW,h:60,fs:30})}
  }

  // 아래: 진행 막대, 넘겨보기, 저장 안내
  const by=H-pad+14,seg=(W-pad*2-(N-1)*8)/N;
  for(let j=0;j<N;j++){c.fillStyle=P.ink;c.globalAlpha=j<=i?.9:.18;rr(c,pad+j*(seg+8),by,seg,6,3)}
  c.globalAlpha=1;
  if(type==='cover'&&N>1){
    c.font='700 30px Pretendard';c.fillStyle=P.ink;c.textAlign='right';c.textBaseline='alphabetic';
    c.fillText('밀어서 보기',W-pad-56,by-34);
    c.fillStyle=P.acc;c.beginPath();c.arc(W-pad-20,by-44,20,0,7);c.fill();
    c.strokeStyle=on(P.acc);c.lineWidth=4;c.lineCap='round';c.lineJoin='round';
    c.beginPath();c.moveTo(W-pad-26,by-54);c.lineTo(W-pad-16,by-44);c.lineTo(W-pad-26,by-34);c.stroke();
  }
  if(type==='cta'){
    const iy=H-pad-150,labels=['저장','공유','팔로우'];
    labels.forEach((lb,j)=>{
      const cx=W/2+(j-1)*210;
      c.fillStyle=P.acc;c.beginPath();c.arc(cx,iy,50,0,7);c.fill();
      const fg=on(P.acc);c.strokeStyle=fg;c.fillStyle=fg;c.lineWidth=5;c.lineJoin='round';c.lineCap='round';
      c.beginPath();
      if(j===0){c.moveTo(cx-14,iy-20);c.lineTo(cx+14,iy-20);c.lineTo(cx+14,iy+20);c.lineTo(cx,iy+9);c.lineTo(cx-14,iy+20);c.closePath();c.stroke()}
      else if(j===1){c.moveTo(cx-20,iy-2);c.lineTo(cx+20,iy-18);c.lineTo(cx+6,iy+20);c.lineTo(cx-2,iy+4);c.closePath();c.stroke()}
      else{c.moveTo(cx-16,iy);c.lineTo(cx+16,iy);c.moveTo(cx,iy-16);c.lineTo(cx,iy+16);c.stroke()}
      c.fillStyle=P.ink;c.font='700 28px Pretendard';c.textAlign='center';c.textBaseline='top';c.fillText(lb,cx,iy+66);
    });
  }
}
export const snap=(D,i,q=.7,imgs)=>{const o=document.createElement('canvas');draw(o.getContext('2d'),D,i,null,imgs);return o.toDataURL('image/jpeg',q)};
export const tplCover=t=>{const D=fromTpl(t);D.handle='@my_account';return snap(D,0,.78)};
export const heroImages=()=>{const a={...fromTpl(TPL[0]),handle:'@my_account'},b={...fromTpl(TPL[2]),handle:'@my_account'};
  return [snap(b,0,.8),tplCover(TPL.find(t=>t.id==='pop')),snap(a,1,.8)]};
export const FONTS_READY=()=>Promise.allSettled(['Black Han Sans','Do Hyeon','Gowun Batang'].map(f=>document.fonts.load(`40px "${f}"`))
  .concat(['500','600','700','800'].map(w=>document.fonts.load(`${w} 40px Pretendard`)),[document.fonts.load('700 200px "Gowun Batang"')]));
export {THEMES,DECKS,TPL,PURP,tplColors,W,tFont,bFont,words,wrapRich,draw};
