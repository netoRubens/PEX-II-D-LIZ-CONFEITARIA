/* ============================================
   D LIZ CONFEITARIA — Full Application
   ============================================ */

// ===== CONSTANTS =====
const WHATSAPP_NUMBER = '5531995513235';
const ADMIN_USER = 'admin';
const ADMIN_PASS = '123456';
const COUPONS = { 'DLIZ10': 10, 'DLIZ20': 20, 'BEMVINDO': 15 };
const SHIPPING_OPTIONS = [
  { label: 'Retirada no local', value: 0 },
  { label: 'Entrega padrão', value: 8.00 },
  { label: 'Entrega expressa', value: 15.00 }
];

const DEFAULT_PRODUCTS = [
  { id: 1, name: 'Brigadeiro Gourmet', desc: 'Brigadeiro artesanal com chocolate belga 70% cacau, finalizado com granulado crocante.', price: 3.50, emoji: '🍫', category: 'Clássicos', tag: 'Mais Vendido' },
  { id: 2, name: 'Beijinho', desc: 'Beijinho cremoso feito com coco fresco ralado e leite condensado artesanal.', price: 3.50, emoji: '🥥', category: 'Clássicos', tag: null },
  { id: 3, name: 'Bolo de Pote', desc: 'Camadas de bolo fofinho intercaladas com recheio cremoso. Sabores variados.', price: 12.00, emoji: '🍰', category: 'Bolos', tag: 'Novidade' },
  { id: 4, name: 'Cajuzinho', desc: 'Cajuzinho tradicional com amendoim torrado e moído na hora.', price: 3.50, emoji: '🥜', category: 'Clássicos', tag: null },
  { id: 5, name: 'Trufa de Maracujá', desc: 'Trufa artesanal com ganache de maracujá fresco e cobertura de chocolate.', price: 5.00, emoji: '🍬', category: 'Trufas', tag: null },
  { id: 6, name: 'Trufa de Morango', desc: 'Trufa recheada com ganache de morango natural e chocolate branco.', price: 5.00, emoji: '🍓', category: 'Trufas', tag: null },
  { id: 7, name: 'Brigadeiro de Pistache', desc: 'Brigadeiro premium com pistache importado e acabamento especial.', price: 6.00, emoji: '💚', category: 'Premium', tag: 'Premium' },
  { id: 8, name: 'Bem-Casado', desc: 'Massa fofa recheada com doce de leite artesanal. Perfeito para festas.', price: 4.00, emoji: '🎀', category: 'Festas', tag: null },
  { id: 9, name: 'Brownie', desc: 'Brownie intenso com chocolate meio amargo e nozes crocantes.', price: 8.00, emoji: '🟫', category: 'Bolos', tag: null },
  { id: 10, name: 'Brigadeiro de Ninho', desc: 'Brigadeiro cremoso de leite em pó Ninho com cobertura de leite condensado.', price: 4.00, emoji: '🤍', category: 'Premium', tag: null },
  { id: 11, name: 'Cupcake Red Velvet', desc: 'Cupcake red velvet com cobertura de cream cheese artesanal.', price: 10.00, emoji: '❤️', category: 'Bolos', tag: 'Novidade' },
  { id: 12, name: 'Palha Italiana', desc: 'Mistura perfeita de brigadeiro com biscoito crocante. Irresistível.', price: 5.50, emoji: '🍪', category: 'Clássicos', tag: null },
  { id: 13, name: 'Pirulito de Chocolate', desc: 'Pirulito artesanal de chocolate belga decorado à mão.', price: 7.00, emoji: '🍭', category: 'Premium', tag: null },
  { id: 14, name: 'Kit Festa P', desc: 'Kit com 50 doces sortidos para festas pequenas. Consulte sabores.', price: 120.00, emoji: '🎉', category: 'Festas', tag: 'Kit' },
  { id: 15, name: 'Kit Festa M', desc: 'Kit com 100 doces sortidos para festas médias. Consulte sabores.', price: 220.00, emoji: '🎊', category: 'Festas', tag: 'Kit' }
];

// ===== DOM REFS =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ===== STATE =====
let products = JSON.parse(localStorage.getItem('dliz_products')) || [...DEFAULT_PRODUCTS];
let cart = JSON.parse(localStorage.getItem('dliz_cart')) || [];
let orders = JSON.parse(localStorage.getItem('dliz_orders')) || [];
let currentCategory = 'Todos';
let currentView = 'catalog';
let adminLoggedIn = false;
let currentAdminSub = 'dashboard';
let cartState = { coupon: null, shipping: 0, payment: 'Pix' };

// ===== CHART INSTANCES =====
let charts = {};

// ============================================
// SECTION: UTILITIES
// ============================================
function formatPrice(val) {
  return 'R$ ' + val.toFixed(2).replace('.', ',');
}

function saveCart() {
  localStorage.setItem('dliz_cart', JSON.stringify(cart));
  updateCartBadge();
}

function saveOrders() {
  localStorage.setItem('dliz_orders', JSON.stringify(orders));
}

