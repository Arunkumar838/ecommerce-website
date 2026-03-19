/* =============================================
   ShopLite — app.js
   Vanilla JS SPA: Login → Products → Detail → Cart → Checkout → Success
   No framework dependencies. Uses ES6+.
   ============================================= */

// ─── Data ────────────────────────────────────
const PRODUCTS = [
  { id: 1,  name: 'Classic Tee',       cat: 'Clothing',     price: 29,  emoji: '👕', desc: 'A timeless everyday tee made from 100% organic cotton. Breathable, soft, and stonewashed for a worn-in feel right out of the box.' },
  { id: 2,  name: 'Slim Jeans',        cat: 'Clothing',     price: 79,  emoji: '👖', desc: 'Slim-fit denim with 2% stretch fabric for all-day comfort. A clean tapered leg that works for casual or smart-casual occasions.' },
  { id: 3,  name: 'Leather Jacket',    cat: 'Clothing',     price: 199, emoji: '🧥', desc: 'Premium genuine leather jacket with a modern cut. Water-resistant finish, antique-brass zips, and a quilted satin lining.' },
  { id: 4,  name: 'Running Shoes',     cat: 'Footwear',     price: 119, emoji: '👟', desc: 'Lightweight performance running shoes with adaptive foam cushioning and a breathable mesh upper. Ready for road or trail.' },
  { id: 5,  name: 'Wireless Earbuds',  cat: 'Electronics',  price: 89,  emoji: '🎧', desc: 'True wireless earbuds with active noise cancellation, 28-hour total battery life, and IPX5 water resistance.' },
  { id: 6,  name: 'Smart Watch',       cat: 'Electronics',  price: 249, emoji: '⌚', desc: 'Feature-packed smartwatch with health tracking, GPS, sleep analysis, and a stunning AMOLED display. 7-day battery life.' },
  { id: 7,  name: 'Backpack',          cat: 'Accessories',  price: 69,  emoji: '🎒', desc: 'Versatile 25L daypack with padded 15" laptop sleeve, ergonomic shoulder straps, and multiple water-resistant pockets.' },
  { id: 8,  name: 'Sunglasses',        cat: 'Accessories',  price: 59,  emoji: '🕶️', desc: 'UV400 polarised lenses with lightweight titanium frames. Scratch-resistant coating and a protective hard case included.' },
];

const CATEGORIES = ['All', 'Clothing', 'Footwear', 'Electronics', 'Accessories'];

// ─── State ───────────────────────────────────
const state = {
  screen:          'login',   // login | products | detail | cart | checkout | success
  isLoginMode:     true,
  user:            null,
  authError:       null,
  cart:            [],        // [{ ...product, qty }]
  selectedId:      null,
  qty:             1,
  filterCat:       'All',
  searchQuery:     '',
  checkoutStep:    0,         // 0=Shipping 1=Payment 2=Review
  orderNumber:     null,
};

// ─── State Helpers ───────────────────────────
const cartCount  = ()  => state.cart.reduce((s, i) => s + i.qty, 0);
const cartTotal  = ()  => state.cart.reduce((s, i) => s + i.price * i.qty, 0);
const SHIPPING   = ()  => state.cart.length > 0 ? 9.99 : 0;
const grandTotal = ()  => cartTotal() + SHIPPING();

function addToCart(product, qty) {
  const existing = state.cart.find(i => i.id === product.id);
  if (existing) {
    existing.qty += qty;
  } else {
    state.cart.push({ ...product, qty });
  }
}

function removeFromCart(id) {
  state.cart = state.cart.filter(i => i.id !== id);
}

function filteredProducts() {
  const q = state.searchQuery.toLowerCase();
  return PRODUCTS.filter(p => {
    const catMatch  = state.filterCat === 'All' || p.cat === state.filterCat;
    const textMatch = p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q);
    return catMatch && textMatch;
  });
}

function navigate(screen, extras = {}) {
  Object.assign(state, { screen, ...extras });
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ─── Auth Handlers ───────────────────────────
function handleAuth() {
  const email = document.getElementById('f-email')?.value.trim();
  const pw    = document.getElementById('f-pw')?.value;
  const name  = document.getElementById('f-name')?.value.trim();

  if (!email || !pw) {
    state.authError = 'Please fill in all fields.'; render(); return;
  }
  if (!email.includes('@')) {
    state.authError = 'Enter a valid email address.'; render(); return;
  }
  if (pw.length < 4) {
    state.authError = 'Password must be at least 4 characters.'; render(); return;
  }

  state.authError = null;
  state.user = { email, name: name || email.split('@')[0] };
  navigate('products');
}

function handleLogout() {
  state.user = null;
  state.cart = [];
  state.authError = null;
  navigate('login');
}

function toggleAuthMode() {
  state.isLoginMode = !state.isLoginMode;
  state.authError = null;
  render();
}

// ─── Cart Handlers ───────────────────────────
function handleAddToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  addToCart(product, state.qty);
  navigate('cart');
}

