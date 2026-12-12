import { ArrowUpRight } from 'lucide-react'

type Resource = {
  title: string
  url: string
  description: string
  language?: 'uk'
}

const groups: { title: string; links: Resource[] }[] = [
  {
    title: 'Запитання з відповідями',
    links: [
      {
        title: 'JavaScript Questions',
        url: 'https://github.com/lydiahallie/javascript-questions/blob/master/uk-UA/README.md',
        description: 'Спочатку передбач результат виконання коду, а потім розгорни відповідь із поясненням.',
        language: 'uk',
      },
      {
        title: 'Front End Interview Handbook · CSS',
        url: 'https://github.com/yangshun/front-end-interview-handbook/blob/main/website/contents/css-questions.md',
        description: 'Розбір специфічності, контекстів накладання, адаптивності й доступності.',
      },
      {
        title: 'Angular Interview Questions',
        url: 'https://github.com/sudheerj/angular-interview-questions#what-is-standalone-component',
        description: 'Питання з прикладами про standalone-компоненти, гідратацію та Signals.',
      },
    ],
  },
  {
    title: 'Практичні вправи',
    links: [
      {
        title: 'Front End Interview Handbook · UI',
        url: 'https://github.com/yangshun/front-end-interview-handbook/blob/main/website/contents/build-front-end-user-interfaces.md',
        description: 'Приклади завдань на реалізацію інтерфейсу та критерії оцінювання коду, UX і доступності.',
      },
      {
        title: 'React Learn · Effects',
        url: 'https://github.com/reactjs/react.dev/blob/main/src/content/learn/you-might-not-need-an-effect.md',
        description: 'Офіційні вправи з розв’язками про похідний стан, форми та випадки, коли потрібен useEffect.',
      },
      {
        title: 'Type Challenges',
        url: 'https://github.com/type-challenges/type-challenges',
        description: 'Задачі на систему типів TypeScript із тестами й розв’язками від спільноти.',
      },
      {
        title: 'PostgreSQL Exercises',
        url: 'https://github.com/AlisdairO/pgexercises/tree/master/questions',
        description: 'Вихідні файли вправ із відповідями на JOIN, агрегації та віконні функції.',
      },
    ],
  },
  {
    title: 'Системний дизайн і поведінкові питання',
    links: [
      {
        title: 'System Design Primer',
        url: 'https://github.com/donnemartin/system-design-primer#system-design-interview-questions-with-solutions',
        description: 'Задачі на проєктування сервісів зі зразками розв’язків і схемами.',
      },
      {
        title: 'Tech Interview Handbook · Behavioral',
        url: 'https://github.com/yangshun/tech-interview-handbook/blob/main/apps/website/contents/behavioral-interview-questions.md',
        description: 'Запитання про командну роботу, помилки й рішення, на які можна відповісти прикладами з власного досвіду.',
      },
    ],
  },
]

export function StudyResources() {
  return <>
    <h1 tabIndex={-1}>Ресурси для співбесід</h1>
    {groups.map(group => <section className="group" key={group.title}>
      <h2>{group.title}</h2>
      <ul className="question-list resource-list">
        {group.links.map(resource => <li key={resource.url}>
          <a className="question-row resource-link" href={resource.url}>
            <span className="row-label">
              <strong lang="en">{resource.title}</strong>
              <small>{resource.description}</small>
              <small className="resource-language">{resource.language === 'uk' ? 'Українською' : 'Англійською'}</small>
            </span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </li>)}
      </ul>
    </section>)}
  </>
}
