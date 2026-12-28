/* painel da empresa: pedidos, visitas, orçamentos. Tudo o que está aqui é exemplo e nada é enviado. */
{
const P=self.PISC,$=i=>document.getElementById(i),{esc,eur,num,quote,SH,FIN,DECK,EX}=P;
const FASE=[['New','To answer'],['Visit','Visit booked'],['Quote','Quote sent'],['Won','Job won']];
const DIA=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MES=['January','February','March','April','May','June','July','August','September','October','November','December'];
/* agenda: duas semanas a partir da próxima segunda-feira, às 10h e às 15h */
const h0=new Date(),seg=new Date(h0.getFullYear(),h0.getMonth(),h0.getDate()+((8-h0.getDay())%7||7));
const dia=i=>new Date(seg.getFullYear(),seg.getMonth(),seg.getDate()+(i<6?i:i+1)),hora=s=>s%2?'3pm':'10am';
const quando=s=>{const d=dia(s>>1);return`${DIA[d.getDay()]} ${d.getDate()} ${MES[d.getMonth()]}, ${hora(s)}`},curto=s=>{const d=dia(s>>1);return`${DIA[d.getDay()].slice(0,3)} ${d.getDate()}, ${hora(s)}`};
const OBRA=[0,3,8,9,14,19,22];
let fase='',cur=0,salto=0,vaga=null;
const img=l=>l.img||'relvado-s.jpg',valor=l=>{const q=quote(l.s);return l.val??Math.round((q.lo+q.hi)/200)*100},soma=f=>P.leads.filter(f).reduce((t,l)=>t+valor(l),0);
const livres=()=>[...Array(24).keys()].filter(s=>!OBRA.includes(s)&&!P.leads.some(l=>l.v===s));
const nome=l=>/^The .* family$/.test(l.n)?l.n.slice(4,-7)+' family':l.n.split(' ')[0],pisc=l=>`${l.s.shape==='l'?'L-shape':SH[l.s.shape].toLowerCase()}, ${num(l.s.len)} × ${num(l.s.wid)} m`;
const msg=l=>{const q=quote(l.s);
 if(l.st==='Visit')return`Hello ${nome(l)},\n\nThank you for your enquiry. We could visit your garden on ${quando(l.v)}.\n\nWe will bring the design you made: ${pisc(l)}, with an estimate of ${eur(q.lo)} to ${eur(q.hi)}. Could you send us the address?`;
 if(l.st==='Quote')return`Hello ${nome(l)},\n\nHere is the quote for your pool (${pisc(l)}): ${eur(valor(l))}, VAT included. It covers the finishes you chose, ${FIN[l.s.fin][0].toLowerCase()} lining and ${DECK[l.s.deck][0].toLowerCase()} paving.\n\nIf you would like to change any of the sizes, just let us know.`;
 return`Hello ${nome(l)},\n\nThank you for choosing us. We will call you this week to agree a start date.`};
$('dono').innerHTML=`<div class="w"><h1 id="d1"></h1><p id="d2" style="margin-top:6px;font-size:18px"></p><div class="fases" id="fases" role="group" aria-label="Stage of the enquiry"></div><div class="quadro"><div class="lista" id="lista"></div><div class="ficha" id="ficha"></div></div>
<div class="baixo"><div><h2>Visits and builds, next two weeks</h2><div class="agenda" id="agenda"></div></div><div><h2>Next visit</h2><div class="prox" id="prox"></div></div></div></div>`;
function render(){const L=P.leads,nv=L.filter(l=>l.st==='New').length,ab=soma(l=>l.st!=='Won');if(cur>=L.length)cur=0;
 $('bn').textContent=nv;$('bn').hidden=!nv;$('d1').textContent=`${eur(ab)} in open quotes`;$('d2').textContent=`${P.company}. ${nv?(nv===1?'One new enquiry':nv+' new enquiries')+' to answer.':'Every enquiry has been answered.'} Example data.`;
 $('fx1').textContent=nv===1?'You have one enquiry to answer':nv?`You have ${nv} enquiries to answer`:'All answered';$('fx2').textContent=`${eur(ab)} in open quotes, with the visits already in the diary. This is what your company sees every day.`;$('fxv').innerHTML=L.slice(0,4).map(l=>`<img src="${img(l)}" alt="">`).join('');
 $('fases').innerHTML=FASE.map(([k,t])=>{const n=L.filter(l=>l.st===k).length;return`<button type="button" class="${k==='New'&&n?'novo':''}" data-f="${k}" aria-pressed="${fase===k}"><span>${t}</span><b>${n} ${n===1?'enquiry':'enquiries'}</b><span>${eur(soma(l=>l.st===k))}</span></button>`}).join('');
 $('lista').innerHTML=L.map((l,i)=>fase&&l.st!==fase?'':`<button type="button" data-i="${i}" aria-pressed="${i===cur}"><img src="${img(l)}" alt=""><span><b>${esc(l.n)}</b><small>${esc(l.c)}, ${l.d.toLowerCase()}</small></span><em>${eur(valor(l))}<br><span class="est ${l.st}">${l.st}</span></em></button>`).join('')||'<p style="padding:22px">No enquiries at this stage.</p>';
 const l=L[cur],q=quote(l.s);let a='';
 if(l.st==='New'){const v=livres(),o=v.slice(salto,salto+3);if(!o.includes(vaga))vaga=o[0];a=`<p class="rot">First free times for the visit</p><div class="vagas">${o.map(s=>`<button type="button" data-s="${s}" aria-pressed="${s===vaga}">${curto(s)}</button>`).join('')}</div><div class="acoes"><button class="cta" type="button" data-a="visita">Book visit</button><button class="cta of" type="button" data-a="outro">See other days</button></div>`}
 else{a=`<p class="rot">Message ready for the customer</p><blockquote>${esc(msg(l))}</blockquote>`;
  if(l.st==='Visit')a+=`<p class="rot">Final figure after the visit</p><div class="vl"><input type="range" id="val" min="${Math.round(q.lo*.85/100)*100}" max="${Math.round(q.hi*1.25/100)*100}" step="100" value="${valor(l)}" aria-label="Quote value"><b id="valo">${eur(valor(l))}</b></div><button class="cta" type="button" data-a="orc">Send quote</button>`;
  if(l.st==='Quote')a+='<button class="cta" type="button" data-a="ganho">Customer accepted</button>'}
 $('ficha').innerHTML=`<img src="${img(l)}" alt="Pool design by ${esc(l.n)}"><div class="t"><span class="est ${l.st}">${FASE.find(f=>f[0]===l.st)[1]}</span><h3>${esc(l.n)}</h3><dl><dt>Contact</dt><dd>${esc(l.t)}, ${esc(l.c)}</dd><dt>Wants the pool</dt><dd>${esc(l.w)}</dd><dt>Design</dt><dd>${SH[l.s.shape]}, ${num(l.s.len)} × ${num(l.s.wid)} × ${num(l.s.dep)} m</dd><dt>Finishes</dt><dd>${FIN[l.s.fin][0]}, ${DECK[l.s.deck][0].toLowerCase()}</dd><dt>Extras</dt><dd>${l.s.ex.map(e=>EX[e][0]).join(', ')||'No extras'}</dd><dt>${l.val?'Quote':'Estimate they saw'}</dt><dd><b>${l.val?eur(l.val):eur(q.lo)+' to '+eur(q.hi)}</b></dd>${l.v!=null?`<dt>Visit</dt><dd>${quando(l.v)}</dd>`:''}</dl>${a}</div>`;
 $('agenda').innerHTML=[...Array(12).keys()].map(i=>{const d=dia(i);return`<div><small>${DIA[d.getDay()].slice(0,3)} ${d.getDate()}</small>${[i*2,i*2+1].map(s=>{const k=L.findIndex(l=>l.v===s&&l.st==='Visit');return k>=0?`<button type="button" data-i="${k}">${hora(s)} ${esc(nome(L[k]).replace(' family',''))}</button>`:OBRA.includes(s)?`<span class="obra">${hora(s)} Build</span>`:`<span class="livre">${hora(s)} free</span>`}).join('')}</div>`}).join('');
 const p=L.filter(l=>l.st==='Visit').sort((a,b)=>a.v-b.v)[0];$('prox').innerHTML=p?`<img src="${img(p)}" alt=""><div class="t"><h3>${esc(p.n)}</h3><p>${quando(p.v)}, ${esc(p.c)}</p><ul><li>Mark out ${num(p.s.len+2.7)} × ${num(p.s.wid+2.7)} m on the lawn, paving included</li><li>Measure the side access for the digger</li><li>Check the levels and the ground</li>${p.s.ex.length?`<li>Power supply for: ${p.s.ex.map(e=>EX[e][0]).join(', ')}</li>`:''}</ul></div>`:'<div class="t"><p>No visits booked.</p></div>'}
$('dono').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const l=P.leads[cur],D=b.dataset;
 if(D.f){fase=fase===D.f?'':D.f;const i=P.leads.findIndex(x=>!fase||x.st===fase);if(i>=0&&fase&&P.leads[cur].st!==fase)cur=i}
 else if(D.i){cur=+D.i;salto=0;vaga=null;if(fase&&P.leads[cur].st!==fase)fase='';if(innerWidth<901||b.closest('.agenda'))setTimeout(()=>$('ficha').scrollIntoView({behavior:'smooth',block:'nearest'}))}
 else if(D.s)vaga=+D.s;
 else if(D.a){if(D.a==='outro'){salto+=3;if(salto>=livres().length)salto=0;vaga=null}if(D.a==='visita'){l.st='Visit';l.v=vaga;salto=0;vaga=null}if(D.a==='orc'){l.val=+$('val').value;l.st='Quote'}if(D.a==='ganho')l.st='Won';if(D.a!=='outro')fase=''}
 render()});
$('dono').addEventListener('input',e=>{if(e.target.id==='val')$('valo').textContent=eur(+e.target.value)});
let y=0;
function lado(v){P.para();const d=v==='dono',c=document.body.classList;if(d!==c.contains('dono')){if(d)y=scrollY;c.toggle('dono',d);for(const b of document.querySelectorAll('.lados button'))b.setAttribute('aria-pressed',b.dataset.v===v);if(d)render();scrollTo(0,d?0:y);if(!d)P.layout()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-v=site],[data-v=dono],[data-side]');if(b)lado(b.dataset.side||b.dataset.v)});
self.__painel=n=>{if(n){cur=0;fase='';salto=0;vaga=null}render()};self.__lado=lado;
render();
}