function handleRemove(id) {
  removeFromCart(id);
  render();
}

function handleQtyChange(delta) {
  state.qty = Math.max(1, state.qty + delta);
  render();
}

// ─── Checkout Handlers ───────────────────────
function handleCheckoutNext() {
  state.checkoutStep = Math.min(2, state.checkoutStep + 1);
  render();
}

function handleCheckoutBack() {
  state.checkoutStep = Math.max(0, state.checkoutStep - 1);
  render();
}

function handlePlaceOrder() {
  const num = 'ORD-' + Math.floor(10000 + Math.random() * 90000);
  state.cart = [];
  state.checkoutStep = 0;
  navigate('success', { orderNumber: num });
}

// ─── HTML Builders ───────────────────────────

function buildTopbar(showCart = true) {
  const count = cartCount();
  return `
    <div class="topbar">
      <div class="logo" onclick="navigate('products')">ShopLite</div>
      <div class="topbar-right">
        ${state.user ? `<span class="user-chip">${state.user.name}</span>` : ''}
        ${showCart ? `
          <button class="btn-cart" onclick="navigate('cart')">
            Cart
            ${count > 0 ? `<span class="cart-badge">${count}</span>` : ''}
          </button>
        ` : ''}
        ${state.user ? `<button class="btn" onclick="handleLogout()">Log out</button>` : ''}
      </div>
    </div>`;
}

// ── Auth Screen ──
function buildAuth() {
  const mode    = state.isLoginMode ? 'Log in'    : 'Create account';
  const altText = state.isLoginMode ? 'Sign up'   : 'Log in';
  const altMsg  = state.isLoginMode ? "Don't have an account?" : 'Already have an account?';
  const subtitle= state.isLoginMode ? 'Welcome back. Sign in to continue.' : 'Set up your account in seconds.';

  return `
    <div class="screen active">
      ${buildTopbar(false)}
      <div class="auth-bg">
        <div class="auth-card">
          <div class="brand">ShopLite</div>
          <p class="subtitle">${subtitle}</p>

          ${state.authError ? `<div class="alert alert-error">${state.authError}</div>` : ''}

          ${!state.isLoginMode ? `
            <div class="form-group">
              <label>Full name</label>
              <input type="text" id="f-name" placeholder="Jane Doe" />
            </div>` : ''}

          <div class="form-group">
            <label>Email</label>
            <input type="email" id="f-email" placeholder="you@email.com"
              onkeydown="if(event.key==='Enter')handleAuth()" />
          </div>

          <div class="form-group">
            <label>Password</label>
            <input type="password" id="f-pw" placeholder="••••••••"
              onkeydown="if(event.key==='Enter')handleAuth()" />
          </div>

          <button class="btn btn-primary" style="width:100%;padding:11px;font-size:15px"
            onclick="handleAuth()">${mode}</button>

          <div class="auth-toggle">
            ${altMsg} <span onclick="toggleAuthMode()">${altText}</span>
          </div>
        </div>
      </div>
    </div>`;
}

// ── Product Listing ──
function buildProducts() {
  const products = filteredProducts();

  return `
    <div class="screen active">
      ${buildTopbar()}
      <div class="content">
        <div class="listing-controls">
          <div class="search-wrap">
            <span class="search-icon">⌕</span>
            <input class="search-input" type="text"
              placeholder="Search products…"
              value="${state.searchQuery}"
              oninput="state.searchQuery=this.value;render()" />
          </div>
          <div class="filter-chips">
            ${CATEGORIES.map(cat => `
              <button class="chip ${state.filterCat === cat ? 'active' : ''}"
                onclick="state.filterCat='${cat}';render()">${cat}</button>
            `).join('')}
          </div>
        </div>

        ${products.length === 0 ? `
          <div class="empty-state">
            <div class="icon">🔍</div>
            <p>No products match "<strong>${state.searchQuery}</strong>".</p>
          </div>
        ` : `
          <div class="product-grid">
            ${products.map(p => `
              <div class="product-card"
                onclick="navigate('detail',{selectedId:${p.id},qty:1})">
                <div class="product-card-img">${p.emoji}</div>
                <div class="product-card-body">
                  <div class="product-card-name">${p.name}</div>
                  <div class="product-card-cat">${p.cat}</div>
                  <div class="product-card-price">$${p.price}</div>
                </div>
              </div>`).join('')}
          </div>
        `}
      </div>
    </div>`;
}

