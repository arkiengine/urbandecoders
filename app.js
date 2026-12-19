'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const icon = name => '<svg class="ic" aria-hidden="true"><use href="#' + name + '"/></svg>';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const modal = $('#viewer');
const body = $('#viewer-body');
const film = $('#studio-film');
const pause = $('#toggle-film');
const products = {
  house: 'Interactive House Experiences',
  apartment: 'Interactive Apartment Experiences',
  masterplan: 'Interactive Masterplan Experiences'
};

// The hero stays on the selected scene until the visitor moves it.
const featured = $$('.scene > *');
const cityFilm = $('#city-film');
const cityToggle = $('#city-toggle');
let cityVisible = false;
let cityEnabled = !reduced.matches && !navigator.connection?.saveData;
function syncCity() {
  const selected = cityFilm.classList.contains('active');
  cityToggle.hidden = !selected;
  if (selected && cityEnabled && cityVisible && !document.hidden && !modal.open) {
    cityFilm.play().catch(updateCityToggle);
  } else cityFilm.pause();
}
function updateCityToggle() {
  cityToggle.setAttribute('aria-label', (cityFilm.paused ? 'Play' : 'Pause') + ' Stockport background');
  $('.round',cityToggle).innerHTML = icon(cityFilm.paused ? 'play' : 'pause');
}
cityFilm.addEventListener('play',updateCityToggle);
cityFilm.addEventListener('pause',updateCityToggle);
cityToggle.addEventListener('click',()=>{cityEnabled = cityFilm.paused; syncCity();});
reduced.addEventListener('change',()=>{cityEnabled = !reduced.matches && !navigator.connection?.saveData; syncCity();});
new IntersectionObserver(([entry])=>{
  cityVisible = entry.isIntersecting;
  syncCity();
}).observe(cityFilm);
const scaleSwitch = $$('.scale-switch button');
let current = featured.indexOf(cityFilm);
function slide(step) {
  current = (current + step + featured.length) % featured.length;
  featured.forEach((image,i) => image.classList.toggle('active', i===current));
  syncCity();
  scaleSwitch.forEach((button,i) => button.setAttribute('aria-pressed',String(i===current)));
}
scaleSwitch.forEach((button,i) => button.addEventListener('click',()=>slide(i-current)));
$('#previous').addEventListener('click', () => slide(-1));
$('#next').addEventListener('click', () => slide(1));
let startPoint;
$('.hero').addEventListener('touchstart', e => { startPoint = e.touches[0]; }, {passive:true});
$('.hero').addEventListener('touchend', e => {
  if (!startPoint) return;
  const {clientX,clientY} = e.changedTouches[0];
  const dx = clientX - startPoint.clientX;
  if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(clientY-startPoint.clientY)*1.5) slide(dx<0 ? 1 : -1);
}, {passive:true});

// Keep the inline film silent, pausing behind other previews and offscreen.
let inView = false;
let autoPlay = !reduced.matches && !navigator.connection?.saveData;
function syncFilm() {
  syncCity();
  if (autoPlay && inView && !modal.open && !document.hidden) film.play().catch(() => {});
  else film.pause();
}
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncFilm();
}, {threshold:0.15}).observe(film);
function updatePause() {
  pause.setAttribute('aria-label', (film.paused ? 'Play' : 'Pause')+' Stockport film');
  pause.innerHTML = icon(film.paused ? 'play' : 'pause');
}
film.addEventListener('play',updatePause);
film.addEventListener('pause',updatePause);
pause.addEventListener('click',() => {autoPlay = film.paused;syncFilm();});
document.addEventListener('visibilitychange',syncFilm);
reduced.addEventListener('change',() => {autoPlay = !reduced.matches;syncFilm();});

