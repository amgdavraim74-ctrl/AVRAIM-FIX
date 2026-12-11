/* ===== LocalDB: keeps everything on this device (IndexedDB) =====
   Small Firestore-like API used by the app:
   db.doc('col/id').get/set/update/delete   and   db.collection('col').onSnapshot(cb) */
const LocalDB0=(()=>{
 const cache={},subs={};let idb=null;
 const split=p=>{const i=p.indexOf('/');return[p.slice(0,i),p.slice(i+1)]};
 const clone=v=>JSON.parse(JSON.stringify(v));
 const run=(mode,fn)=>new Promise((res,rej)=>{const x=idb.transaction('docs',mode);fn(x.objectStore('docs'));x.oncomplete=()=>res();x.onerror=()=>rej(x.error);x.onabort=()=>rej(x.error)});
 const snap=c=>({docs:Object.keys(cache[c]||{}).map(id=>({id,data:()=>cache[c][id]}))});
 const notify=c=>(subs[c]||[]).slice().forEach(f=>{try{f(snap(c))}catch(e){console.error(e)}});
 const api={
  doc(p){const[c,id]=split(p);return{
   async get(){const v=(cache[c]||{})[id];return{id,exists:v!==undefined,data:()=>v}},
   async set(v){(cache[c]=cache[c]||{})[id]=clone(v);notify(c);await run('readwrite',s=>s.put(cache[c][id],p))},
   async update(patch){const cur=(cache[c]||{})[id];if(cur===undefined)throw new Error('missing '+p);cache[c][id]=Object.assign({},cur,clone(patch));notify(c);await run('readwrite',s=>s.put(cache[c][id],p))},
   async delete(){if(cache[c])delete cache[c][id];notify(c);await run('readwrite',s=>s.delete(p))}}},
  collection(c){return{onSnapshot(cb){(subs[c]=subs[c]||[]).push(cb);setTimeout(()=>cb(snap(c)),0);return()=>{subs[c]=subs[c].filter(f=>f!==cb)}}}},
  dump(){const o={};Object.keys(cache).forEach(c=>Object.keys(cache[c]).forEach(id=>{o[c+'/'+id]=cache[c][id]}));return o},
  async load(o){for(const p of Object.keys(o)){const[c,id]=split(p);(cache[c]=cache[c]||{})[id]=o[p];await run('readwrite',s=>s.put(o[p],p))}Object.keys(subs).forEach(notify)},
  async init(){
   idb=await new Promise((res,rej)=>{const r=indexedDB.open('workshop-db',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
   await new Promise((res,rej)=>{const rq=idb.transaction('docs').objectStore('docs').openCursor();rq.onsuccess=()=>{const cu=rq.result;if(cu){const[c,id]=split(cu.key);(cache[c]=cache[c]||{})[id]=cu.value;cu.continue()}else res()};rq.onerror=()=>rej(rq.error)});
   return api}
 };
 return api})();
const LocalDB=window.CloudDB || LocalDB0;
const L={
ar:{ttl:'ورشة الصيانة',t1:'الصيانة',tB:'الماركات',tC:'الأقسام',tP:'إضافة قطعة',tS:'البحث',saving:'جارٍ الحفظ…',saved:'تم الحفظ ✓',unsaved:'لم يُحفظ',nodb:'التخزين غير متاح',nd:'استلام جهاز',cust:'اسم العميل',phone:'رقم التليفون',dtype:'نوع الجهاز',parts:'القطع المطلوبة',cond:'وصف حالة الجهاز',photo:'صورة الجهاز',save:'حفظ وعرض الكود',colM:'قائد الصيانة',colD:'قائد التسليم',colX:'تم التسليم',empty:'لا توجد أجهزة هنا',moveTo:'نقل إلى',back:'رجوع',del:'حذف',sure:'متأكد؟',print:'طباعة',close:'إغلاق',brand:'الماركة',cat:'القسم',model:'الموديل',grade:'النوع',wh:'سعر الجملة',pct:'نسبة الربح %',profit:'الربح',price:'سعر البيع',code:'الكود',copied:'تم',add:'إضافة للمخزن',calc:'حاسبة الربح',cost:'التكلفة',none:'لا توجد نتائج',np:'إضافة قطعة جديدة',g1:'كوبي',g2:'هاي كوبي',g3:'أوريجينال',aB:'إضافة ماركة',aC:'إضافة قسم',nm:'الاسم',ad:'إضافة',tr:'اسم التاجر',pb2:'اختر الماركة',pc2:'اختر القسم',nob:'أضف الماركات من تبويب الماركات أولاً',noc:'أضف الأقسام من تبويب الأقسام أولاً',qc:'بحث بالموديل أو الكود',last:'آخر قطعة اتسجلت',mdl2:'اكتب الموديل أو اختره',code2:'اكتب جزء من الاسم أو الكود',usedp:'قطع الصيانة (بنفس كود الجهاز)',pickp:'اختيار قطعة',mW:'الصيانة',mS:'البيع',sC:'أقسام البيع',sI:'إضافة صنف',sK:'المخزون والبحث',aSC:'إضافة قسم للبيع',ni:'إضافة صنف جديد',name2:'اسم الصنف',disp:'الرف',store:'المخزن',mvq:'نقل للرف',total:'الإجمالي',outD:'خلص من الرف',inS:'في المخزن',allOut:'خلص تمامًا',lastI:'آخر صنف اتسجل',iq2:'ابحث باسم الصنف أو القسم أو الكود',nos:'أضف أقسام البيع أولاً من تبويب أقسام البيع',st:'الحالة',sS:'مخزن البيع',sR:'رف البيع',buy:'سعر الجملة (للواحدة)',qty:'الكمية',catO:'القسم (اختياري)',back2:'رجوع للمخزن',mD:'اليوم',oD:'فتح اليوم',cD:'تقفيل اليوم',dt:'التاريخ',openCash:'النقد في الدرج (فتح اليوم)',kin:'داخل صيانة (من الزبون)',kpart:'خارج جملة (قطع)',kmat:'خامات (لازق، مسامير، مفكات...)',desc2:'البيان',amount:'المبلغ',method:'طريقة الدفع',cash:'كاش',wallet:'إنستا باي / محفظة',repClose:'تقفيل الصيانة',saleClose:'تقفيل البيع',inRep:'داخل الصيانة',outParts:'خارج الجملة',outMat:'الخامات',net:'الصافي',salesTot:'إجمالي البيع',whInfo:'الجملة (للمعلومية فقط)',closed:'تم التقفيل',reopen:'إعادة فتح التقفيل',drawer:'الدرج',expCash:'المطلوب في الدرج (كاش)',walletTot:'في المحفظة / إنستا باي',grand:'إجمالي المطلوب (صيانة + بيع)',sell:'بيع',sellp:'سعر البيع الفعلي',noEnt:'لا توجد حركات',whp:'الجملة',repCash:'كاش الصيانة',saleCash:'كاش البيع',rest:'المتبقي',price2:'سعر الصيانة المتفق عليه',paid:'المدفوع الآن (عربون)',dep:'عربون',deliver:'تسليم الجهاز',restAmt:'المتبقي من الزبون (بيتحصّل دلوقتي)',ok2:'تأكيد التسليم',cancel:'إلغاء',pend:'أجهزة قيد الصيانة (لسه ما اتسلمتش)',pendNote:'الجهاز بيدخل حسابات اليوم أول ما تنقله إلى تم التسليم، بالمدفوع والمتبقي وجملة قطعه.',kind2:'النوع',stg:'المرحلة',repWal:'محفظة الصيانة',saleWal:'محفظة البيع',bk:'نسخة احتياطية',rs:'استرجاع'},
en:{ttl:'Repair Workshop',t1:'Repairs',tB:'Brands',tC:'Categories',tP:'Add part',tS:'Search',saving:'Saving…',saved:'Saved ✓',unsaved:'Not saved',nodb:'Storage unavailable',nd:'Receive a device',cust:'Customer name',phone:'Phone',dtype:'Device type',parts:'Parts needed',cond:'Condition',photo:'Device photo',save:'Save and show code',colM:'Maintenance lead',colD:'Delivery lead',colX:'Delivered',empty:'No devices here',moveTo:'Move to',back:'Back',del:'Delete',sure:'Sure?',print:'Print',close:'Close',brand:'Brand',cat:'Category',model:'Model',grade:'Type',wh:'Wholesale price',pct:'Profit %',profit:'Profit',price:'Sale price',code:'Code',copied:'Done',add:'Add to store',calc:'Profit calculator',cost:'Cost',none:'No results',np:'Add a new part',g1:'Copy',g2:'High copy',g3:'Original',aB:'Add a brand',aC:'Add a category',nm:'Name',ad:'Add',tr:'Trader name',pb2:'Pick a brand',pc2:'Pick a category',nob:'Add brands in the Brands tab first',noc:'Add categories in the Categories tab first',qc:'Search by model or code',last:'Last saved part',mdl2:'Type or pick a model',code2:'Type part of the name or code',usedp:'Repair parts (same code as the device)',pickp:'Pick a part',mW:'Repairs',mS:'Sales',sC:'Sales categories',sI:'Add item',sK:'Stock and search',aSC:'Add a sales category',ni:'Add a new item',name2:'Item name',disp:'On shelf',store:'In store',mvq:'Move to shelf',total:'Total',outD:'Out on shelf',inS:'in store',allOut:'Sold out',lastI:'Last saved item',iq2:'Search by item, category or code',nos:'Add sales categories first in the Sales categories tab',st:'Status',sS:'Sales store',sR:'Sales shelf',buy:'Wholesale price (each)',qty:'Quantity',catO:'Category (optional)',back2:'Back to store',mD:'Day',oD:'Open day',cD:'Close day',dt:'Date',openCash:'Cash in the drawer (opening)',kin:'Repair income (from customer)',kpart:'Wholesale parts out',kmat:'Materials (glue, screws, tools...)',desc2:'Description',amount:'Amount',method:'Payment method',cash:'Cash',wallet:'Instapay / wallet',repClose:'Close repairs',saleClose:'Close sales',inRep:'Repair income',outParts:'Wholesale parts out',outMat:'Materials',net:'Net',salesTot:'Sales total',whInfo:'Wholesale (information only)',closed:'Closed',reopen:'Reopen',drawer:'Drawer',expCash:'Expected in drawer (cash)',walletTot:'In wallet / Instapay',grand:'Total due (repairs + sales)',sell:'Sell',sellp:'Actual sale price',noEnt:'No entries',whp:'Wholesale',repCash:'Repairs cash',saleCash:'Sales cash',rest:'Remaining',price2:'Agreed repair price',paid:'Paid now (deposit)',dep:'Deposit',deliver:'Deliver device',restAmt:'Remaining from customer (collected now)',ok2:'Confirm delivery',cancel:'Cancel',pend:'Devices in repair (not delivered yet)',pendNote:'A device enters the day accounts when moved to Delivered, with the amounts paid and its parts wholesale.',kind2:'Type',stg:'Stage',repWal:'Repairs wallet',saleWal:'Sales wallet',bk:'Backup',rs:'Restore'},
fr:{ttl:'Atelier de réparation',t1:'Réparations',tB:'Marques',tC:'Catégories',tP:'Ajouter une pièce',tS:'Recherche',saving:'Enregistrement…',saved:'Enregistré ✓',unsaved:'Non enregistré',nodb:'Stockage indisponible',nd:'Recevoir un appareil',cust:'Nom du client',phone:'Téléphone',dtype:'Type d’appareil',parts:'Pièces nécessaires',cond:'État de l’appareil',photo:'Photo de l’appareil',save:'Enregistrer et voir le code',colM:'Chef de maintenance',colD:'Chef de livraison',colX:'Livré',empty:'Aucun appareil ici',moveTo:'Déplacer vers',back:'Retour',del:'Supprimer',sure:'Sûr ?',print:'Imprimer',close:'Fermer',brand:'Marque',cat:'Catégorie',model:'Modèle',grade:'Type',wh:'Prix de gros',pct:'Marge %',profit:'Marge',price:'Prix de vente',code:'Code',copied:'Fait',add:'Ajouter au stock',calc:'Calcul de marge',cost:'Coût',none:'Aucun résultat',np:'Ajouter une pièce',g1:'Copie',g2:'Haute copie',g3:'Original',aB:'Ajouter une marque',aC:'Ajouter une catégorie',nm:'Nom',ad:'Ajouter',tr:'Nom du fournisseur',pb2:'Choisir la marque',pc2:'Choisir la catégorie',nob:'Ajoutez d’abord des marques',noc:'Ajoutez d’abord des catégories',qc:'Recherche par modèle ou code',last:'Dernière pièce enregistrée',mdl2:'Saisir ou choisir un modèle',code2:'Saisir une partie du nom ou du code',usedp:'Pièces utilisées (même code que l’appareil)',pickp:'Choisir une pièce',mW:'Réparations',mS:'Vente',sC:'Catégories de vente',sI:'Ajouter un article',sK:'Stock et recherche',aSC:'Ajouter une catégorie de vente',ni:'Ajouter un article',name2:'Nom de l’article',disp:'En rayon',store:'En réserve',mvq:'Mettre en rayon',total:'Total',outD:'Rayon vide',inS:'en réserve',allOut:'Épuisé',lastI:'Dernier article enregistré',iq2:'Rechercher un article, une catégorie ou un code',nos:'Ajoutez d’abord des catégories de vente',st:'État',sS:'Stock de vente',sR:'Rayon de vente',buy:'Prix de gros (unité)',qty:'Quantité',catO:'Catégorie (facultatif)',back2:'Retour au stock',mD:'Journée',oD:'Ouvrir la journée',cD:'Clôturer la journée',dt:'Date',openCash:'Espèces en caisse (ouverture)',kin:'Encaissement réparation',kpart:'Pièces de gros (sortie)',kmat:'Matériaux (colle, vis, outils...)',desc2:'Libellé',amount:'Montant',method:'Mode de paiement',cash:'Espèces',wallet:'Instapay / portefeuille',repClose:'Clôturer les réparations',saleClose:'Clôturer les ventes',inRep:'Entrées réparations',outParts:'Pièces de gros (sortie)',outMat:'Matériaux',net:'Net',salesTot:'Total des ventes',whInfo:'Prix de gros (info seulement)',closed:'Clôturé',reopen:'Rouvrir',drawer:'Caisse',expCash:'Attendu en caisse (espèces)',walletTot:'Portefeuille / Instapay',grand:'Total dû (réparations + ventes)',sell:'Vendre',sellp:'Prix de vente réel',noEnt:'Aucune écriture',whp:'Gros',repCash:'Espèces réparations',saleCash:'Espèces ventes',rest:'Reste',price2:'Prix de réparation convenu',paid:'Payé maintenant (acompte)',dep:'Acompte',deliver:'Livrer l’appareil',restAmt:'Reste dû par le client (encaissé maintenant)',ok2:'Confirmer la livraison',cancel:'Annuler',pend:'Appareils en réparation (non livrés)',pendNote:'Un appareil entre dans la comptabilité du jour quand il passe à Livré.',kind2:'Type',stg:'Étape',repWal:'Portefeuille réparations',saleWal:'Portefeuille ventes',bk:'Sauvegarde',rs:'Restaurer'}};
let lang='ar';try{lang=localStorage.getItem('lg')||'ar'}catch(e){}
const t=k=>(L[lang]||L.en)[k]||k,$=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fm=n=>+(+n).toFixed(2);
const gen=p=>{const a='23456789ABCDEFGHJKMNPQRSTUVWXYZ';let s=p+'-';for(let i=0;i<6;i++)s+=a[Math.floor(Math.random()*a.length)];return s};
let db=null,devices=[],parts=[],brands=[],cats=[],pend=0,photo='',stat='saved',lastCode='',S={b:'',m:'',c:''};
const COLS=['colM','colD','colX'];
let scats=[],items=[],mode=0,lastItem='',S2={c:''};
const LIST={brands:()=>brands,cats:()=>cats,scats:()=>scats};
/* sequential codes: 0001, 0002 ... grows to 5 digits after 9999; separate counter for devices and parts */
let _q=Promise.resolve();
const pad=n=>String(n).padStart(4,'0');
const maxNum=a=>a.reduce((m,x)=>/^\d+$/.test(x.code)?Math.max(m,+x.code):m,0);
function nextCode(kind){
 const run=async()=>{let n=maxNum(kind==='devices'?devices:kind==='parts'?parts:items);
  if(db){try{const s=await db.doc('counters/'+kind).get();if(s.exists)n=Math.max(n,+s.data().n||0)}catch(e){}
   n++;try{while((await db.doc(kind+'/'+pad(n)).get()).exists)n++}catch(e){}
   try{await db.doc('counters/'+kind).set({n})}catch(e){}}else n++;
  return pad(n)};
 const p=_q.then(run,run);_q=p.catch(()=>{});return p}

function st(s){stat=s;const e=$('#st');e.dataset.s=s;e.textContent=t(s)}
function track(p){pend++;st('saving');return p.then(()=>{if(!--pend)st('saved')}).catch(()=>{pend--;st('unsaved')})}

function draft(f,id,after){
 let tm;
 const val=()=>Object.fromEntries([...f.elements].filter(e=>e.name).map(e=>[e.name,e.value]));
 f.addEventListener('input',()=>{clearTimeout(tm);if(!db)return;st('saving');tm=setTimeout(()=>track(db.doc('drafts/'+id).set(val())),700)});
 f._restore=async()=>{if(!db)return;try{const s=await db.doc('drafts/'+id).get();if(s.exists){const d=s.data();[...f.elements].forEach(e=>{if(e.name&&d[e.name]!=null)e.value=d[e.name]});if(after)after()}}catch(e){}};
 f._clear=()=>{clearTimeout(tm);if(db)track(db.doc('drafts/'+id).delete())};
}

/* ---- repairs ---- */
function compress(file){return new Promise(res=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{const k=Math.min(1,640/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.6))};im.onerror=()=>res('');im.src=u})}
$('#ph').onchange=async e=>{const f=e.target.files[0];photo=f?await compress(f):'';$('#pv').innerHTML=photo?`<img src="${photo}" alt="">`:''};
$('#fd').onsubmit=async e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),ph=photo;f.reset();photo='';$('#pv').innerHTML='';f._clear();const code=await nextCode('devices');
 const d={code,customer:v.customer,phone:v.phone,type:v.type,parts:v.parts,desc:v.desc,photo:ph,price:+v.price||0,paid:+v.paid||0,pm:v.pmeth||'cash',stage:0,at:Date.now()};
 if(db)track(db.doc('devices/'+code).set(d));else{devices.push(d);renB()}
 showLabel(code)};
