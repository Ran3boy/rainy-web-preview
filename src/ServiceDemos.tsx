import {useState} from 'react';
import {ArrowUpRight, Check, Code2, MapPin, Search, ChevronRight, Braces, FileText, Monitor, Smartphone, Plus, Minus} from 'lucide-react';
import {inspectSnippet} from './seo.mjs';

export const services=[
  {id:'development',name:'Разработка',line:'Из идеи — в работающий интерфейс.',body:'Структура, дизайн и код решают одну задачу. Посмотрите, как меняется одна и та же страница.',result:'Вы получаете адаптивный сайт с понятной структурой. Доступы остаются у вас.'},
  {id:'seo',name:'SEO',line:'Страница отвечает на запрос.',body:'Измените заголовок и описание и посмотрите, как страница может выглядеть в поиске.',result:'Определяю приоритеты, устраняю технические проблемы и дорабатываю нужные страницы.'},
  {id:'aeo',name:'GEO / AEO',line:'Факты о вашем бизнесе.',body:'Помогаю ясно описать, кто вы, чем занимаетесь, где работаете и чем это можно подтвердить.',result:'На сайте появляются факты, которые легко найти и проверить. Появление в ответах ИИ не гарантируется.'},
  {id:'pf',name:'Поведенческие факторы',line:'От запроса к проверке.',body:'Сопоставляю запросы, страницы и изменения позиций. Выберите запрос, чтобы увидеть, что стоит проверить.',result:'Работу с поведенческими факторами и мониторинг обсуждаем отдельно. При манипуляциях выдачей есть риски санкций. Рост без риска не гарантируется.'},
  {id:'local',name:'Геосервисы',line:'Бизнес, который легко найти.',body:'Карточка помогает принять решение ещё до перехода на сайт. Проверьте, какие сведения клиенту нужны в первую очередь.',result:'Оформляю карточку в Яндекс Бизнесе, Картах или 2ГИС.'},
] as const;
export type ServiceId=typeof services[number]['id'];

function DevelopmentDemo(){
  const [phase,setPhase]=useState<'structure'|'design'|'code'>('design');
  return <div className="development-demo">
    <div className="demo-toolbar"><span>От идеи до интерфейса</span><div className="segmented" aria-label="Представление страницы">{(['structure','design','code'] as const).map((p,i)=><button key={p} aria-pressed={p===phase} onClick={()=>setPhase(p)}>{['Структура','Дизайн','Код'][i]}</button>)}</div></div>
    {phase==='code'?<div className="code-example"><Code2 size={28}/><pre><code>{'<main>\n  <h1>Меньше шума.\n      Больше смысла.</h1>\n  <a href="#collection">\n    Смотреть коллекцию\n  </a>\n</main>'}</code></pre><p>В коде видно, где заголовок страницы и куда ведёт ссылка.</p></div>:<div className={`sample-site ${phase}`}>
      <div className="sample-nav"><b>forma</b><span>Предметы для жизни</span><ArrowUpRight size={18}/></div>
      <div className="sample-body"><div><h4>Меньше шума.<br/>Больше смысла.</h4><p>Продуманные предметы.<br/>Ничего лишнего.</p><span className="sample-link">Смотреть коллекцию <ArrowUpRight size={16}/></span></div><div className="sample-object" aria-hidden="true"><div/><div/><div/></div></div>
      <div className="sample-bottom"><span>Форма следует за смыслом.</span><span>Новая коллекция</span></div>
    </div>}
    <p className="demo-disclaimer">Учебный макет вымышленного бренда forma.</p>
  </div>;
}

export function SnippetDemo(){
  const [title,setTitle]=useState('Сайты с характером — дизайн и разработка | Rainy Web');
  const [description,setDescription]=useState('От структуры и дизайна до запуска и SEO. Прямая работа со специалистом. Все материалы и доступы остаются у вас.');
  const [mobile,setMobile]=useState(false);
  const analysis=inspectSnippet(title,description);
  return <div className="snippet-demo">
    <div className="demo-toolbar"><span><Search size={16}/> Сниппет страницы</span><div className="segmented"><button aria-label="Предпросмотр на компьютере" aria-pressed={!mobile} onClick={()=>setMobile(false)}><Monitor size={17}/></button><button aria-label="Предпросмотр на телефоне" aria-pressed={mobile} onClick={()=>setMobile(true)}><Smartphone size={17}/></button></div></div>
    <div className={`search-preview ${mobile?'mobile-preview':''}`}><div className="search-domain"><span className="search-avatar">R</span><div>Rainy Web<small>ran3boy.github.io › rainy-web-preview › services</small></div></div><div className="search-title">{title.trim()||'Заголовок страницы'}</div><p>{description.trim()||'Здесь появится описание страницы.'}</p></div>
    <div className="snippet-fields"><label>Заголовок страницы <span>{analysis.length} знаков</span><input value={title} maxLength={180} onChange={e=>setTitle(e.target.value)}/></label><label>Описание страницы<textarea rows={3} value={description} maxLength={450} onChange={e=>setDescription(e.target.value)}/></label></div>
    <div className="snippet-feedback" role="status"><p>{analysis.titleNote}</p><p>{analysis.descriptionNote}</p></div>
    <p className="demo-disclaimer">Это пример. Поисковик может показать другой заголовок или описание. Текст остаётся в вашем браузере.</p>
  </div>;
}

