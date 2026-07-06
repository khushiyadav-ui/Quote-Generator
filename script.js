const API_URL = 'https://dummyjson.com/quotes?limit=100';
const categories = [
  'Motivation',
  'Success',
  'Love',
  'Life',
  'Happiness',
  'Friendship',
  'Education',
  'Wisdom',
  'Technology',
  'Business'
];

const fallbackQuotes = [
  { id: 1, quote: 'Small steps every day create extraordinary results.', author: 'Mina Cole', category: 'Success' },
  { id: 2, quote: 'Love grows when we choose kindness over pride.', author: 'Noah Reed', category: 'Love' },
  { id: 3, quote: 'A calm mind can turn chaos into clarity.', author: 'Rina Patel', category: 'Wisdom' },
  { id: 4, quote: 'The best education is the one that sparks curiosity.', author: 'Ava Brooks', category: 'Education' },
  { id: 5, quote: 'Joy is often found in the simple moments.', author: 'Leon Grant', category: 'Happiness' },
  { id: 6, quote: 'Friendship is the quiet courage of showing up.', author: 'Elena Cruz', category: 'Friendship' },
  { id: 7, quote: 'Progress is powerful when it is consistent.', author: 'Harper Lane', category: 'Motivation' },
  { id: 8, quote: 'Life rewards the brave who begin.', author: 'Owen Brooks', category: 'Life' },
  { id: 9, quote: 'Innovation happens when curiosity meets courage.', author: 'Mila Chen', category: 'Technology' },
  { id: 10, quote: 'Great businesses are built by disciplined vision.', author: 'Daniel Kim', category: 'Business' }
];

// Extra fallback: guaranteed quotes per category to avoid “only Motivation shows” issues
const fallbackByCategory = {
  Motivation: [
    { id: 'm1', quote: 'Discipline turns motivation into results.', author: 'Kai Adams' },
    { id: 'm2', quote: 'Start before you feel ready.', author: 'Sofia Turner' }
  ],
  Success: [
    { id: 's1', quote: 'Success is built one decision at a time.', author: 'Rory Blake' },
    { id: 's2', quote: 'Consistency beats intensity—every time.', author: 'Amelia Hart' }
  ],
  Love: [
    { id: 'l1', quote: 'Love is choosing growth over ego.', author: 'Nina Scott' },
    { id: 'l2', quote: 'Kindness is the language of love.', author: 'Leo Morgan' }
  ],
  Life: [
    { id: 'li1', quote: 'Life gets better when you practice gratitude.', author: 'Maya Reed' },
    { id: 'li2', quote: 'Your life expands when you act boldly.', author: 'Jordan Pierce' }
  ],
  Happiness: [
    { id: 'h1', quote: 'Happiness is noticing what’s already working.', author: 'Ella Shaw' },
    { id: 'h2', quote: 'Joy grows where attention goes.', author: 'Henry Young' }
  ],
  Friendship: [
    { id: 'f1', quote: 'True friends make ordinary days feel meaningful.', author: 'Grace Brooks' },
    { id: 'f2', quote: 'Be the friend you needed at your hardest time.', author: 'Oliver King' }
  ],
  Education: [
    { id: 'e1', quote: 'Learn deeply, not just quickly.', author: 'Chloe Wright' },
    { id: 'e2', quote: 'Curiosity is the beginning of wisdom.', author: 'Thomas Lee' }
  ],
  Wisdom: [
    { id: 'w1', quote: 'Wisdom is seeing patterns others miss.', author: 'Zara Nelson' },
    { id: 'w2', quote: 'Let experience teach before urgency demands.', author: 'Ethan Moore' }
  ],
  Technology: [
    { id: 't1', quote: 'Build tools that make life easier for everyone.', author: 'Isla Bennett' },
    { id: 't2', quote: 'The best tech feels invisible—until it matters.', author: 'Noah Carter' }
  ],
  Business: [
    { id: 'b1', quote: 'Profit follows purpose when you serve with value.', author: 'Victoria Adams' },
    { id: 'b2', quote: 'A strategy is only real when it’s executed daily.', author: 'Lucas Ford' }
  ]
};


const state = {
  allQuotes: [],
  currentQuote: null,
  favorites: JSON.parse(localStorage.getItem('inspireflow-favorites') || '[]'),
  theme: localStorage.getItem('inspireflow-theme') || 'dark',
  viewCount: Number(localStorage.getItem('inspireflow-view-count') || 0),
  dailyQuote: null,
// Used to prevent repeats for the current filter/search combination.
  usedQuoteIds: new Set(),
  lastFilterKey: ''
};




