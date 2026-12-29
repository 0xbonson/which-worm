'use strict';
const $=id=>document.getElementById(id);
const page=$('page');
const fmt=n=>n.toLocaleString('en-US');
const names=['Neither','Worm 7 only','Worm 8 only','Both worms'];
const positions=new Map(PAIRS.map(([a,b,l,r])=>[a+' '+b,[l,r]]));
const amounts=new Map(PAIRS.map(([a,b,l,r])=>[a+' '+b,[l.length,r.length]]));
const count=(a,b)=>amounts.get(a+' '+b)||[0,0];
const mask=(a,b,k)=>Number(count(a,b)[0]>=k)+2*Number(count(a,b)[1]>=k);
const support=([a,b,c],k=1)=>mask(a,b,k)&mask(b,c,k);
function paths(k){
  const next=new Map();
  for(const [a,b,l,r] of PAIRS){
    if(Math.max(l.length,r.length)<k)continue;
    if(!next.has(a)) next.set(a,[]);
    next.get(a).push(b);
  }
  const list=[],bins=[0,0,0,0];
  for(const [a,targets] of next)for(const b of targets)for(const c of next.get(b)||[]){
    if(a===c)continue;
    const triplet=[a,b,c];list.push(triplet);bins[support(triplet,k)]++
  }
  return {list,bins};
}
const cases=[['URBR','RICR','SMDDL'],['URBR','RICL','SMDDL'],['URBR','CEPDR','SMDDL']];
const arrow='<span aria-hidden="true">→</span>';
const allPaths=paths(1);
// Reassign only links that were recorded in one specimen. One label per
// directed link, so paths that share a link always get the same label.
function shuffleChart(){
  const bins=[0, 0, 0, 1, 3, 2, 8, 9, 22, 35, 67, 107, 164, 242, 337, 422, 593, 692, 835, 868, 852, 838, 829, 751, 611, 536, 386, 260, 180, 152, 73, 57, 35, 16, 11, 3, 0, 1, 2, 0];
  const bars=bins.map((n,i)=>`<rect x="${50+14*i}" y="${206-n*.16}" width="13" height="${n*.16}" fill="${i===23?'#ae3919':'#29756a'}"><title>${3900+i*10} to ${3909+i*10} paths in ${n} shuffles</title></rect>`).join('');
  return `<figure class="distribution"><svg viewBox="0 0 650 255" role="img" aria-label="Histogram of ten thousand saved shuffles. The observed count of 4,135 is inside the main cluster." width="100%">
  <g fill="#192e2b" font-family="Arial, sans-serif" font-size="19">
  <text x="5" y="21">Shuffles</text><text fill="#9b3315" x="389" y="21">Observed 4,135</text>
  <path d="M50 46H610M50 126H610M50 206H610" stroke="#a7a792" fill="none"/>
  <text x="44" y="53" text-anchor="end">1k</text><text x="44" y="133" text-anchor="end">500</text>
  ${bars}<path d="M379 24V206" stroke="#9b3315" stroke-width="2"/>
  <g text-anchor="middle">${[3900,4000,4100,4200,4300].map((x,i)=>`<text x="${50+140*i}" y="232">${fmt(x)}</text>`).join('')}</g>
  </g></svg><figcaption>Paths found in neither worm. Each bar covers ten possible counts.</figcaption></figure>`
}
function comparison(){
  return `<details id="comparison">
  <summary>Would a label shuffle give a similar result?</summary>
  <div class="study">
  <h3>Same map, shuffled labels</h3>
  <p>Keep every arrow in place. Leave the 1,061 arrows found in both worms alone. For the rest, mix up the labels so that 558 still belong to Worm 7 and 556 to Worm 8. Keep the minimum at one record.</p>
  <p>Will the count of paths found in neither worm stay near 4,135?</p>
  <button class="action" id="shuffle">Shuffle the labels</button>
  <div role="status" id="finding"></div>
  <details><summary>See the result of 10,000 shuffles</summary>
  ${shuffleChart()}
  <p>In the saved experiment, the middle 95% of counts ran from <b>4,019 to 4,196</b>. The observed 4,135 falls inside that range.</p>
  <p>Only 8,208 paths have two arrows that are each unique to one worm. If either arrow is shared, the worm with the other arrow has the whole path. After shuffling, roughly half of those 8,208 paths switch animals.</p>
  <p>This test changes which neurons connect in each animal. It keeps the combined map fixed. The count alone cannot tell us why the two animals differ.</p>
  </details></div></details>`
}
function enableComparison(){
  const button=$('shuffle');
  button.onclick=()=>{
    const labels=new Map(), values=[];
    for(const [a,b,x,y] of PAIRS){
      if(Boolean(x.length)===Boolean(y.length))continue;
      labels.set(a+' '+b,values.length);
      values.push(Boolean(x.length))
    }
    for(let i=values.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [values[i],values[j]]=[values[j],values[i]]
    }
    let mixed=0;
    for(const [a,b,c] of allPaths.list){
      const u=labels.get(a+' '+b),v=labels.get(b+' '+c);
      if(u!==undefined&&v!==undefined&&values[u]!==values[v])mixed++
    }
    $('finding').innerHTML=`<p><b>${fmt(mixed)}</b> after this shuffle. The original count is <b>${fmt(allPaths.bins[0])}</b>. The combined map still has ${fmt(allPaths.list.length)} merged paths.</p>`;
    button.textContent='Shuffle again'
  }
}

