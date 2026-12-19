(() => {
  const guide = document.querySelector('.build-guide');
  const nav = guide.querySelector('.lesson-nav');
  const buttons = [...nav.querySelectorAll('button')];
  function showStep(active) {
    buttons.forEach(button => {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      const selected = button === active;
      button.setAttribute('aria-pressed', String(selected));
      if (!selected) {
        panel.querySelector('video')?.pause();
        panel.querySelector('.lesson-tour')?.contentDocument?.querySelectorAll('video, audio').forEach(media => media.pause());
      }
      panel.hidden = !selected;
    });
  }
  buttons.forEach(button => button.addEventListener('click', () => showStep(button)));
  showStep(buttons[0]);
  nav.hidden = false;
  guide.querySelectorAll('.sample-prompt button').forEach(button => {
    const prompt = button.previousElementSibling;
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(prompt.textContent);
        button.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(prompt);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = 'Text selected · Copy manually';
      }
      setTimeout(() => { button.textContent = 'Copy prompt'; }, 2500);
    });
  });
})();