let pkDev='';
const usedHtml=d=>{const u=d.used||[];return `<div class="used"><b>${t('usedp')}</b>${u.map((x,i)=>`<div class="up"><span>${esc(x.model)} - ${esc(x.brand)} - ${esc(x.cat)} - ${esc(x.grade)} - ${t('wh')}: ${fm(x.wh||0)}</span><button class="code" data-lbl="${esc(d.code)}">${esc(d.code)}</button><button class="wn" data-ur="${esc(d.code)}:${i}" aria-label="${t('del')}">×</button></div>`).join('')}<button data-pk="${esc(d.code)}">+ ${t('pickp')}</button></div>`};
function rPk(){const q=$('#pkq').value.trim().toLowerCase();
 const r=parts.filter(p=>hit([p.model,p.brand,p.cat,p.grade,p.trader,p.code],q,p.code)).sort((a,b)=>String(a.model).localeCompare(b.model)||a.price-b.price).slice(0,12);
 $('#pkr').innerHTML=r.map(p=>`<button class="pkb" data-pa="${esc(p.code)}">${esc(p.model)} - ${esc(p.brand)} - ${esc(p.cat)} - ${esc(p.grade)} <b>${fm(p.price)}</b> <span class="code">${esc(p.code)}</span></button>`).join('')||`<p class="mut">${t('none')}</p>`}
