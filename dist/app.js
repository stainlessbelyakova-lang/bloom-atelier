(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const flowers = [
    {id:'rose', name:'Blush garden rose', price:350, color:'#d5a5a8'},
    {id:'tulip', name:'White tulip', price:280, color:'#f3ede0'},
    {id:'ranunculus', name:'Cream ranunculus', price:320, color:'#e6d3ac'},
    {id:'berry', name:'Raspberry rose', price:380, color:'#a85170'},
    {id:'eucalyptus', name:'Eucalyptus', price:180, color:'#83957a'}
  ];
  const presets = [
    {id:'blush', name:'The Blush', description:'Soft garden roses, white tulips and a touch of green.', counts:{rose:5,tulip:4,ranunculus:0,berry:0,eucalyptus:3}},
    {id:'ivory', name:'Quiet Ivory', description:'A calm palette of white tulips, cream flowers and eucalyptus.', counts:{rose:0,tulip:6,ranunculus:4,berry:0,eucalyptus:3}},
    {id:'berry', name:'Wild Romance', description:'Raspberry roses with blush blooms and a little greenery.', counts:{rose:4,tulip:2,ranunculus:0,berry:5,eucalyptus:3}}
  ];
  const wraps={paper:{name:'Classic kraft paper',price:0},linen:{name:'Linen & ribbon',price:400},gift:{name:'Gift box',price:800}};
  const deliveries={pickup:{name:'Studio collection',price:0},central:{name:'City centre',price:600},outer:{name:'Outer zone',price:1000}};
  const money = n => new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(n/100);
  const fCost = counts => flowers.reduce((sum,f)=>sum+(counts[f.id]||0)*f.price,0);
  const numStems = counts => flowers.reduce((sum,f)=>sum+(counts[f.id]||0),0);
  const dateString = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const tomorrow=()=>{const d=new Date();d.setDate(d.getDate()+1);return dateString(d)};
  const dateLabel = d => new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const key='bloom-atelier-bag-v1';
  let counts={...presets[0].counts},active='blush',title='The Blush';
  let bag=[];
  function cleanCounts(c){return Object.fromEntries(flowers.map(f=>[f.id,Math.max(0,Math.min(30,Number.isInteger(c?.[f.id])?c[f.id]:0))]))}
  function isOrder(b){return b&&typeof b==='object'&&typeof b.id==='string'&&typeof b.title==='string'&&b.title.length<60&&b.counts&&numStems(cleanCounts(b.counts))>=5&&numStems(cleanCounts(b.counts))<=30&&Object.hasOwn(wraps,b.wrap)&&Object.hasOwn(deliveries,b.delivery)&&typeof b.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(b.date)&&!isNaN(new Date(b.date+'T12:00:00'))&&typeof b.note==='string'&&b.note.length<=160}
  try{const parsed=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(parsed))bag=parsed.filter(isOrder).slice(0,100).map(b=>({...b,counts:cleanCounts(b.counts)}))}catch{}
  function element(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el}
  function setStatus(s){$('status').textContent=s}
  function updateBag(){ $('bagCount').textContent=String(bag.length);try{localStorage.setItem(key,JSON.stringify(bag));return true}catch{return false} }
  function applyPreset(p){counts={...p.counts};active=p.id;title=p.name;setStatus('');render();$('builder').scrollIntoView({block:'start',behavior:'smooth'})}
  presets.forEach(p=>{
    const article=element('article','collection-card');const img=element('img');img.src='assets/'+p.id+'.webp';img.alt=p.name+' bouquet';img.width=700;img.height=440;img.loading='lazy';
    const body=element('div','card-body'),heading=element('div','card-title');
    heading.append(element('h3','',p.name),element('strong','',money(fCost(p.counts))));
    const button=element('button','secondary wide','Customise bouquet');button.type='button';button.setAttribute('aria-label','Customise '+p.name);button.addEventListener('click',()=>applyPreset(p));
    body.append(heading,element('p','',p.description),button);article.append(img,body);$('collectionGrid').append(article)
  });
  const controlMap={};
  flowers.forEach(f=>{
    const row=element('div','flower-row'), dot=element('span','flower-dot');dot.style.setProperty('--swatch',f.color);dot.setAttribute('aria-hidden','true');
    const name=element('div','flower-name');name.append(element('strong','',f.name),element('small','',money(f.price)+' / stem'));
    const controls=element('div','counter'),minus=element('button','','−'),output=element('output','','0'),plus=element('button','','+');
    minus.type=plus.type='button';minus.setAttribute('aria-label','Remove '+f.name);plus.setAttribute('aria-label','Add '+f.name);output.setAttribute('aria-label',f.name+' quantity');
    minus.addEventListener('click',()=>change(f.id,-1));plus.addEventListener('click',()=>change(f.id,1));controls.append(minus,output,plus);row.append(dot,name,controls);$('flowerRows').append(row);controlMap[f.id]={minus,output,plus}
  });
  function change(id,d){if((d===1&&numStems(counts)>=30)||(d===-1&&counts[id]===0))return;counts[id]+=d;title='Your custom bouquet';setStatus('');render()}
  function getOrder(){return {id:String(Date.now())+'-'+Math.random().toString(36).slice(2,7),title,counts:{...counts},wrap:$('wrapChoice').value,delivery:$('deliveryMethod').value,date:$('date').value,note:$('giftNote').value.trim()}}
  function total(b){return fCost(b.counts)+wraps[b.wrap].price+deliveries[b.delivery].price}
  function valid(b){return numStems(b.counts)>=5&&numStems(b.counts)<=30&&b.date>=tomorrow()&&$('date').checkValidity()}
  function render(){
    const n=numStems(counts),b=getOrder();flowers.forEach(f=>{let c=controlMap[f.id];c.output.textContent=String(counts[f.id]);c.minus.disabled=!counts[f.id];c.plus.disabled=n>=30});
    $('bouquetTitle').textContent=title;$('stemCount').textContent=n+(n===1?' stem':' stems');
    let preview=counts.berry>=3?'berry':counts.rose>=3?'blush':'ivory';
    $('previewImg').src='assets/'+preview+'.webp';
    $('swatches').replaceChildren();$('stemList').replaceChildren();
    flowers.forEach(f=>{if(!counts[f.id])return;let sw=element('span');sw.style.background=f.color;$('swatches').append(sw);let line=element('div');line.append(element('span','',counts[f.id]+' × '+f.name),element('span','',money(counts[f.id]*f.price)));$('stemList').append(line)});
    if(!n)$('stemList').append(element('span','','Choose flowers to start your arrangement.'));
    $('flowersCost').textContent=money(fCost(counts));$('wrapCost').textContent=money(wraps[b.wrap].price);$('deliveryCost').textContent=money(deliveries[b.delivery].price);$('totalCost').textContent=money(total(b));
    $('addBag').disabled=$('download').disabled=!valid(b);if(n<5)setStatus('Choose at least '+(5-n)+' more stem'+(5-n===1?'':'s')+'.');else if(!valid(b))setStatus('Choose a valid date from tomorrow onward.');
  }
  function download(b){
    const lines=['Bloom Atelier — Bouquet plan',b.title,'',...flowers.filter(f=>b.counts[f.id]).map(f=>b.counts[f.id]+' × '+f.name+' — '+money(b.counts[f.id]*f.price)),'','Wrapping: '+wraps[b.wrap].name+' ('+money(wraps[b.wrap].price)+')','Delivery option: '+deliveries[b.delivery].name+' ('+money(deliveries[b.delivery].price)+')','Date: '+dateLabel(b.date),'Gift note: '+(b.note||'None'),'','Estimated total: '+money(total(b)),'Illustrative order plan only. No payment or delivery has been submitted.'];
    const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'})),a=element('a');a.href=url;a.download='Bloom-Atelier-bouquet.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
  function renderBag(){
    const list=$('bagList');list.replaceChildren();if(!bag.length){list.append(element('p','empty','No saved bouquets yet.'));return}
    bag.forEach(b=>{
      const row=element('article','bag-item'),details=element('div');details.append(element('h3','',b.title),element('p','',numStems(b.counts)+' stems · '+money(total(b))),element('p','',dateLabel(b.date)+' · '+deliveries[b.delivery].name));
      const actions=element('div','bag-actions'),edit=element('button','secondary','Edit'),dl=element('button','secondary','Download'),remove=element('button','secondary','Remove');
      edit.addEventListener('click',()=>{counts={...b.counts};title=b.title;$('wrapChoice').value=b.wrap;$('deliveryMethod').value=b.delivery;$('date').value=b.date>=tomorrow()?b.date:tomorrow();$('giftNote').value=b.note;$('bagDialog').close();setStatus('Editing a copy of the saved bouquet.');render();$('builder').scrollIntoView({block:'start'})});
      dl.addEventListener('click',()=>download(b));remove.addEventListener('click',()=>{bag=bag.filter(o=>o.id!==b.id);updateBag();renderBag()});
      actions.append(edit,dl,remove);row.append(details,actions);list.append(row)
    })
  }
  $('date').min=tomorrow();$('date').value=tomorrow();
  ['wrapChoice','deliveryMethod','date','giftNote'].forEach(id=>$(id).addEventListener('input',()=>{setStatus('');render()}));
  $('addBag').addEventListener('click',()=>{const b=getOrder();if(!valid(b))return;if(bag.length>=100){setStatus('Your bag contains 100 plans. Remove a plan first.');return}bag.unshift(b);const saved=updateBag();setStatus(saved?'Bouquet saved. Open your bag to view it.':'Bouquet added for this session; browser storage is unavailable.')});
  $('download').addEventListener('click',()=>{const b=getOrder();if(valid(b))download(b)});
  $('openBag').addEventListener('click',()=>{renderBag();$('bagDialog').showModal()});
  $('closeBag').addEventListener('click',()=>$('bagDialog').close());$('continueShopping').addEventListener('click',()=>$('bagDialog').close());
  updateBag();render();
})();