function clearViewer() {
  const old = $('video',body);
  if (old) {old.pause();old.removeAttribute('src');old.load();}
  body.replaceChildren();
}
function openViewer(mode, html) {
  clearViewer();
  modal.className = mode;
  body.innerHTML = html;
  if (!modal.open) modal.showModal();
  body.scrollTop = 0;
  $('.close',modal).focus({preventScroll:true});
  syncFilm();
}
$('.close',modal).addEventListener('click', () => modal.close());
modal.addEventListener('click', e => {
  if(e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
});
modal.addEventListener('close', () => {clearViewer();syncFilm();});
$('#watch').addEventListener('click', () => {
  openViewer('reel', `
    <h2 id="viewer-heading">Urban Decoders <span>Studio showreel · 00:35</span></h2>
    <video controls playsinline autoplay aria-label="Studio showreel" src="assets/films/showreel.mp4" poster="assets/images/masterplan.jpg"></video>
    <p>Stockport East · Arki Engine · Tokyo Digital Twin · Larkwood House</p>`);
});
const clips = [
  ['stockport','Stockport East','Fly over the site to see the surrounding streets, land uses and proposed buildings.'],
  ['sun','Sun study','Move the sun through the day to see where buildings cast shadows across Stockport East.'],
  ['section','Section cut','Cut through the model to see how the development sits against the surrounding terrain.'],
  ['tokyo','Tokyo AI','Watch a written request change a parametric tower in the Tokyo model.']
];
const units = [
  {id:'101',beds:1,area:54,aspect:'West'}, {id:'102',beds:2,area:78,aspect:'East'},
  {id:'201',beds:2,area:81,aspect:'West'}, {id:'202',beds:2,area:83,aspect:'East'},
  {id:'301',beds:2,area:89,aspect:'West'}, {id:'302',beds:3,area:112,aspect:'East'}
];
let enquiryContext = '';
const tabs = (options, label) => '<div class="choices" role="group" aria-label="'+label+'">'+options.map((option,i) =>
  '<button data-option="'+i+'" aria-pressed="false">'+option+'</button>').join('')+'</div>';
function choose(index) {
  $$('[data-option]',body).forEach(button => button.setAttribute('aria-pressed',String(+button.dataset.option===index)));
}
function optionHandler(handler) {
  $$('[data-option]',body).forEach(btn => btn.addEventListener('click', () => handler(+btn.dataset.option)));
}
function productViewer(id, type, media, description, controls) {
  const course = {
    apartment: 'courses/interactive-apartment-experience.html',
    masterplan: 'courses/ai-masterplanning.html'
  }[id];
  enquiryContext = '';
  openViewer('preview', `
    <div class="viewer-media">${media}</div>
    <div class="dialog-copy">
      <div class="kicker">${type}</div>
      <h2 id="viewer-heading">${products[id]}</h2>
      <p>${description}</p>
      ${controls}
      <div class="readout" aria-live="polite"></div>
      ${id==='masterplan' ? '<a class="twin-link" href="masterplans/index.html">Explore the masterplans map '+icon('arrow')+'</a>' : ''}
      <div class="dialog-actions">
        <button class="btn btn--primary btn--mono bright" data-contact="${products[id]}">Request a demo ${icon('diagonal')}</button>
        <a class="text-link" href="${course}">View course ${icon('arrow')}</a>
      </div>
    </div>`);
  $('.dialog-actions a',body).addEventListener('click', () => modal.close());
}
function masterplanViewer() {
  productViewer('masterplan','Project films · Unreal Engine',
    '<video controls muted playsinline loop></video>',
    'Explore the Stockport East masterplan from above, study shadows and cut through the site. See how a design change works in our Tokyo model.',
    tabs(clips.map(c=>c[1]),'Project film'));
  const player = $('video',body);
  function playClip(index, initial = false) {
    const [file,label,caption] = clips[index];
    choose(index);
    player.poster = 'assets/images/' + file + '.jpg';
    player.src = 'assets/films/' + file + '.mp4';
    player.setAttribute('aria-label',label);
    if (!initial || !reduced.matches) player.play().catch(()=>{});
    $('.readout',body).textContent = caption;
    enquiryContext = 'Reference film — ' + label;
  }
  optionHandler(playClip);
  playClip(0,true);
}
function houseViewer() {
  enquiryContext = 'Reference — Larkwood House';
  openViewer('house-tour', `
    <div class="tour-bar">
      <h2 id="viewer-heading">Interactive house experience</h2>
      <a href="courses/ai-3d-real-estate.html">View course</a>
      <button data-contact="${products.house}">Request a demo</button>
    </div>
    <iframe title="Larkwood House interactive tour" src="courses/larkwood/index.html" allow="autoplay; fullscreen"></iframe>`);
  $('.tour-bar a',body).addEventListener('click', () => modal.close());
}
function apartmentViewer() {
  productViewer('apartment','Concept demo · Sample units',
    '<img src="assets/images/apartment.jpg" alt="Illustrative apartment development"><div class="unit-marker"></div>',
    'Choose a floor, compare apartments and select a finish package. The figures and building image are illustrative.',
    tabs(['Floor 1','Floor 2','Floor 3'],'Floor')+
    '<div class="unit-options" role="group" aria-label="Apartments"></div>'+
    '<label class="finish">Finish package <select><option>Natural oak</option><option>Dark walnut</option></select></label>');
  let active = 0;
  const unitArea = $('.unit-options',body);
  const marker = $('.unit-marker',body);
  const select = $('select',body);
  function selectUnit(index) {
    active=index;
    const unit=units[index];
    $$('button',unitArea).forEach(el => el.setAttribute('aria-pressed',String(+el.dataset.unit===index)));
    marker.style.top = [68,48,29][Math.floor(index/2)]+'%';
    marker.style.left = index%2 ? '65%' : '29%';
    marker.textContent = unit.id;
    const summary = 'Apartment ' + unit.id + ' · ' + unit.aspect + ' facing · ' + select.value;
    $('.readout',body).textContent = summary;
    enquiryContext='Sample selection — '+summary;
  }
  function floor(index) {
    choose(index);
    unitArea.replaceChildren();
    for (const i of [index*2,index*2+1]) {
      const u=units[i];
      const btn=document.createElement('button');
      btn.dataset.unit=i;
      btn.innerHTML='<strong>Unit '+u.id+'</strong>'+u.beds+' bed · '+u.area+' m²';
      btn.addEventListener('click',()=>selectUnit(i));
      unitArea.append(btn);
    }
    selectUnit(index*2+active%2);
  }
  select.addEventListener('change',()=>selectUnit(active));
  optionHandler(floor);
  floor(0);
}
const openProduct = {masterplan:masterplanViewer,house:houseViewer,apartment:apartmentViewer};

function contact(topic) {
  const target = new URL('contact.html', location.href);
  if (topic === 'Professional services') {
    topic = $('.services details[open] summary')?.textContent.trim();
  }
  if (topic) {
    target.searchParams.set('service', topic);
    target.hash = 'brief-form';
  }
  if (modal.open && modal.matches('.preview, .house-tour')) {
    target.searchParams.set('reference', enquiryContext);
  }
  location.assign(target.href);
}
document.addEventListener('click', e => {
  const product=e.target.closest('[data-product]');
  const project=e.target.closest('[data-contact]');
  if (product) openProduct[product.dataset.product]();
  if (project) contact(project.dataset.contact);
});

// Menu links work from a course, project or resource page as well as the home page.
function followProductLink() {
  const hash = location.hash.slice(1);
  const match = /^product-(masterplan|city|house|apartment)$/.exec(hash);
  if (match) {
    history.replaceState(null,'','#services');
    $('#services').scrollIntoView({behavior:'instant'});
    openProduct[match[1] === 'city' ? 'masterplan' : match[1]]();
  } else if (['interactive','layers','capabilities','uses','arki-engine','who'].includes(hash)) {
    location.replace('digital-twins.html#'+hash);
  }
}
window.addEventListener('hashchange',followProductLink);
window.addEventListener('pageshow', () => {
  if (modal.open) syncFilm();
});
followProductLink();
