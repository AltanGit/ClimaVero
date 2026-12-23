/* ClimaVero · GitHub Pages, hash rotaları ve ziyaretçi arayüzü */
(() => {
  'use strict';
  const cms = globalThis.ClimaVeroCMS;
  const $ = (selector, root = document) => root.querySelector(selector);
  const header = $('#site-header'), main = $('#main'), footer = $('#site-footer');
  const viewer = $('#viewer');
  const routes = ['anasayfa', 'kurumsal', 'cozumler', 'ekibimiz', 'galeri', 'makaleler', 'iletisim'];
  const lang = () => cms.getLang();
  const locale = () => lang() === 'tr' ? 'tr-TR' : 'en-GB';
  const t = value => cms.t(value);
  const u = key => t(data.ui[key]);
  const number = n => n.toLocaleString(locale(), { maximumFractionDigits: 1 });
  const date = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString(locale(),
    { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const icons = {
    right: 'M4 12h16m-6-6 6 6-6 6',
    left: 'M20 12H4m6 6-6-6 6-6',
    up: 'M12 20V4m-6 6 6-6 6 6',
    diag: 'M5 19 19 5M6 5h13v13',
    down: 'm6 9 6 6 6-6',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2C6 7 6 17 12 22c6-5 6-15 0-20Z',
    menu: 'M3 5h18M3 12h18M3 19h18',
    close: 'm5 5 14 14M5 19 19 5',
    play: 'M8 5 19 12 8 19Z',
    leaf: 'M5 19C0 7 12 6 21 3c0 11-4 18-13 16M3 22c3-5 6-8 12-12',
    home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
    thermostat: 'M14.8 13V5a3 3 0 0 0-6 0v8a5 5 0 1 0 6 0M11.8 9v8M18 5h3M18 9h2',
    solar: 'M12 1v2M3 5l2 1M21 5l-2 1M8 10a4 4 0 0 1 8 0M5 12h14l3 8H2l3-8Zm5 0-1 8m5-8 1 8M4 16h16M12 20v3',
    phone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM10 5h4M11 19h2',
    minus: 'M5 12h14', plus: 'M5 12h14M12 5v14',
    call: 'M7 3H4a2 2 0 0 0-2 2c1 9 8 16 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2-2-5Z',
    mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-2 2 10 7L22 6',
    pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
    expand: 'M14 4h6v6M10 20H4v-6M20 4l-6 6M4 20l6-6',
    check: 'm4 12 5 5L20 6', back: 'M15 5 8 12l7 7', next: 'm9 5 7 7-7 7',
    send: 'M21 3 3 10l7 4 4 7 7-18Zm0 0L10 14'
  };

  // Only locally authored templates are markup. All values from the CMS are escaped.
  class Fragment {
    constructor(markup) { this.markup = markup; }
  }
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function encode(value) {
    if (value instanceof Fragment) return value.markup;
    if (Array.isArray(value)) return value.map(encode).join('');
    return String(value ?? '').replace(/[&<>"']/g, ch => entities[ch]);
  }
  function html(parts, ...values) {
    return new Fragment(parts.reduce((s, part, i) => s + part + (i < values.length ? encode(values[i]) : ''), ''));
  }
  function mount(host, fragment) { host.innerHTML = fragment.markup; }
  function icon(name, size = 20) {
    return html`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
  }
  const fallback = './assets/images/yedek.svg';
  function photo(src, alt, css = '', fast = false) {
    return html`<img class="${css}" src="${cms.imageUrl(src) || fallback}" alt="${alt}"
      loading="${fast ? 'eager' : 'lazy'}" decoding="async" fetchpriority="${css === 'hero-photo' ? 'high' : 'auto'}"
      onerror="this.onerror=null;this.src='./assets/images/yedek.svg';this.classList.add('unavailable')">`;
  }
  function paragraphs(text) {
    return text.trim().split(/\r?\n\s*\r?\n/).map(row =>
      row.startsWith('## ') ? html`<h2>${row.slice(3)}</h2>` : html`<p>${row}</p>`);
  }
  function route() {
    const [name, id] = location.hash.slice(1).split('/');
    return { name: name || 'anasayfa', id: id || '' };
  }
  let data = cms.read(), current = route(), dialogState = null, mediaType = 'all';
  let selectedRoom = 0, temperatures = [22, 20, 21], menuVisible = false;
  const filter = { category: '', tag: '' };
  let draft = {}, fieldErrors = {}, pending = false, formFeedback = '';
  const navText = key => t(data.pages[key].nav);
  const slugLink = (slug, text, iconName = 'right') =>
    html`<a class="text-link" href="#${slug}">${text}${icon(iconName,18)}</a>`;
  const kicker = label => html`<p class="eyebrow">${label}</p>`;
  const empty = () => html`<p class="muted empty">${u('noMedia')}</p>`;

  function brand() {
    return html`<a href="#anasayfa" class="brand" aria-label="${data.brand.name} · ${navText('anasayfa')}">
      <img src="./assets/logo.svg" width="40" height="40" alt="" onerror="this.hidden=true">${data.brand.name}</a>`;
  }
  function navLink(key) {
    return html`<a href="#${key}" class="nav-item ${key === 'iletisim' ? 'nav-contact' : ''}"
      ${key === current.name ? html`aria-current="page"` : ''}>${navText(key)}${key === 'iletisim' ? icon('diag',16) : ''}</a>`;
  }
  function renderHeader() {
    $('#skip').textContent = u('skip');
    mount(header, html`<div class="container mast">
      ${brand()}
      <nav id="navigation" aria-label="${u('navigation')}">${routes.slice(0,6).map(navLink)}${navLink('iletisim')}</nav>
      <div class="top-tools">
        <div class="languages" role="group" aria-label="${u('language')}">${icon('globe',17)}
          ${['tr','en'].map(code => html`<button type="button" data-lang="${code}" lang="${code}" aria-label="${code === 'tr' ? 'Türkçe' : 'English'}" aria-pressed="${code === lang()}">${code.toUpperCase()}</button>`)}
        </div>
        ${navLink('iletisim')}
        <button type="button" class="menu-toggle circle" aria-expanded="false" aria-controls="navigation" aria-label="${u('menuOpen')}">${icon('menu',23)}</button>
      </div>
    </div>`);
    menuVisible = false;
    header.classList.remove('open');
  }
  function setMenu(open) {
    const toggle = $('.menu-toggle', header);
    menuVisible = open;
    header.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', u(open ? 'menuClose' : 'menuOpen'));
    mount(toggle, icon(open ? 'close' : 'menu',23));
  }

  function contactInfo(withHours = false) {
    const p = data.pages.iletisim;
    const items = [['phone','call','tel:' + t(p.phone).replace(/[^\d+]/g,'')],
       ['email','mail','mailto:' + encodeURIComponent(t(p.email)).replace('%40','@')],
       ['address','pin','https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(t(p.address))]];
    if (withHours) items.push(['hours','clock','']);
    return html`<ul class="contact-info">${items.map(([key,name,url])=>html`<li>
      <span class="icon-box">${icon(name,20)}</span><div>${withHours ? html`<b>${u(key)}</b>` : ''}
      ${url ? html`<a href="${url}" ${key==='address'?html`target="_blank" rel="noopener noreferrer"`:''}>${t(p[key])}</a>` : t(p[key])}
      </div></li>`)}</ul>`;
  }
  function renderFooter() {
    mount(footer, html`<div class="container">
      <div class="foot-top"><div>${brand()}<p>${t(data.brand.descriptor)}</p></div>
        <nav aria-label="${u('exploreSite')}">${routes.map(key=>html`<a href="#${key}">${navText(key)}</a>`)}</nav>
        <button type="button" data-top class="circle" title="${u('scrollTop')}" aria-label="${u('scrollTop')}">${icon('up')}</button>
      </div>
      <div class="foot-bottom"><span>© ${new Date().getFullYear()} ${data.brand.name}. ${u('copyright')}</span>
      <span>${u('project')}</span></div>
    </div>`);
  }

  function dial() {
    const rooms=u('rooms');
    if (selectedRoom>=rooms.length) selectedRoom=0;
    return html`<div class="thermostat" role="group" aria-label="${u('simulate')}" aria-describedby="demo-note">
      <span id="demo-note" class="sr-only">${u('demoHelp')}</span>
      <div class="room-bar"><label>${icon('home',17)}<select aria-label="${u('room')}" id="room">
        ${rooms.map((room,i)=>html`<option value="${i}" ${selectedRoom===i ? html`selected`:''}>${room}</option>`)}
      </select>${icon('down',14)}</label><span title="${u('demoHelp')}">${u('demo')}</span></div>
      <div class="gauge">
        <svg viewBox="0 0 200 148" aria-hidden="true" fill="none">
          <defs><linearGradient id="gauge-color"><stop stop-color="#0284C7"/><stop offset=".68" stop-color="#10B981"/><stop offset="1" stop-color="#059669"/></linearGradient></defs>
          <g stroke-width="8" stroke-linecap="round">
            <path d="M28.99 141A82 82 0 1 1 171.01 141" stroke="#DDE7E5"/>
            <path class="gauge-fill" d="M28.99 141A82 82 0 1 1 171.01 141" pathLength="100" stroke="url(#gauge-color)"/>
          </g>
          ${Array.from({length:25},(_,i)=>html`<path d="M100 30v${i%3===0 ? 6:3}" transform="rotate(${i*10-120} 100 100)" stroke="#8CACA8" stroke-width="1.3" stroke-linecap="round"/>`)}
          <circle class="gauge-dot" cx="100" cy="18" r="7.5" fill="white" stroke="#079F78" stroke-width="3.5"/>
        </svg>
        <div class="temp-value"><output aria-live="polite" for="room"></output><span>${u('tempTarget')}</span></div>
      </div>
      <div class="temp-tools"><button class="circle" type="button" data-step="-0.5" aria-label="${u('lower')}">${icon('minus')}</button>
        <button type="button" class="eco" title="${u('saveHint')}" aria-pressed="false">${icon('leaf',16)}${u('eco')}</button>
        <button class="circle" type="button" data-step="0.5" aria-label="${u('higher')}">${icon('plus')}</button></div>
    </div>`;
  }
  const ecoState = [];
  function updateDial() {
    const control = $('.thermostat');
    if (!control) return;
    const v = temperatures[selectedRoom] ?? 22;
    const progress = (v-16)/14;
    mount($('output',control),html`${number(v)}<small>°C</small>`);
    $('.gauge-fill',control).setAttribute('stroke-dasharray', (progress*100) + ' 100');
    $('.gauge-dot',control).setAttribute('transform','rotate(' + (progress*240-120) + ' 100 100)');
    $('.eco',control).setAttribute('aria-pressed',String(ecoState[selectedRoom]!=null));
    $('[data-step="-0.5"]',control).disabled = v<=16;
    $('[data-step="0.5"]',control).disabled = v>=30;
  }
  function changeTemp(step) {
    const old = temperatures[selectedRoom] ?? 22;
    if (step === 'eco') {
      const prior = ecoState[selectedRoom];
      temperatures[selectedRoom] = prior ?? Math.max(16, Math.min(old,20));
      ecoState[selectedRoom] = prior == null ? old : null;
    } else {
      temperatures[selectedRoom] = Math.max(16,Math.min(30,old + Number(step)));
      ecoState[selectedRoom] = null;
    }
    updateDial();
  }

  function heroTitle(pair) {
    const title = t(pair), split = title.indexOf(',');
    return split < 1 ? title : html`${title.slice(0,split+1)} <span>${title.slice(split+1).trim()}</span>`;
  }
  function intro(name) {
    const p=data.pages[name];
    return html`<div class="page-intro container">${kicker(t(p.nav))}<h1>${t(p.title)}</h1>
      <p class="lead">${t(p.subtitle)}</p><p class="intro-note">${t(p.intro)}</p></div>`;
  }

  function solutionPreview(s,i) {
    return html`<a class="solution-card" href="#cozumler/${s.id}"><div class="media">
      ${photo(s.image,t(s.alt),'',true)}<span class="floating-icon">${icon(['thermostat','solar','phone'][i] || 'home',23)}</span></div>
      <div class="solution-copy"><div><h3>${t(s.title)}</h3>${icon('diag',21)}</div><p>${t(s.summary)}</p></div></a>`;
  }

  function video(src,title,play=false) {
    const player = cms.youtubeEmbed(src);
    if (!player) return empty();
    const link = 'https://www.youtube.com/watch?v='+cms.youtubeId(src);
    return html`<div class="video-wrap">
      <div class="embed"><iframe title="${title}" src="${player}${play?'&autoplay=1':''}"
        loading="${play?'eager':'lazy'}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
      <a class="text-link video-external" href="${link}" target="_blank" rel="noopener">${u('openYouTube')}${icon('diag',16)}</a></div>`;
  }

  function homePage() {
    const p = data.pages.anasayfa;
    const photos = data.gallery.filter(x=>x.type==='photo').slice(0,4);
    return html`<section class="hero">
      ${photo(p.image,t(p.alt),'hero-photo',true)}
      <div class="container hero-layout"><div class="hero-copy">
        <p class="hero-label">${icon('leaf',18)}${t(p.subtitle)}</p>
        <h1>${heroTitle(p.title)}</h1>
        <p class="hero-intro">${t(p.intro)}</p>
        <div class="actions"><a class="button" href="#cozumler">${t(p.primary)}${icon('right',19)}</a>
          <button class="button button--secondary" type="button" data-video>${icon('play',18)}${u('watchIntro')}</button>
        </div></div>
        ${dial()}
      </div>
    </section>
    <section class="container home-solutions">
      <div class="section-heading"><h2>${t(p.solutionsTitle)}</h2>${slugLink('cozumler',u('allSolutions'))}</div>
      <div class="card-grid">${data.solutions.length?data.solutions.slice(0,3).map(solutionPreview):empty()}</div>
    </section>
    <section class="about-band section"><div class="split container">
      ${photo(data.pages.kurumsal.image,t(data.pages.kurumsal.alt),'feature-img')}
      <div>${kicker(u('about'))}<h2>${t(p.aboutTitle)}</h2><p>${t(p.about)}</p>${slugLink('kurumsal',u('readMore'))}</div>
    </div></section>
    <section class="container section home-gallery"><div class="section-heading"><h2>${t(p.galleryTitle)}</h2>${slugLink('galeri',u('allGallery'))}</div>
      <div class="preview-grid">${photos.length?photos.map(item=>galleryCard(item,true)):empty()}</div></section>
    <section class="container split video-section">
      <div>${kicker(u('videoLink'))}<h2>${t(p.videoTitle)}</h2><p>${t(p.videoText)}</p></div>
      ${video(p.videoUrl,t(p.videoTitle))}
    </section>
    <section class="contact-band section"><div class="container split">
      <div>${kicker(navText('iletisim'))}<h2>${t(p.contactTitle)}</h2><p>${t(p.contactText)}</p>
      <a class="button" href="#iletisim">${t(p.secondary)}${icon('right')}</a></div>${contactInfo()}
    </div></section>`;
  }

  function corporatePage() {
    const p=data.pages.kurumsal;
    return html`<div class="container inner-page">
      <section class="split story">
        <div>${kicker(t(p.nav))}<h1>${t(p.title)}</h1><p class="lead">${t(p.subtitle)}</p><p>${t(p.intro)}</p></div>
        ${photo(p.image,t(p.alt),'feature-img',true)}
      </section>
      <div class="story-detail">${paragraphs(t(p.detail))}</div>
      <section class="devices"><h2 id="devices-title">${t(p.tableTitle)}</h2>
        <p class="table-hint">${u('tableHint')}</p>
        <div class="table-scroll" tabindex="0" role="region" aria-labelledby="devices-title">
        <table><caption class="sr-only">${t(p.tableTitle)}</caption><thead><tr>
        ${t(p.tableHeaders).map(h=>html`<th scope="col">${h}</th>`)}</tr></thead>
        <tbody>${p.tableRows.map(row=>html`<tr>${t(row).map((cell,i)=>i===0?html`<th scope="row">${cell}</th>`:html`<td>${cell}</td>`)}</tr>`)}</tbody></table>
        </div></section>
      <div class="principles">
        <section><h2>${t(p.stepsTitle)}</h2><ol>${t(p.steps).map(s=>html`<li>${s}</li>`)}</ol></section>
        <section><h2>${t(p.principlesTitle)}</h2><ul>${t(p.principles).map(s=>html`<li>${icon('check',19)}${s}</li>`)}</ul>
        ${slugLink('ekibimiz',u('allTeam'))}</section></div>
    </div>`;
  }

  function solutionsPage() {
    return html`${intro('cozumler')}<div class="container inner-page solutions-list">
      ${data.solutions.length ? data.solutions.map((s,i)=>html`<article id="solution-${s.id}" class="split solution-row">
        ${photo(s.image,t(s.alt),'feature-img',i===0)}
        <div><span class="icon-box">${icon(['thermostat','solar','phone'][i]||'home',24)}</span>
        <h2>${t(s.title)}</h2>${paragraphs(t(s.body))}
        ${slugLink('iletisim/'+s.id,u('contactUs'))}</div></article>`) : empty()}
    </div>`;
  }

  function teamPage() {
    return html`${intro('ekibimiz')}<div class="container card-grid inner-page">
      ${data.team.length?data.team.map(m=>html`<article class="person">
        ${photo(m.image,t(m.name),'portrait',true)}
        <h2>${t(m.name)}</h2><p class="role">${t(m.role)}</p><p>${t(m.bio)}</p>
      </article>`):empty()}
    </div>`;
  }

  function galleryCard(item, small=false) {
    const movie=item.type==='video', label=t(item.title);
    const poster=movie ? (cms.youtubeId(item.url)==='iJ7ZZ1Xy5HU'
      ? './assets/images/cozumler/termostat.webp'
      : 'https://i.ytimg.com/vi/'+cms.youtubeId(item.url)+'/hqdefault.jpg') : item.url;
    return html`<button class="gallery-card ${small?'compact':''}" type="button" data-media="${item.id}" aria-haspopup="dialog"
      aria-label="${movie?u('watch'):u('viewPhoto')} · ${label}">
      <span class="media">${photo(poster,label)}
        <span class="expand-icon ${movie?'film':''}">${icon(movie?'play':'expand',movie?25:17)}</span>
      </span>${small?'':html`<span class="gallery-text"><strong>${label}</strong><span>${t(item.description)}</span></span>`}
    </button>`;
  }
  function showingMedia() {
    return data.gallery.filter(item=>current.name!=='galeri' || mediaType==='all' || item.type===mediaType);
  }
  function galleryPage() {
    const items=showingMedia();
    return html`${intro('galeri')}<div class="container inner-page">
      <div class="choices" role="group" aria-label="${navText('galeri')}">${[['all','mediaAll'],['photo','photos'],['video','videos']].map(([key,label])=>html`<button type="button" data-type="${key}" aria-pressed="${mediaType===key}">${u(label)}</button>`)}</div>
      <div class="card-grid gallery-grid">${items.length?items.map(item=>galleryCard(item)):empty()}</div>
    </div>`;
  }
  let returnTo = null;
  function openViewer(id, play=true) {
    const homeVideo=id===null, p=data.pages.anasayfa, items=showingMedia();
    const index=items.findIndex(x=>x.id===id);
    const item=homeVideo?{type:'video',url:p.videoUrl,title:p.videoTitle,description:p.videoText}:items[index];
    if (!item) { if(viewer.open) viewer.close(); return; }
    if (!viewer.open) returnTo=document.activeElement;
    dialogState = { id };
    const media=item.type==='video'?video(item.url,t(item.title),play):photo(item.url,t(item.title),'light-photo',true);
    const controls=!homeVideo&&items.length>1;
    mount(viewer,html`<div class="light-panel">
      <div class="light-top"><span>${homeVideo?u('videoLink'):(index+1)+' / '+items.length}</span>
        <button type="button" class="circle" data-close aria-label="${u('close')}" autofocus>${icon('close')}</button></div>
      <div class="light-content">${media}</div>
      <div class="light-caption"><div aria-live="polite"><h2 id="viewer-title">${t(item.title)}</h2><p>${t(item.description)}</p></div>
        ${controls?html`<div class="light-actions"><button class="circle" data-dir="-1" aria-label="${u('prev')}">${icon('back')}</button>
          <button class="circle" data-dir="1" aria-label="${u('next')}">${icon('next')}</button></div>`:''}
      </div>
    </div>`);
    if (!viewer.open) viewer.showModal();
    document.documentElement.classList.add('modal-open');
  }
  function cycle(step) {
    const list=showingMedia();
    if (dialogState?.id==null || list.length<2) return;
    const position=list.findIndex(x=>x.id===dialogState.id);
    openViewer(list[(position+step+list.length)%list.length].id,false);
    $('[data-dir="'+step+'"]',viewer)?.focus({preventScroll:true});
  }

  function stats(a) {
    const minutes=Math.max(1,Math.ceil(t(a.body).split(/\s+/).length/200));
    return html`<div class="meta"><span>${t(a.category)}</span><time datetime="${a.date}">${date(a.date)}</time><span>${minutes} ${u('readTime')}</span></div>`;
  }
  function tags(a) {
    return html`<div class="tags">${t(a.tags).map((tag,i)=>html`<button type="button" class="tag" data-from="${a.id}" data-tag="${i}">#${tag}</button>`)}</div>`;
  }
  function blogCard(a) {
    return html`<article class="post-card">
      <a href="#makaleler/${a.id}" class="cover">${photo(a.image,t(a.alt),'',true)}</a>
      ${stats(a)}
      <h2><a href="#makaleler/${a.id}">${t(a.title)}</a></h2><p>${t(a.summary)}</p>
      ${tags(a)}${slugLink('makaleler/'+a.id,u('viewArticle'))}</article>`;
  }
  function blogPage() {
    const all=[...data.articles].sort((a,b)=>b.date.localeCompare(a.date));
    const categories=[...new Set(all.map(a=>t(a.category)))];
    const tagList=[...new Set(all.flatMap(a=>t(a.tags)))];
    if (!categories.includes(filter.category)) filter.category='';
    if (!tagList.includes(filter.tag)) filter.tag='';
    const filtered=all.filter(a=>(!filter.category||t(a.category)===filter.category) &&
      (!filter.tag||t(a.tags).includes(filter.tag)));
    const select=(key,options,initial)=>html`<label>${u(key)}<span class="select-wrap"><select data-filter="${key}">
        <option value="">${u(initial)}</option>${options.map(value=>html`<option value="${value}" ${filter[key]===value?html`selected`:''}>${value}</option>`)}
      </select>${icon('down',17)}</span></label>`;
    return html`${intro('makaleler')}<div class="container inner-page">
      <div class="filters">${select('category',categories,'allCategories')}${select('tag',tagList,'allTags')}
        <button class="text-link" data-clear ${!filter.category&&!filter.tag?html`disabled`:''}>${icon('close',15)}${u('resetFilters')}</button>
      </div>
      <div class="posts" aria-live="polite">${filtered.length?filtered.map(blogCard):html`<p class="empty">${u('noResults')}</p>`}</div>
    </div>`;
  }
  function articlePage(a) {
    return html`<article class="container article inner-page">
      <a class="text-link" href="#makaleler">${icon('left',18)}${u('backArticles')}</a>
      ${stats(a)}<h1>${t(a.title)}</h1><p class="lead">${t(a.summary)}</p>
      ${photo(a.image,t(a.alt),'article-photo',true)}
      <div class="article-body">${paragraphs(t(a.body))}${tags(a)}
        ${a.sources.length?html`<aside><h2>${u('sources')}</h2><ul>${a.sources.map(x=>html`<li><a href="${x.url}" target="_blank" rel="noopener noreferrer">${t(x.label)}${icon('diag',14)}</a></li>`)}</ul></aside>`:''}
        ${slugLink('makaleler',u('allArticles'))}
      </div></article>`;
  }

  const fields=['name','email','subject','message'];
  function formField(key) {
    const limits={name:100,email:254,subject:150,message:4000};
    const common=html`id="field-${key}" name="${key}" maxlength="${limits[key]}" required
      aria-describedby="error-${key}" aria-invalid="${Boolean(fieldErrors[key])}"`;
    return html`<div class="field"><label for="field-${key}">${u(key)}</label>
      ${key==='message'?html`<textarea ${common} rows="5" placeholder="${u('messageHint')}">${draft[key]}</textarea>`:
        html`<input ${common} type="${key==='email'?'email':'text'}" autocomplete="${key==='subject'?'off':key}" value="${draft[key]}" placeholder="${key==='subject'?u('subjectHint'):''}">`}
      <small class="field-error" id="error-${key}">${fieldErrors[key]?u(fieldErrors[key]):''}</small></div>`;
  }
  function contactPage() {
    const p=data.pages.iletisim,local=cms.status().mode==='local';
    return html`<div class="container inner-page">
      <div class="contact-layout"><section>${kicker(t(p.nav))}<h1>${t(p.title)}</h1>
        <h2>${t(p.subtitle)}</h2><p>${t(p.intro)}</p>${contactInfo(true)}</section>
        <form class="contact-form" novalidate>
          <h2>${t(p.formTitle)}</h2><p>${u('contentNotice')}</p>
          <div class="form-pair">${formField('name')}${formField('email')}</div>
          ${formField('subject')}${formField('message')}
          <p class="form-note">${u(local?'localNote':'privacy')}</p>
          <button class="button" type="submit" ${pending?html`disabled`:''}>${u(pending?'sending':'send')}${icon('send',17)}</button>
          <div id="feedback" role="status" aria-live="polite" class="${formFeedback==='sendError'?'error':''}">${formFeedback?u(formFeedback):''}</div>
        </form>
      </div>
      <section class="map-block"><div class="section-heading"><h2>${u('map')}</h2>
        <a class="text-link" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t(p.address))}">${u('locationLink')}${icon('diag',17)}</a></div>
        <iframe title="${u('map')}" src="${cms.mapEmbed(p.mapUrl)}" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>
      </section>
    </div>`;
  }
  function showFieldError(key, error) {
    const input=$('#field-'+key);
    if (!input) return;
    input.setAttribute('aria-invalid',String(!!error));
    $('#error-'+key).textContent=error?u(error):'';
  }
  async function sendForm(event) {
    event.preventDefault();
    if (pending) return;
    const form=event.target;
    draft=Object.fromEntries(new FormData(form));
    const checked=cms.validateMessage(draft);
    fieldErrors=checked.errors;
    fields.forEach(k=>showFieldError(k, fieldErrors[k]));
    formFeedback='';
    $('#feedback').textContent='';
    if (!checked.ok) { $('[aria-invalid="true"]',form).focus(); return; }
    pending=true;
    const button=$('[type="submit"]',form);
    button.disabled=true; button.textContent=u('sending');
    try {
      const response=await cms.submitMessage(checked.data);
      formFeedback=response.delivery==='local'?'localSuccess':'success';
      draft={};
    } catch { formFeedback='sendError'; }
    finally {
      pending=false;
      const active=$('.contact-form');
      if (active) {
        const submit=$('[type="submit"]',active);
        submit.disabled=false;
        mount(submit,html`${u('send')}${icon('send',17)}`);
        if (formFeedback!=='sendError') fields.forEach(key=>{ active.elements[key].value=''; });
        const info=$('#feedback');
        info.classList.toggle('error',formFeedback==='sendError');
        info.textContent=u(formFeedback);
        info.scrollIntoView({block:'nearest'});
      }
    }
  }

  function notFound() {
    return html`<section class="container section"><h1>${u('notFound')}</h1>${slugLink('anasayfa',u('backHome'))}</section>`;
  }
  function renderPage() {
    const {name,id}=current;
    const selected=name==='makaleler'&&id?data.articles.find(a=>a.id===id):null;
    const page=routes.includes(name)?data.pages[name]:null;
    const missing=!page || (name==='makaleler'&&id&&!selected);
    document.documentElement.lang=lang();
    document.title=(missing?u('notFound'):selected?t(selected.title):t(page.nav))+' | '+data.brand.name;
    $('meta[name="description"]').content = missing ? u('notFound') : selected?t(selected.summary):t(page.intro);
    const views={anasayfa:homePage,kurumsal:corporatePage,cozumler:solutionsPage,ekibimiz:teamPage,galeri:galleryPage,makaleler:blogPage,iletisim:contactPage};
    mount(main,missing ? notFound() : selected?articlePage(selected):views[name]());
    main.dataset.route=missing?'missing':name;
    updateDial();
  }

  function refresh() {
    const wasOpen=menuVisible;
    renderHeader();
    renderPage();
    renderFooter();
    if (wasOpen) setMenu(true);
    if (viewer.open && dialogState) openViewer(dialogState.id,false);
  }
  function navigate(initial=false) {
    if (viewer.open) viewer.close();
    const previous=current;
    current=route();
    if (current.name==='iletisim' && current.id && !pending) {
      const solution=data.solutions.find(s=>s.id===current.id);
      if (solution && !draft.subject) draft.subject=t(solution.title);
    }
    if (current.name!=='iletisim' && !pending) { fieldErrors={}; formFeedback=''; }
    if (previous.name!=='galeri' && current.name==='galeri') mediaType='all';
    menuVisible=false;
    refresh();
    if (!initial) main.focus({preventScroll:true});
    const target=current.name==='cozumler' && current.id ? document.getElementById('solution-'+current.id) : null;
    if (target) target.scrollIntoView({block:'start'});
    else window.scrollTo(0,0);
  }

  function translateFilters(previous) {
    const byTag = data.articles.find(x=>x.tags[previous].includes(filter.tag));
    const byCategory = data.articles.find(x=>x.category[previous]===filter.category);
    filter.category=byCategory?t(byCategory.category):'';
    filter.tag=byTag?t(byTag.tags)[byTag.tags[previous].indexOf(filter.tag)]||'':'';
    const linked = data.solutions.find(s=>s.id===current.id);
    if (linked && draft.subject===linked.title[previous]) draft.subject=t(linked.title);
  }
  cms.subscribe(({type})=>{
    if (type==='language') {
      translateFilters(document.documentElement.lang);
      const focused = document.activeElement?.hasAttribute('data-lang');
      refresh();
      if (focused) $('[data-lang="'+lang()+'"]').focus({preventScroll:true});
    } else if (type==='content') {
      data=cms.read();
      refresh();
    }
  });

  document.addEventListener('click',event=>{
    const el=event.target.closest('button,a');
    if (menuVisible && !header.contains(event.target)) setMenu(false);
    if (!el || el.disabled) return;
    const ds=el.dataset;
    if (el.id==='skip') {
      event.preventDefault();
      setMenu(false);
      main.focus();
      return;
    }
    if (el.matches('.menu-toggle')) {
      setMenu(!menuVisible);
      if (menuVisible && event.detail===0) $('#navigation a',header).focus();
      return;
    }
    if (ds.lang) return cms.setLang(ds.lang);
    if (el.matches('a[href^="#"]')) {
      if (menuVisible) setMenu(false);
      if (el.hash===location.hash) {
        event.preventDefault();
        if (viewer.open) viewer.close();
        main.focus({preventScroll:true});
        window.scrollTo(0,0);
      }
      return;
    }
    if (el.hasAttribute('data-top')) {
      window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      $('.brand',header).focus({preventScroll:true});
    } else if (ds.step) changeTemp(ds.step);
    else if (el.matches('.eco')) changeTemp('eco');
    else if (el.hasAttribute('data-video')) openViewer(null);
    else if (ds.media) openViewer(ds.media);
    else if (el.hasAttribute('data-close')) viewer.close();
    else if (ds.dir) cycle(Number(ds.dir));
    else if (ds.type) {
      mediaType=ds.type;
      renderPage();
      $('[data-type="'+mediaType+'"]').focus({preventScroll:true});
    } else if (el.hasAttribute('data-clear')) {
      filter.category='';filter.tag='';renderPage();
      $('[data-filter="category"]').focus({preventScroll:true});
    } else if (ds.from) {
      const article=data.articles.find(x=>x.id===ds.from);
      if (!article) return;
      filter.tag=t(article.tags)[Number(ds.tag)]; filter.category='';
      if (current.id) location.hash='makaleler';
      else {
        renderPage();
        $('[data-filter="tag"]').focus({preventScroll:true});
        $('.filters').scrollIntoView({block:'nearest'});
      }
    }
  });

  main.addEventListener('change',event=>{
    const el=event.target;
    if (el.id==='room') {
      selectedRoom=Number(el.value);updateDial();
    } else if (el.dataset.filter) {
      const key=el.dataset.filter;
      filter[key]=el.value;
      renderPage();$('[data-filter="'+key+'"]').focus({preventScroll:true});
    }
  });
  main.addEventListener('input',event=>{
    const key=event.target.name;
    if (!fields.includes(key)) return;
    draft[key]=event.target.value;
    if (fieldErrors[key]) { delete fieldErrors[key];showFieldError(key,null); }
    if (formFeedback) { formFeedback='';$('#feedback').textContent=''; }
  });
  main.addEventListener('submit',sendForm);
  viewer.addEventListener('click',event=>{if (event.target===viewer) viewer.close();});
  viewer.addEventListener('close',()=>{
    viewer.replaceChildren();
    dialogState=null;
    document.documentElement.classList.remove('modal-open');
    if (returnTo?.isConnected) returnTo.focus({preventScroll:true});
    returnTo = null;
  });
  let swipeStart;
  viewer.addEventListener('touchstart',e=>{swipeStart=e.touches[0];},{passive:true});
  viewer.addEventListener('touchend',e=>{
    if(!swipeStart) return;
    const end=e.changedTouches[0],dx=end.clientX-swipeStart.clientX,dy=end.clientY-swipeStart.clientY;
    if (Math.abs(dx)>64 && Math.abs(dx)>Math.abs(dy)*1.4) cycle(dx<0?1:-1);
    swipeStart=null;
  },{passive:true});
  document.addEventListener('keydown',e=>{
    if (viewer.open) {
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();cycle(e.key==='ArrowLeft'?-1:1);
      }
    } else if(e.key==='Escape' && menuVisible) {
      setMenu(false);$('.menu-toggle').focus();
    }
  });
  document.addEventListener('focusin',e=>{if (menuVisible && !header.contains(e.target)) setMenu(false);});
  const desktop=matchMedia('(min-width: 1025px)');
  desktop.addEventListener('change',()=>{if (menuVisible) setMenu(false);});
  window.addEventListener('hashchange',()=>navigate());
  navigate(true);
})();
