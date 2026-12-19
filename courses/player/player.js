import { readCourse, chaptersOf, element, number } from './course.js';
import { connect } from './students.js';

const byId = id => document.getElementById(id);
const media = byId('media');
const message = byId('message');
const outline = byId('outline');
const links = new Map();
const sections = new Map();
let course;
let chapters;
let active;
let student;
let progress;
let currentVideo;
let storageKey;
let revision = 0;

function updateProgress() {
  let total = 0;
  for (const [section, group] of sections) {
    let count = 0;
    for (const chapter of section.chapters) {
      const completed = Boolean(progress[chapter.id]?.done);
      const mark = links.get(chapter.id).querySelector('.mark');
      mark.classList.toggle('done', completed);
      mark.textContent = completed ? '✓' : '';
      mark.setAttribute('aria-label', completed ? 'Completed' : 'Incomplete');
      if (completed) count++;
    }
    group.querySelector('small').textContent = count + '/' + section.chapters.length;
    total += count;
  }
  byId('count').textContent = total + ' / ' + chapters.length + ' complete';
  document.querySelector('progress').value = total;
  const completed = Boolean(progress[active.id]?.done);
  byId('complete').setAttribute('aria-pressed', String(completed));
  byId('complete').textContent = completed ? '✓ Completed' : 'Mark complete';
  byId('complete').title = completed ? 'Mark this chapter incomplete' : 'Mark this chapter complete';
  byId('next').textContent = active === chapters.at(-1) ? 'Back to start ↑' : 'Next chapter →';
}

function renderOutline() {
  document.querySelector('progress').max = chapters.length;
  for (const section of course.sections) {
    const group = element('details');
    group.open = true;
    const label = element('summary', section.title);
    label.append(element('small'));
    group.append(label);
    for (const chapter of section.chapters) {
      const link = element('a', undefined, 'chapter');
      link.href = '#' + chapter.id;
      link.onclick = () => {
        if (chapter === active) media.scrollIntoView({block: 'nearest'});
      };
      const thumb = element(chapter.poster ? 'img' : 'span');
      if (chapter.poster) {
        thumb.src = chapter.poster;
        thumb.alt = '';
      }
      const title = element('span', chapter.title);
      title.prepend(element('span', 'Chapter ' + number(chapters.indexOf(chapter) + 1), 'index'));
      const mark = element('span', undefined, 'mark');
      mark.setAttribute('role', 'img');
      link.append(thumb, title, mark);
      links.set(chapter.id, link);
      group.append(link);
    }
    sections.set(section, group);
    outline.append(group);
  }
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({last: active.id, progress}));
    byId('save').textContent = 'Progress saved on this browser';
  } catch {
    byId('save').textContent = 'Browser storage unavailable. Progress lasts for this visit.';
  }
  student?.save(active.id, progress[active.id], byId('save'));
}

function remember(seconds, force = false) {
  const state = progress[active.id];
  if (!Number.isFinite(seconds) || seconds < 0) return;
  if (!force && Math.abs(state.seconds - seconds) < (student ? 10 : 1)) return;
  state.seconds = seconds;
  persist();
}

function showPreview(chapter, start) {
  if (!chapter.preview) {
    media.append(element('p', 'Preview coming soon'));
    return;
  }
  const video = element('video');
  currentVideo = video;
  video.preload = 'metadata';
  video.playsInline = true;
  video.setAttribute('aria-label', chapter.title + ' preview');
  if (chapter.poster) video.poster = chapter.poster;
  const button = element('button', undefined, 'play');
  const label = element('span', 'Play preview');
  button.append(label);
  button.onclick = async () => {
    try {
      await video.play();
    } catch {
      label.textContent = 'Try playing again';
    }
  };
  video.onloadedmetadata = () => {
    if (start > 0 && start < video.duration - 0.3) video.currentTime = start;
    label.textContent = (video.currentTime ? 'Resume preview' : 'Play preview') + ' · ' +
      Math.floor(video.duration / 60) + ':' + number(Math.floor(video.duration % 60));
  };
  video.onplay = () => {
    button.hidden = true;
    video.controls = true;
    video.removeAttribute('poster');
  };
  video.ontimeupdate = () => {
    if (currentVideo === video && !video.paused) remember(video.currentTime);
  };
  video.onpause = () => {
    if (currentVideo === video && !video.ended) remember(video.currentTime, true);
  };
  video.onended = () => {
    if (currentVideo === video) remember(0, true);
  };
  video.onerror = () => {
    if (currentVideo === video) media.replaceChildren(element('p', 'Preview unavailable. Check your connection or try another chapter.'));
  };
  media.append(video, button);
  video.src = chapter.preview;
}