$('#pkq').oninput=rPk;$('#pkc').onclick=()=>{$('#pkm').hidden=true};
$('#pkr').onclick=e=>{const b=e.target.closest('[data-pa]');if(!b)return;const p=parts.find(x=>x.code===b.dataset.pa),d=devices.find(x=>x.code===pkDev);if(!p||!d)return;
 const used=(d.used||[]).concat([{code:p.code,brand:p.brand,cat:p.cat,model:p.model,grade:p.grade,trader:p.trader||'',price:p.price,wh:+p.wh||0}]);
 if(db)track(db.doc('devices/'+d.code).update({used}));else{d.used=used;renB()}
 $('#pkm').hidden=true};
const card=d=>`<article class="dv"><div class="top">${d.photo?`<img src="${d.photo}" alt="">`:''}<div><b>${esc(d.customer)}</b><br><bdi>${esc(d.phone)}</bdi><br>${esc(d.type)}</div><button class="code" data-lbl="${esc(d.code)}">${esc(d.code)}</button></div>
<p><b>${t('parts')}:</b> ${esc(d.parts)}</p><p>${esc(d.desc)}</p>${moneyHtml(d)}${usedHtml(d)}
<div class="act">${d.stage<2?`<button class="pri" data-mv="${esc(d.code)}" data-to="${d.stage+1}">${t('moveTo')} ${t(COLS[d.stage+1])}</button>`:''}${d.stage>0?`<button data-mv="${esc(d.code)}" data-to="${d.stage-1}">${t('back')}</button>`:''}<button class="wn" data-rm="${esc(d.code)}">${t('del')}</button></div></article>`;
function renB(){$('#board').innerHTML=COLS.map((c,i)=>{const a=devices.filter(d=>d.stage===i).sort((x,y)=>y.at-x.at);return `<section class="col"><h3>${t(c)} <span class="mut">${a.length}</span></h3>${a.map(card).join('')||`<p class="mut">${t('empty')}</p>`}</section>`}).join('')}
$('#board').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.lbl)return showLabel(b.dataset.lbl);
 if(b.dataset.pk){pkDev=b.dataset.pk;$('#pkq').value='';rPk();$('#pkm').hidden=false;$('#pkq').focus();return}
 if(b.dataset.ur){const[c,i]=b.dataset.ur.split(':'),d=devices.find(x=>x.code===c);if(!d)return;const used=(d.used||[]).filter((x,k)=>k!==+i);if(db)track(db.doc('devices/'+c).update({used}));else{d.used=used;renB()}return}
 if(b.dataset.mv){const to=+b.dataset.to,code=b.dataset.mv;if(to===2)return openDeliver(code);const was=devices.find(x=>x.code===code);if(was&&was.stage===2)unsync(code);if(db)track(db.doc('devices/'+code).update({stage:to}));else{was.stage=to;renB()}}
 if(b.dataset.rm){if(!b.dataset.arm){b.dataset.arm=1;b.textContent=t('sure');setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent=t('del')}},3000)}else rm('devices',b.dataset.rm,devices)}};

