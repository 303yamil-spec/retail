const products = [
  { id: 'woven-lamp', name: 'Sunday woven table lamp', category: 'Home', price: 48500, note: 'Made for slow evenings', badge: 'MAKER FAVOURITE', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=82', description: 'A warm, woven accent light for the corner you love most. Designed to make evenings feel a little softer.' },
  { id: 'everyday-tote', name: 'The every-day carryall', category: 'Wear', price: 32000, note: 'Room for one more thing', badge: 'GOOD SELLER', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=82', description: 'A sturdy, easy-going carryall for market mornings, work days and everything in between.' },
  { id: 'ceramic-vase', name: 'Soft form ceramic vase', category: 'Home', price: 27500, note: 'Each one has its own character', badge: 'SMALL BATCH', image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=82', description: 'A handmade sculptural vase in a soft, earthy glaze. Lovely with flowers; just as lovely on its own.' },
  { id: 'wireless-headphones', name: 'Off-duty wireless headphones', category: 'Tech', price: 68500, note: 'Your own little soundtrack', badge: 'JUST LANDED', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=82', description: 'Comfortable over-ear headphones for your favourite playlist, your commute, or a bit of quiet.' },
  { id: 'linen-shirt', name: 'The Sunday linen shirt', category: 'Wear', price: 42000, note: 'An easy yes, every time', badge: '', image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=82', description: 'A relaxed, breathable button-up that goes wherever the day takes you. Easy to layer, easier to love.' },
  { id: 'coffee-set', name: 'Slow morning coffee set', category: 'Home', price: 36000, note: 'Two cups, no rush', badge: 'GIFT-WORTHY', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=82', description: 'A pair of handmade ceramic cups for taking your time. Each set has a small-batch, one-of-a-kind finish.' },
  { id: 'mini-speaker', name: 'Pocket-size joy speaker', category: 'Tech', price: 55000, note: 'Little speaker, big mood', badge: '', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=82', description: 'A compact Bluetooth speaker with a clean, simple look. Bring a little soundtrack wherever you land.' },
  { id: 'crossbody-bag', name: 'Just-enough crossbody', category: 'Wear', price: 39000, note: 'Hands free, day sorted', badge: 'GOOD SELLER', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=82', description: 'A neat everyday crossbody that fits the essentials and keeps your hands free for the important things.' }
];

const currency = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 });
const productGrid = document.getElementById('product-grid');
const searchInput = document.getElementById('product-search');
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const itemsCount = document.getElementById('items-count');
const emptyState = document.getElementById('empty-state');
const shopView = document.getElementById('shop-view');
const meView = document.getElementById('me-view');
const toast = document.getElementById('toast');
const saved = new Set();
const cart = new Map();
let activeFilter = 'all';
let currentView = 'home';
let activeProduct = null;
let toastTimer;

function renderProducts() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const sort = document.getElementById('sort-products').value;
  const visible = products.filter(product => {
    const matchesCategory = activeFilter === 'all' || product.category === activeFilter;
    const matchesSearch = `${product.name} ${product.category} ${product.note}`.toLocaleLowerCase().includes(query);
    const matchesSaved = currentView !== 'saved' || saved.has(product.id);
    return matchesCategory && matchesSearch && matchesSaved;
  });

  if (sort === 'low') visible.sort((a, b) => a.price - b.price);
  if (sort === 'high') visible.sort((a, b) => b.price - a.price);

  productGrid.innerHTML = visible.map(product => `
    <article class="product-card" data-product="${product.id}">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
        <button class="save-button" type="button" data-save="${product.id}" aria-label="${saved.has(product.id) ? 'Remove' : 'Save'} ${product.name}" aria-pressed="${saved.has(product.id)}">♡</button>
        <button class="product-quick" type="button" data-quick="${product.id}">A closer look ↗</button>
      </div>
      <div class="product-info">
        <div class="product-meta"><span>${product.category === 'Tech' ? 'Tech & play' : product.category}</span><span>✳ good pick</span></div>
        <div class="product-name-row"><h3 class="product-name">${product.name}</h3><strong class="product-price">${currency.format(product.price)}</strong></div>
        <p class="product-note">${product.note}</p>
      </div>
    </article>
  `).join('');

  itemsCount.textContent = currentView === 'saved'
    ? `${visible.length} saved ${visible.length === 1 ? 'find' : 'finds'}`
    : `${visible.length} good ${visible.length === 1 ? 'thing' : 'things'}`;
  emptyState.hidden = visible.length > 0;
  productGrid.hidden = visible.length === 0;
}

function updateCounts() {
  const quantity = [...cart.values()].reduce((total, item) => total + item.quantity, 0);
  document.getElementById('header-cart-count').textContent = quantity;
  document.getElementById('nav-cart-count').textContent = quantity;
  document.getElementById('me-cart-count').textContent = String(quantity).padStart(2, '0');
  document.getElementById('me-saved-count').textContent = String(saved.size).padStart(2, '0');
  document.getElementById('saved-nav-count').textContent = saved.size;
  document.getElementById('all-count').textContent = products.length;
}

function setView(view) {
  currentView = view;
  const isMe = view === 'me';
  shopView.hidden = isMe;
  meView.hidden = !isMe;
  document.querySelectorAll('.bottom-link[data-view]').forEach(button => {
    button.classList.toggle('is-current', button.dataset.view === view || (view === 'discover' && button.dataset.view === 'discover'));
  });
  if (view === 'saved') {
    activeFilter = 'all';
    filterButtons.forEach(button => button.classList.toggle('is-active', button.dataset.filter === 'all'));
  }
  if (view === 'discover') {
    activeFilter = 'all';
    filterButtons.forEach(button => button.classList.toggle('is-active', button.dataset.filter === 'all'));
    document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
  } else if (view === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  renderProducts();
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

function setSaved(id) {
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  updateCounts();
  renderProducts();
}

function addToCart(id) {
  const item = cart.get(id);
  if (item) item.quantity += 1;
  else cart.set(id, { product: products.find(product => product.id === id), quantity: 1 });
  updateCounts();
  renderBag();
  notify('A good thing, added to your bag.');
}

function renderBag() {
  const bagItems = document.getElementById('bag-items');
  const bagEmpty = document.getElementById('bag-empty');
  const bagSummary = document.getElementById('bag-summary');
  const entries = [...cart.entries()];
  const quantity = entries.reduce((total, [, item]) => total + item.quantity, 0);
  const subtotal = entries.reduce((total, [, item]) => total + item.product.price * item.quantity, 0);
  document.getElementById('bag-title-count').textContent = `(${quantity})`;
  bagEmpty.hidden = entries.length > 0;
  bagSummary.hidden = entries.length === 0;
  bagItems.innerHTML = entries.map(([id, item]) => `
    <article class="bag-line">
      <img src="${item.product.image}" alt="">
      <div><h3>${item.product.name}</h3><p>${currency.format(item.product.price)}</p><div class="quantity-control"><button type="button" data-quantity="${id}" data-step="-1" aria-label="Remove one ${item.product.name}">−</button><span>${item.quantity}</span><button type="button" data-quantity="${id}" data-step="1" aria-label="Add one ${item.product.name}">+</button></div></div>
      <strong>${currency.format(item.product.price * item.quantity)}</strong>
    </article>
  `).join('');
  document.getElementById('bag-subtotal').textContent = currency.format(subtotal);
}

function openProduct(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;
  activeProduct = product;
  document.getElementById('dialog-image').src = product.image;
  document.getElementById('dialog-image').alt = product.name;
  document.getElementById('dialog-category').textContent = `${product.category === 'Tech' ? 'TECH & PLAY' : product.category.toUpperCase()} / GOOD THINGS, RIGHT NOW`;
  document.getElementById('dialog-title').textContent = product.name;
  document.getElementById('dialog-description').textContent = product.description;
  document.getElementById('dialog-price').textContent = currency.format(product.price);
  document.getElementById('product-dialog').showModal();
}

function setFilter(filter) {
  activeFilter = filter;
  currentView = 'home';
  filterButtons.forEach(button => button.classList.toggle('is-active', button.dataset.filter === filter));
  renderProducts();
}

filterButtons.forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
document.getElementById('sort-products').addEventListener('change', renderProducts);
searchInput.addEventListener('input', () => {
  if (currentView === 'saved') setView('discover');
  renderProducts();
});

document.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => {
  setFilter(button.dataset.category);
  document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
}));
document.querySelectorAll('[data-category-link]').forEach(link => link.addEventListener('click', () => {
  setFilter(link.dataset.categoryLink);
}));
document.querySelectorAll('.bottom-link[data-view], [data-view="me"], [data-view="saved"], [data-view="home"]').forEach(button => {
  button.addEventListener('click', event => {
    event.preventDefault();
    setView(button.dataset.view);
  });
});
document.querySelectorAll('[data-open-bag]').forEach(button => button.addEventListener('click', () => {
  renderBag();
  document.getElementById('bag-dialog').showModal();
}));

productGrid.addEventListener('click', event => {
  const saveButton = event.target.closest('[data-save]');
  const quickButton = event.target.closest('[data-quick]');
  if (saveButton) setSaved(saveButton.dataset.save);
  if (quickButton) openProduct(quickButton.dataset.quick);
});
document.getElementById('dialog-add').addEventListener('click', () => {
  if (activeProduct) addToCart(activeProduct.id);
  document.getElementById('product-dialog').close();
});
document.getElementById('bag-items').addEventListener('click', event => {
  const button = event.target.closest('[data-quantity]');
  if (!button) return;
  const item = cart.get(button.dataset.quantity);
  if (!item) return;
  item.quantity += Number(button.dataset.step);
  if (item.quantity <= 0) cart.delete(button.dataset.quantity);
  updateCounts();
  renderBag();
});
document.getElementById('checkout-button').addEventListener('click', () => {
  notify('Checkout is a preview — no order or payment was made.');
});
document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
}));
document.querySelector('[data-reset-filters]').addEventListener('click', () => {
  searchInput.value = '';
  setFilter('all');
});

updateCounts();
renderProducts();
