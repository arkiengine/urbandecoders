import { readCourse, chaptersOf, element, number } from './course.js';

// Keep the static outline as a fallback for crawlers and offline readers.
async function updateCurriculum() {
  const course = await readCourse('interactive-house/course.json');
  const chapters = chaptersOf(course);
  const links = [];
  const modules = [];
  const base = 'interactive-house/index.html#';
  for (const [index, chapter] of chapters.entries()) {
    const item = element('li', undefined, 'mod');
    item.id = 'm' + (index + 1);
    const body = element('div', undefined, 'mod__body');
    const tasks = element('ul');
    tasks.append(...chapter.tasks.map(text => element('li', text)));
    const heading = element('h3');
    const play = element('a', chapter.title + ' ↗');
    play.href = base + chapter.id;
    heading.append(play);
    body.append(heading, tasks);
    item.append(element('div', number(index + 1), 'mod__no'), body);
    modules.push(item);
    const link = element('a', number(index + 1) + '  ' + chapter.title);
    link.href = '#' + item.id;
    const entry = element('li');
    entry.append(link);
    links.push(entry);
  }
  document.querySelector('#curriculum .tpl-toc ul').replaceChildren(...links);
  document.querySelector('#curriculum .mods').replaceChildren(...modules);
  document.querySelector('#curriculum h2').textContent = chapters.length + ' modules.';
  const length = document.querySelector('.volume-spec div:nth-child(2) dd');
  length.textContent = length.textContent.replace(/^\d+/, chapters.length);
  document.querySelectorAll('.lesson-text > a').forEach((link, index) => {
    const section = course.sections[index];
    link.hidden = !section;
    if (!section) return;
    link.href = base + section.chapters[0].id;
    link.textContent = section.title + ' →';
  });
}

updateCurriculum().catch(error => console.warn('Using static curriculum.', error));
