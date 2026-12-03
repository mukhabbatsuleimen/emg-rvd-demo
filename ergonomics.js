// Screen-level composition only. Domain actions remain in app.js/domain.js.
const labels={home:['Модели ЦД','Показатели и процессы','Открытые заявки'],drilling:['Показатели и процессы','Скважины','Открытые заявки'],monitor:['Параметры РВД','Инженерный контекст','События'],process:['Карта БП','События процесса'],workbench:['Модели ЦД','Мои задачи','Скважины'],channels:['Поток данных','События качества','Состав каналов ГТИ']};
const compactNames={'Действие по событию':'Ситуация и действие','Признаки и контекст сигнала':'Признаки','Реакция буровой · наблюдение ЦИО':'Реакция буровой','Единая цепочка уведомлений':'Уведомления','Наблюдения буровой':'Наблюдения','Ручные наблюдения оператора ГТИ':'Наблюдения ГТИ','Данные и модели, требующие подтверждения':'Источники данных'};
export const screens={};
export function arrangeScreen(main,view,key,icon){
 const forms=new Map(),details=new Map(),children=[...main.children],fixed=[],summary=[],panels=[];let pendingTitle='',pending=[];
 const add=(el,title)=>{panels.push({el,title:title||el.querySelector('h3,h2')?.textContent||'Подробности'});};
 for(const el of children){
  if(el.matches('.wellbar,.pagehead,.ciohead,.assettabs,.wellmodelselect,.toolbar,.requesttabs')){fixed.push(el);continue}
  if(el.matches('.metrics,.bigstrip,.eventmeta')){summary.push(el);continue}
  if(el.matches('.workflow')){el.classList.add('compact-workflow');summary.push(el);continue}
  if(el.matches('.sectiontitle')){pendingTitle=el.querySelector('h2')?.textContent||'';continue}
  if(el.matches('.riskshortcut'))continue;
  if(el.matches('.note,.dashboardhint,.drillsecondary')){pending.push(el);continue}
  if(el.matches('.supporttask')){if(panels.length)panels.at(-1).el.append(el);else pending.push(el);continue}
  if(view==='event'&&el.matches('.split')){for(const c of el.querySelectorAll(':scope > div > .card'))add(c,c.querySelector('h3')?.textContent);continue}
  if(['docs','reports','supervision'].includes(view)&&el.matches('.split')){for(const c of el.querySelectorAll(':scope > .card'))add(c,c.querySelector('h3')?.textContent);continue}
  if(el.matches('.riskintro')){el.classList.add('note');pending.push(el);continue}
  const wrapper=document.createElement('div');wrapper.className='panel-content';
  for(const item of pending){if(item.matches('.note')){const b=document.createElement('button');b.className='context-button';b.dataset.screenContext=String(details.size);b.innerHTML=icon('info')+'<span>Контекст и допущения</span>';details.set(b.dataset.screenContext,item.outerHTML);wrapper.append(b);}else wrapper.append(item)}pending=[];
  wrapper.append(el);add(wrapper,pendingTitle||el.querySelector('h3,h2')?.textContent);pendingTitle='';
 }
 if(!panels.length){const box=document.createElement('div');box.className='panel-content';pending.forEach(e=>box.append(e));add(box,'Обзор');pending=[]}
 if(pending.length&&panels.length){const b=document.createElement('button');b.className='context-button';b.dataset.screenContext='trailing';b.innerHTML=icon('info')+'<span>Контекст и допущения</span>';details.set('trailing',pending.map(e=>e.outerHTML).join(''));panels.at(-1).el.append(b)}
 for(const p of panels){
  for(const f of p.el.querySelectorAll('form[data-command]')){if(f.closest('details'))continue;const id=String(forms.size),submit=f.querySelector('button[type="submit"]'),title=submit?.textContent.trim()||'Заполнить форму';forms.set(id,{title,html:f.outerHTML});const b=document.createElement('button');b.type='button';b.className=f.dataset.command==='contact'?'form-launch optional-note':'primary form-launch';b.dataset.screenForm=id;b.innerHTML=icon('square-pen')+'<span>'+title+'</span>';f.replaceWith(b)}
  for(const disclosure of p.el.querySelectorAll('details')){const id='detail-'+details.size,title=disclosure.querySelector('summary')?.textContent.trim()||'Подробнее';const copy=disclosure.cloneNode(true);copy.querySelector('summary')?.remove();details.set(id,copy.innerHTML);const b=document.createElement('button');b.className='detail-launch';b.dataset.screenDetail=id;b.dataset.detailTitle=title;b.innerHTML=icon('panel-top-open')+'<span>'+title+'</span>'+icon('chevron-right');disclosure.replaceWith(b)}
 }
 for(const p of panels){const cards=[...(p.el.matches('.card')?[p.el]:[]),...p.el.querySelectorAll('.card')];for(const c of cards){if(c.querySelector('h3')?.textContent!=='Действие по событию')continue;const controls=[...c.children].filter(e=>e.matches('button,.actions,.secondaryactions'));if(!controls.length)continue;const rail=document.createElement('div');rail.className='action-rail';rail.setAttribute('role','group');rail.setAttribute('aria-label','Действия по событию');for(const el of controls){if(el.matches('button'))rail.append(el);else{rail.append(...el.children);el.remove()}}c.querySelector('.cardhead').after(rail);}}
 main.replaceChildren();main.classList.add('ergonomic');main.dataset.screen=view;
 const top=document.createElement('div');top.className='screen-head';fixed.forEach(el=>top.append(el));main.append(top);
 if(summary.length){const s=document.createElement('div');s.className='screen-summary';summary.forEach(el=>s.append(el));main.append(s)}
 const tabs=document.createElement('div');tabs.className='screen-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Разделы экрана');
 let selected=screens[key]??(view==='workbench'?Math.min(1,panels.length-1):0);if(selected>=panels.length)selected=0;
 panels.forEach((p,idx)=>{const name=compactNames[p.title]||labels[view]?.[idx]||(p.title==='Подробности'?'Обзор':p.title);const tab=document.createElement('button');tab.type='button';tab.role='tab';tab.id='screen-tab-'+idx;tab.dataset.screenTab=String(idx);tab.setAttribute('aria-controls','screen-panel-'+idx);tab.setAttribute('aria-selected',String(selected===idx));tab.tabIndex=selected===idx?0:-1;tab.innerHTML='<span>'+name+'</span>';tabs.append(tab);p.el.id='screen-panel-'+idx;p.el.classList.add('screen-panel');p.el.setAttribute('role','tabpanel');p.el.setAttribute('aria-labelledby',tab.id);p.el.hidden=idx!==selected;});
 main.append(tabs);const body=document.createElement('div');body.className='screen-body';panels.forEach(p=>body.append(p.el));main.append(body);
 // Expanded card views are snapshots of the current screen, with the same action controls.
 for(const c of body.querySelectorAll('.card')){if(/ИИ|Сигнал и телеметрия/.test(c.querySelector('h3')?.textContent||''))c.classList.add('ai-highlight');const h=c.querySelector('.cardhead');if(!h)continue;const id='card-'+details.size,title=h.querySelector('h3')?.textContent||'Подробности';const copy=c.cloneNode(true);details.set(id,copy.innerHTML);const b=document.createElement('button');b.className='iconbtn expand-card';b.dataset.screenDetail=id;b.dataset.detailTitle=title;b.title='Развернуть: '+title;b.setAttribute('aria-label','Развернуть: '+title);b.innerHTML=icon('maximize-2');h.append(b)}
 return {forms,details,panels,key,selected};
}
export function selectScreen(main,state,index){if(index<0||index>=state.panels.length)return;screens[state.key]=index;state.selected=index;main.querySelectorAll('[data-screen-tab]').forEach((el,idx)=>{el.setAttribute('aria-selected',String(idx===index));el.tabIndex=idx===index?0:-1});state.panels.forEach((p,idx)=>p.el.hidden=idx!==index);}
