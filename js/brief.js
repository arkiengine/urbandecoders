// Only the selected demo or service goes in a link. Form inputs stay in the form.
(() => {
  const form = document.querySelector('#brief-form');
  const service = form.elements.service;
  const message = form.elements.message;
  const params = new URLSearchParams(location.search);
  // Keep previously shared demo links working with the new service names.
  const selected = params.get('service')
    ?.replace(/^(House|Apartment) Configurators$/, 'Interactive $1 Experiences')
    .replace(/^City Digital Twins$/, 'Interactive Masterplan Experiences')
    .replace(/^Product demo$/, 'Interactive demo');
  if (selected && [...service.options].some(option => option.value === selected)) {
    service.value = selected;
    const reference = params.get('reference');
    if (reference && !message.value) message.value = reference.slice(0,200) + '\n\n';
  }
  const draft = document.querySelector('#email-brief');
  draft.addEventListener('click', () => {
    const subject = 'Project enquiry' + (service.value ? ' — ' + service.value : '');
    const details = ['name','company','industry','email','phone'].map(k=>form.elements[k].value).filter(Boolean);
    const body = ['Hello Urban Decoders,', '', message.value, '', ...details].join('\n');
    draft.href = 'mailto:info@urbandecoders.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
})();
