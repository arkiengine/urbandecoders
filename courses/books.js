/* Keep the cover switch optional. The catalogue and course links are plain HTML. */
(() => {
  function turn(container, back) {
    container.classList.toggle('show-contents', back);
    container.querySelectorAll('.book-stage').forEach(stage => {
      const text = stage.querySelector('.book-summary');
      const control = stage.closest('a, button');
      text.id = 'outline-' + stage.dataset.scene;
      text.hidden = !back;
      if (back) control.setAttribute('aria-describedby', text.id);
      else control.removeAttribute('aria-describedby');
    });
  }

  const shelf = document.querySelector('.bookshelf');
  if (shelf) {
    const toggle = shelf.querySelector('.jacket-switch');
    const choices = toggle.querySelectorAll('button');
    toggle.hidden = false;
    for (const choice of choices) {
      choice.addEventListener('click', () => {
        for (const option of choices) option.setAttribute('aria-pressed', String(option === choice));
        turn(shelf, choice.dataset.face === 'back');
      });
    }
  }

  const book = document.querySelector('.turn-volume');
  if (book) {
    book.disabled = false;
    book.querySelector('.turn-label').hidden = false;
    book.addEventListener('click', () => {
      const back = !book.classList.contains('show-contents');
      turn(book, back);
      const label = back ? 'Show cover' : 'Show contents';
      book.setAttribute('aria-label', label);
      book.querySelector('.turn-label span').textContent = label;
    });
  }
})();