let stage='home',round=0,choices=[],deck=[],explorer,back,minimum=1,selected;
function paint(html,surface){
  stage=surface;page.className=surface;page.innerHTML=(surface==='cover'?'':'<h1 class="sr">Which Worm?</h1>')+html;
  page.focus({preventScroll:true});window.scrollTo(0,0);
  $('explore').textContent=stage==='lab'?(deck.length?'Back to puzzle':'Back to start'):'Path explorer'
}
function cover(){
  paint(`<h1>Which <em>Worm?</em></h1>
  <p>You can trace a path on the combined brain map.<br> Can you find it in either worm?</p>
  <figure><canvas id="dish" role="img" aria-label="Drawings of two adult C. elegans facing each other."></canvas>
  <figcaption><span class="w7">Worm 7</span><span class="w8">Worm 8</span></figcaption></figure>
  <button id="begin" class="action">Inspect the path ${arrow}</button>
  <footer><i>C. elegans</i> brain maps from Witvliet et al., <i>Nature</i> (2021)</footer>`,'cover');
  drawPlate($('dish'));$('begin').onclick=begin
}
function begin(){round=0;choices=[];deck=cases.slice();puzzle(false)}
const conclusion=['The first arrow belongs to worm 7. The second belongs to worm 8. Stacking the maps joined them.','Changing RICR to RICL changes the answer. Now each worm has both arrows.','Worm 7 has more records for the first step, but none for the second. One record is enough for worm 8 to finish the path.'];
function line(path,who,k=1){
  const [a,b,c]=path;
  function step(u,v){
    const pair=count(u,v);
    const n=who===-1?Math.max(...pair):pair[who];
    const ok=n>=k;
    const label=who===-1?'':!n?'No records':n===1?'1 record':n+' records';
    return `<div class="step ${ok?'':'off'}"><b>${label}</b><span class="sr">${ok?' connects to ':' gap to '}</span><i></i></div>`
  }
  const cell=s=>`<div class="cell"><svg viewBox="0 0 80 60" aria-hidden="true">
    <g stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"><path d="M4 32L12 28L28 31M2 19L14 29L8 40L1 42M21 29L19 16L12 11M40 25L45 12L57 5M45 13L42 4M37 38L26 47L14 48M26 47L23 57M43 36L51 50L61 55M51 50L53 57M51 30Q64 25 78 30"/></g>
    <path d="M17 28Q28 29 36 21L45 12Q42 28 66 28Q44 31 51 49Q40 35 26 47Q34 33 17 28" fill="currentColor"/><circle cx="40" cy="30" r="6" fill="var(--paper)"/><circle cx="41" cy="29" r="3" fill="currentColor"/></svg><strong>${s}</strong></div>`;
  const lab=['Worm 7','Worm 8'][who]||'Merged';
  return `<div class="map ${['green','pink'][who]||'pooled'}"><div class="tag">${lab}</div><div class="chain">${cell(a)}${step(a,b)}${cell(b)}${step(b,c)}${cell(c)}</div></div>`
}
function maps(p,k){return '<div class="maps">'+line(p,0,k)+line(p,1,k)+'</div>'}
function puzzle(split,answer=null){
  const path=deck[round],done=answer!==null,key=support(path),last=round===deck.length-1;
  const title=split?'Which worm has both arrows?':'Can you trust this path?';
  const prompt=!split?'Each name stands for a neuron. Each arrow marks a recorded connection. Do they come from the same worm?':
    round===1&&deck.length===3?'One letter changed. The middle neuron is now RICL, the left partner of RICR. Read each row again.':
    'Read across each row. An arrow needs at least one recorded synapse. Which row has no gaps?';
  const buttons=[1,2,3,0].map(i=>`<button data-pick="${i}">${names[i]}</button>`).join('');
  const correct=answer===key;
  const feedback=deck.length===3?conclusion[round]:explain(path,1);
  paint(`<section class="activity">
  <small class="eyebrow">Path ${round+1} of ${deck.length}</small>
  <h2>${title}</h2><p class="lead">${prompt}</p>
  <div class="board ${!split?'stacked':done?'still':'apart'}">
    ${split?maps(path,1):line(path,-1)}
  </div>
  ${!split?`<button class="action" id="split">Separate the maps ${arrow}</button>`:
    done?`<div class="reply" role="status"><div><h3>${correct?'Correct. ': 'Answer: '}${names[key]}.</h3><p>${feedback}</p></div><button class="action" id="next">${last?'See results':round===0&&deck.length===3?'Change one letter':'Next path'} ${arrow}</button></div>`:
    `<div class="answers" role="group" aria-label="Choose the map with both arrows">${buttons}</div>`}
  </section>`,'play');
  if(!split){$('split').onclick=()=>puzzle(true);return}
  if(done){$('next').onclick=()=>{if(last)summary();else{round++;puzzle(true)}};return}
  page.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{
    const pick=+btn.dataset.pick;choices.push(pick);puzzle(true,pick)
  })
}
function explain(p,k){
  const key=support(p,k);
  if(!mask(p[0],p[1],k)||!mask(p[1],p[2],k))return 'This path drops out of the merged map. At least one step falls below the minimum in both worms.';
  if(!key)return 'The first arrow is in one worm and the second is in the other. Neither has both.';
  if(key===3)return 'Both rows have two links that meet the minimum.';
  return 'Only worm '+(key===1?7:8)+' has enough records on both steps.'
}
function summary(){
  const score=choices.filter((v,i)=>support(deck[i])===v).length;
  const {list,bins}=allPaths;
  paint(`<section class="activity summary"><small class="eyebrow">${score ? score+' of '+deck.length+' correct' : 'No correct answers yet'}</small>
  <h2>How often does this happen?</h2>
  <p class="lead">At one record per arrow, <strong>${fmt(bins[0])} of ${fmt(list.length)}</strong> paths in the merged map never appear whole in either worm. That’s ${(bins[0]*100/list.length).toFixed(2)}% in this two-worm comparison.</p>
  <div class="reviews">${deck.map((p,i)=>`<div><span>${p.join(' → ')}</span><span>${choices[i]===support(p)?'✓ Correct':'Chose '+names[choices[i]]}</span><b>${names[support(p)]}</b></div>`).join('')}</div>
  <p class="lead">Before you cite a path, check that one animal has every step. A gap in a map does not prove a connection is biologically impossible.</p>
  <div class="row"><button class="action" id="lab">Explore all paths ${arrow}</button><button class="bare" id="again">Try four new paths</button></div>
  <button id="bonus" class="bonus">Bonus puzzle: Is a stricter rule safer?</button>
  ${comparison()}</section>`,'play');
  enableComparison();
  $('lab').onclick=()=>openLab();
  $('bonus').onclick=()=>openLab(true);
  $('again').onclick=()=>{
    const pick=a=>a[Math.floor(Math.random()*a.length)];
    const fresh=list.filter(p=>!deck.some(d=>p.join()===d.join()));
    deck=names.map((_,key)=>pick(fresh.filter(p=>support(p)===key)));
    for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    choices=[];round=0;puzzle(true)
  }
}
function openLab(bonus=false){
  if(stage==='lab'){back();return}
  const wasSplit=!$('split');
  back=stage==='cover'?cover:page.querySelector('.summary')?summary:()=>{
    puzzle(wasSplit,choices[round]??null)
  };
  minimum=bonus?5:1;
  selected=bonus?['ADAR','RIMR','SAAVR']:(deck[round]||cases[0]).slice();
  lab(bonus)
}
function lab(bonus){
  explorer=paths(minimum);
  paint(`<section class="activity lab-inner">
  <small class="eyebrow">Path explorer</small>
  <h2>${bonus?'Is a stricter rule safer?':'Trace your own path'}</h2>
  <p class="lead">${bonus?'At five records, both worms have the path. Predict what happens at six, then move the slider.':'Pick three neurons or draw a random path. Raise the minimum to see which arrows disappear.'}</p>
  <div class="pickers">${['From','Via','To'].map((l,i)=>`<label>${l}<select id="cell${i}"></select></label>`).join('')}
  <button id="random" class="second">Random path</button></div>
  <div id="selected"></div>
  <div class="limits"><label for="min">Minimum records per arrow <b id="k">${minimum}</b></label>
  <input id="min" type="range" min="1" max="6" step="1" value="${minimum}"><button id="csv" class="bare">Download paths ↓</button></div>
  <div id="figures" aria-live="polite"></div>
  <p class="fine">The minimum applies to each worm separately. The menus keep all original paths available. Random draws and the CSV use only paths left at this minimum.</p>
  <details id="evidence"><summary>Check the source entries</summary><div id="entries"></div>
  <p>Numbers are positions in each original JSON list, starting at 1. Open the <a href="https://github.com/dwitvliet/nature2021/tree/0646af9d25896ae660f97d462eab2d67282f5625/data/synapses" target="_blank" rel="noopener noreferrer">two synapse files</a> and check the sender (pre) and targets (post). One entry may have multiple targets. Positions stay fixed when you change the minimum.</p></details>
  </section>`,'lab');
  function freePlay(){
    if(!bonus)return;
    bonus=false;
    page.querySelector('h2').textContent='Trace your own path';
    page.querySelector('.lead').textContent='Pick three neurons or draw a random path. Raise the minimum to see which arrows disappear.'
  }
  [0,1,2].forEach(i=>$('cell'+i).onchange=e=>{freePlay();selected[i]=e.target.value;choose()});
  $('random').onclick=()=>{freePlay();selected=explorer.list[Math.floor(Math.random()*explorer.list.length)].slice();choose()};
  $('min').oninput=e=>{
    minimum=+e.target.value;explorer=paths(minimum);$('k').textContent=minimum;
    if(bonus)page.querySelector('.lead').textContent=minimum===6?
      'The two links with five records each have vanished. The merged map still shows a path by joining the two remaining arrows.':
      'At five records, both worms have the path. Predict what happens at six, then move the slider.';
    stats();drawSelected()
  };
  $('csv').onclick=download;stats();choose()
}
function stats(){
  const {list,bins}=explorer;
  $('figures').innerHTML=`<p><b>${fmt(bins[0])}</b> of ${fmt(list.length)} merged paths appear in neither worm (${(100*bins[0]/list.length).toFixed(2)}%).</p>
  <div class="bar">${bins.map(x=>`<i style="width:${100*x/list.length}%"></i>`).join('')}</div>
  <div class="key">${bins.map((x,i)=>`<span>${names[i]} <b>${fmt(x)}</b></span>`).join('')}</div>`
}
function choose(){
  let subset=allPaths.list;
  for(let i=0;i<3;i++){
    const values=Array.from(new Set(subset.map(row=>row[i]))).sort();
    const sel=$('cell'+i);
    sel.replaceChildren(...values.map(v=>new Option(v,v)));
    if(!values.includes(selected[i])) selected[i]=values[0];
    sel.value=selected[i];subset=subset.filter(row=>row[i]===selected[i]);
  }
  drawSelected()
}
function drawSelected(){
  $('selected').innerHTML=maps(selected,minimum)+`<p role="status">${explain(selected,minimum)}</p>`;
  const [a,b,c]=selected;
  $('entries').innerHTML=[[a,b],[b,c]].map(([u,v])=>{
    const pair=positions.get(u+' '+v);
    return `<h3>${u} → ${v}</h3>`+pair.map((ids,i)=>`<div><b>Worm ${7+i}</b> &nbsp; ${ids.join(', ')||'None'}</div>`).join('')
  }).join('')
}
function download(){
  let text='from,via,to,minimum,worm7_first,worm7_second,worm8_first,worm8_second,whole_path_in\r\n';
  for(const p of explorer.list){
    const [a,b,c]=p,[u,v]=count(a,b),[x,y]=count(b,c);
    text+=[a,b,c,minimum,u,x,v,y,names[support(p,minimum)]].join(',')+'\r\n'
  }
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));
  link.download='worm-paths-min-'+minimum+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}
$('home').onclick=()=>{deck=[];choices=[];round=0;cover()};
$('explore').onclick=()=>openLab();
function showDialog(dialog){
  dialog.showModal();
  dialog.scrollTop=0
}
$('notes').onclick=()=>showDialog(document.querySelector('dialog'));
$('refs').onclick=$('sources').onclick=()=>showDialog($('references'));
cover()