const els = {
  quoteText: document.getElementById('quoteText'),
  quoteAuthor: document.getElementById('quoteAuthor'),
  quoteCategory: document.getElementById('quoteCategory'),
  generateBtn: document.getElementById('generateBtn'),
  copyBtn: document.getElementById('copyBtn'),
  favoriteBtn: document.getElementById('favoriteBtn'),
  voiceBtn: document.getElementById('voiceBtn'),
  shareBtn: document.getElementById('shareBtn'),
  shareMenu: document.getElementById('shareMenu'),
  searchInput: document.getElementById('searchInput'),
  categorySelect: document.getElementById('categorySelect'),
  favoritesList: document.getElementById('favoritesList'),
  favoritesHint: document.getElementById('favoritesHint'),
  viewCount: document.getElementById('viewCount'),
  favoriteCount: document.getElementById('favoriteCount'),
  dailyQuote: document.getElementById('dailyQuote'),
  dailyQuoteLabel: document.getElementById('dailyQuoteLabel'),
  loadingState: document.getElementById('loadingState'),
  quoteState: document.getElementById('quoteState'),
  toast: document.getElementById('toast'),
  themeToggle: document.getElementById('themeToggle')
};

function normalizeQuote(rawQuote) {
  const quoteText = rawQuote.quote || rawQuote.text || rawQuote.content || '';
  const author = rawQuote.author || rawQuote.name || 'Unknown';

  // dummyjson / common APIs can place category info in different fields.
  const tags = Array.isArray(rawQuote.tags) ? rawQuote.tags : [];

  // Build candidate category strings and pick the first that normalizes correctly.
  const candidates = [
    rawQuote.category,
    rawQuote.tag,
    rawQuote.categoryName,
    tags.find(Boolean),
    ...tags
  ].filter(Boolean);

  const category = candidates.length ? normalizeCategory(candidates[0]) : 'Motivation';

  return {
    id: rawQuote.id || `${quoteText}-${author}`,
    quote: quoteText,
    author,
    category
  };
}


function normalizeCategory(value) {
  if (!value) return 'Motivation';
  const cleaned = String(value).toLowerCase();
  const map = {
    motivation: 'Motivation',
    inspirational: 'Motivation',
    success: 'Success',
    love: 'Love',
    life: 'Life',
    happiness: 'Happiness',
    friendship: 'Friendship',
    education: 'Education',
    wisdom: 'Wisdom',
    technology: 'Technology',
    business: 'Business'
  };
  return map[cleaned] || categories.find((item) => item.toLowerCase() === cleaned) || 'Motivation';
}

async function fetchQuotes() {
  try {
    els.loadingState.classList.remove('hidden');
    els.quoteState.classList.add('hidden');
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Network issue');
    const data = await response.json();
    const quotes = Array.isArray(data) ? data : data.quotes || [];
    if (!quotes.length) throw new Error('No quotes available');
    state.allQuotes = quotes.map(normalizeQuote);
    return state.allQuotes;
  } catch (error) {
    console.error(error);
    showToast('Using offline inspiration while the API is unavailable.');
    state.allQuotes = fallbackQuotes.map((item) => ({ ...item, id: String(item.id) }));
    return state.allQuotes;
  } finally {
    els.loadingState.classList.add('hidden');
    els.quoteState.classList.remove('hidden');
  }
}

function getFilteredQuotes() {
  const searchTerm = els.searchInput.value.trim().toLowerCase();
  const selectedCategory = els.categorySelect.value;

  return state.allQuotes.filter((quote) => {
    const matchesSearch =
      !searchTerm ||
      quote.quote.toLowerCase().includes(searchTerm) ||
      quote.author.toLowerCase().includes(searchTerm) ||
      quote.category.toLowerCase().includes(searchTerm);

    const matchesCategory = selectedCategory === 'All' || quote.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });
}

function getFallbackForCategory(category) {
  const list = fallbackByCategory[category] || [];
  if (!list.length) return null;
  const pick = list[Math.floor(Math.random() * list.length)];
  return {
    id: String(pick.id),
    quote: pick.quote,
    author: pick.author,
    category
  };
}

function getFilterKey() {
  const searchTerm = els.searchInput.value.trim().toLowerCase();
  const selectedCategory = els.categorySelect.value;
  return `${selectedCategory}::${searchTerm}`;
}

