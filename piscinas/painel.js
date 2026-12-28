/* painel da empresa: pedidos, visitas, orçamentos. Tudo o que está aqui é exemplo e nada é enviado. */
{
const P=self.PISC,$=i=>document.getElementById(i),{esc,eur,num,quote,SH,FIN,DECK,EX}=P;
const FASE=[['Novo','Por responder'],['Visita','Visita marcada'],['Orçamento','Orçamento enviado'],['Ganho','Obra ganha']];
const DIA=['domingo','segunda','terça','quarta','quinta','sexta','sábado'],MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
/* agenda: duas semanas a partir da próxima segunda-feira, às 10h e às 15h */
const h0=new Date(),seg=new Date(h0.getFullYear(),h0.getMonth(),h0.getDate()+((8-h0.getDay())%7||7));
const dia=i=>new Date(seg.getFullYear(),seg.getMonth(),seg.getDate()+(i<6?i:i+1)),hora=s=>s%2?15:10;
const quando=s=>{const d=dia(s>>1);return`${DIA[d.getDay()]}, ${d.getDate()} de ${MES[d.getMonth()]}, às ${hora(s)}h`},curto=s=>{const d=dia(s>>1);return`${DIA[d.getDay()].slice(0,3)} ${d.getDate()}, ${hora(s)}h`};
const OBRA=[0,3,8,9,14,19,22];
let fase='',cur=0,salto=0,vaga=null;
const img=l=>l.img||'relvado-s.jpg',valor=l=>{const q=quote(l.s);return l.val??Math.round((q.lo+q.hi)/200)*100},soma=f=>P.leads.filter(f).reduce((t,l)=>t+valor(l),0);
const livres=()=>[...Array(24).keys()].filter(s=>!OBRA.includes(s)&&!P.leads.some(l=>l.v===s));
const nome=l=>/^Família/.test(l.n)?l.n:l.n.split(' ')[0],pisc=l=>`${l.s.shape==='l'?'em L':SH[l.s.shape].toLowerCase()}, ${num(l.s.len)} × ${num(l.s.wid)} m`;
const msg=l=>{const q=quote(l.s);
 if(l.st==='Visita')return`Olá, ${nome(l)}.\n\nObrigado pelo seu pedido. Podemos visitar o seu jardim na ${quando(l.v)}.\n\nLevamos o desenho que fez: ${pisc(l)}, com uma estimativa de ${eur(q.lo)} a ${eur(q.hi)}. Pode enviar-nos a morada?`.replace('na sábado','no sábado');
 if(l.st==='Orçamento')return`Olá, ${nome(l)}.\n\nSegue o orçamento da sua piscina (${pisc(l)}): ${eur(valor(l))}, com IVA. Inclui os acabamentos que escolheu, ${FIN[l.s.fin][0].toLowerCase()} e ${DECK[l.s.deck][0].toLowerCase()}.\n\nSe quiser ajustar alguma medida, basta dizer.`;
 return`Olá, ${nome(l)}.\n\nMuito obrigado pela confiança. Ligamos esta semana para combinar a data de início da obra.`};
$('dono').innerHTML=`<div class="w"><h1 id="d1"></h1><p id="d2" style="margin-top:6px;font-size:18px"></p><div class="fases" id="fases" role="group" aria-label="Fase do pedido"></div><div class="quadro"><div class="lista" id="lista"></div><div class="ficha" id="ficha"></div></div>
<div class="baixo"><div><h2>Visitas e obras, próximas duas semanas</h2><div class="agenda" id="agenda"></div></div><div><h2>Próxima visita</h2><div class="prox" id="prox"></div></div></div></div>`;
function render(){const L=P.leads,nv=L.filter(l=>l.st==='Novo').length,ab=soma(l=>l.st!=='Ganho');if(cur>=L.length)cur=0;
 $('bn').textContent=nv;$('bn').hidden=!nv;$('d1').textContent=`${eur(ab)} em orçamentos por fechar`;$('d2').textContent=`${P.company}. ${nv?(nv===1?'Um pedido novo':nv+' pedidos novos')+' por responder.':'Todos os pedidos têm resposta.'} Dados de exemplo.`;
 $('fx1').textContent=nv===1?'Tem um pedido por responder':nv?`Tem ${nv} pedidos por responder`:'Tudo respondido';$('fx2').textContent=`${eur(ab)} em orçamentos por fechar, com as visitas já na agenda. É isto que a sua empresa vê todos os dias.`;$('fxv').innerHTML=L.slice(0,4).map(l=>`<img src="${img(l)}" alt="">`).join('');
 $('fases').innerHTML=FASE.map(([k,t])=>{const n=L.filter(l=>l.st===k).length;return`<button type="button" class="${k==='Novo'&&n?'novo':''}" data-f="${k}" aria-pressed="${fase===k}"><span>${t}</span><b>${n} ${n===1?'pedido':'pedidos'}</b><span>${eur(soma(l=>l.st===k))}</span></button>`}).join('');
 $('lista').innerHTML=L.map((l,i)=>fase&&l.st!==fase?'':`<button type="button" data-i="${i}" aria-pressed="${i===cur}"><img src="${img(l)}" alt=""><span><b>${esc(l.n)}</b><small>${esc(l.c)}, ${l.d.toLowerCase()}</small></span><em>${eur(valor(l))}<br><span class="est ${l.st}">${l.st}</span></em></button>`).join('')||'<p style="padding:22px">Sem pedidos nesta fase.</p>';
 const l=L[cur],q=quote(l.s);let a='';
 if(l.st==='Novo'){const v=livres(),o=v.slice(salto,salto+3);if(!o.includes(vaga))vaga=o[0];a=`<p class="rot">Primeiras horas livres para a visita</p><div class="vagas">${o.map(s=>`<button type="button" data-s="${s}" aria-pressed="${s===vaga}">${curto(s)}</button>`).join('')}</div><div class="acoes"><button class="cta" type="button" data-a="visita">Marcar visita</button><button class="cta of" type="button" data-a="outro">Ver outros dias</button></div>`}
 else{a=`<p class="rot">Mensagem pronta para o cliente</p><blockquote>${esc(msg(l))}</blockquote>`;
  if(l.st==='Visita')a+=`<p class="rot">Valor final depois da visita</p><div class="vl"><input type="range" id="val" min="${Math.round(q.lo*.85/100)*100}" max="${Math.round(q.hi*1.25/100)*100}" step="100" value="${valor(l)}" aria-label="Valor do orçamento"><b id="valo">${eur(valor(l))}</b></div><button class="cta" type="button" data-a="orc">Enviar orçamento</button>`;
  if(l.st==='Orçamento')a+='<button class="cta" type="button" data-a="ganho">Cliente aceitou</button>'}
 $('ficha').innerHTML=`<img src="${img(l)}" alt="Desenho da piscina de ${esc(l.n)}"><div class="t"><span class="est ${l.st}">${FASE.find(f=>f[0]===l.st)[1]}</span><h3>${esc(l.n)}</h3><dl><dt>Contacto</dt><dd>${esc(l.t)}, ${esc(l.c)}</dd><dt>Quer a piscina</dt><dd>${esc(l.w)}</dd><dt>Desenho</dt><dd>${SH[l.s.shape]}, ${num(l.s.len)} × ${num(l.s.wid)} × ${num(l.s.dep)} m</dd><dt>Acabamentos</dt><dd>${FIN[l.s.fin][0]}, ${DECK[l.s.deck][0].toLowerCase()}</dd><dt>Extras</dt><dd>${l.s.ex.map(e=>EX[e][0]).join(', ')||'Sem extras'}</dd><dt>${l.val?'Orçamento':'Estimativa que viu'}</dt><dd><b>${l.val?eur(l.val):eur(q.lo)+' a '+eur(q.hi)}</b></dd>${l.v!=null?`<dt>Visita</dt><dd>${quando(l.v)}</dd>`:''}</dl>${a}</div>`;
 $('agenda').innerHTML=[...Array(12).keys()].map(i=>{const d=dia(i);return`<div><small>${DIA[d.getDay()].slice(0,3)} ${d.getDate()}</small>${[i*2,i*2+1].map(s=>{const k=L.findIndex(l=>l.v===s&&l.st==='Visita');return k>=0?`<button type="button" data-i="${k}">${hora(s)}h ${esc(nome(L[k]).replace('Família ',''))}</button>`:OBRA.includes(s)?`<span class="obra">${hora(s)}h Obra</span>`:`<span class="livre">${hora(s)}h livre</span>`}).join('')}</div>`}).join('');
 const p=L.filter(l=>l.st==='Visita').sort((a,b)=>a.v-b.v)[0];$('prox').innerHTML=p?`<img src="${img(p)}" alt=""><div class="t"><h3>${esc(p.n)}</h3><p>${quando(p.v)}, ${esc(p.c)}</p><ul><li>Marcar no terreno ${num(p.s.len+2.7)} × ${num(p.s.wid+2.7)} m, com o pavimento à volta</li><li>Medir a largura do acesso para a máquina</li><li>Ver o desnível e o tipo de solo</li>${p.s.ex.length?`<li>Quadro elétrico para ${p.s.ex.map(e=>EX[e][0].toLowerCase()).join(' e ')}</li>`:''}</ul></div>`:'<div class="t"><p>Sem visitas marcadas.</p></div>'}
$('dono').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const l=P.leads[cur],D=b.dataset;
 if(D.f){fase=fase===D.f?'':D.f;const i=P.leads.findIndex(x=>!fase||x.st===fase);if(i>=0&&fase&&P.leads[cur].st!==fase)cur=i}
 else if(D.i){cur=+D.i;salto=0;vaga=null;if(fase&&P.leads[cur].st!==fase)fase='';if(innerWidth<901||b.closest('.agenda'))setTimeout(()=>$('ficha').scrollIntoView({behavior:'smooth',block:'nearest'}))}
 else if(D.s)vaga=+D.s;
 else if(D.a){if(D.a==='outro'){salto+=3;if(salto>=livres().length)salto=0;vaga=null}if(D.a==='visita'){l.st='Visita';l.v=vaga;salto=0;vaga=null}if(D.a==='orc'){l.val=+$('val').value;l.st='Orçamento'}if(D.a==='ganho')l.st='Ganho';if(D.a!=='outro')fase=''}
 render()});
$('dono').addEventListener('input',e=>{if(e.target.id==='val')$('valo').textContent=eur(+e.target.value)});
let y=0;
function lado(v){P.para();const d=v==='dono',c=document.body.classList;if(d!==c.contains('dono')){if(d)y=scrollY;c.toggle('dono',d);for(const b of document.querySelectorAll('.lados button'))b.setAttribute('aria-pressed',b.dataset.v===v);if(d)render();scrollTo(0,d?0:y);if(!d)P.layout()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-v=site],[data-v=dono],[data-side]');if(b)lado(b.dataset.side||b.dataset.v)});
self.__painel=n=>{if(n){cur=0;fase='';salto=0;vaga=null}render()};self.__lado=lado;
render();
}
