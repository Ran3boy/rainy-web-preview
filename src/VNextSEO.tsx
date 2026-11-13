import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Plus, Search } from 'lucide-react';
import { SnippetDemo } from './ServiceDemos';
import { Breadcrumbs } from './StructurePages';
import { categories, serviceItems } from './serviceArchitecture';
import { SearchResultStory, ContextCTA } from './VNextShared';
import type { Open } from './ui';

const problems = [
  {
    name: 'Из поиска почти не приходят',
    action: 'Проверю, какие страницы есть в поиске',
    description: 'Проверю индексацию и сопоставлю структуру сайта с тем, что ищут покупатели. По итогам определю, что стоит исправить в первую очередь.',
  },
  {
    name: 'Позиции перестали расти',
    action: 'Разберу запросы и страницы, которые по ним показываются',
    description: 'Проверю содержание, мета-теги, внутренние ссылки и технические ограничения. Сравню динамику позиций с поисковыми визитами.',
  },
  {
    name: 'Готовлю к запуску новый сайт',
    action: 'Подготовлю сайт к поиску до запуска',
    description: 'Согласую назначение страниц, требования к содержанию и мета-тегам. После запуска проверю, доступны ли страницы поиску.',
  },
];

const workflow = [
  ['Аудит', 'Список проблем с приоритетами', 'Проверяю сайт и доступные данные. Выделяю ошибки и страницы, с которых стоит начать.'],
  ['Структура', 'Карта страниц и запросов', 'Группирую запросы, чтобы определить, какие страницы создавать и какие объединять.'],
  ['Содержание', 'Рекомендации и изменения страниц', 'Уточняю тексты, заголовки, мета-теги и внутренние ссылки для каждой задачи.'],
  ['Техника', 'Проверенные технические изменения', 'Работаю с индексацией, доступностью страниц, дублями и ограничениями платформы.'],
  ['Измерение', 'Отчёт с источниками и периодами', 'В Topvisor проверяю позиции запросов, в Метрике — поисковые визиты. Заявки и продажи учитываю отдельно при наличии данных.'],
] as const;

const formats = [
  ['Разовая задача', 'Например, аудит сайта или доработка выбранных страниц. Согласуем объём и результат.'],
  ['Работа по этапам', 'От исследования до внедрения. Согласуем приоритеты и проверим изменения на каждом этапе.'],
  ['Сопровождение', 'Слежу за позициями и визитами, планирую доработки и отчитываюсь о выполненных изменениях.'],
] as const;

const faq = [
  ['Можно начать с одной страницы?', 'Да. Отдельно можно заказать техническую проверку, доработку содержания и мета-тегов или оптимизацию страницы. Для начала пришлите её адрес и опишите задачу.'],
  ['Когда будет результат?', 'Срок зависит от состояния сайта, конкуренции и состава изменений. До начала согласуем этапы и способ проверки. Срок выхода в топ гарантировать нельзя.'],
  ['От чего зависит стоимость?', 'От состояния сайта, числа страниц, платформы, объёма исследования и сложности внедрения. Стоимость и условия оплаты согласуем после оценки задачи.'],
  ['Что будет в отчёте?', 'Список выполненных изменений, позиции согласованных запросов и поисковые визиты с указанием источников и периодов. Заявки и продажи учитываются отдельно.'],
] as const;

const seo = categories.find(category => category.id === 'seo')!;
const inventory = serviceItems.filter(item => item.category === 'seo');
const groups = [...new Set(inventory.map(item => item.group))].map(name => ({
  name,
  tasks: inventory.filter(item => item.group === name),
}));

