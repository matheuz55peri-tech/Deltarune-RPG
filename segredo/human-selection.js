(()=>{'use strict';
 try{if(sessionStorage.getItem('delta-secret-auth')!=='1')location.replace('../')}catch(_){location.replace('../')}
 const people=[
  {id:'warrior',name:'O Guerreiro',answer:'Pierro',image:'past-warrior.webp'},
  {id:'sorceress',name:'A Feiticeira',answer:'Raja',image:'past-sorceress.webp'},
  {id:'squire',name:'O Escudeiro',answer:'Vyke',image:'past-squire-new.webp'},
  {id:'alchemist',name:'O Alquimista',answer:'Yuju',image:'past-alchemist-new.webp'},
  {id:'oculus',name:'O Oculus',answer:'Frioskva',image:'past-oculus.webp'},
  {id:'guide',name:'A Guia',answer:'Eleonor',image:'past-guide-new.webp'},
  {id:'priest',name:'O Sacerdote',answer:'Arthur',image:'past-priest-new.webp'},
  {id:'mundane',name:'O Mundano',answer:'Gyo',image:'past-mundane.webp'},
  {id:'sorcerer',name:'O Feiticeiro',answer:'Bafra',image:'past-sorcerer.webp'}
 ];
 const pads=[...document.querySelectorAll('.pad')],status=document.getElementById('status'),start=document.getElementById('start');
 const picker=document.getElementById('humanPicker'),grid=document.getElementById('humanGrid'),count=document.getElementById('selectionCount');
 const identityDialog=document.getElementById('identityDialog'),identityForm=document.getElementById('identityForm'),identityAnswer=document.getElementById('identityAnswer'),identityStatus=document.getElementById('identityStatus');
 const verified=new Set(),selected=new Set();let sequence=[],inputIndex=0,running=false,inputBusy=false,round=0,currentPerson=null;
 function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
 async function flash(pad){pad.classList.add('active');await wait(280);pad.classList.remove('active');await wait(130)}
 async function play(){running=true;status.textContent='Observe a sequência.';for(const color of sequence){const pad=pads.find(item=>item.dataset.color===color);await flash(pad)}inputIndex=0;running=false;status.textContent='Repita a sequência.'}
 function nextRound(){const colors=['pink','cyan','gold','violet'];sequence.push(colors[Math.floor(Math.random()*colors.length)]);play()}
 function updateSelection(){
  count.textContent=selected.size+' de 3 selecionados';
  document.getElementById('confirmSelection').disabled=selected.size<2;
  for(const button of grid.querySelectorAll('.human-card')){
   const isSelected=selected.has(button.dataset.humanId);
   button.setAttribute('aria-pressed',String(isSelected));
   button.querySelector('.human-state').textContent=isSelected?'SELECIONADO':verified.has(button.dataset.humanId)?'DESBLOQUEADO':'BLOQUEADO';
  }
 }
 function renderPeople(){
    grid.replaceChildren();
  for(const person of people){
   const card=document.createElement('button');card.type='button';card.className='human-card';card.dataset.humanId=person.id;
   if(verified.has(person.id))card.classList.add('verified');
   const portrait=document.createElement('img');portrait.className='human-portrait';portrait.src='../assets/secret/'+person.image;portrait.alt=person.name;
   const info=document.createElement('span');info.className='human-card-info';
   const name=document.createElement('span');name.className='human-name';name.textContent=person.name;
   const state=document.createElement('span');state.className='human-state';
   info.append(name,state);card.append(portrait,info);
   card.addEventListener('click',()=>{
    const id=person.id;
    if(!verified.has(id)){currentPerson=person;identityAnswer.value='';identityStatus.textContent='';document.getElementById('identityPerson').textContent='Para desbloquear '+person.name+'.';identityDialog.showModal();identityAnswer.focus();return}
    if(selected.has(id))selected.delete(id);
    else if(selected.size<3)selected.add(id);
    updateSelection();
   });
   grid.append(card);
  }
  updateSelection();
 }
 function openPicker(){
  document.querySelector('.board').hidden=true;status.hidden=true;start.parentElement.hidden=true;
  picker.hidden=false;document.querySelector('.memory').classList.add('selecting-humans');document.body.classList.add('human-selection-active');renderPeople();
 }
 function openDialogue(){
  const key=[...selected].sort().join('|');
  const combinations={
   'sorcerer|sorceress|warrior':{line:'A senha da sala é Lavanda, mas eu geralmente to trabalhando lá dentro, então preste atenção',signature:'Ass Raja'},
    'alchemist|oculus|sorceress':{line:'Seu trabalho é apenas pegar o meu lugar simples assim, não me diga que não consegue fazer algo TÃO simples?',signature:'Ass ???'},
    'alchemist|sorcerer|warrior':{line:'Então guardaremos nossos armamentos na segunda camada?.. Certo',signature:'Ass: Guerreiro'},
    'sorcerer|sorceress':{line:'Mas temos o mesmo titulo? qual o-\nRaja corta sua fala: “Não importa, apenas aceite este destino irmão.”',signature:''},
    'alchemist|guide':{line:'“Não vejo um fim bom para nós”, diz A Guia.\n“Vamos tentar fazer diferente então”, o Alquimista sorri para a garota.',signature:''}
  };
  const dialogue=combinations[key];
  document.getElementById('dialogueLine').textContent=dialogue?.line||'Nenhuma fala para essa combinação.';
  document.getElementById('dialogueSignature').textContent=dialogue?.signature||'';
  document.getElementById('dialogueDialog').showModal();
 }
 start.addEventListener('click',()=>{sequence=[];round=0;inputIndex=0;start.textContent='REINICIAR';nextRound()});
 pads.forEach(pad=>pad.addEventListener('click',async()=>{
  if(running||inputBusy||!sequence.length)return;
  inputBusy=true;await flash(pad);inputBusy=false;
  if(pad.dataset.color!==sequence[inputIndex]){status.textContent='Sequência incorreta.';sequence=[];round=0;inputIndex=0;start.textContent='TENTAR NOVAMENTE';return}
  inputIndex++;
  if(inputIndex===sequence.length){
   round++;
   if(round>=4){status.textContent='Memória concluída.';sequence=[];await wait(450);openPicker();return}
   status.textContent='Correto! Próxima sequência.';await wait(500);nextRound();
  }
 }));
 identityForm.addEventListener('submit',event=>{
  event.preventDefault();if(!currentPerson)return;
  if(identityAnswer.value.trim().toLocaleLowerCase('pt-BR')!==currentPerson.answer.toLocaleLowerCase('pt-BR')){identityStatus.textContent='Nome incorreto.';identityAnswer.select();return}
  verified.add(currentPerson.id);identityDialog.close();renderPeople();
 });
 document.getElementById('identityCancel').addEventListener('click',()=>identityDialog.close());
 document.getElementById('clearSelection').addEventListener('click',()=>{selected.clear();updateSelection()});
 document.getElementById('confirmSelection').addEventListener('click',openDialogue);
 document.getElementById('dialogueBack').addEventListener('click',()=>{document.getElementById('dialogueDialog').close();selected.clear();updateSelection()});
 document.getElementById('back').addEventListener('click',()=>history.length>1?history.back():location.assign('../'));
})();
