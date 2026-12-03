import {compactName as personName} from './people.js?v=12';
import {roles,isTask,taskRole,step} from './domain.js?v=15';
export const layers={governance:{id:1,name:'Портфельный / экспертный',short:'Экспертиза',color:'#1E3A8A'},realtime:{id:2,name:'Оперативно-ситуационный · 24/7',short:'ЦИО · 24/7',color:'#D97706'},asset:{id:3,name:'Промыслово-тактический',short:'Промысел',color:'#059669'},field:{id:4,name:'Полевой исполнительский',short:'Поле',color:'#475569'}};
export const roleLayers={expert:'governance',geology:'governance',pgim:'governance',service:'governance',duty:'realtime',engineer:'realtime',asset:'asset',petro:'asset',gti:'field',contractor:'field',master:'field',supervisor:'field',geonav:'field'};
export const identity=a=>({...layers[roleLayers[a.role]],key:roleLayers[a.role],person:personName(a.id)});
export function deadline(value,now=Date.now()){if(!value||!Number.isFinite(Date.parse(value)))return 'Срок не задан';const m=Math.ceil((Date.parse(value)-now)/60000);return m<0?'Просрочено на '+Math.abs(m)+' мин':m<60?'Осталось '+m+' мин':'Осталось '+Math.floor(m/60)+' ч '+m%60+' мин';}
const eventIndex=s=>({new:0,working:0,waiting:0,flow_pending:0,crew_response:0,confirmed:1,observe:1,assessed:2,approval:3,signed:3,execution:4,effect:5,closed:5})[s]??0;
export function tracker(db,a,route){
 const w=db.wells[route.well];if(!w)return null;
 const e=route.view==='event'?db.events.find(x=>x.id===route.event&&x.well===w.id):null;
 const make=(rows)=>rows.map(([title,bp,view])=>({title,bp,view,state:'pending',records:[]}));
 if(e){
  const quality=e.type==='quality',finished=['closed','effect','rejected','merged','verified_clear'].includes(e.state),endedEarly=finished&&!['closed','effect'].includes(e.state);
  const rows=quality?[['Восстановление','2.2','channels'],['Проверка данных','2.2','event']]:[['Проверка сигнала',e.type==='trajectory'?'2.7.1':'2.7.2','event'],['Оценка',e.type==='trajectory'?'2.7.1':'2.7.2','event'],['Мероприятия',e.type==='trajectory'?'2.8.1':'2.8.2','event'],['Согласование','2.9','event'],['Исполнение','2.10','event']];
  const steps=make(rows),index=quality?(finished?2:0):eventIndex(e.state),current=Math.min(index,steps.length-1);
  const conflict=e.measure&&e.measure.base!==w.program&&['assessed','approval','signed'].includes(e.state);
  const risk= !finished&&(e.alertLevel==='Тревога'||e.measure?.items?.some(x=>x.status==='failed')||conflict);
  const mine=!finished&&isTask(e,a);const responsible=['approval','signed'].includes(e.state)?['expert','geology'].filter(r=>e.state==='signed'||!e.measure?.signatures[r]).map(r=>roles[r]+' / '+personName(r)).join(' + '):(roles[taskRole(e)]||'Действий не ожидается')+(taskRole(e)?' / '+personName(e.assignee&&['working','waiting'].includes(e.state)?e.assignee:taskRole(e)==='duty'?'duty-a':taskRole(e)):'');
  steps.forEach((s,n)=>{s.state=endedEarly?(n===0?'ended':'pending'):index>n?'completed':n===current?(risk?'blocked':'current'):'pending';s.records=(e.thread||[]).filter(r=>r.action&&r.fromState!==r.toState&&(quality?r.action==='quality':eventIndex(r.fromState)===n&&eventIndex(r.toState)>n));});
  if(e.measure&&steps[3]?.state==='completed')steps[3].signatures=Object.entries(e.measure.signatures||{}).map(([role,r])=>({...r,role:roles[role]}));
  return {kind:'event',title:'Маршрут события '+e.id,steps,current,mine,responsible,deadline:deadline(e.dueAt),dueAt:e.dueAt,finished,event:e,reason:conflict?'Конфликт версии программы':risk?'Отклонение требует проверки и реакции':endedEarly?'Маршрут завершён без прохождения последующих этапов':'',target:'Действие по событию'};
 }
 if(route.view==='reports'){
  const r=w.reports.at(-1),idx=!r||r.status==='returned'?0:r.status==='review'?1:2,steps=make([['Подготовка рапорта','2.4','reports'],['Проверка','2.4','reports'],['Фиксация версии','2.4','reports']]);
  steps.forEach((s,n)=>{s.state=r?.status==='confirmed'?'completed':n<idx?'completed':n===idx?(r?.status==='returned'?'blocked':'current'):'pending';s.records=n===0&&r?[{at:r.at,actor:r.actor,text:'Рапорт передан'}]:n>0&&r?.status==='confirmed'?[{...r.review,text:'Рапорт подтверждён'}]:[]});
  return {kind:'report',title:'Рапорт'+(r?' · v'+r.version:''),steps,current:idx,mine:a.role===(idx===0?'contractor':idx===1?'supervisor':'none'),responsible:idx===0?roles.contractor:idx===1?roles.supervisor:'Версия зафиксирована',deadline:deadline(r?.dueAt),finished:r?.status==='confirmed',target:'Действие по рапорту',reason:r?.status==='returned'?r.review?.reason:''};
 }
 const steps=make([['Бурение на бумаге','2.1','docs'],['Каналы данных','2.2','channels'],['Бурение и мониторинг','2.3–2.10','monitor'],['Уроки','2.11','docs'],['Подготовка освоения','2.12–2.14','process'],['Освоение','2.15–2.16','process'],['Паспорт','2.17','process']]);
 steps[0].state=w.bnb.length?'completed':'unknown';steps[0].records=w.bnb.slice(-1);
 steps[1].state=w.channelConfirmed?'completed':w.channel==='gap'?'blocked':'unknown';steps[1].records=db.audit.filter(r=>r.entity===w.id&&r.action==='channel').slice(-1);
 steps[2].state=w.channel==='gap'?'blocked':'current';
 const tasks=db.events.filter(e=>e.well===w.id&&isTask(e,a));
 return {kind:'well',title:'Жизненный цикл скважины · Б2',steps,current:2,mine:tasks.length>0,responsible:'ЦИО · подрядчик · супервайзер',deadline:'Срок не задан',finished:false,targetEvent:tasks[0]?.id,reason:w.channel==='gap'?'Нет телеметрии. Технологическая оценка недоступна':'Сопровождение и отчётность идут параллельно. События имеют отдельные маршруты.'};
}