// ── Product Detail ──
function buildDetail() {
  const p = PRODUCTS.find(x => x.id === state.selectedId);
  if (!p) { navigate('products'); return ''; }

  return `
    <div class="screen active">
      ${buildTopbar()}
      <div class="content">
        <div class="back-link" onclick="navigate('products')">← Back to products</div>
        <div class="detail-layout">
          <div class="detail-img">${p.emoji}</div>
          <div class="detail-info">
            <div class="detail-cat">${p.cat}</div>
            <h1 class="detail-name">${p.name}</h1>
            <div class="detail-price">$${p.price}</div>
            <p class="detail-desc">${p.desc}</p>

            <div class="qty-control">
              <span class="qty-label">Quantity</span>
              <div class="qty-stepper">
                <button class="qty-btn" onclick="handleQtyChange(-1)">−</button>
                <div class="qty-num">${state.qty}</div>
                <button class="qty-btn" onclick="handleQtyChange(1)">+</button>
              </div>
            </div>

            <button class="btn btn-primary"
              style="width:100%;padding:12px;font-size:15px"
              onclick="handleAddToCart(${p.id})">
              Add to cart — $${(p.price * state.qty).toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>`;
}

// ── Cart ──
function buildCart() {
  const items    = state.cart;
  const subtotal = cartTotal();
  const shipping = SHIPPING();
  const total    = grandTotal();

  if (items.length === 0) {
    return `
      <div class="screen active">
        ${buildTopbar(false)}
        <div class="content">
          <div class="empty-cart">
            <div class="icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Add some products to get started.</p>
            <button class="btn btn-primary" onclick="navigate('products')">Browse products</button>
          </div>
        </div>
      </div>`;
  }

  return `
    <div class="screen active">
      ${buildTopbar(false)}
      <div class="content">
        <h1 class="page-title">Your cart (${cartCount()})</h1>
        <div class="cart-layout">
          <div class="cart-items">
            ${items.map(i => `
              <div class="cart-item">
                <div class="cart-item-img">${i.emoji}</div>
                <div class="cart-item-details">
                  <div class="cart-item-name">${i.name}</div>
                  <div class="cart-item-meta">${i.cat} · Qty ${i.qty}</div>
                </div>
                <div class="cart-item-actions">
                  <div class="cart-item-price">$${(i.price * i.qty).toFixed(2)}</div>
                  <button class="remove-btn" onclick="handleRemove(${i.id})" title="Remove">✕</button>
                </div>
              </div>`).join('')}
            <div style="margin-top:16px">
              <button class="btn" onclick="navigate('products')">← Continue shopping</button>
            </div>
          </div>

          <div class="cart-summary-card">
            <h3>Order summary</h3>
            <div class="summary-line"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
            <div class="summary-line"><span>Shipping</span><span>$${shipping.toFixed(2)}</span></div>
            <div class="summary-divider"></div>
            <div class="summary-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
            <button class="btn btn-primary checkout-cta"
              onclick="navigate('checkout',{checkoutStep:0})">
              Proceed to checkout
            </button>
          </div>
        </div>
      </div>
    </div>`;
}

// ── Checkout ──
const STEPS = ['Shipping', 'Payment', 'Review'];

function buildCheckoutSteps() {
  return `
    <div class="checkout-steps">
      ${STEPS.map((s, i) => {
        const cls = i < state.checkoutStep ? 'done' : i === state.checkoutStep ? 'active' : '';
        const dot = i < state.checkoutStep ? '✓' : i + 1;
        return `
          ${i > 0 ? '<div class="step-sep"></div>' : ''}
          <div class="step-item ${cls}">
            <div class="step-dot">${dot}</div>
            <span>${s}</span>
          </div>`;
      }).join('')}
    </div>`;
}

