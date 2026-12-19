export const stages = ['Planned', 'Recorded', 'Edited', 'Ready'];
export const number = value => String(value).padStart(2, '0');
export const chaptersOf = course => course.sections.flatMap(section => section.chapters);

export function validate(course) {
  function requireText(text, label) {
    if (typeof text !== 'string' || !text.trim()) throw Error('Enter a ' + label + '.');
  }
  requireText(course.title, 'course title');
  if (!/^[a-z0-9-]+$/.test(course.id) || !course.sections.length) throw Error('Invalid course.');
  const ids = new Set();
  for (const section of course.sections) {
    requireText(section.title, 'section title');
    if (!section.chapters.length) throw Error('Add a chapter to ' + section.title + '.');
    for (const chapter of section.chapters) {
      requireText(chapter.title, 'chapter title');
      requireText(chapter.id, 'chapter ID');
      if (!/^[a-z0-9-]+$/.test(chapter.id) || ids.has(chapter.id)) throw Error('Invalid or duplicate chapter ID.');
      ids.add(chapter.id);
      if (!stages.includes(chapter.status)) throw Error('Invalid production stage.');
      if (typeof chapter.summary !== 'string' || !Array.isArray(chapter.tasks)) throw Error('Invalid chapter notes.');
      chapter.tasks.forEach(task => requireText(task, 'task'));
      for (const field of ['preview', 'poster']) {
        const path = chapter[field];
        if (typeof path !== 'string' || (path && !/^(?:https:\/\/|[./a-z0-9_-])[a-z0-9._~%/ -]*$/i.test(path))) {
          throw Error('Use a relative path or HTTPS URL for the ' + field + ' in ' + chapter.title + '.');
        }
      }
      if ((chapter.bunnyId || chapter.status === 'Ready') &&
          !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(chapter.bunnyId)) {
        throw Error('Enter a Bunny video ID for ' + chapter.title + ' or leave it in production.');
      }
    }
  }
  return course;
}

export async function readCourse(url = 'course.json') {
  const response = await fetch(url, {cache: 'no-cache'});
  if (!response.ok) throw Error('Could not load the course outline.');
  return validate(await response.json());
}

export function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