function pickRandomQuote() {
  const filteredQuotes = getFilteredQuotes();
  const filterKey = getFilterKey();

  // Clear the used pool when the user changes filter/search.
  if (state.lastFilterKey !== filterKey) {
    state.lastFilterKey = filterKey;
    state.usedQuoteIds.clear();
  }

  if (filteredQuotes.length) {
  // Prefer unused quotes to reduce repeats.
    const index = Math.floor(Math.random() * filteredQuotes.length);
    return filteredQuotes[index];
  }



  // Category-aware fallback if API data didn’t include usable categories.
  const selectedCategory = els.categorySelect.value;
  if (selectedCategory && selectedCategory !== 'All') {
    return getFallbackForCategory(selectedCategory);
  }

  // If “All”, return any fallback category quote.
  const anyCategory = categories[Math.floor(Math.random() * categories.length)];
  return getFallbackForCategory(anyCategory);
}




function renderQuote() {
  if (!state.currentQuote) {
    els.quoteText.textContent = 'No quote matches your current filters yet. Try another search.';
    els.quoteAuthor.textContent = 'InspireFlow';
    els.quoteCategory.textContent = 'Try again';
    els.favoriteBtn.disabled = true;
    return;
  }

  els.quoteText.textContent = `“${state.currentQuote.quote}”`;
  els.quoteAuthor.textContent = state.currentQuote.author;
  els.quoteCategory.textContent = state.currentQuote.category;
  els.favoriteBtn.disabled = false;
  els.favoriteBtn.innerHTML = `
    <i class="${isFavorite(state.currentQuote) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'}"></i>
    ${isFavorite(state.currentQuote) ? 'Saved' : 'Favorite'}
  `;

  updateBackground(state.currentQuote.category);
  state.viewCount += 1;
  localStorage.setItem('inspireflow-view-count', String(state.viewCount));
  els.viewCount.textContent = state.viewCount;
}

function updateBackground(category) {
  const backgroundMap = {
    Motivation: 'linear-gradient(135deg, #0b1020, #1d2951)',
    Success: 'linear-gradient(135deg, #161c3a, #184e77)',
    Love: 'linear-gradient(135deg, #251130, #8a2d61)',
    Life: 'linear-gradient(135deg, #1b2735, #2e6b5f)',
    Happiness: 'linear-gradient(135deg, #261936, #6b4e97)',
    Friendship: 'linear-gradient(135deg, #0f2a28, #2f6f61)',
    Education: 'linear-gradient(135deg, #11192b, #3f5d95)',
    Wisdom: 'linear-gradient(135deg, #161926, #554aa5)',
    Technology: 'linear-gradient(135deg, #0d1428, #216d78)',
    Business: 'linear-gradient(135deg, #17182a, #5b3a90)'
  };

  document.body.style.background = backgroundMap[category] || 'var(--bg)';
}

async function generateNewQuote() {
  if (!state.allQuotes.length) {
    await fetchQuotes();
  }

  const selected = pickRandomQuote();
  if (!selected) {
    showToast('No matching quotes were found.');
    return;
  }

  state.currentQuote = selected;
  renderQuote();
}


function isFavorite(quote) {
  return state.favorites.some((item) => item.id === quote.id);
}

function toggleFavorite() {
  if (!state.currentQuote) return;
  const exists = isFavorite(state.currentQuote);
  if (exists) {
    state.favorites = state.favorites.filter((item) => item.id !== state.currentQuote.id);
    showToast('Removed from favorites.');
  } else {
    state.favorites.push(state.currentQuote);
    showToast('Added to favorites.');
  }
  localStorage.setItem('inspireflow-favorites', JSON.stringify(state.favorites));
  renderFavorites();
  renderQuote();
}

function renderFavorites() {
  els.favoriteCount.textContent = state.favorites.length;
  if (!state.favorites.length) {
    els.favoritesList.innerHTML = '<p class="muted-text">No favorites yet. Tap the heart button to save a quote.</p>';
    return;
  }

  els.favoritesList.innerHTML = state.favorites
    .map(
      (quote) => `
        <article class="favorite-card">
          <p class="favorite-text">“${quote.quote}”</p>
          <span class="favorite-author">${quote.author}</span>
          <span class="quote-badge">${quote.category}</span>
          <div class="favorite-actions">
            <button class="secondary-btn" data-id="${quote.id}" data-action="apply">
              <i class="fa-solid fa-arrow-up-right-from-square"></i>
              Use Quote
            </button>
            <button class="secondary-btn" data-id="${quote.id}" data-action="remove">
              <i class="fa-solid fa-trash"></i>
              Remove
            </button>
          </div>
        </article>
      `
    )
    .join('');
}

function handleFavoriteClick(event) {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.getAttribute('data-id');
  const action = button.getAttribute('data-action');
  if (action === 'remove') {
    state.favorites = state.favorites.filter((item) => item.id !== id);
    localStorage.setItem('inspireflow-favorites', JSON.stringify(state.favorites));
    renderFavorites();
    showToast('Removed from favorites.');
  } else if (action === 'apply') {
    const item = state.favorites.find((quote) => quote.id === id);
    if (item) {
      state.currentQuote = item;
      renderQuote();
      showToast('Loaded from favorites.');
    }
  }
}

