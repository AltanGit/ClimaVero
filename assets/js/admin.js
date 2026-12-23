/* ClimaVero | Yönetim paneli · HTML/CSS ve tarayıcı API'leri */
(() => {
  'use strict';
  const cms = globalThis.ClimaVeroCMS;
  const $ = (s, base = document) => base.querySelector(s);
  const app = $('#app'), confirmBox = $('#confirm'), notice = $('#notice');
  const live = './index.html';
  const copy = x => JSON.parse(JSON.stringify(x));
  const tr = 'tr-TR';
  const labelDate = (date, time = false) => new Date(date).toLocaleString(tr, {
    day:'numeric', month:'short', year:'numeric', ...(time ? {hour:'2-digit',minute:'2-digit'} : {})
  });
  const today = () => new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);

  // Yalnızca bu dosyada oluşturduğumuz şablonlar HTML olabilir.
  class Template { constructor(value) { this.value=value; } }
  const escapeTable = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' };
  function safe(x) {
    if (Array.isArray(x)) return x.map(safe).join('');
    if (x instanceof Template) return x.value;
    return String(x ?? '').replace(/[&<>"']/g, c=>escapeTable[c]);
  }
  const html = (parts,...args) => new Template(parts.reduce((v,p,i)=>v+p+safe(args[i]),''));
  function paint(el,body) { el.innerHTML = body.value; }
  const pictograms = {
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    pages:'M8 3h8l4 4v13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM15 3v5h5M3 6v12m8-6h5m-5 4h5',
    articles:'M5 4h16v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8h2m2-4v13a3 3 0 0 1-2 3m6-12h6m-6 4h6m-6 4h4',
    gallery:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 17l5-5 4 4 4-5 5 6M15 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
    inbox:'M4 5h16q1 0 1 1v12q0 1-1 1H4q-1 0-1-1V6q0-1 1-1Zm-1 1 9 7 9-7',
    tools:'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0Zm0 0v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
    link:'M14 3h7v7M21 3 11 13M10 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-5',
    arrow:'M4 12h16m-6-6 6 6-6 6', back:'M20 12H4m6-6-6 6 6 6', next:'m9 6 6 6-6 6',
    menu:'M3 6h18M3 12h18M3 18h18', close:'M6 6l12 12M6 18 18 6',
    save:'M5 3h11l5 5v13H3V3h2Zm2 0v6h9V3M7 21v-7h10v7',
    edit:'m14 6 4 4M4 16 16 4q2-2 4 0t0 4L8 20l-5 1Z',
    plus:'M5 12h14M12 5v14', check:'M4 12l5 5L20 6',
    delete:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    restore:'M4 11a8 8 0 1 1 1 6M4 5v6h6', download:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
    logout:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5', lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
    user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-1a8 6 0 0 1 16 0v1',
    eye:'M2 12q10-16 20 0-10 16-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    hide:'M3 3l18 18M9 5q7-3 13 7l-3 4m-4 3Q8 22 2 12l3-4m4 1q-2 6 6 6',
    home:'M3 10l9-7 9 7v10H3Zm6 10v-7h6v7', team:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 20q0-6 7-6t7 6M17 5q6 4 0 7m1 3q4 1 4 5',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
    play:'M7 4l13 8L7 20Z', search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
    cloud:'M6 18q-8-3-2-9 1-1 3-1 4-9 12 0 7 6-1 10Z', laptop:'M4 4h16v13H4ZM2 20h20',
    up:'m6 14 6-6 6 6', down:'m6 10 6 6 6-6', info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.1'
  };
  const icon = (name,n=19) => html`<svg width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${pictograms[name]}"/></svg>`;
  const img = (url,alt='',cls='') => html`<img class="${cls}" src="${cms.imageUrl(url)||'./assets/images/yedek.svg'}" alt="${alt}" onerror="this.onerror=null;this.src='./assets/images/yedek.svg'">`;
  const brand = () => html`<a class="brand" href="${live}" target="_blank" rel="noopener">${img('./assets/logo.svg')}ClimaVero</a>`;
  const visit = (url=live,title='Canlı Siteyi Aç')=>html`<a class="btn outline" href="${url}" target="_blank" rel="noopener">${title}${icon('link',16)}</a>`;
  const btn = (cmd,text,glyph,cls='outline',key='')=>html`<button type="button" class="btn ${cls}" data-cmd="${cmd}" data-key="${key}">${glyph?icon(glyph,17):''}${text}</button>`;
  const act = (cmd,title,glyph,key='',cls='')=>html`<button type="button" class="square ${cls}" data-cmd="${cmd}" data-key="${key}" title="${title}" aria-label="${title}">${icon(glyph,18)}</button>`;
  const tabs = {grid:'Genel Bakış',pages:'Sayfa Yönetimi',articles:'Makale Yönetimi',gallery:'Galeri Yönetimi',inbox:'Gelen Mesajlar',tools:'Veri & Yayın Araçları'};
  const collections = {articles:'Makale',gallery:'Medya',solutions:'Çözüm',team:'Ekip üyesi'};
  const pageIcons = {anasayfa:'home',kurumsal:'pages',cozumler:'sun',ekibimiz:'team',galeri:'gallery',makaleler:'articles',iletisim:'inbox'};
  const limits = {solutions:'3 çözüm',team:'3 ekip üyesi',articles:'2 makale',photos:'8 fotoğraf',video:'1 video'};
  let tab='grid', editor=null, revision='', data, inbox=[], inboxError=false, generation=0;
  let working=false, timer, selectedKind='all', query='', drawer=false;
  const cloud=()=>cms.status().mode==='firebase';
  const statusName=()=>cloud()?(cms.status().cloudOnline?'Bulut bağlı':'Bağlantı bekleniyor'):'Yerel kayıt';
  function flash(text,error=false) {
    clearTimeout(timer);
    notice.className=error?'warning':'';
    notice.textContent=text;
    notice.hidden=false;
    timer=setTimeout(()=>{notice.hidden=true;},error?6500:3400);
  }
  const errors={
    'invalid-login':'Kullanıcı adı veya parola hatalı.', 'access-denied':'Bu hesabın yönetici yetkisi yok.',
    'invalid-cache':'Yerel içerik okunamadı. Veri araçlarından başlangıç verilerine dönebilirsiniz.',
    'storage-full':'Tarayıcının depolama alanı dolu. İçeriği küçültün.',
    'session-unavailable':'Oturum bilgisi saklanamıyor. Tarayıcı izninizi kontrol edin.',
    'storage-unavailable':'Yerel depolama kapalı. Tarayıcı ayarlarını kontrol edin.',
    'secure-context-required':'Paneli HTTPS veya localhost üzerinden açın.',
    'cloud-config':'Firebase yapılandırması eksik.', 'cloud-unavailable':'Bulut hizmetine ulaşılamıyor.',
    'edit-conflict':'İçerik başka bir yerde değişti. Değişikliklerinizi kopyalayıp son sürümü açın.',
    'invalid-phone':'Telefonu ülke kodu ve numara ile yazın.', 'invalid-email':'E-posta adresini kontrol edin.',
    'invalid-image':'Geçerli bir yerel görsel yolu veya HTTPS adresi girin.',
    'invalid-video':'Geçerli bir YouTube bağlantısı veya video kimliği girin.',
    'invalid-map':'Google Maps gömme adresini kontrol edin.', 'invalid-text':'Boş veya çok uzun bir alan var.',
    'invalid-list':'Liste boş olamaz.', 'invalid-source':'Kaynak bağlantısı HTTPS ile başlamalı.',
    'invalid-date':'Geçerli bir yayın tarihi girin.', 'content-too-large':'İçerik 900 KB sınırını aştı.',
    'login-required':'Yeniden giriş yapın.', 'permission-denied':'Bu işlem için bulut yetkisi gerekiyor.'
  };
  const reason=e=>errors[e?.code] || (e?.code?.startsWith('auth/')?'Giriş yapılamadı. Hesabı ve bağlantıyı kontrol edin.':'İşlem tamamlanamadı. Alanları ve bağlantıyı kontrol edin.');
  function confirmAction(title,body,yes) {
    paint(confirmBox,html`<form method="dialog"><h2 id="confirm-title">${title}</h2>
      <p id="confirm-text">${body}</p><div class="line-buttons"><button class="btn outline" value="no" autofocus>Vazgeç</button>
      <button class="btn danger" value="yes">${yes}</button></div></form>`);
    confirmBox.returnValue='no';
    return new Promise(resolve=>{
      confirmBox.addEventListener('close',()=>resolve(confirmBox.returnValue==='yes'),{once:true});
      confirmBox.showModal();
    });
  }
  const canLeave=async()=>!editor?.dirty || await confirmAction('Kaydedilmemiş değişiklikler','Bu ekrandan ayrılırsanız son düzenlemeleriniz kaybolacak.','Kaydetmeden ayrıl');

function signIn() {
    editor=null; generation++; inbox=[]; data=null;
    document.title='Yönetici Girişi | ClimaVero';
    paint(app,html`<main id="workspace" class="login">
      <div class="welcome">${brand()}<section class="login-card">
        <div class="swatch">${icon('lock',25)}</div>
        <h1>Yönetici girişi</h1>
        <p>ClimaVero içeriklerini yönetmek için oturum açın.</p>
        <form id="login-form">
          <label for="account">${cloud()?'E-posta veya kullanıcı adı':'Kullanıcı adı'}</label>
          <div class="input-icon">${icon('user')}<input id="account" name="account" autocomplete="username" autocapitalize="none" required maxlength="254"></div>
          <label for="password">Parola</label>
          <div class="input-icon">${icon('lock')}<input id="password" name="password" type="password" required autocomplete="current-password">${act('reveal','Parolayı göster','eye')}</div>
          <p id="login-error" role="alert"></p>
          <button class="btn primary" type="submit">Giriş Yap ${icon('arrow')}</button>
        </form>
        <a class="inline" href="${live}">${icon('back',16)} Siteye dön</a>
      </section><span class="login-status">${icon(cloud()?'cloud':'laptop',17)}${cloud()?'Firebase oturumu':'Yerel gösterim · Veriler bu tarayıcıda saklanır'}</span></div>
      <aside class="login-image">${img(cms.read().pages.anasayfa.image)}<div><b>ClimaVero</b><h2>Akıllı Konfor,<br>Sıfır İsraf.</h2></div></aside>
    </main>`);
    if(cloud()&&cms.status().issue) $('#login-error').textContent=reason({code:cms.status().issue});
    $('#account').focus({preventScroll:true});
  }

  function title() {
    if (!editor) return tabs[tab];
    if (editor.kind==='pages') return editor.value.nav.tr;
    if (editor.kind==='settings') return 'Marka ve arayüz metinleri';
    return collections[editor.kind]+(editor.isNew?' ekle':' düzenle');
  }
  function shell() {
    paint(app,html`<div class="layout">
      <button class="shade" type="button" data-cmd="drawer" tabindex="-1" aria-label="Menüyü kapat"></button>
      <aside id="rail"><div class="rail-brand">${brand()}${act('drawer','Menüyü kapat','close','','mobile')}</div>
        <p class="section-label">Yönetim paneli</p>
        <nav aria-label="Yönetim bölümleri">${Object.entries(tabs).map(([key,v])=>html`
          <button type="button" data-cmd="tab" data-key="${key}">${icon(key,20)}${v}${key==='inbox'?html`<span class="count" data-inbox>0</span>`:''}</button>`)}</nav>
        <div class="rail-end"><div class="status-card">
          <b>${icon(cloud()?'cloud':'laptop',18)}<span data-mode>${statusName()}</span></b>
          <p>${cloud()?'İçerik ve mesajlar Firestore ile eşitlenir.':'Değişiklikler bu tarayıcıda saklanır.'}</p></div>
        <div class="profile"><span class="avatar">${icon('user')}</span><div><strong>Yönetici</strong><small>ClimaVero</small></div></div>
        ${btn('logout','Çıkış Yap','logout','outline')}</div>
      </aside>
      <div class="stage"><header class="toolbar">
        <div>${act('drawer','Menü','menu','','mobile')}<span>ClimaVero</span>${icon('next',15)}<strong id="breadcrumb"></strong></div>
        <div>${visit()}${act('logout','Çıkış Yap','logout','','mobile')}</div></header>
        <main id="workspace" tabindex="-1"></main>
      </div>
    </div>`);
    drawer=false;
  }
  function toggleDrawer(on) {
    drawer=on;
    $('.layout').classList.toggle('opened',on);
    $('.toolbar [data-cmd="drawer"]').setAttribute('aria-expanded',String(on));
    $('.stage').inert=on;
    if(on) $('#rail nav button').focus();
    else $('.toolbar [data-cmd="drawer"]').focus({preventScroll:true});
  }
  function sync() {
    const snap=cms.snapshot();
    data=snap.data; revision=snap.revision;
  }
  function updateCounts() {
    const count=inboxError?'—':String(inbox.length);
    document.querySelectorAll('[data-inbox]').forEach(el=>el.textContent=count);
    document.querySelectorAll('[data-mode]').forEach(el=>el.textContent=statusName());
  }
  async function getMessages() {
    const request=++generation;
    try {
      const items=await cms.messages();
      if (request!==generation || !cms.status().admin) return;
      inbox=items;inboxError=false;
    } catch {
      if (request!==generation || !cms.status().admin) return;
      inboxError=true;
    }
    updateCounts();
    if (tab==='inbox'&&!editor&&$('#workspace')) render(false);
  }
  function start() {
    tab='grid';query='';editor=null;inboxError=false;sync();shell();render();getMessages();
    if(location.protocol==='file:') flash('Sekmeler arası eşitleme için projeyi Başlat dosyasıyla veya localhost üzerinden açın.',true);
  }
  function empty(text) {return html`<div class="blank">${icon('info')}${text}</div>`;}
  function warning() {
    const list=cms.requirements(data);
    return html`${cms.status().damaged?empty(errors['invalid-cache']):''}
      ${list.length?html`<div class="tip warn" role="status">${icon('info')}<span>Finalde istenen sayıya ulaşmak için içeriği tamamlayın. Asgari sayılar <b>${list.map(k=>limits[k]).join(', ')}</b>.</span></div>`:''}`;
  }
  function pageRows(compact) {
    return html`<div class="page-list">${Object.entries(data.pages).map(([id,p])=>html`<div class="page-row">
        <span class="swatch">${icon(pageIcons[id])}</span>
        <button class="row-name" type="button" data-cmd="page" data-key="${id}"><strong>${p.nav.tr}</strong><small>${compact?'#'+id:p.title.tr}</small></button>
        <div class="languages-pair" aria-label="Türkçe ve İngilizce"><span>TR</span><span>EN</span></div>
        ${compact?'':html`<a class="square" target="_blank" rel="noopener" href="${live}#${id}" aria-label="${p.nav.tr} sayfasını aç">${icon('link',17)}</a>`}
        ${act('page',p.nav.tr+' sayfasını düzenle','edit',id)}
      </div>`)}</div>`;
  }
  function dashboard() {
    const stats=[
      ['pages','Sayfa',Object.keys(data.pages).length],['articles','Makale',data.articles.length],
      ['gallery','Galeri öğesi',data.gallery.length],['inbox','Gelen mesaj',inbox.length]
    ];
    const posts=data.articles.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2);
    return html`<div class="metric-grid">${stats.map(([key,label,n])=>html`
        <button class="metric card" type="button" data-cmd="tab" data-key="${key}">
          <span class="swatch">${icon(key,22)}</span><span><small>${label}</small><b ${key==='inbox'?html`data-inbox`:''}>${n}</b></span>${icon('next',16)}
        </button>`)}</div>
      <div class="overview"><section class="card"><div class="card-head"><h2>Site sayfaları</h2>${btn('tab','Tümünü gör','arrow','inline','pages')}</div>
        ${pageRows(true)}</section>
        <div class="stack"><section class="card site-photo">${img(data.pages.anasayfa.image,data.pages.anasayfa.alt.tr)}
          <div><div><h2>${data.brand.name}</h2><p>${data.pages.anasayfa.title.tr}</p></div>${act('page','Ana sayfayı düzenle','edit','anasayfa')}</div></section>
          <section class="card"><div class="card-head"><h2>Son makaleler</h2>${act('new','Makale ekle','plus','articles')}</div>
            ${posts.length?posts.map(a=>html`<button class="short-post" type="button" data-cmd="articles" data-key="${a.id}">
              ${img(a.image)}<span><strong>${a.title.tr}</strong><small>${labelDate(a.date+'T12:00:00')}</small></span></button>`):empty('Henüz makale yok.')}
          </section></div></div>`;
  }

  function collectionPanel(kind) {
    const gallery=kind==='gallery', article=kind==='articles';
    const items=data[kind];
    const opts=[['all','Tümü'],['photo','Fotoğraflar'],['video','Videolar']];
    return html`<section class="collection">
      <div class="filters-admin">
      ${gallery?html`<div class="segments">${opts.map(([k,v])=>html`<button type="button" data-cmd="filter" data-key="${k}" aria-pressed="${k===selectedKind}">${v}</button>`)}</div>`:''}
      <div class="input-icon">${icon('search',17)}<input id="search" type="search" placeholder="Başlık veya içerik ara" aria-label="İçerik ara" value="${query}"></div></div>
      <div class="records ${gallery?'media-grid':''}">${items.map((x,i)=>{
        const title=(x.name||x.title).tr, movie=x.type==='video';
        const about=article?x.category.tr+' · '+labelDate(x.date+'T12:00:00'):gallery?(movie?'Video':'Fotoğraf'):kind==='team'?x.role.tr:'Çözüm '+(i+1);
        const sub=(x.summary||x.description||x.bio).tr;
        return html`<article class="record card" data-record="${i}">
          ${movie?html`<div class="movie">${icon('play',30)}<span>YouTube</span></div>`:img(gallery?x.url:x.image,title)}
          <div class="info"><small>${about}</small><h3>${title}</h3><p>${sub}</p></div>
          <div class="actions-admin">${btn(kind,'Düzenle','edit','outline',x.id)}${act('remove',title+' kaydını sil','delete',kind+':'+x.id,'red')}</div>
        </article>`;
      })}</div><div id="nothing" hidden>${empty(items.length?'Eşleşen kayıt bulunamadı.':'Henüz içerik yok. Yeni kayıt ekleyebilirsiniz.')}</div></section>`;
  }
  function applySearch() {
    if(!$('#search'))return;
    const term=query.toLocaleLowerCase(tr).trim();
    let visible=0;
    document.querySelectorAll('[data-record]').forEach(el=>{
      const x=data[tab][Number(el.dataset.record)];
      el.hidden=(tab==='gallery' && selectedKind!=='all'&&x.type!==selectedKind) ||
        !JSON.stringify(x).toLocaleLowerCase(tr).includes(term);
      if(!el.hidden)visible++;
    });
    $('#nothing').hidden=visible>0;
  }

function messagesPanel() {
    if(inboxError)return empty('Gelen kutusu okunamadı. Bağlantınızı kontrol edip yenileyin.');
    return html`<section class="card messages">
      ${inbox.length?inbox.map(m=>html`<article>
        <div class="message-head"><span class="swatch">${icon('inbox')}</span>
          <div><h2>${m.subject}</h2><p>${m.name} · <a href="mailto:${encodeURIComponent(m.email).replace('%40','@')}">${m.email}</a></p></div>
          <small>${labelDate(m.createdAt,true)} · ${m.lang.toUpperCase()}</small>${act('delmsg','Mesajı sil','delete',m.id,'red')}
        </div><p class="message-text">${m.message}</p></article>`):empty(cloud()?'Henüz mesaj yok.':'Bu tarayıcıdan gönderilen iletişim mesajları burada görünecek.')}
    </section>`;
  }
  function toolsPanel() {
    const kb=new TextEncoder().encode(JSON.stringify(data)).length/1000;
    return html`<div class="tool-grid">
      <section class="card"><span class="swatch">${icon('download')}</span><h2>Yayın dosyası</h2>
        <p>Kaydedilen iki dildeki içeriği tek dosyada indirin. Mesajlar ve oturum bilgileri dosyaya eklenmez.</p>
        <p class="path">assets/js/default-data.js</p>
        ${btn('export','default-data.js indir','download','primary')}</section>
      <section class="card"><span class="swatch">${icon('globe')}</span><h2>Marka ve arayüz</h2>
        <p>Marka adını, site alt bilgisini, butonları, oda adlarını ve form bildirimlerini düzenleyin.</p>
        <p>Türkçe ve İngilizce alanlar ayrı kaydedilir.</p>
        ${btn('settings','Metinleri düzenle','edit')}</section>
      <section class="card"><span class="swatch">${icon(cloud()?'cloud':'laptop')}</span><h2 data-mode>${statusName()}</h2>
        <p>${cloud()?'İçerik ve form kayıtları Firebase üzerinden eşitlenir.':'Kayıtlar bu tarayıcıda tutulur. Her ziyaretçinin görmesi için indirdiğiniz dosyayı depodaki aynı dosyayla değiştirip yayımlayın.'}</p>
        <p>İçerik boyutu <b>${kb.toLocaleString(tr,{maximumFractionDigits:1})} / 900 KB</b></p>
        <progress value="${kb}" max="900" aria-label="Kullanılan içerik alanı"></progress></section>
      <section class="card"><span class="swatch rose">${icon('restore')}</span><h2>Başlangıç içeriğine dön</h2>
        <p>${cloud()?'Ortak içerik tüm ziyaretçiler için':'Bu tarayıcıdaki site içeriği'} projedeki başlangıç sürümüne döner. Mesajlar ve dil tercihi korunur.</p>
        <p>Önce mevcut verileri indirmeniz önerilir.</p>
        ${btn('reset','Varsayılanlara sıfırla','restore','outline red')}</section>
    </div>`;
  }
  const names={
    nav:'Menü adı',title:'Başlık',subtitle:'Alt başlık',intro:'Giriş metni',alt:'Görsel açıklaması',
    aboutTitle:'Hakkımızda başlığı',about:'Hakkımızda özeti',solutionsTitle:'Çözümler başlığı',
    galleryTitle:'Galeri başlığı',videoTitle:'Video başlığı',videoText:'Video açıklaması',
    contactTitle:'İletişim başlığı',contactText:'İletişim özeti',primary:'Birinci düğme',secondary:'İletişim düğmesi',
    detail:'Kurum tanıtımı',tableTitle:'Tablo başlığı',stepsTitle:'Sıralı liste başlığı',steps:'Kurulum adımları',
    principlesTitle:'Sırasız liste başlığı',principles:'İlkeler',address:'Adres',phone:'Telefon',email:'E-posta',
    hours:'Çalışma saatleri',formTitle:'Form başlığı',body:'İçerik',category:'Kategori',tags:'Etiketler',
    name:'Ad soyad',role:'Unvan',bio:'Uzmanlık ve biyografi',summary:'Özet',description:'Açıklama',label:'Kaynak adı',
    descriptor:'Marka açıklaması'
  };
  const longText=['intro','about','videoText','contactText','detail','summary','body','bio','description','steps','principles','address','rooms'];
  const libraryImages={
    'akilli-ev':'Akıllı ev','kurumsal':'Proje ekibi','cozumler/termostat':'Termostat',
    'cozumler/gunes':'Güneş panelleri','cozumler/mobil':'Mobil uygulama','ekip/duru-akin':'Duru Akın',
    'ekip/mert-eren':'Mert Eren','ekip/selin-kaya':'Selin Kaya','galeri/sensor':'Oda sensörü',
    'galeri/isi-pompasi':'Isı pompası','galeri/sayac':'Sayaç','galeri/radyator':'Radyatör','galeri/yatak-odasi':'Yatak odası'
  };
  const readAt=(obj,path)=>path.split('.').reduce((ref,k)=>ref[k],obj);
  function writeAt(obj,path,value) {
    const parts=path.split('.'), last=parts.pop();
    const base=parts.reduce((ref,k)=>ref[k],obj);
    base[last]=value;
  }
  function input(path,label,opt={}) {
    const {lang='',type='text',rows=0,format='',hint=''}=opt;
    const raw=readAt(editor.value,path);
    const value=Array.isArray(raw)?raw.join(format==='tags'?', ':'\n'):raw;
    const ident='v-'+path.replaceAll('.','-');
    const attrs=html`id="${ident}" data-path="${path}" data-format="${format}" lang="${lang||'tr'}" required maxlength="${format==='url'?2048:60000}"`;
    return html`<div class="field"><label for="${ident}">${lang?html`<span class="lang ${lang}">${lang.toUpperCase()}</span>`:''}${label}</label>
      ${rows?html`<textarea ${attrs} rows="${rows}">${value}</textarea>`:html`<input ${attrs} type="${type}" value="${value}">`}${hint?html`<small>${hint}</small>`:''}
      </div>`;
  }
  function pair(path,custom,options={}) {
    const key=path.split('.').pop();
    const label=custom||names[key]||key;
    const long=longText.includes(key) || (custom && ['tr','en'].some(l=>String(readAt(editor.value,path+'.'+l)).length>72));
    const rows=key==='body'?(editor.kind==='articles'?19:7):key==='detail'?7:long?4:0;
    const type=key==='email'&&!path.startsWith('ui.')?'email':'text';
    const format=key==='tags'&&editor.kind==='articles'?'tags':Array.isArray(readAt(editor.value,path+'.tr'))?'lines':'';
    const hint=format==='lines'?'Her satıra bir madde yazın.':format==='tags'?'Etiketleri virgülle ayırın.':key==='body'?'Paragrafları boş satırla ayırın. Ara başlık için satıra ## ile başlayın.':'';
    return html`<div class="pair">${['tr','en'].map(lang=>input(path+'.'+lang,label,{lang,rows,type,format,hint,...options}))}</div>`;
  }
  const fields=keys=>keys.map(key=>pair(key));
  const group=(title,body,action='')=>html`<section class="card form-group"><div class="group-head"><h2>${title}</h2>${action}</div>${body}</section>`;
  function imageField(path) {
    return html`<div class="pick-image"><div class="file-box">
      ${input(path,'Görsel yolu veya HTTPS adresi',{format:'url'})}
      <label>Proje görsellerinden seç<select data-pick="${path}"><option value="">Görsel seçin</option>
      ${Object.entries(libraryImages).map(([key,label])=>html`<option value="./assets/images/${key}.webp">${label}</option>`)}</select></label></div>
      ${img(readAt(editor.value,path),'Görsel önizlemesi','thumb')}</div>`;
  }
  const movieField=key=>input(key,'YouTube bağlantısı veya video kimliği',{format:'url',hint:'Video adresini, gömme adresini veya 11 karakterli kimliği girin.'});
  function tableGroup() {
    const p=editor.value;
    const cells=(path,head=false)=>[0,1,2,3].map(i=>html`<div class="pair">${['tr','en'].map(lang=>
      input(path+'.'+lang+'.'+i,head?'Sütun '+(i+1):p.tableHeaders[lang][i],{lang,rows:head?0:2}))}</div>`);
    return group('Cihaz ve teknoloji tablosu',html`${pair('tableTitle')}
      <details class="fold"><summary>Sütun başlıkları</summary>${cells('tableHeaders',true)}</details>
      ${p.tableRows.map((r,i)=>html`<details class="fold" data-fold="row-${i}"><summary>${i+1}. ${r.tr[0]||'Yeni satır'}</summary>
         ${cells('tableRows.'+i)}<div class="line-buttons">
         ${i?act('rowUp','Yukarı taşı','up',i):''}
         ${i<p.tableRows.length-1?act('rowDown','Aşağı taşı','down',i):''}
         ${p.tableRows.length>1?btn('rowRemove','Satırı kaldır','delete','outline red',i):''}</div></details>`)}
      ${btn('rowAdd','Satır ekle','plus')}`);
  }
  function related(kind) {
    return group(kind==='solutions'?'Çözümler':'Ekip üyeleri',html`
      ${data[kind].map(x=>html`<div class="related">${img(x.image)}<strong>${(x.title||x.name).tr}</strong>
      ${act(kind,'Düzenle','edit',x.id)}${act('remove','Sil','delete',kind+':'+x.id,'red')}</div>`)}
      ${btn('new',collections[kind]+' ekle','plus','outline',kind)}`);
  }
  function pageEditor(id) {
    const basic=group('Sayfa metinleri',fields(['nav','title','subtitle','intro']));
    let extra='';
    if (id==='anasayfa') extra=html`
      ${group('Ana görsel ve düğmeler',html`${imageField('image')}${fields(['alt','primary','secondary'])}`)}
      ${group('Tanıtım ve bölüm başlıkları',fields(['aboutTitle','about','solutionsTitle','galleryTitle']))}
      ${group('Tanıtım videosu',html`${movieField('videoUrl')}${fields(['videoTitle','videoText'])}`)}
      ${group('Hızlı iletişim',fields(['contactTitle','contactText']))}`;
    if(id==='kurumsal') extra=html`
      ${group('Kurum profili',html`${imageField('image')}${fields(['alt','detail'])}`)}
      ${tableGroup()}${group('Sıralı ve sırasız listeler',fields(['stepsTitle','steps','principlesTitle','principles']))}`;
    if(id==='iletisim') extra=group('İletişim ve konum',html`${fields(['address','phone','email','hours','formTitle'])}
      ${input('mapUrl','Google Maps gömme adresi',{format:'url',hint:'Google Maps’ten alınan iframe içindeki src adresini girin.'})}`);
    if(id==='cozumler'||id==='ekibimiz') extra=related(id==='cozumler'?'solutions':'team');
    if(id==='makaleler'||id==='galeri') {
      const key=id==='makaleler'?'articles':'gallery';
      extra=group('İçerikler',btn('tab',tabs[key],'arrow','outline',key));
    }
    return html`${basic}${extra}`;
  }

function editFields() {
    const {kind,id,value}=editor;
    if(kind==='pages')return pageEditor(id);
    if(kind==='settings') {
      const keys=Object.keys(value.ui);
      return html`${group('Marka',html`${input('brand.name','Marka adı')}${pair('brand.descriptor')}`)}
        ${group('Site arayüzü',Array.from({length:Math.ceil(keys.length/10)},(_,index)=>{
          const portion=keys.slice(index*10,index*10+10);
          return html`<details class="fold"><summary>${index*10+1}–${index*10+portion.length} · ${value.ui[portion[0]].tr}</summary>
            ${portion.map(k=>pair('ui.'+k, String(value.ui[k].tr).slice(0,48)))}</details>`;
        }))}`;
    }
    if(kind==='articles')return html`
      ${group('Makale bilgileri',html`${pair('title')}${input('date','Yayın tarihi',{type:'date'})}
        ${fields(['category','tags','summary'])}`)}
      ${group('Kapak görseli',html`${imageField('image')}${pair('alt')}`)}
      ${group('Makale metni',pair('body'))}
      ${group('Kaynaklar',html`${value.sources.map((x,i)=>html`<div class="source" data-source="${i}">
        ${pair('sources.'+i+'.label')}${input('sources.'+i+'.url','Kaynak bağlantısı',{type:'url',format:'url'})}
        ${btn('sourceRemove','Kaynağı kaldır','delete','outline red',i)}</div>`)}
        ${btn('sourceAdd','Kaynak ekle','plus')}`)}`;
    if(kind==='gallery')return group('Medya bilgileri',html`<div class="field"><label for="media-type">Tür</label>
      <select id="media-type" data-path="type"><option value="photo" ${value.type==='photo'?'selected':''}>Fotoğraf</option><option value="video" ${value.type==='video'?'selected':''}>Video</option></select></div>
      ${value.type==='video'?movieField('url'):imageField('url')}${fields(['title','description'])}`);
    if(kind==='solutions')return group('Çözüm bilgileri',html`${fields(['title','summary'])}${imageField('image')}${fields(['alt','body'])}`);
    if(kind==='team')return group('Ekip profili',html`${fields(['name','role'])}${imageField('image')}${pair('bio')}`);
  }
  function editView() {
    const route=({articles:'makaleler',gallery:'galeri',solutions:'cozumler',team:'ekibimiz',settings:'anasayfa'})[editor.kind]||editor.id;
    const url=live+'#'+route+(!editor.isNew&&['articles','solutions'].includes(editor.kind)?'/'+editor.id:'');
    return html`<div class="back-row">${btn('back',editor.parent?'Sayfaya dön':tabs[tab],'back','inline')}${visit(url,'Sitede görüntüle')}</div>
      <h1>${title()}</h1>
      <form id="editor" novalidate>
        <div id="stale" class="tip warn" ${cms.status().revision===editor.revision?'hidden':''}>
          <span>Bu içerik başka bir sekmede değişti. Kaydetmeden önce metninizi kopyalayıp son sürümü açın.</span>
          ${btn('reload','Son sürümü aç','restore')}</div>
        ${editFields()}
        <div class="savebar"><span id="save-status" role="status">${editor.dirty?'Kaydedilmemiş değişiklikler':'TR ve EN birlikte kaydedilir'}</span>
        <div>${btn('back','Vazgeç','','outline')}<button type="submit" class="btn primary">${icon('save',17)} Kaydet</button></div></div>
      </form>`;
  }
  function render(top=true) {
    if(!cms.status().admin)return;
    const descriptions={
      grid:'Site içeriğini ve gelen mesajları tek ekrandan takip edin.',
      pages:'Yedi sayfanın metinlerini Türkçe ve İngilizce düzenleyin.',
      articles:'Yazıları, kategorileri ve etiketleri yönetin.',
      gallery:'Fotoğrafları ve videoları iki dilde düzenleyin.',
      inbox:cloud()?'İletişim formundan gönderilen mesajlar.':'Bu tarayıcıda iletişim formundan gönderilen mesajlar.',
      tools:'Yayın dosyasını alın veya site ayarlarını güncelleyin.'
    };
    document.title=title()+' | ClimaVero CMS';
    $('#breadcrumb').textContent=tabs[tab];
    document.querySelectorAll('#rail nav button').forEach(b=>{if(b.dataset.key===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    const pages={grid:dashboard,pages:()=>html`<section class="card">${pageRows(false)}</section>`,
      articles:()=>collectionPanel(tab),gallery:()=>collectionPanel(tab),inbox:messagesPanel,tools:toolsPanel};
    const right=tab==='articles'?btn('new','Makale ekle','plus','primary',tab):
      tab==='gallery'?btn('new','Medya ekle','plus','primary',tab):
      tab==='inbox'?btn('refresh','Yenile','restore'):tab==='grid'?btn('new','Makale ekle','plus','primary','articles'):'';
    paint($('#workspace'),editor?editView():html`
      <div class="intro"><div><h1>${title()}</h1><p>${descriptions[tab]}</p></div>${right}</div>
      ${warning()}${pages[tab]()}`);
    updateCounts(); applySearch();
    if(top) { window.scrollTo(0,0);$('#workspace').focus({preventScroll:true}); }
  }
  const blank=()=>({tr:'',en:''});
  function createRecord(kind) {
    const id=cms.makeId();
    if(kind==='team') return {id,name:blank(),role:blank(),image:'',bio:blank()};
    if(kind==='gallery') return {id,type:'photo',url:'',title:blank(),description:blank()};
    const base={id,title:blank(),image:'',alt:blank(),summary:blank(),body:blank()};
    if(kind==='articles') Object.assign(base,{date:today(),category:blank(),tags:{tr:[],en:[]},sources:[]});
    return base;
  }
  function openEditor(kind,id='') {
    sync();
    const parent=kind==='team'?'ekibimiz':kind==='solutions'?'cozumler':'';
    tab=parent||kind==='pages'?'pages':kind==='settings'?'tools':kind;
    let source;
    if(kind==='pages')source=data.pages[id];
    else if(kind==='settings')source={brand:data.brand,ui:data.ui};
    else source=id?data[kind].find(x=>x.id===id):createRecord(kind);
    if(!source) {editor=null;render();flash('Kayıt artık mevcut değil.',true);return;}
    editor={kind,id,parent,revision,value:copy(source),dirty:false,isNew:!id&&kind!=='settings'};
    render();
  }
  function listView(next) {
    editor=null;
    tab=next;
    query=''; selectedKind='all'; sync();render();
    if (tab==='inbox'||tab==='grid') getMessages();
  }
  function returnFromEditor() {
    if(editor.parent)openEditor('pages',editor.parent);
    else listView(tab);
  }
  function markEdited() {
    editor.dirty=true;
    const status=$('#save-status');
    status.textContent='Kaydedilmemiş değişiklikler';
    status.className='changed';
  }
  function editValue(el) {
    const path=el.dataset.path;
    if(!editor||!path)return;
    el.removeAttribute('aria-invalid');
    el.setCustomValidity('');
    const format=el.dataset.format;
    const val=format==='tags'?cms.splitTags(el.value):format==='lines'?el.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean):el.value;
    writeAt(editor.value,path,val);
    if(['image','url'].includes(path)) {
      const pic=$('.thumb');
      if(pic) {
        pic.onerror=()=>{pic.onerror=null; pic.src='./assets/images/yedek.svg';};
        pic.src=cms.imageUrl(val)||'./assets/images/yedek.svg';
      }
    }
    markEdited();
  }
  function changeList(cmd,i) {
    let target='';
    if(cmd.startsWith('row')) {
      const rows=editor.value.tableRows;
      if(cmd==='rowAdd'){rows.push({tr:['','','',''],en:['','','','']});i=rows.length-1;}
      if(cmd==='rowRemove'&&rows.length>1)rows.splice(i,1);
      if(cmd==='rowUp'||cmd==='rowDown') {
        const next=cmd==='rowUp'?i-1:i+1;
        if(rows[next]){[rows[i],rows[next]]=[rows[next],rows[i]];i=next;}
      }
      target='[data-fold="row-'+Math.min(i,rows.length-1)+'"]';
    } else {
      const src=editor.value.sources;
      if(cmd==='sourceAdd') {src.push({label:blank(),url:''});target='[data-source="'+(src.length-1)+'"]';}
      else src.splice(i,1);
    }
    editor.dirty=true;render(false);
    const el=target&&$(target);
    if(el){if(el.tagName==='DETAILS') el.open=true;el.scrollIntoView({block:'center'});}
  }
  function invalid(el,message) {
    const details=el.closest('details');
    if(details)details.open=true;
    el.setCustomValidity(message);el.setAttribute('aria-invalid','true');
    el.scrollIntoView({block:'center'});el.focus({preventScroll:true});el.reportValidity();
    $('#save-status').textContent='İşaretli alanı kontrol edin';
    return false;
  }
  function verify(form) {
    for(const el of form.querySelectorAll('[data-path]')) {
      const path=el.dataset.path;
      if(!el.value.trim() && editor.kind==='articles' && path.startsWith('alt.')) {
        el.value=editor.value.title[path.slice(4)].trim();
        writeAt(editor.value,path,el.value);
      }
      const value=el.value.trim();
      el.setCustomValidity('');
      if(!value||!el.checkValidity())return invalid(el,value?'Bu alanın biçimini kontrol edin.':'Bu alanı doldurun.');
      if(!readAt(editor.value,path).length)return invalid(el,'Bir veya daha fazla değer girin.');
      if((path==='image'||(path==='url'&&editor.value.type==='photo'))&&!cms.imageUrl(value))return invalid(el,errors['invalid-image']);
      if((path==='videoUrl'||(path==='url'&&editor.value.type==='video'))&&!cms.youtubeId(value))return invalid(el,errors['invalid-video']);
      if(path==='mapUrl'&&!cms.mapEmbed(value))return invalid(el,errors['invalid-map']);
      if(path.startsWith('phone.')&&!/^\+?[\d ()-]{7,25}$/.test(value))return invalid(el,errors['invalid-phone']);
      if(path.startsWith('sources.')&&path.endsWith('.url')&&!/^https:\/\//i.test(value))return invalid(el,errors['invalid-source']);
      if(typeof readAt(editor.value,path)==='string')writeAt(editor.value,path,value);
    }
    return true;
  }
  async function saveEditor(form) {
    if(!verify(form))return;
    const {kind,id,value,isNew}=editor;
    if(kind==='settings'&&value.ui.rooms.tr.length!==value.ui.rooms.en.length){
      return invalid($('#v-ui-rooms-en'),'İki dildeki oda sayıları eşleşmeli.');
    }
    form.inert=true;
    try {
      await cms.update(d=>{
        if(kind==='pages')d.pages[id]=value;
        else if(kind==='settings')Object.assign(d,value);
        else if(isNew)d[kind].unshift(value);
        else {
          const index=d[kind].findIndex(x=>x.id===id);
          if(index===-1)throw Object.assign(new Error(),{code:'edit-conflict'});
          d[kind][index]=value;
        }
      },editor.revision);
      editor.dirty=false;
      returnFromEditor();
      flash(cloud()?'Değişiklikler buluta kaydedildi.':'Kaydedildi. Bu tarayıcıdaki site güncellendi.');
    } finally {form.inert=false;}
  }

async function removeItem(key) {
    const [kind,id]=key.split(':');
    const rec=data[kind].find(x=>x.id===id);
    const expected=editor?.revision||revision, parent=editor?.id;
    if(!rec)return;
    const next=copy(data);
    next[kind]=next[kind].filter(x=>x.id!==id);
    const reduced=cms.requirements(next).filter(k=>!cms.requirements(data).includes(k));
    const note=reduced.length?' Final için gereken '+reduced.map(k=>limits[k]).join(', ')+' koşulu artık sağlanmayacak.':'';
    if(!await confirmAction('Kaydı sil','“'+(rec.title||rec.name).tr+'” kaydı iki dilde de silinecek.'+note,'Sil'))return;
    await cms.save(next,expected);
    if(parent)openEditor('pages',parent);else listView(tab);
    flash('Kayıt silindi.');
  }
  async function command(el) {
    const {cmd,key}=el.dataset;
    if(cmd==='reveal') {
      const password=$('#password'), show=password.type==='password';
      password.type=show?'text':'password';
      el.title=show?'Parolayı gizle':'Parolayı göster';
      el.setAttribute('aria-label',el.title);paint(el,icon(show?'hide':'eye'));
      return;
    }
    if(!cms.status().admin)return;
    if(cmd==='drawer')return toggleDrawer(!drawer);
    if(drawer)toggleDrawer(false);
    if(cmd.startsWith('row')||cmd.startsWith('source'))return changeList(cmd,Number(key));
    if(cmd==='filter') {
      selectedKind=key;
      document.querySelectorAll('[data-cmd="filter"]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.key===key)));
      return applySearch();
    }
    if(cmd==='refresh')return getMessages();
    if(cmd==='export') {cms.download();flash('default-data.js indirme isteği oluşturuldu.');return;}
    if(cmd==='reset') {
      const expected=revision;
      if(await confirmAction('Varsayılan içeriği geri yükle',cloud()?'Bulutta kayıtlı site içeriği tüm ziyaretçiler için değişecek. Mesajlar korunur.':'Bu tarayıcıdaki tüm içerik düzenlemeleri kaldırılacak. Mesajlar korunur.','Sıfırla')) {
        await cms.reset(expected);listView('tools');flash('Başlangıç içeriği geri yüklendi.');
      }
      return;
    }
    if(cmd==='delmsg') {
      if(await confirmAction('Mesajı sil','Bu mesaj gelen kutusundan kalıcı olarak silinecek.','Sil')) {
        await cms.deleteMessage(key);await getMessages();flash('Mesaj silindi.');
      }
      return;
    }
    if(!await canLeave())return;
    if(cmd==='logout') {
      await cms.logout();signIn();return;
    }
    if(cmd==='remove')return removeItem(key);
    if(cmd==='tab')return listView(key);
    if(cmd==='page')return openEditor('pages',key);
    if(cmd==='new')return openEditor(key);
    if(cmd==='settings')return openEditor('settings');
    if(cmd==='reload')return openEditor(editor.kind,editor.id);
    if(cmd==='back')return returnFromEditor();
    if(Object.hasOwn(collections,cmd))return openEditor(cmd,key);
  }
  async function run(action) {
    if(working)return;
    working=true;
    try {await action();}
    catch(e) {
      if(e.code==='edit-conflict'&&$('#stale'))$('#stale').hidden=false;
      if(!cms.status().admin&&!$('#login-form'))signIn();
      flash(reason(e),true);
    } finally {working=false;}
  }
  document.addEventListener('click',ev=>{
    const el=ev.target.closest('button[data-cmd]');
    if(el)run(()=>command(el));
  });
  app.addEventListener('submit',ev=>{
    ev.preventDefault();
    const form=ev.target;
    if(form.id==='login-form')run(async()=>{
      const submit=$('[type="submit"]',form);
      submit.disabled=true;
      $('#login-error').textContent='';
      try {
        await cms.login($('#account').value,$('#password').value);
        start();
      } catch(e) {
        if(!$('#login-form'))throw e;
        $('#login-error').textContent=reason(e);
        $('#password').value='';$('#password').focus();
      } finally {submit.disabled=false;}
    });
    else if(form.id==='editor')run(()=>saveEditor(form));
  });
  app.addEventListener('input',ev=>{
    const el=ev.target;
    if(el.id==='search') {query=el.value;applySearch();}
    else if(el.dataset.path&&el.tagName!=='SELECT') editValue(el);
  });
  app.addEventListener('change',ev=>{
    const el=ev.target;
    if(el.dataset.pick&&el.value) {
      const input=$('[data-path="'+el.dataset.pick+'"]');
      input.value=el.value; editValue(input);el.value='';
    } else if(el.id==='media-type') {
      const saved=editor.mediaUrls||(editor.mediaUrls={});
      saved[editor.value.type]=editor.value.url;
      editValue(el);
      editor.value.url=saved[el.value]||'';
      render(false);$('#media-type').focus({preventScroll:true});
    } else if(el.dataset.path && el.value!==readAt(editor.value,el.dataset.path))editValue(el);
  });
  document.addEventListener('keydown',e=>{
    if(confirmBox.open)return;
    if(e.key==='Escape'&&drawer)toggleDrawer(false);
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&editor) {
      e.preventDefault();$('#editor').requestSubmit();
    }
  });
  window.addEventListener('beforeunload',e=>{
    if(editor?.dirty){e.preventDefault();e.returnValue='';}
  });
  matchMedia('(min-width: 1025px)').addEventListener('change',()=>{if(drawer)toggleDrawer(false);});
  if(!cms) {app.textContent='İçerik dosyaları okunamadı. Projeyi klasör yapısıyla birlikte açın.';return;}
  cms.subscribe(({type})=>{
    if(!cms.status().admin)return;
    if(type==='messages')getMessages();
    if(type==='content') {
      if(editor) {
        if($('#stale'))$('#stale').hidden=false;
      } else if($('#rail')) { sync();render(false); }
    }
    if(type==='error')flash(reason({code:cms.status().issue}),true);
    if(type==='status')updateCounts();
  });
  cms.ready.then(()=>cms.status().admin?start():signIn()).catch(e=>{app.textContent=reason(e);});
})();