/* ---- QR label strip: QR with its code underneath, repeated side by side ---- */
function qr(s){try{const q=qrcode(0,'M');q.addData(s);q.make();return q.createSvgTag({cellSize:3,margin:0,scalable:true})}catch(e){return ''}}
const segs=c=>`<div class="seg">${qr(c)}<span>${esc(c)}</span></div>`;
function showLabel(code){$('#strip').innerHTML=segs(code);$('#lbl').hidden=false}
$('#cb').onclick=()=>{$('#lbl').hidden=true};$('#pb').onclick=()=>window.print();

/* ---- shared helpers ---- */
const calcP=(w,p)=>({pr:fm(w*p/100),sp:fm(+w+w*p/100)});
const byName=(a,b)=>a.name.localeCompare(b.name);
const uq=k=>[...new Set(parts.map(p=>p[k]).filter(Boolean))].sort();
const modelsOf=b=>[...new Set(parts.filter(p=>!b||p.brand===b).map(p=>p.model))].sort().slice(0,40);
const chips=(a,sel,k)=>a.map(x=>`<button type="button" class="chip" data-${k}="${esc(x)}" aria-pressed="${x===sel}">${esc(x)}</button>`).join('');
function rm(col,id,arr){if(db)track(db.doc(col+'/'+id).delete());else{const i=arr.findIndex(x=>x.code===id);if(i>=0)arr.splice(i,1);renAll()}}

/* ---- brands and categories ---- */
document.querySelectorAll('form[data-l]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const col=f.dataset.l,arr=LIST[col](),n=f.n.value.trim();
 if(n&&!arr.some(x=>x.name.toLowerCase()===n.toLowerCase())){const d={code:gen(col[0].toUpperCase()),name:n,at:Date.now()};if(db)track(db.doc(col+'/'+d.code).set(d));else{arr.push(d);renAll()}}
 f.reset()});
