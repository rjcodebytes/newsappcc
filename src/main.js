const API_BASE = 'https://newsdata.io/api/1/news';

const el = id => document.getElementById(id);
const status = el('status');
const articlesRoot = el('articles');
const apikeyInput = el('apikey');
const saveKeyBtn = el('saveKey');
const queryInput = el('query');
const searchBtn = el('searchBtn');
const topBtn = el('topBtn');
const loadMoreBtn = el('loadMore');

let API_KEY = localStorage.getItem('news_api_key') || '';
let nextPage = null;
let lastQuery = '';

if (API_KEY) apikeyInput.value = API_KEY;

saveKeyBtn.addEventListener('click', () => {
  API_KEY = apikeyInput.value.trim();
  if (!API_KEY) return alert('Please enter your API key');
  localStorage.setItem('news_api_key', API_KEY);
  showStatus('API key saved.');
});

searchBtn.addEventListener('click', () => {
  nextPage = null; lastQuery = queryInput.value.trim();
  fetchAndRender(lastQuery, true);
});

topBtn.addEventListener('click', () => {
  nextPage = null; lastQuery = '';
  queryInput.value = '';
  fetchAndRender('', true);
});

loadMoreBtn.addEventListener('click', () => {
  if (!nextPage) {
    showStatus('No additional pages available.');
    return;
  }
  fetchAndRender(lastQuery, false);
});

function showStatus(msg, isError = false) {
  status.textContent = msg;
  status.className = isError ? 'text-sm text-red-600 mb-4' : 'text-sm text-slate-600 mb-4';
}

async function fetchNews(q = '', pageToken = null) {
  if (!API_KEY) throw new Error('Missing API key. Please save your API key first.');
  const params = new URLSearchParams({ apikey: API_KEY, country: 'in' });
  if (q) params.set('q', q);
  if (pageToken) params.set('page', String(pageToken));
  // prefer english results
  params.set('language', 'en');
  const url = `${API_BASE}?${params.toString()}`;
  const resp = await fetch(url);
  const text = await resp.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch (e) {
    json = null;
  }
  console.debug('newsdata response', resp.status, json || text);
  if (!resp.ok) {
    // Prefer any message from the API response body, fall back to status code
    const msg = (json && (json.message || json.error || (json.errors && JSON.stringify(json.errors)))) || text || `Network error: ${resp.status}`;
    throw new Error(msg);
  }
  return json;
}

function renderArticle(item) {
  const img = item.image_url || '';
  const title = item.title || 'No title';
  const link = item.link || '#';
  const source = item.source_id || item.source || 'unknown';
  const pub = item.pubDate ? new Date(item.pubDate).toLocaleString() : '';
  const desc = item.description || '';

  const card = document.createElement('article');
  card.className = 'bg-white rounded-lg shadow-sm overflow-hidden flex flex-col';
  card.innerHTML = `
    <a href="${link}" target="_blank" rel="noopener noreferrer" class="block">
      <div class="h-44 bg-slate-100 overflow-hidden flex items-center justify-center">
        ${img ? `<img loading="lazy" src="${img}" alt="" class="w-full h-full object-cover">` : `<div class="text-slate-400">No image</div>`}
      </div>
    </a>
    <div class="p-4 flex-1 flex flex-col">
      <a href="${link}" target="_blank" rel="noopener noreferrer" class="text-lg font-semibold hover:underline mb-2 line-clamp-3">${title}</a>
      <p class="text-sm text-slate-600 mb-3 line-clamp-3">${desc}</p>
      <div class="mt-auto flex items-center justify-between text-xs text-slate-500">
        <span>${source}</span>
        <span>${pub}</span>
      </div>
    </div>
  `;
  return card;
}

async function fetchAndRender(q = '', reset = true) {
  try {
    showStatus('Loading...');
    if (reset) articlesRoot.innerHTML = '';
    const data = await fetchNews(q, nextPage);
    if (!data || !data.results || data.results.length === 0) {
      showStatus('No results found.');
      return;
    }
    // Update nextPage based on API response if available
    nextPage = data.nextPage || data.next_page || data.next || null;
    showStatus(`${data.results.length} items loaded${nextPage ? ` — more available` : ''}`);
    data.results.forEach(item => {
      const node = renderArticle(item);
      articlesRoot.appendChild(node);
    });
    // toggle load more button
    loadMoreBtn.disabled = !nextPage;
    loadMoreBtn.classList.toggle('opacity-50', !nextPage);
  } catch (err) {
    console.error(err);
    showStatus(err.message || 'Error fetching news', true);
  }
}

// initial load
document.addEventListener('DOMContentLoaded', () => {
  if (API_KEY) {
    fetchAndRender('', true);
  } else {
    showStatus('Please enter and save your NewsData API key above.');
  }
});