function AeoDemo(){
  const [open,setOpen]=useState('service');
  const facts=[{id:'service',label:'Что делаете',value:'Разработка сайтов и SEO',explain:'Услуга описана текстом на отдельной странице сайта.',icon:Braces},{id:'author',label:'Кто отвечает',value:'Николай Иванов · Rainy Web',explain:'На сайте указано, кто выполняет работу, чем он занимается и как с ним связаться.',icon:FileText},{id:'region',label:'Где работаете',value:'Удалённо по России',explain:'Я работаю удалённо. Выбор города не означает, что в нём есть офис.',icon:MapPin}];
  return <div className="aeo-demo"><div className="demo-toolbar"><span>От утверждения — к источнику</span><Braces size={20}/></div><div className="facts-document"><span className="document-label">Факты о Rainy Web</span>{facts.map(f=><button key={f.id} aria-expanded={open===f.id} onClick={()=>setOpen(open===f.id?'':f.id)}><f.icon size={20}/><span><small>{f.label}</small><strong>{f.value}</strong>{open===f.id&&<p>{f.explain}</p>}</span>{open===f.id?<Minus size={18}/>:<Plus size={18}/>}</button>)}</div><p className="aeo-output"><Check size={18}/> Факты доступны текстом и связаны по смыслу.</p><p className="demo-disclaimer">Факты о Rainy Web связаны с источником. Появление в ответах ИИ не гарантируется.</p></div>;
}

function PfDemo(){
  const [selected,setSelected]=useState(0);
  const rows=[['разработка сайта услуг','/services/development/','Проверить соответствие запросу и содержание страницы.'],['seo-аудит сайта','/services/seo/','Проверить, понятно ли, чем аудит отличается от продвижения.'],['оформление яндекс бизнеса','/services/maps/','Проверить, где доступна услуга, что в неё входит и как связаться.']];
  return <div className="pf-demo"><div className="demo-toolbar"><span>Запрос → страница → действие</span><Search size={19}/></div><div className="query-table"><div className="query-head"><span>Пример запросов</span><span>Открыть</span></div>{rows.map((r,i)=><button key={r[0]} aria-pressed={selected===i} onClick={()=>setSelected(i)}><span>{r[0]}<small>{r[1]}</small></span><ChevronRight size={20}/></button>)}</div><div className="query-action"><h4>{rows[selected][2]}</h4><span>Предмет проверки</span><p>Фиксируем дату, регион, устройство и поисковую систему. Изменение позиции само по себе не доказывает причину.</p></div><p className="demo-disclaimer">Учебный пример с условными запросами. Искусственные действия искажают данные о поведении людей. Манипуляции выдачей могут привести к санкциям.</p></div>;
}

function LocalDemo(){
  const [fields,setFields]=useState(['address']);
  const entries=[['address','Адрес и маршрут'],['hours','Часы работы'],['contact','Как записаться']];
  const toggle=(id:string)=>setFields(a=>a.includes(id)?a.filter(x=>x!==id):[...a,id]);
  return <div className="local-demo"><div className="demo-toolbar"><span>Соберите полезную карточку</span><MapPin size={20}/></div><div className="local-workspace"><div className="local-map" aria-hidden="true"><span className="map-park"/><span className="map-road"/><span className="map-pin"><MapPin size={26}/></span><span className="map-label">Условная схема</span></div><div className="business-profile"><h4>Мастерская N</h4><small>Вымышленный бизнес</small><p>Ремонт и обслуживание</p>{fields.includes('address')&&<span><MapPin size={16}/> Адрес и маршрут указаны</span>}{fields.includes('hours')&&<span><Check size={16}/> Время работы указано</span>}{fields.includes('contact')&&<span><Check size={16}/> Способ записи указан</span>}</div></div><fieldset className="local-fields"><legend>Какие сведения показать?</legend>{entries.map(([id,label])=><label key={id}><input type="checkbox" checked={fields.includes(id)} onChange={()=>toggle(id)}/>{label}</label>)}</fieldset><p className="demo-disclaimer">Карточка вымышленной мастерской. Полезные сведения помогают клиенту, но не гарантируют высокое место в выдаче.</p></div>;
}

export default function ServiceDemos({active}:{active:ServiceId}) {
  return <div className="demo-content" key={active}>{active==='development'?<DevelopmentDemo/>:active==='seo'?<SnippetDemo/>:active==='aeo'?<AeoDemo/>:active==='pf'?<PfDemo/>:<LocalDemo/>}</div>;
}
