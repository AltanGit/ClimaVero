/* ClimaVero · İçerik, dil ve mesaj yönetimi. Önce default-data.js yüklenir. */
(() => {
  'use strict';

  const config = globalThis.CLIMAVERO_FIREBASE || { enabled: false, firebase: {} };
  const cloud = config.enabled === true;
  const root = new URL('.', location.href).pathname;
  const prefix = 'climavero:v1:' + root + ':' + (cloud ? 'cloud:' + config.firebase?.projectId : 'local') + ':';
  const keys = {
    content: prefix + 'content', message: prefix + 'message:',
    lang: prefix + 'lang', session: prefix + 'signed-in'
  };
  const initial = globalThis.CLIMAVERO_DEFAULT_DATA;
  const fail = (code, field = '') => {
    const error = new Error(field ? code + ' (' + field + ')' : code);
    error.code = code;
    error.field = field;
    throw error;
  };
  const copy = value => JSON.parse(JSON.stringify(value));
  const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const languages = ['tr', 'en'];
  const routes = ['anasayfa', 'kurumsal', 'cozumler', 'ekibimiz', 'galeri', 'makaleler', 'iletisim'];
  const validId = id => typeof id === 'string' && /^[a-z0-9][a-z0-9_-]{0,95}$/.test(id);
  const makeId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)),
    n => n.toString(16).padStart(2, '0')).join('');

  function cleanUrl(value) {
    if (typeof value !== 'string' || !value.trim() || value.length > 2048 ||
        /[\u0000-\u001f\u007f\\]/.test(value)) return null;
    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:' && !url.username && !url.password && !url.port ? url : null;
    } catch { return null; }
  }

  function imageUrl(value) {
    if (typeof value !== 'string') return '';
    const path = value.trim();
    if (/^(?:\.\/)?assets\/(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g|gif|avif|svg)$/i.test(path)) return path;
    return cleanUrl(path)?.href || '';
  }

  function youtubeId(input) {
    const ok = id => typeof id === 'string' && /^[\w-]{11}$/.test(id);
    const raw = typeof input === 'string' ? input.trim() : '';
    if (ok(raw)) return raw;
    const url = cleanUrl(raw);
    if (!url) return '';
    let id;
    if (url.hostname === 'youtu.be') id = url.pathname.slice(1);
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com',
         'youtube-nocookie.com'].includes(url.hostname)) {
      id = url.pathname === '/watch' ? url.searchParams.get('v')
        : url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})\/?$/)?.[1];
    }
    return ok(id) ? id : '';
  }

  function youtubeEmbed(input) {
    const id = youtubeId(input);
    return id ? 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0' : '';
  }

  function mapEmbed(value) {
    const u = cleanUrl(value);
    if (!u || !['www.google.com', 'google.com', 'maps.google.com'].includes(u.hostname)) return '';
    return /^\/maps\/embed(?:\/|$)/.test(u.pathname) ||
      (u.pathname === '/maps' && u.searchParams.get('output') === 'embed') ? u.href : '';
  }

  // Allow-list the public content model. Messages, session state and configuration never belong here.
  const textPair = { tr: '', en: '' };
  const listPair = { tr: [''], en: [''] };
  const solution = { id: '', image: '', alt: textPair, title: textPair, summary: textPair, body: textPair };
  const member = { id: '', name: textPair, role: textPair, image: '', bio: textPair };
  const item = { id: '', type: '', url: '', title: textPair, description: textPair };
  const article = { ...solution, date: '', category: textPair, tags: listPair,
    sources: [{ label: textPair, url: '' }] };

  function onlyKeys(obj, model, path) {
    if (!isObject(obj) || Object.keys(obj).some(key => !own(model, key)) ||
        Object.keys(model).some(key => !own(obj, key))) fail('invalid-fields', path);
  }

  function shape(value, model, path) {
    if (Array.isArray(model)) {
      if (!Array.isArray(value) || value.length > 1000 ||
          (!value.length && !path.endsWith('.sources'))) fail('invalid-list', path);
      value.forEach((v, i) => shape(v, model[0], path + '.' + i));
    } else if (isObject(model)) {
      onlyKeys(value, model, path);
      for (const k of Object.keys(model)) shape(value[k], model[k], path + '.' + k);
    } else if (typeof value !== 'string' || !value.trim() || value.length > 60000) {
      fail('invalid-text', path);
    }
  }

  if (initial?.schemaVersion !== 1 || !initial.pages?.kurumsal || !initial.ui) fail('missing-default-data');
  const defaults = copy(initial);
  const schema = { schemaVersion: 1, brand: defaults.brand, pages: defaults.pages, ui: defaults.ui,
    solutions: solution, team: member, gallery: item, articles: article };
  function validate(data) {
    onlyKeys(data, schema, 'site');
    if (data.schemaVersion !== 1) fail('invalid-version');
    onlyKeys(data.pages, Object.fromEntries(routes.map(k => [k, true])), 'pages');
    for (const key of ['brand', 'pages', 'ui']) shape(data[key], schema[key], key);
    const { anasayfa, kurumsal, iletisim } = data.pages;
    if (!imageUrl(anasayfa.image) || !imageUrl(kurumsal.image)) fail('invalid-image', 'pages');
    if (!youtubeId(anasayfa.videoUrl)) fail('invalid-video', 'anasayfa.videoUrl');
    if (!mapEmbed(iletisim.mapUrl)) fail('invalid-map');
    for (const lang of languages) {
      if (!validEmail(iletisim.email[lang])) fail('invalid-email', lang);
      if (!/^\+?[\d ()-]{7,25}$/.test(iletisim.phone[lang])) fail('invalid-phone', lang);
      if (!Array.isArray(kurumsal.tableHeaders[lang]) || kurumsal.tableHeaders[lang].length !== 4 ||
          kurumsal.tableRows.some(row => !Array.isArray(row[lang]) || row[lang].length !== 4)) {
        fail('invalid-table', lang);
      }
    }
    for (const key of ['solutions', 'team', 'gallery', 'articles']) {
      const records = data[key], ids = new Set();
      if (!Array.isArray(records) || records.length > 1000) fail('invalid-collection', key);
      records.forEach((record, index) => {
        const path = key + '.' + index;
        shape(record, schema[key], path);
        if (!validId(record.id) || ids.has(record.id)) fail('invalid-id', path);
        ids.add(record.id);
        if (key === 'gallery') {
          if (!['photo', 'video'].includes(record.type)) fail('invalid-media', path);
          if (record.type === 'photo' && !imageUrl(record.url)) fail('invalid-image', path);
          if (record.type === 'video' && !youtubeId(record.url)) fail('invalid-video', path);
        } else if (!imageUrl(record.image)) fail('invalid-image', path);
        if (key === 'articles') {
          const stamp = Date.parse(record.date + 'T00:00:00Z');
          if (!/^\d{4}-\d{2}-\d{2}$/.test(record.date) || !Number.isFinite(stamp) ||
              new Date(stamp).toISOString().slice(0, 10) !== record.date) fail('invalid-date', path);
          if (record.sources.some(source => !cleanUrl(source.url))) fail('invalid-source', path);
        }
      });
    }
    if (new TextEncoder().encode(JSON.stringify(data)).length > 900000) fail('content-too-large');
    return true;
  }

  function validEmail(s) {
    return typeof s === 'string' && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  }

  function validateMessage(fields) {
    const data = {}, errors = {};
    for (const k of ['name', 'email', 'subject', 'message']) {
      data[k] = typeof fields?.[k] === 'string' ? fields[k].trim() : '';
      if (!data[k]) errors[k] = 'required';
    }
    if (data.name && (data.name.length > 100 || !/^\S+(?:\s+\S+)+$/u.test(data.name))) errors.name = 'invalidName';
    if (data.email && !validEmail(data.email)) errors.email = 'invalidEmail';
    if (data.subject && (data.subject.length < 3 || data.subject.length > 150)) errors.subject = 'invalidSubject';
    if (data.message && (data.message.length < 10 || data.message.length > 4000)) errors.message = 'invalidMessage';
    return { ok: Object.keys(errors).length === 0, data, errors };
  }

  function splitTags(value) {
    return Array.from(new Set(String(value ?? '').split(',').map(x => x.trim()).filter(Boolean)));
  }

  function requirements(data = state.data) {
    const missing = [];
    if (data.solutions.length < 3) missing.push('solutions');
    if (data.team.length < 3) missing.push('team');
    if (data.gallery.filter(i => i.type === 'photo').length < 8) missing.push('photos');
    if (!data.gallery.some(i => i.type === 'video')) missing.push('video');
    if (data.articles.length < 2) missing.push('articles');
    return missing;
  }

  validate(defaults);
  const listeners = new Set();
  let service = null, issue = '', cloudOnline = false, damaged = false;
  let language = 'tr';
  let authenticated = false;
  const fresh = () => ({ revision: 'base', data: copy(defaults) });

  function notify(type) {
    for (const fn of Array.from(listeners)) {
      try { fn({ type, revision: state.revision, language }); }
      catch (error) { console.error('ClimaVero listener', error); }
    }
  }
  function subscribe(fn) {
    if (typeof fn !== 'function') fail('invalid-listener');
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  const status = () => ({
    mode: cloud ? 'firebase' : 'local', cloudOnline, issue, damaged,
    revision: state.revision, admin: authenticated
  });

  function writeLocal(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) { fail(e.name === 'QuotaExceededError' ? 'storage-full' : 'storage-unavailable'); }
  }

  function parseRecord(record) {
    onlyKeys(record, { revision: '', data: {} }, 'record');
    if (!validId(record.revision)) fail('invalid-revision');
    validate(record.data);
    return record;
  }

  function loadLocal() {
    let raw;
    try { raw = localStorage.getItem(keys.content); }
    catch { issue = 'storage-unavailable'; return fresh(); }
    if (raw === null) { damaged = false; return fresh(); }
    try {
      const record = parseRecord(JSON.parse(raw));
      damaged = false;
      return record;
    } catch {
      damaged = true;
      issue = 'invalid-cache';
      return fresh();
    }
  }

  let state = loadLocal();
  try { language = localStorage.getItem(keys.lang) === 'en' ? 'en' : 'tr'; }
  catch { issue = 'storage-unavailable'; }
  if (!cloud) {
    try { authenticated = sessionStorage.getItem(keys.session) === 'yes'; }
    catch { issue = 'session-unavailable'; }
  }

  function setLang(lang) {
    if (!languages.includes(lang)) fail('invalid-language');
    try { writeLocal(keys.lang, lang); } catch (e) { issue = e.code; }
    if (language !== lang) { language = lang; notify('language'); }
    return language;
  }

  function t(pair, lang = language) {
    if (!languages.includes(lang) || !isObject(pair) || !own(pair, lang)) fail('missing-translation');
    return Array.isArray(pair[lang]) ? [...pair[lang]] : pair[lang];
  }

  function setContent(record) {
    const changed = state.revision !== record.revision;
    state = record;
    if (changed) notify('content');
  }

  window.addEventListener('storage', event => {
    if (event.key !== null && !event.key.startsWith(prefix)) return;
    if (event.key === keys.lang || event.key === null) {
      const lang = event.key && event.newValue === 'en' ? 'en' : 'tr';
      if (lang !== language) { language = lang; notify('language'); }
    }
    if (!cloud && (event.key === keys.content || event.key === null)) {
      setContent(loadLocal());
      if (damaged) notify('error');
    }
    if (!cloud && authenticated && (event.key === null || event.key.startsWith(keys.message))) notify('messages');
  });

  function requireAdmin() {
    if (!authenticated) fail('login-required');
  }
  async function checkLocalLogin(username, password) {
    // Local demo only. The cloud profile enforces access on the server.
    if (!crypto.subtle) fail('secure-context-required');
    const salt = Uint8Array.from('665129c1eefda3038910aa4ab85c2484'.match(/../g), h => parseInt(h, 16));
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password),
      'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, key, 256);
    const hash = Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('');
    return username === 'admin' && hash === '705b591d5355e8179da1eab0d5ebc49e3650e144f8ca79fa1c040321dd1e7d45';
  }

  async function login(username, password) {
    await ready;
    if (typeof username !== 'string' || typeof password !== 'string' || !password) fail('invalid-login');
    if (cloud) {
      await needService().login(username.trim(), password);
    } else {
      if (!(await checkLocalLogin(username.trim(), password))) fail('invalid-login');
      try { sessionStorage.setItem(keys.session, 'yes'); }
      catch { fail('session-unavailable'); }
    }
    authenticated = true;
    notify('session');
    return true;
  }
  async function logout() {
    await ready;
    authenticated = false;
    try {
      if (cloud) await needService().logout();
      else sessionStorage.removeItem(keys.session);
    } finally { notify('session'); }
  }

  const serial = action => globalThis.navigator?.locks?.request
    ? navigator.locks.request(prefix + 'write', action) : action();
  async function commit(next, expected, reset) {
    await ready;
    requireAdmin();
    return serial(async () => {
      requireAdmin();
      if (!cloud) {
        const current = loadLocal();
        if (damaged && !reset) fail('invalid-cache');
        if (current.revision !== expected) {
          setContent(current);
          fail('edit-conflict');
        }
        writeLocal(keys.content, reset ? null : JSON.stringify(next));
        damaged = false;
        issue = '';
        setContent(next);
        if (reset) notify('reset');
      } else {
        await needService().commit(next, expected);
        if (state.revision === expected) acceptRemote(next);
      }
      return next.revision;
    });
  }

  async function save(data, expected = state.revision) {
    requireAdmin();
    const snapshot = copy(data);
    validate(snapshot);
    return commit({ data: snapshot, revision: makeId() }, expected, false);
  }
  async function update(edit, expected = state.revision) {
    requireAdmin();
    const draft = copy(state.data);
    const result = edit(draft);
    if (result && typeof result.then === 'function') fail('sync-editor-required');
    return save(draft, expected);
  }
  async function reset(expected = state.revision) {
    requireAdmin();
    const record = fresh();
    if (cloud) record.revision = makeId();
    return commit(record, expected, true);
  }

  async function submitMessage(fields) {
    const checked = validateMessage(fields);
    if (!checked.ok) {
      const error = new Error('invalid-message');
      error.code = 'invalid-message';
      error.errors = checked.errors;
      throw error;
    }
    await ready;
    const data = { ...checked.data, lang: language };
    let id;
    if (cloud) id = await needService().post(data);
    else {
      id = makeId();
      writeLocal(keys.message + id, JSON.stringify({ ...data, createdAt: new Date().toISOString() }));
    }
    if (authenticated) notify('messages');
    return { id, delivery: cloud ? 'firebase' : 'local' };
  }
  async function messages() {
    await ready;
    requireAdmin();
    if (cloud) return needService().messages();
    const list = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k?.startsWith(keys.message)) continue;
      const id = k.slice(keys.message.length);
      try {
        const row = JSON.parse(localStorage.getItem(k));
        const checked = validateMessage(row);
        if (validId(id) && checked.ok && languages.includes(row.lang) && Number.isFinite(Date.parse(row.createdAt))) {
          list.push({ id, ...checked.data, lang: row.lang, createdAt: row.createdAt });
        }
      } catch { issue = 'invalid-message-cache'; }
    }
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  async function deleteMessage(id) {
    await ready;
    requireAdmin();
    if (!validId(id) && !(cloud && /^[A-Za-z0-9]{20}$/.test(id))) fail('invalid-id');
    if (cloud) await needService().remove(id);
    else writeLocal(keys.message + id, null);
    notify('messages');
  }

  function exportSource() {
    requireAdmin();
    if (damaged) fail('invalid-cache');
    validate(state.data);
    const json = JSON.stringify(state.data, null, 2)
      .replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return '/* ClimaVero · MBIL 215 · İçerik dosyası / Public content */\nglobalThis.CLIMAVERO_DEFAULT_DATA = ' + json + ';\n';
  }
  function download() {
    const file = new Blob([exportSource()], { type: 'text/javascript;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'default-data.js';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }

  function needService() {
    if (!service) fail('cloud-unavailable');
    return service;
  }
  function cloudError(e) {
    issue = e?.code || 'cloud-unavailable';
    cloudOnline = false;
    notify('error');
  }
  function acceptRemote(record) {
    issue = '';
    damaged = false;
    cloudOnline = true;
    try { writeLocal(keys.content, JSON.stringify(record)); }
    catch (e) { issue = e.code; }
    setContent(record);
  }

  async function connect() {
    const options = config.firebase;
    if (!options?.apiKey || !options?.projectId || !options?.appId || !options?.authDomain) fail('cloud-config');
    const base = 'https://www.gstatic.com/firebasejs/13.5.1/';
    const [appSDK, authSDK, dbSDK] = await Promise.all([
      import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')
    ]);
    const app = appSDK.initializeApp(options, 'ClimaVero-' + encodeURIComponent(root));
    const db = dbSDK.getFirestore(app);
    const auth = authSDK.initializeAuth(app, { persistence: authSDK.browserSessionPersistence });
    const content = dbSDK.doc(db, 'climavero', 'site');
    const inbox = dbSDK.collection(db, 'cvMessages');
    let stopMessages = null;

    async function isEditor(user) {
      if (!user) return false;
      const role = await dbSDK.getDocFromServer(dbSDK.doc(db, 'cvAdmins', user.uid));
      return role.exists();
    }
    function watchInbox() {
      if (stopMessages) stopMessages();
      stopMessages = dbSDK.onSnapshot(dbSDK.query(inbox, dbSDK.orderBy('createdAt', 'desc'), dbSDK.limit(1)),
        () => { if (authenticated) notify('messages'); },
        e => { issue = e.code || 'inbox-unavailable'; notify('error'); });
    }
    function decode(snapshot) {
      if (!snapshot.exists()) return fresh();
      const { revision, payload } = snapshot.data();
      return parseRecord({ revision, data: JSON.parse(payload) });
    }
    const api = {
      async login(username, password) {
        const email = username === 'admin' && config.adminEmail ? config.adminEmail : username;
        const result = await authSDK.signInWithEmailAndPassword(auth, email, password);
        try {
          if (!(await isEditor(result.user))) fail('access-denied');
        } catch (error) {
          await authSDK.signOut(auth);
          throw error;
        }
        watchInbox();
      },
      async logout() {
        if (stopMessages) stopMessages();
        stopMessages = null;
        await authSDK.signOut(auth);
      },
      async commit(record, expected) {
        const payload = JSON.stringify(record.data);
        await dbSDK.runTransaction(db, async tx => {
          const snapshot = await tx.get(content);
          const revision = snapshot.exists() ? snapshot.data().revision : 'base';
          if (revision !== expected) fail('edit-conflict');
          tx.set(content, { revision: record.revision, payload, updatedAt: dbSDK.serverTimestamp() });
        });
      },
      async post(data) {
        const ref = await dbSDK.addDoc(inbox, { ...data, createdAt: dbSDK.serverTimestamp() });
        return ref.id;
      },
      async messages() {
        const query = dbSDK.query(inbox, dbSDK.orderBy('createdAt', 'desc'));
        const rows = await dbSDK.getDocsFromServer(query);
        return rows.docs.map(doc => {
          const { name, email, subject, message, lang, createdAt } = doc.data();
          return { id: doc.id, name, email, subject, message, lang, createdAt: createdAt.toDate().toISOString() };
        });
      },
      async remove(id) { await dbSDK.deleteDoc(dbSDK.doc(inbox, id)); }
    };

    await auth.authStateReady();
    service = api;
    dbSDK.onSnapshot(content, { includeMetadataChanges: true }, snapshot => {
      if (snapshot.metadata.hasPendingWrites) return;
      if (snapshot.metadata.fromCache) {
        if (cloudOnline) { cloudOnline = false; notify('status'); }
        return;
      }
      try {
        const reconnect = !cloudOnline;
        acceptRemote(decode(snapshot));
        if (reconnect) notify('status');
      } catch (error) { cloudError(error); }
    }, cloudError);
    if (auth.currentUser) {
      if (await isEditor(auth.currentUser)) {
        authenticated = true;
        watchInbox();
      } else await api.logout();
    }
  }

  // Local mode never downloads the optional Firebase libraries.
  const ready = cloud ? connect().catch(cloudError) : Promise.resolve();
  globalThis.ClimaVeroCMS = Object.freeze({
    ready, status, subscribe, makeId, read: () => copy(state.data), snapshot: () => copy(state),
    getLang: () => language, setLang, t, splitTags, imageUrl, mapEmbed, youtubeId, youtubeEmbed,
    validate, requirements, save, update, reset, login, logout, validateMessage,
    submitMessage, messages, deleteMessage, exportSource, download
  });
})();
