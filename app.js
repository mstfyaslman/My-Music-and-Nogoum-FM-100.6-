const DEFAULT_CONFIG = {
  officialLinks: {
    radioHome: 'https://www.nogoumfm.net/',
    radioLive: 'https://www.nogoumfm.net/live-radio-stream/',
    mymusic: 'https://mymusic-egypt.pages.dev/'
  },
  ticker: ['MyMusic × نجوم FM 100.6 — موسيقى • أخبار • فيديو • مجتمع']
};
const CHANNELS_KEY = 'mymusic-egypt-channels-v3';
const SOCIAL_KEY = 'mymusic-egypt-social-demo-v4';
const byId = (id) => document.getElementById(id);
let currentConfig = DEFAULT_CONFIG;
let toastTimer;

function safeRead(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    return value && typeof value === 'object' ? value : fallback;
  } catch (error) {
    return fallback;
  }
}
function safeSave(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    showToast('تعذر الحفظ المحلي في هذا المتصفح.');
    return false;
  }
}
let social = safeRead(SOCIAL_KEY, { posts: [], likes: [], likeTotals: {}, comments: {}, views: {}, following: [], messages: {} });
social.posts = Array.isArray(social.posts) ? social.posts : [];
social.likes = Array.isArray(social.likes) ? social.likes : [];
social.likeTotals = social.likeTotals || {};
social.comments = social.comments || {};
social.views = social.views || {};
social.following = Array.isArray(social.following) ? social.following : [];
social.friends = Array.isArray(social.friends) ? social.friends : [];
social.messages = social.messages || {};