export default function SEOPage({ open }: { open: Open }) {
  const [problem, setProblem] = useState(0);
  const [stage, setStage] = useState(0);
  const [group, setGroup] = useState(0);
  const [selected, setSelected] = useState(groups[0].tasks[0].id);
  const currentProblem = problems[problem];

  return (
    <article className="v-next seo-next">
      <div className="container">
        <Breadcrumbs label="SEO-продвижение" parent />
        <header className="seo-signature">
          <div className="seo-offer">
            <h1>SEO.<br />Сначала —<br /><span>суть.</span></h1>
            <p>Улучшаю структуру, содержание и техническую основу сайта, чтобы нужные страницы находили в Яндексе и Google.</p>
            <button className="vn-button" onClick={() => open({ kind: 'contact', value: seo.name })}>
              Обсудить ваш сайт<ArrowUpRight size={20} aria-hidden="true" />
            </button>
            <a className="vn-link" href="#seo-results">
              Посмотреть результаты<ArrowDown size={18} aria-hidden="true" />
            </a>
            <div className="seo-offer-note">
              <Search size={20} aria-hidden="true" />
              <p>Работаю лично. Только органический поиск, без рекламы.</p>
            </div>
          </div>
          <div className="seo-hero-tool">
            <div className="tool-heading">
              <span>Как страница выглядит в поиске</span><span>Попробуйте изменить</span>
            </div>
            <SnippetDemo />
          </div>
        </header>

        <section className="vn-section seo-problems">
          <div className="editorial-heading">
            <h2>С чего начать?</h2>
          </div>
          <div className="problem-layout">
            <div className="problem-picker" role="group" aria-label="Исходная ситуация">
              {problems.map(({ name }, index) => (
                <button key={name} aria-pressed={problem === index} aria-controls="seo-problem-response" onClick={() => setProblem(index)}>
                  {name}<ArrowRight size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="problem-response" id="seo-problem-response" aria-live="polite">
              <h3>{currentProblem.action}</h3>
              <p>{currentProblem.description}</p>
              <button className="vn-link" onClick={() => open({ kind: 'contact', value: `SEO: ${currentProblem.name}` })}>
                Разобрать мою ситуацию<ArrowUpRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <section className="vn-section seo-evidence" id="seo-results">
          <div className="editorial-heading">
            <h2>Результат <span>в поиске</span></h2>
            <Link className="vn-link" to="/cases/?filter=seo">Другие SEO-кейсы<ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <SearchResultStory open={open} />
          <p className="seo-evidence-note">Позиции показывают место сайта в выдаче, визиты — переходы из поиска. Заявки и продажи измеряются отдельно.</p>
        </section>
      </div>

      <section className="seo-workflow paper-surface">
        <div className="container">
          <div className="editorial-heading">
            <h2>Как проходит <span>SEO-работа</span></h2>
          </div>
          <ol className="workflow-track">
            {workflow.map(([name], index) => (
              <li key={name}>
                <button aria-pressed={stage === index} aria-controls="seo-workflow-output" onClick={() => setStage(index)}>
                  <span aria-hidden="true">{index + 1}</span><strong>{name}</strong>
                </button>
              </li>
            ))}
          </ol>
          <div className="workflow-output" id="seo-workflow-output" aria-live="polite">
            <h3>{workflow[stage][1]}</h3>
            <p>{workflow[stage][2]}</p>
          </div>
        </div>
      </section>

      <div className="container">
        <section className="vn-section seo-scope">
          <div className="editorial-heading">
            <h2>Задачи по SEO</h2>
            <p>16 задач. Можно выбрать одну или связать несколько.</p>
          </div>
          <div className="seo-group-picker" role="group" aria-label="Направления SEO-работ">
            {groups.map(({ name, tasks }, index) => (
              <button key={name} aria-pressed={group === index} aria-controls={`seo-group-${index}`} onClick={() => {
                if (group === index) return;
                setGroup(index);
                setSelected(tasks[0].id);
              }}>
                <span>{name}</span>
                <small>{tasks.length} {tasks.length === 5 ? 'задач' : 'задачи'}</small>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
          {groups.map(({ name, tasks }, index) => (
            <div key={name} id={`seo-group-${index}`} className="seo-group-panel" hidden={group !== index}>
              <div className="seo-task-picker" role="group" aria-label={`Задачи: ${name}`}>
                {tasks.map(task => (
                  <button key={task.id} aria-pressed={selected === task.id} aria-controls={`seo-task-${task.id}`} onClick={() => setSelected(task.id)}>
                    {task.name}<ArrowRight size={16} aria-hidden="true" />
                  </button>
                ))}
              </div>
              <div className="seo-task-output" aria-live="polite">
                {tasks.map(task => (
                  <div key={task.id} id={`seo-task-${task.id}`} hidden={selected !== task.id}>
                    <h3>{task.name}</h3>
                    <p className="seo-task-description">{task.shortDescription}</p>
                    <p className="seo-task-conditions">{task.capabilities[1]}</p>
                    <button className="vn-link" onClick={() => open({ kind: 'contact', value: task.name })}>
                      Обсудить эту задачу<ArrowUpRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button className="vn-link seo-scope-priorities" onClick={() => open({ kind: 'contact', value: 'SEO: определить приоритеты для сайта' })}>
            Обсудить приоритеты<ArrowUpRight size={18} aria-hidden="true" />
          </button>
        </section>

        <section className="vn-section seo-terms">
          <h2>Форматы и условия <span>работы</span></h2>
          <div className="seo-terms-layout">
            <div>
              <dl className="seo-format-list">
                {formats.map(([name, description]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{description}</dd>
                  </div>
                ))}
              </dl>
              <p className="seo-terms-note">Состав работ, стоимость и оплату согласуем после оценки сайта.</p>
              <div className="seo-ownership">
                <Check size={20} aria-hidden="true" />
                <p>Материалы и доступы остаются у вас. По возможности подключаю аналитику на ваши аккаунты. Работу обсуждаем напрямую.</p>
              </div>
            </div>
            <div className="vn-faq">
              <h3>Частые вопросы</h3>
              {faq.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}<Plus size={20} aria-hidden="true" /></summary>
                  <p>{answer}</p>
                </details>
              ))}
              <details>
                <summary>Какие инструменты использую?<Plus size={20} aria-hidden="true" /></summary>
                <ul className="seo-tools-list">{seo.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
              </details>
            </div>
          </div>
        </section>
        <ContextCTA open={open} title="Посмотрим на ваш сайт?" context={seo.name} copy="Пришлите адрес сайта и опишите задачу. Помогу определить, с чего начать." />
      </div>
    </article>
  );
}