function flush() {
  if (currentVideo?.readyState && !currentVideo.ended) remember(currentVideo.currentTime, true);
  student?.flush();
}

function select(chapter, navigate = true) {
  flush();
  currentVideo = null;
  media.replaceChildren();
  const version = ++revision;
  active = chapter;
  const index = chapters.indexOf(chapter);
  const link = links.get(chapter.id);
  outline.querySelector('[aria-current]')?.removeAttribute('aria-current');
  link.setAttribute('aria-current', 'step');
  link.parentElement.open = true;
  if (outline.scrollHeight > outline.clientHeight) {
    const y = link.getBoundingClientRect().top - outline.getBoundingClientRect().top;
    if (y < 0 || y + link.offsetHeight > outline.clientHeight) outline.scrollTop += y - 70;
  }
  byId('previous').disabled = index === 0;
  byId('counter').textContent = 'Chapter ' + number(index + 1) + ' / ' + number(chapters.length);
  byId('chapter').textContent = chapter.title;
  byId('summary').textContent = chapter.summary;
  byId('tasks').replaceChildren(...chapter.tasks.map(task => element('li', task)));
  const lesson = student && chapter.status === 'Ready';
  const source = lesson ? chapter.bunnyId : chapter.preview;
  if (progress[chapter.id]?.source !== source) {
    progress[chapter.id] = {seconds: 0, done: false, source};
  }
  const state = progress[chapter.id];
  if (lesson) {
    media.append(element('p', 'Loading lesson…'));
    student.play(chapter, state.seconds, media, () => version === revision, remember)
      .catch(error => {
        if (version === revision) media.replaceChildren(element('p', error.message));
      });
  } else {
    showPreview(chapter, state.seconds);
  }
  updateProgress();
  persist();
  if (navigate) media.scrollIntoView({block: 'nearest'});
}

async function start() {
  course = await readCourse();
  chapters = chaptersOf(course);
  byId('title').textContent = course.title;
  document.title = course.title + ' · Urban Decoders';
  byId('overview').href = course.overview;
  byId('project').textContent = course.project.label + ' ↗';
  byId('project').href = course.project.url;
  if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    byId('edit').hidden = !(await fetch('studio', {method: 'HEAD'})).ok;
  }
  student = await connect(course);
  storageKey = 'ud.course.' + course.id + '.' + (student?.id || 'preview');
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch { /* Session-only playback. */ }
  progress = student?.progress || saved?.progress || {};
  for (const item of chapters) {
    const source = student && item.status === 'Ready' ? item.bunnyId : item.preview;
    if (progress[item.id]?.source !== source) delete progress[item.id];
  }
  renderOutline();
  const fromHash = () => chapters.find(item => '#' + item.id === location.hash);
  const last = chapters.find(item => item.id === (student?.last || saved?.last));
  const first = fromHash() || last || chapters[0];
  message.hidden = true;
  document.querySelector('main').hidden = false;
  history.replaceState(null, '', '#' + first.id);
  select(first, false);
  window.addEventListener('hashchange', () => select(fromHash() || chapters[0]));
  byId('browse').onclick = () => {
    const link = links.get(active.id);
    link.parentElement.open = true;
    link.focus({preventScroll: true});
    link.scrollIntoView({block: 'center'});
  };
  byId('previous').onclick = () => { location.hash = chapters[chapters.indexOf(active) - 1].id; };
  byId('next').onclick = () => { location.hash = chapters[(chapters.indexOf(active) + 1) % chapters.length].id; };
  byId('complete').onclick = () => {
    progress[active.id].done = !progress[active.id].done;
    updateProgress();
    persist();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);
}

start().catch(error => { message.textContent = 'Course unavailable. ' + error.message; });