const tags=(a,k)=>a.map(x=>`<span class="tag">${esc(x.name)}<button type="button" data-dl="${k}:${esc(x.code)}" aria-label="${t('del')}">×</button></span>`).join('');
function rLists(){$('#lb').innerHTML=tags(brands,'brands');$('#lc').innerHTML=tags(cats,'cats')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dl]');if(!b)return;
 if(!b.dataset.arm){b.dataset.arm=1;b.textContent=t('sure');setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent='×'}},3000)}
 else{const[c,id]=b.dataset.dl.split(':');rm(c,id,LIST[c]())}});

/* ---- add part ---- */
function pv(){const f=$('#fp'),c=calcP(+f.wh.value||0,+f.pct.value||0);$('#ppv').textContent=`${t('profit')}: ${c.pr}  |  ${t('price')}: ${c.sp}`}
function cc(){const c=calcP(+$('#cc').value||0,+$('#cp').value||0);$('#cr').textContent=`${t('profit')}: ${c.pr}  |  ${t('price')}: ${c.sp}`}
$('#cc').oninput=$('#cp').oninput=cc;
function rAdd(){const f=$('#fp'),o=a=>a.map(x=>`<option value="${esc(x)}">`).join('');
 $('#cb1').innerHTML=chips(brands.map(x=>x.name),f.brand.value,'b')||`<span class="mut">${t('nob')}</span>`;
 $('#cc1').innerHTML=chips(cats.map(x=>x.name),f.cat.value,'c')||`<span class="mut">${t('noc')}</span>`;
 $('#cm1').innerHTML=chips(modelsOf(f.brand.value),f.model.value,'m');
 $('#trl').innerHTML=o(uq('trader'));
 $('#gr').innerHTML=o([...new Set(['g1','g2','g3'].map(k=>t(k)).concat(uq('grade')))])}
$('#fp').addEventListener('input',()=>{pv();rAdd()});
$('#fp').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const f=e.currentTarget,d=b.dataset;
 if(d.b!==undefined)f.brand.value=f.brand.value===d.b?'':d.b;
 if(d.c!==undefined)f.cat.value=f.cat.value===d.c?'':d.c;
 if(d.m!==undefined)f.model.value=d.m;
 f.dispatchEvent(new Event('input'))});
$('#fp').onsubmit=async e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));
 if(!v.brand||!v.cat){$('#ppv').textContent=t('pb2')+' / '+t('pc2');return}
 const w=+v.wh,p=+v.pct;f.grade.value='';f.wh.value='';f.dispatchEvent(new Event('input'));const code=await nextCode('parts'),d={code,brand:v.brand,cat:v.cat,model:v.model.trim(),grade:v.grade.trim(),trader:(v.trader||'').trim(),wh:w,pct:p,price:calcP(w,p).sp,at:Date.now()};
 if(db)track(db.doc('parts/'+code).set(d));else{parts.push(d);renP()}
 lastCode=code;$('#lastc').hidden=false;$('#ls').innerHTML=segs(code)};
$('#lp').onclick=()=>showLabel(lastCode);

/* ---- search ---- */
function renP(){
 const q=$('#sq').value.trim().toLowerCase();
 const r=parts.filter(p=>(!S.b||p.brand===S.b)&&(!S.m||p.model===S.m)&&(!S.c||p.cat===S.c)&&hit([p.model,p.brand,p.cat,p.grade,p.trader,p.code],q,p.code)).sort((a,b)=>String(a.model).localeCompare(b.model)||a.price-b.price);
 $('#sb1').innerHTML=chips(brands.map(x=>x.name),S.b,'b');$('#sm1').innerHTML=chips(modelsOf(S.b),S.m,'m');$('#sc1').innerHTML=chips(cats.map(x=>x.name),S.c,'c');
 $('#th').innerHTML=`<tr>${['model','brand','cat','grade','tr','code','wh','profit','pct','price'].map(k=>`<th>${t(k)}</th>`).join('')}<th></th></tr>`;
 $('#tb').innerHTML=r.map(p=>`<tr><td>${esc(p.model)}</td><td>${esc(p.brand)}</td><td>${esc(p.cat)}</td><td>${esc(p.grade)}</td><td>${esc(p.trader)}</td><td><button class="code" data-cp="${esc(p.code)}">${esc(p.code)}</button> <button data-qr="${esc(p.code)}">QR</button></td><td>${fm(p.wh)}</td><td>${calcP(p.wh,p.pct).pr}</td><td>${fm(p.pct)}%</td><td class="pr">${fm(p.price)}</td><td><button class="wn" data-rp="${esc(p.code)}">${t('del')}</button></td></tr>`).join('');
 $('#nr').textContent=r.length?'':t('none');rAdd()}
const renAll=()=>{renB();renP();rLists();rIt();rDay()};
$('#p5').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const d=b.dataset;
 if(d.b!==undefined){S.b=S.b===d.b?'':d.b;S.m=''}
 if(d.m!==undefined)S.m=S.m===d.m?'':d.m;
 if(d.c!==undefined)S.c=S.c===d.c?'':d.c;
 renP()});
$('#sq').oninput=renP;
$('#tb').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.qr)showLabel(d.qr);
 if(d.cp){try{navigator.clipboard.writeText(d.cp)}catch(x){}const o=b.textContent;b.textContent=t('copied');setTimeout(()=>{b.textContent=o},900)}
 if(d.rp){if(!d.arm){d.arm=1;b.textContent=t('sure');setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent=t('del')}},3000)}else rm('parts',d.rp,parts)}};

/* ---- search helper: partial match as you type, ignores spaces and dashes, reads Arabic letters like اي 54 as A54 ---- */
const nz1=s=>String(s==null?'':s).toLowerCase().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s\-_.]/g,'');
const nz2=s=>nz1(s).replace(/اي/g,'a').replace(/اس/g,'s').replace(/ام/g,'m').replace(/اف/g,'f').replace(/جي/g,'g');
const hit=(vals,q,code)=>{const a=nz1(q);if(!a)return true;if(/^\d+$/.test(a)&&code&&String(code)===a.padStart(4,'0'))return true;const b=nz2(q);return vals.some(x=>nz1(x).includes(a)||nz2(x).includes(b))};

