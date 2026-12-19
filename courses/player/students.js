// Leave empty for a static, local-progress preview. Only use a publishable key here.
const supabaseUrl = '';
const publishableKey = '';

async function loadPlayer() {
  if (window.playerjs) return;
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://assets.mediadelivery.net/playerjs/player-0.1.0.min.js';
    script.onload = resolve;
    script.onerror = () => reject(Error('Video controls unavailable. Reload to try again.'));
    document.head.append(script);
  });
}

export async function connect(course) {
  if (!supabaseUrl || !publishableKey) return null;
  const {createClient} = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  const db = createClient(supabaseUrl, publishableKey);
  const {data: {session}} = await db.auth.getSession();
  const account = document.getElementById('account');
  account.hidden = false;
  account.textContent = session ? 'Sign out' : 'Student sign in';
  const dialog = document.getElementById('signin');
  account.onclick = async () => {
    if (!session) return dialog.showModal();
    await db.auth.signOut({scope: 'local'});
    location.reload();
  };
  document.getElementById('cancel').onclick = () => dialog.close();
  dialog.querySelector('form').onsubmit = async event => {
    event.preventDefault();
    const credentials = Object.fromEntries(new FormData(event.target));
    const {error} = await db.auth.signInWithPassword(credentials);
    if (error) dialog.querySelector('[role=alert]').textContent = error.message;
    else location.reload();
  };
  if (!session) return null;

  const id = session.user.id;
  const {data: enrollment, error} = await db.from('course_enrollments').select('course_id')
    .eq('user_id', id).eq('course_id', course.id).maybeSingle();
  if (error) throw Error('Could not check access. Please reload.');
  if (!enrollment) throw Error('This account is not enrolled. Sign out to return to the preview.');

  const {data: rows, error: loadError} = await db.from('chapter_progress').select('*')
    .eq('user_id', id).eq('course_id', course.id).order('updated_at', {ascending: false});
  if (loadError) throw Error('Could not retrieve your progress. Please reload.');

  // Serialise saves to prevent a slow request overwriting newer progress from this tab.
  let pending = Promise.resolve();
  function save(chapterId, state, label) {
    const row = {user_id: id, course_id: course.id, chapter_id: chapterId, ...state};
    label.textContent = 'Saving progress…';
    pending = pending.then(async () => {
      const {error} = await db.from('chapter_progress').upsert(row);
      if (error) throw error;
      label.textContent = 'Progress synced';
    }).catch(() => { label.textContent = 'Sync failed. Check your connection and try again.'; });
  }

  let latestTime;
  let update;
  function flush() {
    if (update && latestTime !== undefined) update(latestTime, true);
    latestTime = undefined;
  }

  async function play(chapter, start, media, isCurrent, remember) {
    const {data: {session: current}} = await db.auth.getSession();
    if (!current) throw Error('Please sign in again.');
    const response = await fetch('/.netlify/functions/course-video', {
      method: 'POST',
      headers: {Authorization: 'Bearer ' + current.access_token, 'Content-Type': 'application/json'},
      body: JSON.stringify({course: course.id, chapter: chapter.id})
    });
    if (!response.ok) throw Error('Could not open this lesson. Check your enrolment or reload.');
    const {url} = await response.json();
    await loadPlayer();
    if (!isCurrent()) return;
    const frame = document.createElement('iframe');
    frame.title = chapter.title;
    frame.allow = 'fullscreen; picture-in-picture';
    frame.src = url;
    media.replaceChildren(frame);
    const player = new window.playerjs.Player(frame);
    update = remember;
    player.on('ready', () => {
      if (!isCurrent()) return;
      if (start > 0) player.setCurrentTime(start);
      player.on('timeupdate', ({seconds}) => {
        if (!isCurrent()) return;
        latestTime = seconds;
        remember(seconds);
      });
      player.on('pause', () => { if (isCurrent()) flush(); });
      player.on('ended', () => {
        if (!isCurrent()) return;
        latestTime = undefined;
        remember(0, true);
      });
    });
  }

  return {id, progress: Object.fromEntries(rows.map(row => [row.chapter_id, {
    source: row.source, done: row.done, seconds: row.seconds
  }])), last: rows[0]?.chapter_id, play, save, flush};
}