function saveProducts() {
  localStorage.setItem('dliz_products', JSON.stringify(products));
}

function showToast(msg) {
  const toast = $('#toast');
  $('#toastMsg').textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

function generateId() {
  return '#' + String(Date.now()).slice(-6);
}

function maskPhone(value) {
  let digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length > 2) digits = '(' + digits.slice(0, 2) + ') ' + digits.slice(2);
  if (digits.length > 10) digits = digits.slice(0, 10) + '-' + digits.slice(10);
  return digits;
}

function getToday() { return new Date().toISOString().split('T')[0]; }

function getStatusClass(status) {
  const map = { 'Pendente': 'pendente', 'Em Produção': 'producao', 'Pronto': 'pronto', 'Entregue': 'entregue', 'Cancelado': 'cancelado' };
  return 'status-' + (map[status] || 'pendente');
}

function parseDate(dateStr) { return new Date(dateStr + 'T12:00:00'); }

function getOrdersByStatus(status) {
  return orders.filter(o => o.status === status);
}

function getRevenue(filterFn) {
  return orders.filter(o => o.status !== 'Cancelado').filter(filterFn).reduce((s, o) => s + (o.total || 0), 0);
}

// ============================================
// SECTION: NAVIGATION
// ============================================
function navigateTo(view) {
  currentView = view;
  $$('.view').forEach(v => v.classList.remove('active'));
  $$('.nav-btn').forEach(b => b.classList.remove('active'));
  const viewMap = { catalog: 'viewCatalog', cart: 'viewCart', checkout: 'viewCheckout', admin: 'viewAdmin' };
  const el = document.getElementById(viewMap[view]);
  if (el) el.classList.add('active');
  if (view === 'cart') renderCart();
  if (view === 'checkout') renderCheckout();
  if (view === 'admin') renderAdminPanel();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  updateFabVisibility();
}

function updateCartBadge() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  $('#cartBadge').textContent = count;
  $('#fabBadge').textContent = count;
  $('#cartBadge').classList.toggle('show', count > 0);
}

function updateFabVisibility() {
  const fab = $('#cartFab');
  const count = cart.reduce((s, i) => s + i.qty, 0);
  fab.classList.toggle('show-mobile', count > 0 && window.innerWidth <= 768);
}

// ============================================
// SECTION: CATEGORIES & PRODUCT RENDERING
// ============================================
function renderCategories() {
  const cats = ['Todos', ...new Set(products.map(p => p.category))];
  const container = $('#categories');
  container.innerHTML = cats.map(c =>
    `<button class="cat-btn${c === currentCategory ? ' active' : ''}" data-cat="${c}">${c}</button>`
  ).join('');

  container.onclick = (e) => {
    const btn = e.target.closest('.cat-btn');
    if (!btn) return;
    currentCategory = btn.dataset.cat;
    renderCategories();
    renderProducts();
  };
}