/* ---- sales store and shelf ---- */
function ipv(){const f=$('#fi'),c=calcP(+f.cost.value||0,+f.pct.value||0);$('#ipv').textContent=`${t('profit')}: ${c.pr}  |  ${t('price')}: ${c.sp}`}
const codeCell=p=>`<td><button class="code" data-cp="${esc(p.code)}">${esc(p.code)}</button> <button data-qr="${esc(p.code)}">QR</button></td>`;
const qtyCell=(p,k)=>`<td><button data-q="${esc(p.code)}:${k}:-1">−</button> <b>${p[k]}</b> <button data-q="${esc(p.code)}:${k}:1">+</button></td>`;
function rIt(){
 $('#icl').innerHTML=[...new Set(items.map(p=>p.cat).filter(Boolean))].sort().map(x=>`<option value="${esc(x)}">`).join('');
 const srt=(a,b)=>String(a.cat).localeCompare(b.cat)||String(a.name).localeCompare(b.name);
 const r1=items.filter(p=>hit([p.name,p.cat,p.code],$('#iq').value,p.code)).sort(srt);
 $('#ith').innerHTML=`<tr>${['name2','cat','code','buy','profit','pct','price','store','mvq'].map(k=>`<th>${t(k)}</th>`).join('')}<th></th></tr>`;
 $('#itb').innerHTML=r1.map(p=>{const c=calcP(p.cost,p.pct);return `<tr><td>${esc(p.name)}</td><td>${esc(p.cat)}</td>${codeCell(p)}<td>${fm(p.cost)}</td><td>${c.pr}</td><td>${fm(p.pct)}%</td><td class="pr">${fm(p.price)}</td>${qtyCell(p,'store')}<td><input class="mv" type="number" min="1" value="${p.store||1}" aria-label="${t('mvq')}"> <button data-mt="${esc(p.code)}">${t('mvq')}</button></td><td><button class="wn" data-ri="${esc(p.code)}">${t('del')}</button></td></tr>`}).join('');
 $('#inr').textContent=r1.length?'':t('none');
 const r2=items.filter(p=>hit([p.name,p.cat,p.code],$('#iqr').value,p.code)).sort(srt);
 $('#rth').innerHTML=`<tr>${['name2','cat','code','price','disp','st','back2','sell'].map(k=>`<th>${t(k)}</th>`).join('')}</tr>`;
 $('#rtb').innerHTML=r2.map(p=>{const stt=p.disp>0?`${t('total')}: ${p.disp+p.store}`:p.store>0?`${t('outD')} - ${t('inS')}: ${p.store}`:t('allOut');return `<tr><td>${esc(p.name)}</td><td>${esc(p.cat)}</td>${codeCell(p)}<td class="pr">${fm(p.price)}</td>${qtyCell(p,'disp')}<td class="${p.disp>0?'':'wn'}">${stt}</td><td><input class="mv" type="number" min="1" value="${p.disp||1}" aria-label="${t('back2')}"> <button data-mb="${esc(p.code)}">${t('back2')}</button></td><td class="nw"><input class="mv sp" type="number" min="0" step="any" value="${p.price}" aria-label="${t('sellp')}"> <select class="pm" aria-label="${t('method')}">${PM()}</select> <button class="pri" data-sell="${esc(p.code)}">${t('sell')}</button></td></tr>`}).join('');
 $('#rnr').textContent=r2.length?'':t('none')}
function upd(code,patch){const p=items.find(x=>x.code===code);if(!p)return;if(db)track(db.doc('items/'+code).update(patch));else{Object.assign(p,patch);rIt()}}
$('#fi').addEventListener('input',()=>{ipv();rIt()});
$('#fi').onsubmit=async e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));
 const cost=+v.cost,pct=+v.pct,store=Math.max(0,Math.round(+v.qty||0)),nm=v.iname.trim(),cat=(v.cat||'').trim();
 f.iname.value='';f.cost.value='';f.qty.value='1';f.dispatchEvent(new Event('input'));
 const code=await nextCode('items'),d={code,cat,name:nm,cost,pct,price:calcP(cost,pct).sp,disp:0,store,at:Date.now()};
 if(db)track(db.doc('items/'+code).set(d));else{items.push(d);rIt()}
 lastItem=code;$('#lasti').hidden=false;$('#lis').innerHTML=segs(code)};
$('#lip').onclick=()=>showLabel(lastItem);
$('#iq').oninput=$('#iqr').oninput=rIt;
function itClick(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.qr)showLabel(d.qr);
 if(d.cp){try{navigator.clipboard.writeText(d.cp)}catch(x){}const o=b.textContent;b.textContent=t('copied');setTimeout(()=>{b.textContent=o},900)}
 if(d.q){const[c,k,n]=d.q.split(':'),p=items.find(x=>x.code===c);if(p)upd(c,{[k]:Math.max(0,p[k]+ +n)})}
 if(d.mt){const p=items.find(x=>x.code===d.mt);if(p&&p.store>0){const n=Math.min(p.store,Math.max(1,+b.parentNode.querySelector('.mv').value||1));upd(p.code,{store:p.store-n,disp:p.disp+n})}}
 if(d.mb){const p=items.find(x=>x.code===d.mb);if(p&&p.disp>0){const n=Math.min(p.disp,Math.max(1,+b.parentNode.querySelector('.mv').value||1));upd(p.code,{disp:p.disp-n,store:p.store+n})}}
 if(d.sell){const p=items.find(x=>x.code===d.sell);if(p&&p.disp>0){const tr=b.closest('tr');upd(p.code,{disp:p.disp-1});addEntry({kind:'sale',desc:p.name,item:p.code,amount:+tr.querySelector('.sp').value||0,cost:+p.cost||0,method:tr.querySelector('.pm').value,day:today()})}}
 if(d.ri){if(!d.arm){b.dataset.arm=1;b.textContent=t('sure');setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent=t('del')}},3000)}else rm('items',d.ri,items)}}
$('#itb').onclick=$('#rtb').onclick=itClick;