async function readConfig() {
  try {
    const response = await fetch('./config.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const provided = await response.json();
    currentConfig = { ...DEFAULT_CONFIG, ...provided, officialLinks: { ...DEFAULT_CONFIG.officialLinks, ...(provided.officialLinks || {}) } };
  } catch (error) {
    currentConfig = DEFAULT_CONFIG;
  }
  applyConfig();
}
function applyConfig() {
  document.querySelectorAll('[data-radio-home]').forEach((link) => { link.href = currentConfig.officialLinks.radioHome; });
  document.querySelectorAll('[data-radio-live]').forEach((link) => { link.href = currentConfig.officialLinks.radioLive; });
  document.querySelectorAll('[data-mymusic]').forEach((link) => { link.href = currentConfig.officialLinks.mymusic; });
  const ticker = byId('tickerText');
  const items = Array.isArray(currentConfig.ticker) && currentConfig.ticker.length ? currentConfig.ticker : DEFAULT_CONFIG.ticker;
  let index = 0;
  ticker.textContent = items[index];
  if (items.length > 1) window.setInterval(() => { index = (index + 1) % items.length; ticker.textContent = items[index]; }, 5000);
}
function showToast(message) {
  const toast = byId('toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
}
function showDialog(title, message) {
  const dialog = byId('featureDialog');
  byId('dialogTitle').textContent = title;
  byId('dialogMessage').textContent = message;
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}
function initDialog() {
  const dialog = byId('featureDialog');
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.dialog-ok').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
}
function initMenu() {
  const button = byId('menuToggle');
  const nav = byId('mainNav');
  button.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    button.textContent = open ? '×' : '☰';
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', 'فتح القائمة');
    button.textContent = '☰';
  }));
}
function initFilters(selector, itemSelector, buttonDataName, itemDataName) {
  document.querySelectorAll(selector).forEach((button) => button.addEventListener('click', () => {
    document.querySelectorAll(selector).forEach((tab) => {
      const active = tab === button;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
    const filter = button.dataset[buttonDataName];
    document.querySelectorAll(itemSelector).forEach((item) => { item.hidden = filter !== 'all' && item.dataset[itemDataName] !== filter; });
  }));
}
function initStories() {
  document.querySelectorAll('[data-story]').forEach((story) => story.addEventListener('click', () => {
    const title = story.dataset.story;
    showDialog(title, title === 'أضف قصتك'
      ? 'هذه واجهة عرض. رفع القصص ومشاركتها مع مستخدمين حقيقيين يتطلب خادمًا وخدمة تخزين.'
      : 'قصة توضيحية داخل نموذج MyMusic، وليست منشورًا حيًا أو محتوى رسميًا.');
  }));
  document.querySelectorAll('[data-ad]').forEach((button) => button.addEventListener('click', () => {
    showDialog(button.dataset.ad, 'هذا تصور إعلاني للعرض والنقاش فقط؛ لا توجد حجوزات أو استهداف إعلاني أو مدفوعات فعلية.');
  }));
  document.querySelectorAll('[data-room]').forEach((button) => button.addEventListener('click', () => {
    showDialog(button.dataset.room, 'هذه غرفة صوتية توضيحية فقط. تشغيل الصوت المباشر والتواصل مع مشاركين حقيقيين يحتاج خدمة بث واتصال لحظي وخادمًا وموافقة المستخدمين.');
  }));
}
function persistSocial() { safeSave(SOCIAL_KEY, social); }
function commentListFor(postId) {
  if (!Array.isArray(social.comments[postId])) social.comments[postId] = [];
  return social.comments[postId];
}
function renderComments(article) {
  const id = article.dataset.postId;
  const list = article.querySelector('.comment-list');
  const comments = commentListFor(id);
  list.replaceChildren();
  comments.forEach((comment) => {
    const item = document.createElement('div');
    item.className = 'comment-item';
    const name = document.createElement('b');
    name.textContent = `${comment.author}: `;
    const text = document.createElement('span');
    text.textContent = comment.text;
    item.append(name, text);
    list.append(item);
  });
  const count = article.querySelector('[data-comment-count]');
  if (count) count.textContent = `${comments.length} تعليق تجريبي`;
}
function updatePostMetrics(article, countVisit = false) {
  const id = article.dataset.postId;
  if (!id) return;
  if (countVisit) social.views[id] = (Number(social.views[id]) || 0) + 1;
  const views = article.querySelector('[data-view-count]');
  if (views) views.textContent = new Intl.NumberFormat('ar-EG').format(Number(social.views[id]) || 0);
  const likeButton = article.querySelector('[data-like]');
  if (likeButton) {
    const liked = social.likes.includes(id);
    likeButton.setAttribute('aria-pressed', String(liked));
    const label = likeButton.querySelector('span');
    if (label) label.textContent = liked ? 'أعجبني' : 'إعجاب';
    const total = article.querySelector('[data-like-count]');
    if (total) total.textContent = new Intl.NumberFormat('ar-EG').format(Number(social.likeTotals[id]) || 0);
  }
  renderComments(article);
}
function createPostCard(post) {
  const article = document.createElement('article');
  article.className = 'post-card panel';
  article.dataset.postId = post.id;
  const avatar = document.createElement('div'); avatar.className = 'post-avatar avatar-pink'; avatar.textContent = 'م';
  const body = document.createElement('div'); body.className = 'post-body';
  const meta = document.createElement('div'); meta.className = 'post-meta';
  const author = document.createElement('b'); author.textContent = 'منشور جديد';
  const status = document.createElement('span'); status.textContent = 'محلي • الآن';
  meta.append(author, status);
  const paragraph = document.createElement('p'); paragraph.textContent = post.text;
  const stats = document.createElement('div'); stats.className = 'post-stats';
  const views = document.createElement('span'); views.innerHTML = '◉ <b data-view-count>0</b> مشاهدة تجريبية';
  const comments = document.createElement('span'); comments.dataset.commentCount = ''; comments.textContent = '0 تعليق تجريبي';
  stats.append(views, comments);
  const actions = document.createElement('div'); actions.className = 'post-actions';
  const like = document.createElement('button'); like.className = 'like-button'; like.type = 'button'; like.dataset.like = ''; like.setAttribute('aria-pressed', 'false'); like.innerHTML = '♡ <span>إعجاب</span> <b data-like-count>0</b>';
  const commentToggle = document.createElement('button'); commentToggle.className = 'comment-toggle'; commentToggle.type = 'button'; commentToggle.textContent = 'تعليق';
  const share = document.createElement('button'); share.className = 'share-button'; share.type = 'button'; share.textContent = 'مشاركة';
  actions.append(like, commentToggle, share);
  const area = document.createElement('div'); area.className = 'comment-area';
  const list = document.createElement('div'); list.className = 'comment-list';
  const form = document.createElement('form'); form.className = 'comment-form';
  const input = document.createElement('input'); input.maxLength = 180; input.placeholder = 'اكتب تعليقًا...'; input.setAttribute('aria-label', 'اكتب تعليقًا');
  const send = document.createElement('button'); send.type = 'submit'; send.textContent = 'إرسال';
  form.append(input, send); area.append(list, form);
  body.append(meta, paragraph, stats, actions, area); article.append(avatar, body);
  return article;
}
function wirePost(article, countVisit = false) {
  const id = article.dataset.postId;
  const like = article.querySelector('[data-like]');
  like.addEventListener('click', () => {
    const hasLiked = social.likes.includes(id);
    if (hasLiked) {
      social.likes = social.likes.filter((entry) => entry !== id);
      social.likeTotals[id] = Math.max(0, (Number(social.likeTotals[id]) || 0) - 1);
    } else {
      social.likes.push(id);
      social.likeTotals[id] = (Number(social.likeTotals[id]) || 0) + 1;
    }
    persistSocial(); updatePostMetrics(article);
  });
  article.querySelector('.comment-toggle').addEventListener('click', () => {
    const area = article.querySelector('.comment-area');
    const open = area.classList.toggle('is-open');
    if (open) area.querySelector('input').focus();
  });
  article.querySelector('.comment-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = event.currentTarget.querySelector('input');
    const text = input.value.trim();
    if (!text) return;
    commentListFor(id).push({ author: 'زائر العرض', text, createdAt: Date.now() });
    persistSocial(); renderComments(article); input.value = '';
  });
  article.querySelector('.share-button').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.href.split('#')[0]}#community`);
      showToast('نُسخ رابط العرض المحلي.');
    } catch (error) {
      showToast('زر المشاركة تجريبي؛ انسخ رابط الصفحة يدويًا.');
    }
  });
  updatePostMetrics(article, countVisit);
}
function initPosts() {
  const list = byId('postList');
  list.querySelectorAll('.post-card[data-post-id]').forEach((article) => wirePost(article, true));
  [...social.posts].reverse().forEach((post) => {
    if (!post || !post.id || !post.text) return;
    const article = createPostCard(post); list.prepend(article); wirePost(article, true);
  });
  byId('postForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = byId('postText'); const text = input.value.trim();
    if (!text) return;
    const post = { id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, text, createdAt: Date.now() };
    social.posts.unshift(post); persistSocial();
    const article = createPostCard(post); list.prepend(article); wirePost(article, true);
    input.value = ''; showToast('نُشر في نموذج العرض على هذا المتصفح فقط.');
  });
}
function initFollowing() {
  document.querySelectorAll('[data-follow-id]').forEach((button) => {
    const id = button.dataset.followId;
    const update = () => {
      const followed = social.following.includes(id);
      button.setAttribute('aria-pressed', String(followed));
      button.textContent = followed ? 'تتابع' : 'متابعة';
    };
    update();
    button.addEventListener('click', () => {
      if (social.following.includes(id)) social.following = social.following.filter((item) => item !== id);
      else social.following.push(id);
      persistSocial(); update();
      showToast(social.following.includes(id) ? 'أُضيف الحساب للمتابعة المحلية.' : 'أُزيل الحساب من المتابعة المحلية.');
    });
  });
}
function initFriendRequests() {
  document.querySelectorAll('[data-friend-id]').forEach((button) => {
    const id = button.dataset.friendId;
    const update = () => {
      const sent = social.friends.includes(id);
      button.setAttribute('aria-pressed', String(sent));
      button.textContent = sent ? 'تم الإرسال' : 'صداقة';
    };
    update();
    button.addEventListener('click', () => {
      if (social.friends.includes(id)) social.friends = social.friends.filter((item) => item !== id);
      else social.friends.push(id);
      persistSocial(); update();
      showToast('طلب الصداقة تجريبي ومحفوظ محليًا فقط.');
    });
  });
}
function initChat() {
  const select = byId('chatContact'); const list = byId('chatMessages');
  const render = () => {
    const contact = select.value; const messages = Array.isArray(social.messages[contact]) ? social.messages[contact] : [];
    list.replaceChildren();
    if (!messages.length) {
      const empty = document.createElement('p'); empty.className = 'chat-empty'; empty.textContent = 'ابدأ رسالة تجريبية؛ ستبقى على هذا المتصفح.'; list.append(empty); return;
    }
    messages.forEach((message) => {
      const bubble = document.createElement('div'); bubble.className = 'chat-bubble mine';
      const text = document.createElement('span'); text.textContent = message.text;
      const time = document.createElement('small'); time.textContent = new Date(message.at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
      bubble.append(text, time); list.append(bubble);
    });
    list.scrollTop = list.scrollHeight;
  };
  select.addEventListener('change', render);
  byId('chatForm').addEventListener('submit', (event) => {
    event.preventDefault(); const input = byId('chatInput'); const text = input.value.trim(); if (!text) return;
    const contact = select.value; if (!Array.isArray(social.messages[contact])) social.messages[contact] = [];
    social.messages[contact].push({ text, at: Date.now() }); persistSocial(); input.value = ''; render();
    showToast('حُفظت الرسالة محليًا؛ لم تُرسل إلى شخص حقيقي.');
  });
  render();
}

function getChannels() {
  const stored = safeRead(CHANNELS_KEY, []);
  return Array.isArray(stored) ? stored : [];
}
function formatMoney(value) {
  try { return new Intl.NumberFormat('ar-EG', { style: 'currency', currency: currentConfig.earnings?.currency || 'EGP', maximumFractionDigits: 2 }).format(value); }
  catch (error) { return `${value.toFixed(2)} ج.م`; }
}
function estimateValue(views, cpm) { return (Math.max(0, Number(views) || 0) / 1000) * Math.max(0, Number(cpm) || 0); }
function refreshEstimate() { byId('estimateValue').textContent = formatMoney(estimateValue(byId('channelViews').value, byId('channelCpm').value)); }
function renderChannels() {
  const channels = getChannels(); const list = byId('channelList');
  byId('channelCount').textContent = `${channels.length} ${channels.length === 1 ? 'قناة' : 'قنوات'}`;
  list.replaceChildren();
  if (!channels.length) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    const icon = document.createElement('span'); icon.textContent = '♫';
    const text = document.createElement('p'); text.textContent = 'أنشئ بطاقة القناة الأولى لتظهر هنا.';
    empty.append(icon, text); list.append(empty); return;
  }
  channels.forEach((channel) => {
    const card = document.createElement('article'); card.className = 'channel-card';
    const avatar = document.createElement('span'); avatar.className = 'channel-avatar'; avatar.textContent = '♫';
    const details = document.createElement('div'); details.className = 'channel-details';
    const name = document.createElement('b'); name.textContent = channel.name;
    const category = document.createElement('span'); category.textContent = `${channel.category} • ${new Intl.NumberFormat('ar-EG').format(channel.views)} مشاهدة تقديرية`;
    details.append(name, category);
    const earning = document.createElement('span'); earning.className = 'channel-earning'; earning.textContent = formatMoney(estimateValue(channel.views, channel.cpm));
    const remove = document.createElement('button'); remove.className = 'delete-channel'; remove.type = 'button'; remove.textContent = 'حذف';
    remove.addEventListener('click', () => {
      if (safeSave(CHANNELS_KEY, channels.filter((item) => item.id !== channel.id))) { renderChannels(); showToast('حُذفت القناة من هذا الجهاز.'); }
    });
    card.append(avatar, details, earning, remove); list.append(card);
  });
}
function initChannels() {
  byId('channelViews').addEventListener('input', refreshEstimate); byId('channelCpm').addEventListener('input', refreshEstimate);
  byId('channelForm').addEventListener('submit', (event) => {
    event.preventDefault(); const name = byId('channelName').value.trim();
    if (!name) { showToast('اكتب اسم القناة أولًا.'); return; }
    const channels = getChannels();
    channels.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name, category: byId('channelCategory').value, views: Math.max(0, Number(byId('channelViews').value) || 0), cpm: Math.max(0, Number(byId('channelCpm').value) || 0) });
    if (safeSave(CHANNELS_KEY, channels)) {
      event.currentTarget.reset(); byId('channelViews').value = '10000'; byId('channelCpm').value = String(currentConfig.earnings?.defaultCpm ?? 0);
      refreshEstimate(); renderChannels(); showToast('حُفظت بطاقة القناة محليًا على هذا الجهاز.');
    }
  });
  renderChannels(); refreshEstimate();
}
function initMagazine() {
  document.querySelectorAll('.magazine-tab').forEach((button) => button.addEventListener('click', () => {
    document.querySelectorAll('.magazine-tab').forEach((tab) => { const active = tab === button; tab.classList.toggle('is-active', active); tab.setAttribute('aria-pressed', String(active)); });
    document.querySelectorAll('.magazine-card').forEach((card) => { card.hidden = button.dataset.period !== 'all' && card.dataset.period !== button.dataset.period; });
  }));
}
function initAssistant() {
  byId('ideaForm').addEventListener('submit', (event) => {
    event.preventDefault(); const topic = byId('ideaTopic').value.trim(); const type = byId('ideaType').value; const output = byId('ideaOutput');
    if (!topic) { output.textContent = 'اكتب موضوعًا أولًا للحصول على اقتراح بداية.'; return; }
    const suggestions = {
      'مقال للمجلة': `عنوان مقترح: «${topic}: حكاية تبدأ من نغمة». ابدأ بمشهد قصير، ثم اعرض ثلاث زوايا واختم بسؤال للقارئ.`,
      'بودكاست': `افتتاحية حلقة عن «${topic}»: اقسم الحوار إلى مقدمة، حكاية شخصية، وثلاثة أسئلة للضيف.`,
      'ريلز': `فكرة ريلز عن «${topic}»: جملة لافتة في البداية، تفصيل بصري، وسؤال للجمهور في الختام.`,
      'فكرة محتوى': `قدّم «${topic}» في ثلاث صيغ: سؤال للجمهور، حكاية قصيرة، وقائمة من ثلاث نقاط.`
    };
    output.textContent = suggestions[type] || suggestions['فكرة محتوى'];
  });
}