function renderProducts() {
  const filtered = currentCategory === 'Todos' ? products : products.filter(p => p.category === currentCategory);
  const grid = $('#productsGrid');
  grid.innerHTML = filtered.map((p, i) => `
    <div class="product-card" style="animation-delay:${i * 0.06}s">
      <div class="product-img">
        ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ''}
        <span class="emoji">${p.emoji || '🍰'}</span>
      </div>
      <div class="product-info">
        <h3 class="product-name">${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
        <div class="product-footer">
          <div class="product-price">${formatPrice(p.price)} <small>/un</small></div>
          <button class="btn-add" data-id="${p.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Adicionar
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// ============================================
// SECTION: CART OPERATIONS & RENDERING
// ============================================
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  const existing = cart.find(i => i.id === productId);
  if (existing) { existing.qty++; }
  else { cart.push({ id: product.id, name: product.name, price: product.price, emoji: product.emoji, qty: 1 }); }
  saveCart();
  showToast(`${product.name} adicionado ao carrinho`);
}

function updateQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== productId);
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  saveCart();
  renderCart();
}

function getSubtotal() { return cart.reduce((s, i) => s + i.price * i.qty, 0); }

function getCartTotal() {
  const sub = getSubtotal();
  const discount = cartState.coupon ? sub * (COUPONS[cartState.coupon] / 100) : 0;
  return sub - discount + cartState.shipping;
}

function renderCart() {
  const container = $('#cartContent');
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <h3>Seu carrinho está vazio</h3>
        <p>Adicione delícias do nosso cardápio para começar seu pedido.</p>
        <button class="btn-primary" onclick="navigateTo('catalog')">Ver Cardápio</button>
      </div>`;
    $('#cartSubtitle').textContent = '';
    return;
  }
  const sub = getSubtotal();
  const discount = cartState.coupon ? sub * (COUPONS[cartState.coupon] / 100) : 0;
  const total = getCartTotal();
  const itemCount = cart.reduce((s, i) => s + i.qty, 0);
  $('#cartSubtitle').textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'itens'} no carrinho`;

  container.innerHTML = `
    <div class="cart-layout">
      <div class="cart-items">
        ${cart.map(item => `
          <div class="cart-item">
            <div class="cart-item-img">${item.emoji}</div>
            <div class="cart-item-info">
              <div class="cart-item-name">${item.name}</div>
              <div class="cart-item-price">${formatPrice(item.price)} /un</div>
            </div>
            <div class="cart-item-controls">
              <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
              <span class="qty-value">${item.qty}</span>
              <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
            </div>
            <div class="cart-item-total">${formatPrice(item.price * item.qty)}</div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        `).join('')}
        <div class="cart-extras">
          <h4>🎟️ Cupom de Desconto</h4>
          <div class="coupon-row">
            <input type="text" id="couponInput" placeholder="Digite o cupom..." value="${cartState.coupon || ''}">
            <button onclick="applyCoupon()">Aplicar</button>
          </div>
          <div id="couponMsg" class="coupon-msg ${cartState.coupon ? 'ok' : ''}">${cartState.coupon ? '✓ Cupom ' + cartState.coupon + ' aplicado: -' + COUPONS[cartState.coupon] + '%' : ''}</div>
          <h4>🚚 Frete</h4>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            ${SHIPPING_OPTIONS.map((s, idx) => `
              <button class="pay-pill${cartState.shipping === s.value ? ' active' : ''}" onclick="selectShipping(${s.value})">${s.label} ${s.value > 0 ? '- ' + formatPrice(s.value) : '(Grátis)'}</button>
            `).join('')}
          </div>
        </div>
      </div>
      <div class="cart-summary">
        <h3>Resumo</h3>
        ${cart.map(i => `<div class="summary-row"><span>${i.qty}x ${i.name}</span><span>${formatPrice(i.price * i.qty)}</span></div>`).join('')}
        <div class="summary-row"><span>Subtotal</span><span>${formatPrice(sub)}</span></div>
        ${discount > 0 ? `<div class="summary-row" style="color:#155724"><span>Desconto (${cartState.coupon})</span><span>-${formatPrice(discount)}</span></div>` : ''}
        ${cartState.shipping > 0 ? `<div class="summary-row"><span>Frete</span><span>${formatPrice(cartState.shipping)}</span></div>` : ''}
        <div class="summary-row total"><span>Total</span><span class="price">${formatPrice(total)}</span></div>
        <button class="btn-checkout" onclick="navigateTo('checkout')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
          Finalizar Pedido
        </button>
      </div>
    </div>`;
}

function applyCoupon() {
  const code = ($('#couponInput')?.value || '').trim().toUpperCase();
  const msg = $('#couponMsg');
  if (COUPONS[code]) {
    cartState.coupon = code;
    showToast('Cupom aplicado: ' + code);
    renderCart();
  } else {
    cartState.coupon = null;
    showToast('Cupom inválido');
    renderCart();
  }
}

function selectShipping(val) {
  cartState.shipping = val;
  renderCart();
}

// ============================================
// SECTION: CHECKOUT & WHATSAPP
// ============================================
function renderCheckout() {
  if (cart.length === 0) { navigateTo('catalog'); showToast('Adicione itens ao carrinho primeiro'); return; }
  const sub = getSubtotal();
  const discount = cartState.coupon ? sub * (COUPONS[cartState.coupon] / 100) : 0;
  const total = getCartTotal();
  $('#checkoutSummary').innerHTML = `
    <div class="order-preview">
      ${cart.map(i => `<div class="order-preview-item"><span>${i.emoji} ${i.qty}x ${i.name}</span><span>${formatPrice(i.price * i.qty)}</span></div>`).join('')}
      <div class="order-preview-item"><span>Subtotal</span><span>${formatPrice(sub)}</span></div>
      ${discount > 0 ? `<div class="order-preview-item" style="color:#155724"><span>Desconto (${cartState.coupon})</span><span>-${formatPrice(discount)}</span></div>` : ''}
      ${cartState.shipping > 0 ? `<div class="order-preview-item"><span>Frete</span><span>${formatPrice(cartState.shipping)}</span></div>` : ''}
      <div class="order-preview-item"><span>Pagamento</span><span>${cartState.payment}</span></div>
      <div class="order-preview-item" style="font-weight:700;font-size:16px;border-top:2px solid var(--bg-deep);padding-top:12px;margin-top:8px">
        <span>Total</span><span style="color:var(--brand)">${formatPrice(total)}</span>
      </div>
    </div>`;
  $('#deliveryDate').setAttribute('min', getToday());
}

function sendWhatsAppOrder() {
  const name = $('#clientName').value.trim();
  const phone = $('#clientPhone').value.trim();
  const date = $('#deliveryDate').value;
  const time = $('#deliveryTime').value || '14:00';
  const notes = $('#clientNotes').value.trim();
  const payment = cartState.payment;

  if (!name || !phone || !date) { showToast('Preencha todos os campos obrigatórios'); return; }

  const sub = getSubtotal();
  const discount = cartState.coupon ? sub * (COUPONS[cartState.coupon] / 100) : 0;
  const total = getCartTotal();
  const dateFormatted = new Date(date + 'T12:00:00').toLocaleDateString('pt-BR');

  let msg = `Olá! Gostaria de fazer um pedido na *D Liz Confeitaria*.\n\n`;
  msg += `📋 *Pedido:*\n`;
  cart.forEach(i => { msg += `• ${i.qty}x ${i.name} — ${formatPrice(i.price)} /un = ${formatPrice(i.price * i.qty)}\n`; });
  msg += `\n💰 *Subtotal:* ${formatPrice(sub)}\n`;
  if (discount > 0) msg += `🎟️ *Desconto (${cartState.coupon}):* -${formatPrice(discount)}\n`;
  if (cartState.shipping > 0) msg += `🚚 *Frete:* ${formatPrice(cartState.shipping)}\n`;
  msg += `💵 *Total Final:* ${formatPrice(total)}\n`;
  msg += `💳 *Pagamento:* ${payment}\n\n`;
  msg += `👤 *Nome:* ${name}\n`;
  msg += `📱 *Telefone:* ${phone}\n`;
  msg += `📅 *Data de Entrega:* ${dateFormatted} às ${time}\n`;
  if (notes) msg += `📝 *Observações:* ${notes}\n`;
  msg += `\n✅ *Status: Pendente*`;

  const order = {
    id: generateId(),
    date: new Date().toISOString(),
    client: { name, phone, deliveryDate: dateFormatted, deliveryTime: time, notes },
    items: cart.map(i => ({ ...i })),
    subtotal: sub,
    discount,
    shipping: cartState.shipping,
    total,
    payment,
    status: 'Pendente'
  };
  orders.push(order);
  saveOrders();
  registerCustomer(order);

  cart = []; cartState = { coupon: null, shipping: 0, payment: 'Pix' };
  saveCart();
  $('#checkoutForm').reset();
  $$('.pay-pill').forEach(p => p.classList.toggle('active', p.dataset.pay === 'Pix'));

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  showToast('Pedido enviado com sucesso!');
  navigateTo('catalog');
}

// ============================================
// SECTION: ADMIN AUTH
// ============================================
function openLogin() {
  if (adminLoggedIn) { navigateTo('admin'); return; }
  $('#loginOverlay').classList.add('open');
  $('#loginError').classList.remove('show');
  setTimeout(() => $('#loginUser').focus(), 100);
}

function closeLogin() {
  $('#loginOverlay').classList.remove('open');
  $('#loginForm').reset();
}

function handleLogin(e) {
  e.preventDefault();
  const user = $('#loginUser').value.trim();
  const pass = $('#loginPass').value;
  if (user === ADMIN_USER && pass === ADMIN_PASS) {
    adminLoggedIn = true;
    localStorage.setItem('dliz_admin_session', '1');
    closeLogin();
    navigateTo('admin');
    showToast('Bem-vindo ao painel admin!');
  } else {
    $('#loginError').classList.add('show');
    $('#loginPass').value = '';
    setTimeout(() => $('#loginPass').focus(), 100);
  }
}

function handleLogout() {
  adminLoggedIn = false;
  localStorage.removeItem('dliz_admin_session');
  navigateTo('catalog');
  showToast('Sessão encerrada');
}

function checkAdminAccess() {
  if (localStorage.getItem('dliz_admin_session') === '1') {
    adminLoggedIn = true;
  }
}

function requireAdmin() {
  if (!adminLoggedIn) { openLogin(); return false; }
  return true;
}

function renderAdminPanel() {
  if (!requireAdmin()) return;
  renderAdminSub(currentAdminSub);
}

function switchAdminSub(sub) {
  currentAdminSub = sub;
  $$('.sidebar-btn').forEach(b => b.classList.toggle('active', b.dataset.sub === sub));
  $$('.admin-sub').forEach(s => s.classList.remove('active'));
  const el = document.getElementById('sub' + sub.charAt(0).toUpperCase() + sub.slice(1));
  if (el) el.classList.add('active');
  renderAdminSub(sub);
}

function renderAdminSub(sub) {
  if (sub === 'dashboard') renderDashboard();
  if (sub === 'orders') renderOrdersTable();
  if (sub === 'products') renderProductsTable();
  if (sub === 'customers') renderCustomersList();
  if (sub === 'reports') renderReports();
}

// ============================================
// SECTION: ADMIN DASHBOARD
// ============================================
function renderDashboard() {
  const totalOrders = orders.length;
  const totalRevenue = orders.filter(o => o.status !== 'Cancelado').reduce((s, o) => s + (o.total || 0), 0);
  const pending = getOrdersByStatus('Pendente').length;
  const delivered = getOrdersByStatus('Entregue').length;
  const customers = new Set(orders.map(o => o.client.phone)).size;
  const avgOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Top product
  const itemCounts = {};
  orders.filter(o => o.status !== 'Cancelado').forEach(o => {
    o.items.forEach(i => { itemCounts[i.name] = (itemCounts[i.name] || 0) + i.qty; });
  });
  const topProduct = Object.entries(itemCounts).sort((a, b) => b[1] - a[1])[0];

  $('#dashStats').innerHTML = `
    <div class="dash-card"><div class="dash-card-icon">📦</div><div class="dash-card-value">${totalOrders}</div><div class="dash-card-label">Total de Pedidos</div></div>
    <div class="dash-card"><div class="dash-card-icon">💰</div><div class="dash-card-value">${formatPrice(totalRevenue)}</div><div class="dash-card-label">Faturamento Total</div></div>
    <div class="dash-card"><div class="dash-card-icon">⏳</div><div class="dash-card-value">${pending}</div><div class="dash-card-label">Pedidos Pendentes</div></div>
    <div class="dash-card"><div class="dash-card-icon">✅</div><div class="dash-card-value">${delivered}</div><div class="dash-card-label">Pedidos Entregues</div></div>
    <div class="dash-card"><div class="dash-card-icon">🏆</div><div class="dash-card-value" style="font-size:18px">${topProduct ? topProduct[0] : '—'}</div><div class="dash-card-label">Mais Vendido${topProduct ? ' (' + topProduct[1] + 'x)' : ''}</div></div>
    <div class="dash-card"><div class="dash-card-icon">👥</div><div class="dash-card-value">${customers}</div><div class="dash-card-label">Clientes Únicos</div></div>
    <div class="dash-card"><div class="dash-card-icon">📊</div><div class="dash-card-value">${formatPrice(avgOrder)}</div><div class="dash-card-label">Ticket Médio</div></div>
  `;

  renderChartOrdersDay();
  renderChartTopProducts(itemCounts);
}

function renderChartOrdersDay() {
  const ctx = document.getElementById('chartOrdersDay');
  if (!ctx) return;
  if (charts.ordersDay) charts.ordersDay.destroy();

  const labels = [];
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    labels.push(d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }));
    const count = orders.filter(o => o.date.startsWith(key)).length;
    data.push(count);
  }

  charts.ordersDay = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{ label: 'Pedidos', data, backgroundColor: '#8c0808', borderRadius: 6, barThickness: 28 }]
    },
    options: {
      responsive: true, plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1, color: '#b07040' }, grid: { color: 'rgba(140,8,8,0.06)' } }, x: { ticks: { color: '#b07040', font: { size: 11 } }, grid: { display: false } } }
    }
  });
}

function renderChartTopProducts(itemCounts) {
  const ctx = document.getElementById('chartTopProducts');
  if (!ctx) return;
  if (charts.topProducts) charts.topProducts.destroy();

  const top = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 7);
  if (top.length === 0) { ctx.parentElement.innerHTML = '<h4>Produtos Mais Vendidos</h4><p style="color:var(--muted);font-size:13px;text-align:center;padding:40px 0">Nenhum dado disponível</p>'; return; }

  charts.topProducts = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: top.map(t => t[0]),
      datasets: [{ data: top.map(t => t[1]), backgroundColor: ['#8c0808', '#a81515', '#c43030', '#d95050', '#e07070', '#f0a0a0', '#f5c5c5'], borderWidth: 0 }]
    },
    options: {
      responsive: true, cutout: '65%',
      plugins: { legend: { position: 'right', labels: { color: '#8c0808', font: { size: 11, family: 'Fredoka' }, padding: 10, usePointStyle: true, pointStyleWidth: 10 } } }
    }
  });
}

// ============================================
// SECTION: ADMIN ORDERS
// ============================================
function renderOrdersTable() {
  const search = ($('#searchOrder')?.value || '').toLowerCase();
  const statusFilter = $('#filterStatus')?.value || '';

  let filtered = orders;
  if (search) filtered = filtered.filter(o => o.client.name.toLowerCase().includes(search));
  if (statusFilter) filtered = filtered.filter(o => o.status === statusFilter);

  const wrap = $('#ordersTableWrap');
  if (filtered.length === 0) {
    wrap.innerHTML = `<div class="admin-empty-lg"><div class="empty-icon">📋</div><h4>Nenhum pedido encontrado</h4><p>${orders.length === 0 ? 'Os pedidos aparecerão aqui quando forem feitos.' : 'Tente alterar os filtros de busca.'}</p></div>`;
    return;
  }

  wrap.innerHTML = `
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead><tr><th>ID</th><th>Cliente</th><th>Itens</th><th>Total</th><th>Status</th><th>Data</th><th>Ações</th></tr></thead>
        <tbody>
          ${filtered.slice().reverse().map(o => `
            <tr>
              <td style="font-weight:700;color:var(--brand)">${o.id}</td>
              <td>${o.client.name}</td>
              <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${o.items.map(i => i.qty + 'x ' + i.name).join(', ')}</td>
              <td style="font-weight:700">${formatPrice(o.total)}</td>
              <td><span class="status-badge ${getStatusClass(o.status)}">${o.status}</span></td>
              <td style="font-size:12px;color:var(--muted)">${new Date(o.date).toLocaleDateString('pt-BR')}</td>
              <td>
                <div class="tbl-actions">
                  <button class="tbl-btn" onclick="openOrderDetail('${o.id}')" title="Detalhes">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  </button>
                  <button class="tbl-btn" onclick="editOrderStatus('${o.id}')" title="Alterar status">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button class="tbl-btn danger" onclick="deleteOrder('${o.id}')" title="Excluir">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;
}

function deleteOrder(id) {
  if (!confirm('Deseja excluir este pedido?')) return;
  orders = orders.filter(o => o.id !== id);
  saveOrders();
  renderOrdersTable();
  showToast('Pedido excluído');
}

function editOrderStatus(id) {
  const order = orders.find(o => o.id === id);
  if (!order) return;
  const statuses = ['Pendente', 'Em Produção', 'Pronto', 'Entregue', 'Cancelado'];
  const currentIdx = statuses.indexOf(order.status);
  const newStatus = prompt('Status atual: ' + order.status + '\n\nDigite o novo status:\n1 - Pendente\n2 - Em Produção\n3 - Pronto\n4 - Entregue\n5 - Cancelado', String(currentIdx + 1));
  if (!newStatus) return;
  const idx = parseInt(newStatus) - 1;
  if (idx >= 0 && idx < statuses.length) {
    order.status = statuses[idx];
    saveOrders();
    renderOrdersTable();
    showToast('Status atualizado para: ' + order.status);
  }
}

function openOrderDetail(id) {
  const order = orders.find(o => o.id === id);
  if (!order) return;
  $('#orderModalTitle').textContent = 'Pedido ' + order.id;
  $('#orderModalBody').innerHTML = `
    <div style="margin-bottom:16px">
      <p style="font-size:13px;color:var(--muted);margin-bottom:4px"><strong>Cliente:</strong> ${order.client.name}</p>
      <p style="font-size:13px;color:var(--muted);margin-bottom:4px"><strong>Telefone:</strong> ${order.client.phone}</p>
      <p style="font-size:13px;color:var(--muted);margin-bottom:4px"><strong>Entrega:</strong> ${order.client.deliveryDate} às ${order.client.deliveryTime || '--'}</p>
      <p style="font-size:13px;color:var(--muted);margin-bottom:4px"><strong>Pagamento:</strong> ${order.payment || '—'}</p>
      <p style="font-size:13px;color:var(--muted)"><strong>Status:</strong> <span class="status-badge ${getStatusClass(order.status)}">${order.status}</span></p>
      ${order.client.notes ? `<p style="font-size:13px;color:var(--muted);margin-top:4px"><strong>Obs:</strong> ${order.client.notes}</p>` : ''}
    </div>
    <div style="background:var(--bg-soft);border-radius:var(--r-sm);padding:14px;border:1.5px solid var(--bg-deep)">
      ${order.items.map(i => `<div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px"><span>${i.qty}x ${i.name}</span><span>${formatPrice(i.price * i.qty)}</span></div>`).join('')}
      ${order.discount > 0 ? `<div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;color:#155724"><span>Desconto</span><span>-${formatPrice(order.discount)}</span></div>` : ''}
      ${order.shipping > 0 ? `<div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px"><span>Frete</span><span>${formatPrice(order.shipping)}</span></div>` : ''}
      <div style="display:flex;justify-content:space-between;padding:10px 0 0;font-weight:700;font-size:16px;color:var(--brand);border-top:2px solid var(--bg-deep);margin-top:6px"><span>Total</span><span>${formatPrice(order.total)}</span></div>
    </div>
    <div style="margin-top:16px">
      <label class="form-label">Alterar Status</label>
      <select class="filter-input" style="width:100%" id="detailStatusSelect">
        ${['Pendente','Em Produção','Pronto','Entregue','Cancelado'].map(s => `<option value="${s}"${s === order.status ? ' selected' : ''}>${s}</option>`).join('')}
      </select>
    </div>
  `;
  $('#btnSaveOrderEdit').onclick = () => {
    order.status = $('#detailStatusSelect').value;
    saveOrders();
    closeOrderModal();
    renderOrdersTable();
    showToast('Status atualizado: ' + order.status);
  };
  $('#orderModal').classList.add('open');
}

function closeOrderModal() { $('#orderModal').classList.remove('open'); }

// ============================================
// SECTION: ADMIN PRODUCTS CRUD
// ============================================
function renderProductsTable() {
  const search = ($('#searchProduct')?.value || '').toLowerCase();
  let filtered = products;
  if (search) filtered = filtered.filter(p => p.name.toLowerCase().includes(search) || p.category.toLowerCase().includes(search));

  const wrap = $('#productsTableWrap');
  if (filtered.length === 0) {
    wrap.innerHTML = `<div class="admin-empty-lg"><div class="empty-icon">🍬</div><h4>Nenhum produto encontrado</h4><p>Adicione novos produtos ao cardápio.</p></div>`;
    return;
  }

  wrap.innerHTML = `
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead><tr><th>Emoji</th><th>Nome</th><th>Categoria</th><th>Preço</th><th>Tag</th><th>Ações</th></tr></thead>
        <tbody>
          ${filtered.map(p => `
            <tr>
              <td style="font-size:24px">${p.emoji || '🍰'}</td>
              <td style="font-weight:600">${p.name}</td>
              <td>${p.category}</td>
              <td style="font-weight:700;color:var(--brand)">${formatPrice(p.price)}</td>
              <td>${p.tag ? `<span class="status-badge status-entregue">${p.tag}</span>` : '—'}</td>
              <td>
                <div class="tbl-actions">
                  <button class="tbl-btn" onclick="openProductModal(${p.id})" title="Editar">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button class="tbl-btn danger" onclick="deleteProduct(${p.id})" title="Excluir">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;
}

function openProductModal(id) {
  const product = id ? products.find(p => p.id === id) : null;
  $('#productModalTitle').textContent = product ? 'Editar Produto' : 'Novo Produto';
  $('#prodEditId').value = product ? product.id : '';
  $('#prodName').value = product ? product.name : '';
  $('#prodPrice').value = product ? product.price : '';
  $('#prodCategory').value = product ? product.category : '';
  $('#prodDesc').value = product ? product.desc : '';
  $('#prodEmoji').value = product ? (product.emoji || '') : '';
  $('#prodTag').value = product ? (product.tag || '') : '';
  $('#productModal').classList.add('open');
}

function closeProductModal() { $('#productModal').classList.remove('open'); }

function handleProductSave(e) {
  e.preventDefault();
  const editId = $('#prodEditId').value;
  const data = {
    name: $('#prodName').value.trim(),
    price: parseFloat($('#prodPrice').value) || 0,
    category: $('#prodCategory').value.trim(),
    desc: $('#prodDesc').value.trim(),
    emoji: $('#prodEmoji').value.trim() || '🍰',
    tag: $('#prodTag').value.trim() || null
  };

  if (editId) {
    const product = products.find(p => p.id === parseInt(editId));
    if (product) Object.assign(product, data);
    showToast('Produto atualizado');
  } else {
    data.id = Math.max(0, ...products.map(p => p.id)) + 1;
    products.push(data);
    showToast('Produto adicionado');
  }

  saveProducts();
  closeProductModal();
  renderProductsTable();
  renderCategories();
  renderProducts();
}

function deleteProduct(id) {
  if (!confirm('Deseja excluir este produto?')) return;
  products = products.filter(p => p.id !== id);
  saveProducts();
  renderProductsTable();
  renderCategories();
  renderProducts();
  showToast('Produto excluído');
}

// ============================================
// SECTION: ADMIN CUSTOMERS
// ============================================
function registerCustomer(order) {
  let customers = JSON.parse(localStorage.getItem('dliz_customers')) || [];
  const existing = customers.find(c => c.phone === order.client.phone);
  if (existing) {
    existing.orders++;
    existing.totalSpent += order.total;
    existing.lastOrder = order.date;
    existing.name = order.client.name;
  } else {
    customers.push({
      name: order.client.name,
      phone: order.client.phone,
      orders: 1,
      totalSpent: order.total,
      lastOrder: order.date
    });
  }
  localStorage.setItem('dliz_customers', JSON.stringify(customers));
}

function getCustomers() { return JSON.parse(localStorage.getItem('dliz_customers')) || []; }

function renderCustomersList() {
  const customers = getCustomers();
  const container = $('#customersList');
  if (customers.length === 0) {
    container.innerHTML = `<div class="admin-empty-lg"><div class="empty-icon">👥</div><h4>Nenhum cliente cadastrado</h4><p>Os clientes serão cadastrados automaticamente ao fazer pedidos.</p></div>`;
    return;
  }

  customers.sort((a, b) => b.totalSpent - a.totalSpent);
  container.innerHTML = customers.map(c => {
    const initial = c.name.charAt(0).toUpperCase();
    const lastDate = new Date(c.lastOrder).toLocaleDateString('pt-BR');
    return `
      <div class="customer-card">
        <div class="customer-avatar">${initial}</div>
        <div class="customer-info">
          <div class="customer-name">${c.name}</div>
          <div class="customer-meta">📱 ${c.phone} · Último pedido: ${lastDate}</div>
        </div>
        <div class="customer-stats">
          <div style="text-align:center"><div class="customer-stat-val">${c.orders}</div><div class="customer-stat-label">Pedidos</div></div>
          <div style="text-align:center"><div class="customer-stat-val">${formatPrice(c.totalSpent)}</div><div class="customer-stat-label">Total gasto</div></div>
        </div>
      </div>
    `;
  }).join('');
}

// ============================================
// SECTION: ADMIN REPORTS
// ============================================
function renderReports() {
  const today = getToday();
  const now = new Date();

  const weekAgo = new Date(); weekAgo.setDate(now.getDate() - 7);
  const monthAgo = new Date(); monthAgo.setDate(now.getDate() - 30);

  const revenueToday = getRevenue(o => o.date.startsWith(today));
  const revenueWeek = getRevenue(o => new Date(o.date) >= weekAgo);
  const revenueMonth = getRevenue(o => new Date(o.date) >= monthAgo);

  $('#reportRevenue').innerHTML = `
    <div class="report-card"><div class="report-value">${formatPrice(revenueToday)}</div><div class="report-label">Faturamento de Hoje</div></div>
    <div class="report-card"><div class="report-value">${formatPrice(revenueWeek)}</div><div class="report-label">Faturamento da Semana</div></div>
    <div class="report-card"><div class="report-value">${formatPrice(revenueMonth)}</div><div class="report-label">Faturamento do Mês</div></div>
  `;

  renderChartRevenue();
  renderChartRanking();
}

function renderChartRevenue() {
  const ctx = document.getElementById('chartRevenue');
  if (!ctx) return;
  if (charts.revenue) charts.revenue.destroy();

  const labels = [];
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    labels.push(d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }));
    const rev = orders.filter(o => o.status !== 'Cancelado' && o.date.startsWith(key)).reduce((s, o) => s + (o.total || 0), 0);
    data.push(rev);
  }

  charts.revenue = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{ label: 'Faturamento', data, borderColor: '#8c0808', backgroundColor: 'rgba(140,8,8,0.1)', fill: true, tension: 0.4, pointBackgroundColor: '#8c0808', pointRadius: 5 }]
    },
    options: {
      responsive: true, plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { color: '#b07040', callback: v => 'R$ ' + v.toFixed(0) }, grid: { color: 'rgba(140,8,8,0.06)' } }, x: { ticks: { color: '#b07040', font: { size: 11 } }, grid: { display: false } } }
    }
  });
}

function renderChartRanking() {
  const ctx = document.getElementById('chartRanking');
  if (!ctx) return;
  if (charts.ranking) charts.ranking.destroy();

  const itemCounts = {};
  orders.filter(o => o.status !== 'Cancelado').forEach(o => {
    o.items.forEach(i => { itemCounts[i.name] = (itemCounts[i.name] || 0) + i.qty; });
  });

  const top = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  if (top.length === 0) {
    ctx.parentElement.innerHTML = '<h4>Ranking de Produtos</h4><p style="color:var(--muted);font-size:13px;text-align:center;padding:40px 0">Nenhum dado disponível</p>';
    return;
  }

  charts.ranking = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: top.map(t => t[0]),
      datasets: [{ label: 'Qtd Vendida', data: top.map(t => t[1]), backgroundColor: '#8c0808', borderRadius: 6, barThickness: 20 }]
    },
    options: {
      indexAxis: 'y',
      responsive: true, plugins: { legend: { display: false } },
      scales: { x: { beginAtZero: true, ticks: { stepSize: 1, color: '#b07040' }, grid: { color: 'rgba(140,8,8,0.06)' } }, y: { ticks: { color: '#8c0808', font: { size: 11, family: 'Fredoka' } }, grid: { display: false } } }
    }
  });
}

// ============================================
// SECTION: MODALS
// ============================================
// Close modals on overlay click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) e.target.classList.remove('open');
  if (e.target.id === 'loginOverlay') closeLogin();
});

// Escape key closes modals
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    $$('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    closeLogin();
  }
});

// ============================================
// SECTION: INIT
// ============================================
function init() {
  checkAdminAccess();
  renderCategories();
  renderProducts();
  updateCartBadge();

  // Global click delegation
  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-view]');
    if (navBtn) { e.preventDefault(); navigateTo(navBtn.dataset.view); }

    const addBtn = e.target.closest('.btn-add');
    if (addBtn) addToCart(Number(addBtn.dataset.id));

    const sidebarBtn = e.target.closest('.sidebar-btn');
    if (sidebarBtn) switchAdminSub(sidebarBtn.dataset.sub);

    const payPill = e.target.closest('.pay-pill[data-pay]');
    if (payPill) {
      cartState.payment = payPill.dataset.pay;
      $$('.pay-pill[data-pay]').forEach(p => p.classList.remove('active'));
      payPill.classList.add('active');
    }
  });

  // WhatsApp
  $('#btnWhatsApp').addEventListener('click', sendWhatsAppOrder);

  // Phone mask
  $('#clientPhone').addEventListener('input', (e) => { e.target.value = maskPhone(e.target.value); });

  // Login form
  $('#loginForm').addEventListener('submit', handleLogin);

  // Logout
  $('#btnLogout').addEventListener('click', handleLogout);

  // Product form
  $('#productForm').addEventListener('submit', handleProductSave);

  // Order search/filter
  document.addEventListener('input', (e) => {
    if (e.target.id === 'searchOrder') renderOrdersTable();
    if (e.target.id === 'searchProduct') renderProductsTable();
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'filterStatus') renderOrdersTable();
  });

 // Secret admin access: Ctrl+Shift+E
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.key === 'E') {
    e.preventDefault();
    openLogin();
  }
});

  // Hash-based admin access: #admin
  if (window.location.hash === '#admin') {
    openLogin();
  }
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#admin') openLogin();
  });

  // Responsive FAB
  window.addEventListener('resize', updateFabVisibility);
  updateFabVisibility();
}

document.addEventListener('DOMContentLoaded', init);