/* ---- day open / close ---- */
const PAY_PHONE='01275383746';
const p2d=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+p2d(d.getMonth()+1)+'-'+p2d(d.getDate())};
let D=today(),entries=[],days={},CUR={};
const PM=()=>`<option value="cash">${t('cash')}</option><option value="wallet">${t('wallet')}</option>`;
const mlabel=m=>t(m==='wallet'?'wallet':'cash');
const sgn=e=>e.kind==='rpart'||e.kind==='rmat'?-1:1;
const tmf=ts=>new Date(ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
const line=(k,v,c)=>`<div class="tot ${c||''}"><span>${t(k)}</span><b>${fm(v)}</b></div>`;
function addEntry(e){const code=gen('E'),d=Object.assign({code,at:Date.now(),day:D},e);if(db)track(db.doc('entries/'+code).set(d));else{entries.push(d);rDay()}}
function saveDay(patch){const d=Object.assign({},days[D]||{},patch,{day:D});if(db)track(db.doc('days/'+D).set(d));else{days[D]=d;rDay()}}
const tile=(k,v,c,lab)=>`<div class="tile ${c||''}"><span>${lab||t(k)}</span><b>${fm(v)}</b></div>`;
const moneyHtml=d=>{const rest=(d.price||0)-(d.paid||0)-(d.paidFinal||0);return `<div class="used"><span>${t('price2')}: <b>${fm(d.price||0)}</b></span> | <span>${t('paid')}: <b>${fm(d.paid||0)}</b> (${mlabel(d.pm||'cash')})</span> | <span>${t('rest')}: <b>${fm(rest)}</b></span></div>`};
function unsync(code){entries.filter(e=>e.dev===code).forEach(e=>rm('entries',e.code,entries))}
function syncDelivery(d,amt,m){unsync(d.code);const base={day:today(),dev:d.code};
 if((+d.paid||0)>0)addEntry(Object.assign({kind:'rin',desc:`${d.code} ${d.type} - ${t('dep')}`,amount:+d.paid,method:d.pm||'cash'},base));
 if(amt>0)addEntry(Object.assign({kind:'rin',desc:`${d.code} ${d.type}`,amount:amt,method:m},base));
 const u=d.used||[],w=u.reduce((x,y)=>x+(+y.wh||0),0);
 if(w>0)addEntry(Object.assign({kind:'rpart',desc:`${d.code}: ${u.map(y=>y.model+' '+y.cat).join(', ')}`,amount:w,method:'cash'},base))}
let dlDev='';
function openDeliver(code){const d=devices.find(x=>x.code===code);if(!d)return;dlDev=code;
 $('#dlt').textContent=`${t('deliver')} ${code}`;
 $('#dli').textContent=`${d.customer} - ${t('price2')}: ${fm(d.price||0)} | ${t('paid')}: ${fm(d.paid||0)}`;
 $('#dla').value=Math.max(0,(d.price||0)-(d.paid||0));$('#dlp').innerHTML=PM();$('#dlm').hidden=false}
$('#dlx').onclick=()=>{$('#dlm').hidden=true};
$('#dlok').onclick=()=>{const d=devices.find(x=>x.code===dlDev);if(!d)return;const amt=+$('#dla').value||0,m=$('#dlp').value;$('#dlm').hidden=true;
 const patch={stage:2,paidFinal:amt,pmFinal:m,doneAt:Date.now()};
 if(db)track(db.doc('devices/'+d.code).update(patch));else{Object.assign(d,patch);renB()}
 syncDelivery(d,amt,m)};
function rDay(){
 const dy=days[D]||{},E=entries.filter(e=>e.day===D).sort((a,b)=>a.at-b.at),R=E.filter(e=>e.kind!=='sale'),Sl=E.filter(e=>e.kind==='sale');
 const sum=(a,f)=>a.reduce((x,e)=>x+f(e),0),KL={rin:'kin',rpart:'kpart',rmat:'kmat'},am=e=>+e.amount||0;
 const inc=sum(R.filter(e=>e.kind==='rin'),am),parts=sum(R.filter(e=>e.kind==='rpart'),am),mats=sum(R.filter(e=>e.kind==='rmat'),am),net=inc-parts-mats;
 const rc=sum(R.filter(e=>e.method!=='wallet'),e=>sgn(e)*am(e)),rw=sum(R.filter(e=>e.method==='wallet'),e=>sgn(e)*am(e));
 const stot=sum(Sl,am),wh=sum(Sl,e=>+e.cost||0),sc=sum(Sl.filter(e=>e.method!=='wallet'),am),sw=stot-sc;
 const open=+dy.open||0,drawer=open+rc+sc,rcl=dy.repClosed,scl=dy.saleClosed;
 CUR={inc,parts,mats,net,rc,rw,stot,wh,sc,sw};
 if(document.activeElement!==$('#oc'))$('#oc').value=dy.open==null?'':dy.open;
 $('#pn').textContent=`${t('wallet')}: ${PAY_PHONE}`;
 $('#fr').hidden=!!rcl;
 $('#rt').innerHTML=tile('inRep',inc)+tile('outParts',parts)+tile('outMat',mats)+tile('net',net,'acc')+tile('repCash',rc)+tile('repWal',rw);
 $('#rh').innerHTML=`<tr>${['desc2','kind2','method','amount'].map(k=>`<th>${t(k)}</th>`).join('')}<th></th></tr>`;
 $('#rl').innerHTML=R.map(e=>`<tr><td>${esc(e.desc)}</td><td>${t(KL[e.kind])}</td><td>${mlabel(e.method)}</td><td class="pr">${sgn(e)<0?'−':'+'}${fm(e.amount)}</td><td>${rcl?'':`<button class="wn" data-de="${esc(e.code)}">${t('del')}</button>`}</td></tr>`).join('')||`<tr><td class="mut">${t('noEnt')}</td></tr>`;
 $('#rc').textContent=rcl?t('reopen'):t('repClose');$('#rcs').textContent=rcl?`${t('closed')} ${tmf(rcl.at)}`:'';
 $('#pdh').innerHTML=`<tr>${['code','cust','dtype','stg','price2','paid','rest'].map(k=>`<th>${t(k)}</th>`).join('')}</tr>`;
 $('#pdb').innerHTML=devices.filter(d=>d.stage<2).sort((a,b)=>b.at-a.at).map(d=>`<tr><td class="code">${esc(d.code)}</td><td>${esc(d.customer)}</td><td>${esc(d.type)}</td><td>${t(COLS[d.stage])}</td><td>${fm(d.price||0)}</td><td>${fm(d.paid||0)} (${mlabel(d.pm||'cash')})</td><td>${fm((d.price||0)-(d.paid||0))}</td></tr>`).join('')||`<tr><td class="mut">${t('noEnt')}</td></tr>`;
 $('#stt').innerHTML=tile('salesTot',stot,'acc')+tile('whInfo',wh,'mut')+tile('saleCash',sc)+tile('saleWal',sw);
 $('#sh').innerHTML=`<tr>${['name2','code','sellp','whp','method'].map(k=>`<th>${t(k)}</th>`).join('')}<th></th></tr>`;
 $('#sl').innerHTML=Sl.map(e=>`<tr><td>${esc(e.desc)}</td><td class="code">${esc(e.item)}</td><td class="pr">${fm(e.amount)}</td><td class="mut">${fm(e.cost)}</td><td>${mlabel(e.method)}</td><td>${scl?'':`<button class="wn" data-de="${esc(e.code)}">${t('del')}</button>`}</td></tr>`).join('')||`<tr><td class="mut">${t('noEnt')}</td></tr>`;
 $('#sc').textContent=scl?t('reopen'):t('saleClose');$('#scs').textContent=scl?`${t('closed')} ${tmf(scl.at)}`:'';
 $('#dw').innerHTML=tile('openCash',open)+tile('repCash',rc)+tile('saleCash',sc)+tile('expCash',drawer,'acc')+tile('walletTot',rw+sw,'',`${t('walletTot')} (${PAY_PHONE})`)+tile('grand',net+stot,'acc');
}
$('#dd').value=D;$('#dd').onchange=e=>{D=e.target.value||today();rDay()};
let otm;$('#oc').oninput=e=>{clearTimeout(otm);const v=e.target.value;if(db)st('saving');otm=setTimeout(()=>saveDay({open:v===''?null:+v}),600)};
$('#fr').onsubmit=e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));addEntry({kind:v.kind,desc:v.desc.trim(),amount:+v.amount,method:v.pmeth});f.desc.value='';f.amount.value=''};
$('#rc').onclick=()=>saveDay({repClosed:(days[D]||{}).repClosed?null:{at:Date.now(),inc:CUR.inc,parts:CUR.parts,mats:CUR.mats,net:CUR.net,cash:CUR.rc,wallet:CUR.rw}});
$('#sc').onclick=()=>saveDay({saleClosed:(days[D]||{}).saleClosed?null:{at:Date.now(),total:CUR.stot,wholesale:CUR.wh,cash:CUR.sc,wallet:CUR.sw}});
$('#p9').addEventListener('click',e=>{const b=e.target.closest('[data-de]');if(!b)return;
 if(!b.dataset.arm){b.dataset.arm=1;b.textContent=t('sure');setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent=t('del')}},3000)}else rm('entries',b.dataset.de,entries)});

