/* Complete lessons and independent exams, using the common durable family client. */
(() => {
 'use strict';
 const F=window.FamilyLearning,APP='englisch-angelina';
 const extra={
  welcome:[['We ___ in class.',['am','is','are'],2],['Which greeting fits the morning?',['Good morning!','Good night!','Goodbye!'],0]],
  u1:[['One child, two ___.',['childs','children','childes'],1],['It is my brother___ bag.',["’s","s’",'s'],0]],
  u2:[['Which sentence asks for help?',['Can you repeat that, please?','I am a ruler.','It is Monday.'],0],['Are they ready? Yes, they ___.',['is','am','are'],2]],
  u3:[['___ your friends play chess?',['Does','Do','Is'],1],['Mia ___ like spiders.',["don’t","doesn’t",'not'],1]],
  u4:[['We have a dog. It is ___ dog.',['our','us','they'],0],['Which date means der dritte Juni?',['the third of June','the three June','the June thirdth'],0]],
  u5:[['Last weekend, we ___ to the park.',['go','went','going'],1],['Which instruction means links abbiegen?',['Turn right.','Go straight on.','Turn left.'],2]],
  u6:[['You must ___ your coat.',['wear','wears','wearing'],0],['Yesterday, I ___ at home.',['were','was','am'],1]]
 };
 const originalBind=bind;
 bind=function(){originalBind();if(view==='lessons')wireLesson();};
 function wireLesson(){
  const u=UNITS.find(x=>x.id===currentUnit),unit=APP+'.lesson.'+u.id;
  const questions=[[u.check.q,u.check.a,u.check.ok],...extra[u.id]],box=document.querySelector('.mini-check');
  box.replaceChildren();const title=document.createElement('h2');title.textContent='Mini-Check · 3 Aufgaben';box.append(title);
  const form=document.createElement('form');let attempt=null;
  form.addEventListener('change',()=>{if(!attempt)attempt=F.beginUnit(unit);});
  questions.forEach(([prompt,options],i)=>{
   const group=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=(i+1)+'. '+prompt;group.append(legend);
   options.forEach((value,j)=>{const label=document.createElement('label'),input=document.createElement('input');input.type='radio';input.name='q'+i;input.value=String(j);input.required=true;label.append(input,document.createTextNode(' '+value));group.append(label);});form.append(group);
  });
  const submit=document.createElement('button');submit.className='btn primary';submit.textContent='Lektion abschließen';form.append(submit);box.append(form);
  form.onsubmit=e=>{e.preventDefault();if(!form.reportValidity())return;
   attempt??=F.beginUnit(unit);const evidence=questions.map((q,i)=>F.proof(unit+'.q'+i,Number(form.elements['q'+i].value)===q[2]));
   F.record(attempt,evidence);if(!state.lessons.includes(u.id))state.lessons.push(u.id);save();
   form.querySelectorAll('input,button').forEach(x=>x.disabled=true);
   const result=document.createElement('p');result.setAttribute('role','status');result.textContent=evidence.filter(x=>x.choice_id===0).length+' von 3 richtig. Lektion gespeichert; die Übertragung läuft automatisch.';box.append(result);
   questions.forEach(([prompt,options,correct],i)=>{const note=document.createElement('p');note.textContent=(i+1)+'. '+prompt+' → '+options[correct];box.append(note);});
  };
 }
 let exam=null;
 const originalTests=testsView;
 testsView=function(){
  if(exam)return examMarkup();
  const html=originalTests();if(test)return html;
  return html+'<section class="card" style="margin-top:20px"><h2>Klassenarbeit · Familien-XP</h2><p>10 Grammatikaufgaben ohne Lösungshinweise. Alle Antworten ausfüllen und am Ende abgeben.</p><button class="btn primary" id="family-exam-start">Klassenarbeit starten</button></section>';
 };
 function examMarkup(){
  if(exam.done)return '<section class="card result"><h2>Klassenarbeit abgegeben</h2><p>'+exam.correct+' von 10 richtig. Die Übertragung läuft automatisch.</p><button class="btn" id="family-exam-back">Zurück zu den Tests</button></section>';
  return '<section class="card"><h1>Klassenarbeit</h1><p>Alle 10 Aufgaben beantworten. Lösungen werden erst nach dem Abgeben gezeigt.</p><form id="family-exam-form">'+exam.questions.map(({q},i)=>'<fieldset><legend>'+esc((i+1)+'. '+q[0])+'</legend>'+q[1].map((v,j)=>'<label style="display:block"><input type="radio" required name="exam'+i+'" value="'+j+'"> '+esc(v)+'</label>').join('')+'</fieldset>').join('')+'<button class="btn primary">Arbeit abgeben</button></form></section>';
 }
 const lessonBind=bind;
 bind=function(){lessonBind();
  const start=document.querySelector('#family-exam-start');if(start)start.onclick=()=>{exam={attempt:F.beginUnit(APP+'.exam'),questions:shuffle(grammarQuestions.map((q,i)=>({q,i}))).slice(0,10),done:false};render();};
  const form=document.querySelector('#family-exam-form');if(form)form.onsubmit=e=>{e.preventDefault();if(exam.done||!form.reportValidity())return;
   const evidence=exam.questions.map(({q,i},n)=>F.proof(APP+'.grammar.'+i,Number(form.elements['exam'+n].value)===q[2]));
   exam.correct=evidence.filter(x=>x.choice_id===0).length;exam.done=true;F.record(exam.attempt,evidence);
   state.tests.push({date:new Date().toISOString(),type:'Klassenarbeit',pct:exam.correct*10});save();render();};
  const back=document.querySelector('#family-exam-back');if(back)back.onclick=()=>{exam=null;render();};
 };
 const fresh=[
  ['Eva and I ___ good friends.','are','is','am'],['There ___ a lamp on the desk.','is','are','am'],
  ['A woman, two ___.','women','womans','womanes'],['This bag belongs to Kim. It is ___ bag.','her','his','their'],
  ['Every Tuesday, Leo ___ his grandma.','visits','visit','visiting'],['___ your sister collect stamps?','Does','Do','Is'],
  ['Last night, we ___ a film.','watched','watch','watches'],['Did Ben ___ the window?','open','opened','opens'],
  ['The children ___ tired yesterday.','were','was','are'],['You can ___ here.','sit','sits','sitting'],
  ['My birthday is ___ September.','in','on','at'],['Turn left ___ the library.','at','on','in']
 ];
 F.addMastery(APP+'.core','Englisch · Klasse 5',()=>shuffle(fresh.map((q,i)=>({id:APP+'.fresh.'+i,prompt:q[0],options:q.slice(1)}))).slice(0,10));
 render();
})();