function initSearch() {
  const form = byId('siteSearch');
  const input = byId('siteSearchInput');
  const status = byId('siteSearchStatus');
  if (!form || !input || !status) return;
  let lastHit = null;
  const searchable = () => [...document.querySelectorAll(
    '.discover-card, .magazine-card, .schedule-card, .post-card, .creator-row, .channel-card, .ad-card, .radio-panel, .hero-radio-card'
  )];
  const clearHighlight = () => {
    if (lastHit) lastHit.classList.remove('search-hit');
    lastHit = null;
  };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = input.value.trim().toLocaleLowerCase('ar');
    clearHighlight();
    if (!query) {
      status.textContent = 'اكتب كلمة للبحث أولًا.';
      input.focus();
      return;
    }
    const matches = searchable().filter((item) =>
      item.textContent.toLocaleLowerCase('ar').includes(query)
    );
    if (!matches.length) {
      status.textContent = 'لا توجد نتائج مطابقة. جرّب كلمة أخرى.';
      return;
    }
    lastHit = matches[0];
    lastHit.classList.add('search-hit');
    status.textContent = `تم العثور على ${matches.length} نتيجة. انتقلت إلى أول نتيجة.`;
    lastHit.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  input.addEventListener('input', () => {
    if (!input.value.trim()) {
      clearHighlight();
      status.textContent = '';
    }
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      input.value = '';
      clearHighlight();
      status.textContent = '';
    }
  });
}

function init() {
  initDialog(); initMenu(); initSearch();
  initFilters('.category-tab', '.discover-card', 'filter', 'category');
  initMagazine(); initStories(); initPosts(); initFollowing(); initFriendRequests(); initChat(); initChannels(); initAssistant(); readConfig();
}
init();