function buildCheckoutPanel() {
  const step = state.checkoutStep;

  if (step === 0) return `
    <div class="checkout-panel">
      <h3>Shipping address</h3>
      <div class="form-group"><label>Full name</label><input type="text" placeholder="Jane Doe" /></div>
      <div class="form-group"><label>Address</label><input type="text" placeholder="123 Main Street" /></div>
      <div class="input-row">
        <div class="form-group"><label>City</label><input type="text" placeholder="Mumbai" /></div>
        <div class="form-group"><label>Postal code</label><input type="text" placeholder="400001" /></div>
      </div>
      <div class="form-group"><label>Country</label><input type="text" placeholder="India" /></div>
      <div class="checkout-actions">
        <button class="btn" onclick="navigate('cart')">Back to cart</button>
        <button class="btn btn-primary" onclick="handleCheckoutNext()">Continue to payment</button>
      </div>
    </div>`;

  if (step === 1) return `
    <div class="checkout-panel">
      <h3>Payment details</h3>
      <div class="form-group"><label>Card number</label><input type="text" placeholder="4242 4242 4242 4242" /></div>
      <div class="input-row">
        <div class="form-group"><label>Expiry</label><input type="text" placeholder="MM / YY" /></div>
        <div class="form-group"><label>CVV</label><input type="text" placeholder="123" /></div>
      </div>
      <div class="form-group"><label>Name on card</label><input type="text" placeholder="Jane Doe" /></div>
      <div class="checkout-actions">
        <button class="btn" onclick="handleCheckoutBack()">Back</button>
        <button class="btn btn-primary" onclick="handleCheckoutNext()">Review order</button>
      </div>
    </div>`;

  // step === 2: Review
  return `
    <div class="checkout-panel">
      <h3>Review your order</h3>
      ${state.cart.map(i => `
        <div class="review-item">
          <span>${i.name} × ${i.qty}</span>
          <span style="font-weight:500">$${(i.price * i.qty).toFixed(2)}</span>
        </div>`).join('')}
      <div class="review-item" style="border-top:2px solid var(--clr-border-md);margin-top:4px">
        <span style="font-weight:500">Total</span>
        <span style="font-weight:500;color:var(--clr-accent)">$${grandTotal().toFixed(2)}</span>
      </div>
      <div class="checkout-actions">
        <button class="btn" onclick="handleCheckoutBack()">Back</button>
        <button class="btn btn-primary" style="padding:11px 24px;font-size:15px"
          onclick="handlePlaceOrder()">Place order</button>
      </div>
    </div>`;
}

function buildCheckout() {
  return `
    <div class="screen active">
      ${buildTopbar(false)}
      <div class="content">
        <h1 class="page-title">Checkout</h1>
        ${buildCheckoutSteps()}
        <div class="checkout-layout">
          ${buildCheckoutPanel()}
          <div class="order-summary-card">
            <h3>Order summary</h3>
            ${state.cart.map(i => `
              <div class="order-line-item">
                <div class="order-line-img">${i.emoji}</div>
                <div class="order-line-name">${i.name}<br>
                  <span style="color:var(--clr-text-muted);font-size:12px">Qty ${i.qty}</span>
                </div>
                <div class="order-line-price">$${(i.price * i.qty).toFixed(2)}</div>
              </div>`).join('')}
            <div class="summary-divider"></div>
            <div class="summary-line"><span>Subtotal</span><span>$${cartTotal().toFixed(2)}</span></div>
            <div class="summary-line"><span>Shipping</span><span>$${SHIPPING().toFixed(2)}</span></div>
            <div class="summary-divider"></div>
            <div class="summary-total"><span>Total</span><span>$${grandTotal().toFixed(2)}</span></div>
          </div>
        </div>
      </div>
    </div>`;
}

// ── Success ──
function buildSuccess() {
  return `
    <div class="screen active">
      ${buildTopbar(false)}
      <div class="success-screen">
        <div class="success-card">
          <div class="success-icon-wrap">✓</div>
          <h2>Order placed!</h2>
          <div class="order-ref">${state.orderNumber}</div>
          <p>Thanks for shopping with ShopLite. Your order has been confirmed and will be delivered within 3–5 business days.</p>
          <button class="btn btn-primary" style="padding:11px 28px;font-size:15px"
            onclick="navigate('products')">Continue shopping</button>
        </div>
      </div>
    </div>`;
}

// ─── Main Render ─────────────────────────────
function render() {
  const root = document.getElementById('root');
  if (!root) return;

  switch (state.screen) {
    case 'login':    root.innerHTML = buildAuth();     break;
    case 'products': root.innerHTML = buildProducts(); break;
    case 'detail':   root.innerHTML = buildDetail();   break;
    case 'cart':     root.innerHTML = buildCart();     break;
    case 'checkout': root.innerHTML = buildCheckout(); break;
    case 'success':  root.innerHTML = buildSuccess();  break;
    default:         root.innerHTML = buildAuth();
  }
}

// ─── Boot ────────────────────────────────────
document.addEventListener('DOMContentLoaded', render);
