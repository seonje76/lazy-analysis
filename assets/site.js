'use strict';
(() => {
const $ = id => document.getElementById(id);
const many = sel => Array.from(document.querySelectorAll(sel));
const vals = JSON.parse($('vals').textContent);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
function group(key, callback) {
  const list=many('[data-'+key+']');
  list.forEach(b => b.addEventListener('click',()=>{
    list.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
    callback(b.dataset[key], b);
  }));
}
function slide(el){
  if(!reduced.matches && el.animate) el.animate([{opacity:.46,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'ease-out'});
}
function closeMenu(){
  $('nav').classList.remove('open');
  $('menu').setAttribute('aria-expanded','false');
}
$('menu').addEventListener('click',()=>{
  $('menu').setAttribute('aria-expanded',String($('nav').classList.toggle('open')));
});
$('nav').addEventListener('click',closeMenu);
document.addEventListener('click',e=>{if(!e.target.closest('#menu,#nav')) closeMenu()});
group('mode',mode=>{
  const day=mode==='am';
  document.body.classList.toggle('day',day);
  document.querySelector('meta[name="theme-color"]').content=day?'#ffebbe':'#111C43';
  $('word').innerText=day?'아침에':'저녁에';
  $('personal').innerText=day?'저녁엔 귀찮았던 일이 아침엔 왜 한결 쉬울까?':'아침엔 바로 씻는데, 왜 저녁에 집에 오면 귀찮을까?';
  if(scrollY > 40) $('home').scrollIntoView();
});
group('pick',(k)=>{
  const results=[
    '두 시간대에 모두 응답한 134명 중 <b>56명(41.8%)</b>은 아침에 시작하기가 더 어려웠다.',
    '두 시간대에 모두 응답한 134명 중 <b>60명(44.8%)</b>은 저녁에 시작하기가 더 어려웠다.',
    '두 시간대에 모두 응답한 134명 중 <b>18명(13.4%)</b>은 아침과 저녁의 평균 점수가 정확히 같았다.'
  ];
  $('answer-text').innerHTML=results[k];
  const parent=$('answer-text').parentElement;
  parent.hidden=false;
  slide(parent);
});
const periodText=$('period-note').innerHTML;
const origBars=$('periods').innerHTML;
group('period',v=>{
 const split=v==='fatigue';
 $('timelegend').innerHTML=split ? '<span>피로하지 않음</span><span>피로함</span>' : '<span>전체 응답</span>';
 $('timelegend').classList.toggle('split',split);
 const bars=vals.period2.map(([period,a,b,n1,n2])=>{
   const bar=(score,kind,count)=>'<div class="vg" style="--height:'+(score*20)+'%" title="'+kind+' '+count+'건" aria-label="'+kind+' '+count+'건 평균 '+Number(score).toFixed(2)+'점"><b>'+Number(score).toFixed(2)+'</b></div>';
   return '<div class="pg">'+bar(a,'피로하지 않음',n1)+bar(b,'피로함',n2)+'<div class="pg-label">'+period+'<small>'+n1+'건 · '+n2+'건</small></div></div>';
 }).join('');
 $('periods').innerHTML=split?bars:origBars;
 $('period-note').innerHTML=split?'<p>아침과 오후, 저녁 모두 <b>피곤하다고 답했을 때 0.36~0.38점 높았다.</b> 피곤할 때만 보면 아침과 저녁은 0.01점 차이였다.</p><small>건수는 피로하지 않음 · 피로함 순이다. 새벽은 피곤하다고 답한 기록이 6건뿐이라 제외했다.</small>':periodText;
 slide($('periods'));
});
const testText=$('test-note').innerHTML;
group('test',key=>{
  many('.ci-row').forEach((el,i)=>{
    const row=vals[key][i];
    el.querySelector('.ci-name small').textContent=row[1]+'명';
    const range=el.querySelector('.range');
    range.style.setProperty('--l',((Number(row[5])+.25)/.75*100)+'%');
    range.style.setProperty('--r',((Number(row[6])+.25)/.75*100)+'%');
    range.querySelector('b').textContent='+'+Number(row[4]).toFixed(3);
    const hint='95% 신뢰구간 '+Number(row[5]).toFixed(3)+'점 ~ '+Number(row[6]).toFixed(3)+'점';
    range.title=hint;
    range.setAttribute('aria-label','평균 차이 '+Number(row[4]).toFixed(3)+'점, '+hint);
    el.querySelector('.pv').textContent=Number(row[8]).toFixed(4);
  });
  $('test-note').innerHTML=key==='base'?testText:'<p>피로에 따른 차이는 <b>0.210점</b>으로 비슷했지만 비교 대상이 114명으로 줄고 보정 p값이 <b>0.0797</b>로 바뀌었다. 이번에는 0.05보다 커서 귀무가설을 기각할 수 없었다.</p><small>직전 응답이 없는 첫 기록과 직전 응답에서 60분이 넘게 지난 기록만 사용했다.</small>';
  slide(document.querySelector('.intervals'));
});
function energy(){
 const [level,avg,n]=vals.energy[Number($('energy').value)-1];
 $('energy-val').textContent=level+'점';
 $('energy-avg').textContent=Number(avg).toFixed(2)+'점';
 $('energy-n').textContent=n+'건';
 $('energy').setAttribute('aria-valuetext','활력 '+level+'점, 시작의 어려움 평균 '+Number(avg).toFixed(2)+'점, 응답 '+n+'건');
}
$('energy').addEventListener('input',energy);energy();
const modelText=$('model-note').innerHTML;
const modelGuide=$('model-guide').textContent;
group('model',type=>{
 const all=type==='full';
 $('full-bars').hidden=!all;
 $('drop-bars').hidden=all;
 $('model-title').textContent=all?'예측 방법별 평균절대오차':'항목을 빼고 다시 계산한 오차 변화';
 $('model-guide').textContent=all?modelGuide:'전체 선형회귀에서 해당 항목을 뺐을 때 MAE가 얼마나 달라졌는지 나타낸다. 양수이면 오차가 늘어났다.';
 $('model-note').innerHTML=all?modelText:'<p><b>목적의식</b>을 빼니 오차가 0.0205점, <b>부정적 감정</b>을 빼니 0.0198점 늘었다. 시각을 뺐을 때는 0.0015점 줄었다. 다른 항목이 서로를 대신할 수도 있어서 이 순서로 원인을 정할 수는 없다.</p>';
 slide($(all?'full-bars':'drop-bars'));
});
const codeDetails=many('.source');
function showCodeStatus(){
 $('allcode').querySelector('span').textContent=codeDetails.every(el=>el.open)?'모든 코드 접기':'모든 코드 펼치기';
}
$('allcode').addEventListener('click',()=>{
 const next=!codeDetails.every(el=>el.open);
 codeDetails.forEach(el=>el.open=next);
 showCodeStatus();
});
codeDetails.forEach(el=>el.addEventListener('toggle',showCodeStatus));
many('.copy').forEach(btn=>btn.addEventListener('click',async()=>{
 const code=btn.nextElementSibling.querySelector('code');
 try{await navigator.clipboard.writeText(code.textContent);btn.textContent='복사 완료'}
 catch(err){
   const sel=window.getSelection();let range=document.createRange();range.selectNodeContents(code);sel.removeAllRanges();sel.addRange(range);
   let success=false;
   try{success=document.execCommand('copy')}catch(_){}
   btn.textContent=success?'복사 완료':'선택한 코드 복사';
 }
 setTimeout(()=>btn.textContent='복사',1700);
}));
const notebookSections=many('.nbcontent section');
const tocLinks=many('#toc a'),navLinks=many('#nav a');
const mainSections=many('section[data-nav]');
const narrow=matchMedia('(max-width:940px)');
$('toc').open=!narrow.matches;
narrow.addEventListener('change',e=>{ $('toc').open=!e.matches;closeMenu() });
$('toc').addEventListener('click',e=>{if(narrow.matches && e.target.closest('a'))$('toc').open=false});
let queued=false, notes=false, prevY=0, prevHash='#home', returning=false;
function progress(){
 let ratio=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
 $('progress').style.transform='scaleX('+Math.min(1,Math.max(0,ratio))+')';
 const sections=notes?notebookSections:mainSections;
 let name='';
 for(const section of sections) if(section.getBoundingClientRect().top<Math.min(250,innerHeight*.32))name=notes?section.id:section.dataset.nav;
 if(ratio>.995)name=notes?'note-refs':'conclusion';
 (notes?tocLinks:navLinks).forEach(link=>{
  if(link.hash==='#'+name){if(!link.hasAttribute('aria-current')) link.setAttribute('aria-current','location')}
  else link.removeAttribute('aria-current');
 });
 queued=false;
}
function onscroll(){if(!queued)requestAnimationFrame(progress);queued=true}
window.addEventListener('scroll',onscroll,{passive:true});window.addEventListener('resize',onscroll);
function route(initial=false){
 const hash=location.hash.slice(1);
 const nb=hash==='note'||hash.startsWith('note-');
 if(nb&&!notes&&!initial){prevY=scrollY;prevHash=new URL(window._lastSeen||location.origin+location.pathname).hash||'#home'}
 const changed=notes!==nb;
 notes=nb;
 $('header').hidden=notes;$('story').hidden=notes;$('foot').hidden=notes;$('notebook').hidden=!notes;
 document.querySelector('.skip').href=notes?'#note':'#intro';
 document.body.classList.toggle('notes',notes);
 document.title=notes?'분석 노트북 · 귀차니즘은 저녁에 더 심해질까?':'귀차니즘은 저녁에 더 심해질까? · AI 데이터 분석 및 실습';
 if(!notes)window._lastSeen=location.href;
 if(changed||initial||returning){
   const y=returning?prevY:0;
   const restore=returning;returning=false;
   const jump=()=>{
     if(restore) window.scrollTo({top:y,behavior:'instant'});
     else if(hash && $(hash)) $(hash).scrollIntoView({block:'start',behavior:'instant'});
     else if(changed) window.scrollTo({top:0,behavior:'instant'});
     progress();
   };
   jump();
   if(initial&&hash)document.fonts.ready.then(jump);
   if(changed&&!initial){
     const target=nb?$('notebook').querySelector('h1'):$('story');
     target.tabIndex=-1;target.focus({preventScroll:true});
   }
 }
 progress();
}
$('exit').addEventListener('click',e=>{
 e.preventDefault();returning=true;history.replaceState(null,'',prevHash);route();
});
window.addEventListener('hashchange',()=>route());
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(notes)$('exit').click();else closeMenu()}
});
route(true);
})();
