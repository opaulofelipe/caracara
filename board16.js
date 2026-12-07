'use strict';
// Retratos verificados na API de imagens da Wikipédia. O nome do arquivo também
// permite consultar autoria/licença na página correspondente do Wikimedia Commons.
const men = [
 ['Albert Einstein','2/28','Albert_Einstein_Head_cleaned.jpg'],
 ['Isaac Newton','f/f7','Portrait_of_Sir_Isaac_Newton,_1689_(brightened).jpg'],
 ['Charles Darwin','2/2e','Charles_Darwin_seated_crop.jpg'],
 ['Leonardo da Vinci','1/16','Francesco_Melzi_-_Portrait_of_Leonardo_(colour_correction).png'],
 ['William Shakespeare','2/21','William_Shakespeare_by_John_Taylor,_edited.jpg'],
 ['Napoleão Bonaparte','5/50','Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project.jpg','50% 12%'],
 ['Mahatma Gandhi','7/7a','Mahatma-Gandhi,_studio,_1931.jpg'],
 ['Nelson Mandela','0/02','Nelson_Mandela_1994.jpg'],
 ['Martin Luther King','c/ce','Martin_Luther_King,_Jr._and_Lyndon_Johnson_(cropped).jpg'],
 ['Abraham Lincoln','a/ab','Abraham_Lincoln_O-77_matte_collodion_print.jpg'],
 ['Júlio César','6/62','Retrato_de_Julio_César_(26724093101)_(cropped).jpg'],
 ['Dom Pedro II','8/8a','Pedro_II_of_Brazil_-_Brady-Handy.jpg'],
 ['Getúlio Vargas','5/50','Getulio_Vargas_(1930).jpg'],
 ['Santos Dumont','8/8e','Alberto_Santos_Dumont_-_1-13669-0000-0000,_Acervo_do_Museu_Paulista_da_USP.jpg'],
 ['Karl Marx','b/b3','Karl_Marx_by_John_Jabez_Edwin_Mayall_1875_-_Restored.png'],
 ['Beethoven','6/6e',"Joseph_Karl_Stieler's_Beethoven_mit_dem_Manuskript_der_Missa_solemnis.jpg"]
];
const women = [
 ['Cleópatra','3/3e','Kleopatra-VII.-Altes-Museum-Berlin1.jpg'],
 ['Joana d’Arc','c/c3','Joan_of_Arc_miniature_graded.jpg'],
 ['Marie Curie','c/c8','Marie_Curie_c._1920s.jpg'],
 ['Frida Kahlo','0/06','Frida_Kahlo,_by_Guillermo_Kahlo.jpg'],
 ['Anne Frank','6/6b','Anne_Frank_passport_photo,_May_1942_(cropped).jpg'],
 ['Elizabeth II','1/11','Queen_Elizabeth_II_official_portrait_for_1959_tour_(retouched)_(cropped)_(3-to-4_aspect_ratio).jpg'],
 ['Princesa Diana','5/5e','Diana,_Princess_of_Wales_1997_(2).jpg'],
 ['Madre Teresa','d/d6','Mother_Teresa_1.jpg'],
 ['Rosa Parks','b/b1','Rosa_Parks,_November_1956_(cropped).jpg'],
 ['Florence Nightingale','a/ab','Florence_Nightingale_(H_Hering_NPG_x82368).jpg'],
 ['Ada Lovelace','4/4c','Ada_Lovelace_daguerreotype_by_Antoine_Claudet_1843_-_cropped.png'],
 ['Marilyn Monroe','4/4e','Monroecirca1953.jpg'],
 ['Carmen Miranda','f/fa','Carmen_Miranda_in_That_Night_in_Rio_(1941).jpg'],
 ['Chiquinha Gonzaga','f/fb','Chiquinhagonzaga4.jpg', '50% 25%', true],
 ['Princesa Isabel','a/a0','Isabel,_Princesa_do_Brasil,_1846-1921_(cropped).jpg'],
 ['Nefertiti','1/1f','Nofretete_Neues_Museum.jpg']
];
const people = men.flatMap((m,i)=> i%2===0?[m,women[i]]:[women[i],m]).map(([name,path,file,position,original],id)=>({id,name,path,file,position:position||'50% 25%',original}));
const $ = id=>document.getElementById(id);
let KEY='cara-a-cara-historia-v2';
function randomBelow(n){const a=new Uint32Array(1),max=4294967296-(4294967296%n);do{crypto.getRandomValues(a)}while(a[0]>=max);return a[0]%n}
function randomDeck(previous=[]){
 let d;do{d=people.map(p=>p.id);for(let i=d.length-1;i>0;i--){const k=randomBelow(i+1);[d[i],d[k]]=[d[k],d[i]]}d=d.slice(0,16).sort((a,b)=>a-b)}while(d.length===previous.length&&d.every(x=>previous.includes(x)));return d;
}
function validDeck(d){return Array.isArray(d)&&d.length===16&&new Set(d).size===16&&d.every(i=>Number.isInteger(i)&&!!people[i])}
function localBoard(saved){const deck=validDeck(saved?.deck)?saved.deck:randomDeck();return {deck,chosen:deck.includes(saved?.chosen)?saved.chosen:null,hidden:!!saved?.hidden,flipped:Array.isArray(saved?.flipped)?[...new Set(saved.flipped.filter(i=>deck.includes(i)))]:[]}}
let state=localBoard(null);
try{state=localBoard(JSON.parse(localStorage.getItem(KEY)))}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
function urls(p){
 const f=encodeURIComponent(p.file);const base=`https://upload.wikimedia.org/wikipedia/commons/${p.path}/${f}`;
 return p.original?[base]:[`https://thumb.wikimedia.org/wikipedia/commons/thumb/${p.path}/${f}/330px-${f}`,`https://upload.wikimedia.org/wikipedia/commons/thumb/${p.path}/${f}/330px-${f}`,base];
}
function loadPortrait(img,p,onFail=()=>{}){
 const sources=urls(p);let attempt=0;img.onerror=null;img.onload=null;
 img.style.objectPosition=p.position;img.alt=p.name;img.hidden=false;
 img.onerror=()=>{attempt++;if(attempt<sources.length){img.src=sources[attempt];}else{img.hidden=true;onFail();}};
 img.src=sources[0];
}
const buttons=[];
people.forEach(p=>{
 const btn=document.createElement('button');btn.type='button';btn.className='card';
 const inner=document.createElement('span');inner.className='card-inner';
 const front=document.createElement('span');front.className='face front';
 const portrait=document.createElement('span');portrait.className='portrait';
 const initials=document.createElement('span');initials.className='initials';initials.textContent=p.name.split(/\s+/).slice(0,2).map(v=>v[0]).join('');initials.setAttribute('aria-hidden','true');
 const img=document.createElement('img');img.decoding='async';img.draggable=false;loadPortrait(img,p);portrait.append(initials,img);
 const name=document.createElement('span');name.className='name';name.textContent=p.name;
 front.append(portrait,name);
 const back=document.createElement('span');back.className='face back';back.setAttribute('aria-hidden','true');
 const mark=document.createElement('span');mark.className='back-mark';mark.textContent='?';
 const label=document.createElement('small');label.textContent='VIRADA';back.append(mark,label);inner.append(front,back);btn.append(inner);
 btn.addEventListener('click',()=>{const idx=state.flipped.indexOf(p.id);if(idx===-1)state.flipped.push(p.id);else state.flipped.splice(idx,1);updateBoard();save();});
 $('cards').append(btn);buttons.push({btn,front,back});
 const link=document.createElement('a');link.textContent=p.name;link.href='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.file);link.target='_blank';link.rel='noopener noreferrer';$('credit-list').append(link);
});
function updateBoard(){const flipped=new Set(state.flipped);buttons.forEach(({btn,front,back},i)=>{btn.hidden=!state.deck.includes(i);const off=flipped.has(i);btn.classList.toggle('flipped',off);btn.setAttribute('aria-pressed',String(off));btn.setAttribute('aria-label',off?'Carta virada — toque para reabrir':`${people[i].name} — toque para virar`);front.setAttribute('aria-hidden',String(off));back.setAttribute('aria-hidden',String(!off));});$('remaining').textContent=state.deck.filter(i=>!flipped.has(i)).length;}
let secretLoaded=null;
function updateSecret(){
 const p=people[state.chosen];const visible=!!p&&!state.hidden;
 const secret=$('secret'),img=$('secret-image'),name=$('secret-name');
 $('draw').disabled=!!p;$('draw').textContent=p?'Personagem sorteado':'Sortear personagem';
 $('visibility').disabled=!p;$('visibility').textContent=state.hidden&&p?'Revelar personagem':'Ocultar personagem';
 secret.classList.toggle('has-image',visible);name.hidden=!visible;
 if(visible){name.textContent=p.name;if(secretLoaded!==p.id){secretLoaded=p.id;loadPortrait(img,p,()=>{secret.classList.remove('has-image');$('placeholder-text').textContent='Retrato indisponível';});}else if(img.getAttribute('src')){img.hidden=false;}}
 else {img.onerror=null;img.onload=null;img.hidden=true;img.removeAttribute('src');img.alt='';secretLoaded=null;name.textContent='';$('placeholder-text').textContent=p?'Personagem oculto':'Sorteie uma carta';}
}
function randomIndex(){if(globalThis.crypto?.getRandomValues){const r=new Uint32Array(1);crypto.getRandomValues(r);return r[0]%people.length;}return Math.floor(Math.random()*people.length);}
$('draw').addEventListener('click',()=>{if(state.chosen!==null)return;state.chosen=state.deck[randomBelow(state.deck.length)];state.hidden=false;updateSecret();save();});
$('visibility').addEventListener('click',()=>{if(state.chosen===null)return;state.hidden=!state.hidden;updateSecret();save();});
$('reset-board').addEventListener('click',()=>{state.flipped=[];updateBoard();save();});
$('new-game').addEventListener('click',()=>{if((state.chosen!==null||state.flipped.length)&&!window.confirm('Iniciar uma nova partida? O personagem e as cartas atuais serão reiniciados.'))return;state={deck:randomDeck(state.deck),chosen:null,hidden:false,flipped:[]};updateBoard();updateSecret();save();});
$('show-credits').addEventListener('click',e=>{e.preventDefault();$('creditos').showModal();});$('close-credits').addEventListener('click',()=>$('creditos').close());
updateBoard();updateSecret();save();