async function copyQuote() {
  if (!state.currentQuote) return;
  const text = `“${state.currentQuote.quote}” — ${state.currentQuote.author}`;
  try {
    await navigator.clipboard.writeText(text);
    showToast('Quote copied to clipboard.');
  } catch {
    showToast('Clipboard access was blocked.');
  }
}

function shareQuote(platform) {
  if (!state.currentQuote) return;
  const text = `“${state.currentQuote.quote}” — ${state.currentQuote.author}`;
  const encodedText = encodeURIComponent(text);
  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?text=${encodedText}`,
    whatsapp: `https://wa.me/?text=${encodedText}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodedText}`
  };
  window.open(shareLinks[platform], '_blank', 'noopener,noreferrer');
}

function toggleShareMenu() {
  els.shareMenu.classList.toggle('hidden');
}

function speakQuote() {
  if (!state.currentQuote) return;
  if (!('speechSynthesis' in window)) {
    showToast('Speech support is not available in this browser.');
    return;
  }
  const utterance = new SpeechSynthesisUtterance(`“${state.currentQuote.quote}” by ${state.currentQuote.author}`);
  utterance.lang = 'en-US';
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  showToast('Reading quote aloud...');
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove('hidden');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => {
    els.toast.classList.add('hidden');
  }, 1800);
}

function setTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('inspireflow-theme', theme);
  els.themeToggle.innerHTML = theme === 'dark' ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
}

function toggleTheme() {
  setTheme(state.theme === 'dark' ? 'light' : 'dark');
}

function setDailyQuote() {
  const today = new Date().toDateString();
  const saved = localStorage.getItem('inspireflow-daily');
  if (saved && JSON.parse(saved).date === today) {
    state.dailyQuote = JSON.parse(saved).quote;
  } else {
    // Prefer state.allQuotes; otherwise use guaranteed fallback by category.
    let randomQuote = null;
    if (state.allQuotes?.length) {
      randomQuote = state.allQuotes[Math.floor(Math.random() * state.allQuotes.length)] || null;
    }
    if (!randomQuote) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      randomQuote = getFallbackForCategory(category) || fallbackQuotes[0];
    }

    state.dailyQuote = randomQuote;
    localStorage.setItem('inspireflow-daily', JSON.stringify({ date: today, quote: randomQuote }));
  }
  els.dailyQuote.textContent = `“${state.dailyQuote.quote}”`;
  els.dailyQuoteLabel.textContent = state.dailyQuote.category;
}


function handleSearchOrFilter() {
  const selected = pickRandomQuote();
  state.currentQuote = selected;
  renderQuote();
  if (!selected) {
    showToast('No matching quotes were found for this search.');
  }
}

function attachEvents() {
  els.generateBtn.addEventListener('click', generateNewQuote);
  els.copyBtn.addEventListener('click', copyQuote);
  els.favoriteBtn.addEventListener('click', toggleFavorite);
  els.voiceBtn.addEventListener('click', speakQuote);
  els.shareBtn.addEventListener('click', toggleShareMenu);
  els.themeToggle.addEventListener('click', toggleTheme);
  els.searchInput.addEventListener('input', handleSearchOrFilter);
  els.categorySelect.addEventListener('change', handleSearchOrFilter);
  document.getElementById('shareTwitter').addEventListener('click', () => shareQuote('twitter'));
  document.getElementById('shareWhatsapp').addEventListener('click', () => shareQuote('whatsapp'));
  document.getElementById('shareFacebook').addEventListener('click', () => shareQuote('facebook'));
  els.favoritesList.addEventListener('click', handleFavoriteClick);
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.share-wrap')) {
      els.shareMenu.classList.add('hidden');
    }
  });
  document.addEventListener('keydown', (event) => {
    const tagName = document.activeElement?.tagName;
    const isTyping = tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT';
    if (event.code === 'Space' && !isTyping) {
      event.preventDefault();
      generateNewQuote();
    }
  });
}

async function init() {
  setTheme(state.theme);
  attachEvents();
  await fetchQuotes();
  if (!state.allQuotes.length) {
    state.allQuotes = fallbackQuotes.map((item) => ({ ...item, id: String(item.id) }));
  }
  setDailyQuote();
  state.currentQuote = pickRandomQuote();
  renderQuote();
  renderFavorites();
  els.viewCount.textContent = state.viewCount;
  els.favoriteCount.textContent = state.favorites.length;
}

init();