/* ---- tabs and language ---- */
function tab(n){for(let i=0;i<9;i++){$('#p'+(i+1)).hidden=i!==n;$('#b'+(i+1)).setAttribute('aria-selected',i===n)}}
function setMode(m){mode=m;for(let i=0;i<9;i++)$('#b'+(i+1)).hidden=(i<5?0:i<7?1:2)!==m;[0,1,2].forEach(k=>$('#m'+(k+1)).setAttribute('aria-pressed',k===m));$('#dbar').hidden=m!==2;tab([0,5,7][m])}
$('#m1').onclick=()=>setMode(0);$('#m2').onclick=()=>setMode(1);$('#m3').onclick=()=>setMode(2);
for(let i=0;i<9;i++)$('#b'+(i+1)).onclick=()=>tab(i);
function applyLang(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title=t('ttl');$('#lg').value=lang;
 document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
 document.querySelectorAll('[data-p]').forEach(e=>e.placeholder=t(e.dataset.p));
 $('#pb').textContent=t('print');$('#cb').textContent=t('close');
 st(stat);renAll();pv();cc();$('#fr').elements.pmeth.innerHTML=PM();$('#fd').elements.pmeth.innerHTML=PM();
}
$('#lg').onchange=e=>{lang=e.target.value;try{localStorage.setItem('lg',lang)}catch(x){}applyLang()};
draft($('#fd'),'intake');draft($('#fp'),'part',()=>{pv();rAdd()});draft($('#fi'),'item',()=>{ipv();rIt()});
applyLang();

(async()=>{
 try{db=await LocalDB.init()}catch(e){db=null}
 if(!db){st('nodb');return}
 st('saved');
 db.collection('devices').onSnapshot(s=>{devices=s.docs.map(d=>d.data());renB();rDay()},()=>st('unsaved'));
 db.collection('parts').onSnapshot(s=>{parts=s.docs.map(d=>d.data());renP()},()=>st('unsaved'));
 db.collection('brands').onSnapshot(s=>{brands=s.docs.map(d=>d.data()).sort(byName);renAll()},()=>st('unsaved'));
 db.collection('cats').onSnapshot(s=>{cats=s.docs.map(d=>d.data()).sort(byName);renAll()},()=>st('unsaved'));
 db.collection('items').onSnapshot(s=>{items=s.docs.map(d=>d.data());rIt()},()=>st('unsaved'));
 db.collection('entries').onSnapshot(s=>{entries=s.docs.map(d=>d.data());rDay()},()=>st('unsaved'));
 db.collection('days').onSnapshot(s=>{days={};s.docs.forEach(d=>{days[d.id]=d.data()});rDay()},()=>st('unsaved'));
 $('#fd')._restore();$('#fp')._restore();$('#fi')._restore();
})();

/* ---- backup / restore (data lives on this device only) ---- */
$('#bk').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(LocalDB.dump())],{type:'application/json'}));a.download=`workshop-backup-${today()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
$('#rs').onclick=()=>$('#impf').click();
$('#impf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{await LocalDB.load(JSON.parse(await f.text()));st('saved')}catch(x){st('unsaved')}e.target.value=''};

/* ---- install as an app (iPhone, Android, Windows) + keep data safe ---- */
if('serviceWorker' in navigator&&(location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname)))navigator.serviceWorker.register('sw.js').catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
