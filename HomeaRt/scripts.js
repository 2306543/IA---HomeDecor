/* scripts.js
   IA#2 - JS: Handles products, cart, form validation, events, DOM updates
   Author: [YOUR_FULL_NAME], ID: [YOUR_ID_NUMBER]
*/

/* ---------- images blew---------- */
const PRODUCTS = [
  {
    id: 'p1',
    title: 'Flower Swing-seat',
    price: 4500.00,
    img: '../Assets/kk.jpg',
    desc: 'Pink flower theme swing seat, 120x60cm. Adds color to outdoor.'
  },
  {
    id: 'p2',
    title: 'Chinese Ceramic Vase',
    price: 3200.50,
    img: '../Assets/v.jpg',
    desc: 'Matte finish ceramic vase — perfect for single-stem blooms.'
  },
  {
    id: 'p3',
    title: 'Nordic Rocking Chair',
    price: 1080.00,
    img: '../Assets/kkk.jpg',
    desc: 'Great for relaxing. Accent color: mustard.'
  },
  {
    id: 'p4',
    title: 'Night Light',
    price: 1200.00,
    img: '../Assets/y.jpg',
    desc: 'Cute fantasy light.'
  },
  {
    id: 'p5',
    title: 'Decor Sword',
    price: 1459.00,
    img: '../Assets/pp.jpg',
    desc: 'Real Japansese Tachi:.'
  },
  {
    id: 'p6',
    title: 'Cozy Pillow Deluxe',
    price: 700.00,
    img: '../Assets/o.jpg',
    desc: 'Soft deluxe pillow.'
  },
  {
    id: 'p7',
    title: 'Center table',
    price: 1800.00,
    img: '../Assets/t.jpg',
    desc: 'mordern leaf inpire Cafe table .'
  },
  {
    id: 'p8',
    title: 'Soft Lady',
    price: 70080.00,
    img: '../Assets/china.jpeg',
    desc: 'China set with 50 .'
  },
  {
    id: 'p9',
    title: 'Book-draws',
    price: 1580.00,
    img: '../Assets/c.jpg',
    desc: 'Cozy  book like clothes container .'
  },
  {
    id: 'p10',
    title: 'S-light ',
    price: 4508,
    img: '../Assets/ll.jpg',
    desc: 'cloudy night light .'
  },
   {
    id: 'p11',
    title: 'Marble Coffee Table',
    price: 18.00,
    img: '../Assets/i.jpg',
    desc: 'fancy coffee table .'
  },
  {
    id: 'p12',
    title: 'The Calm',
    price: 18.00,
    img: '../Assets/p.jpg',
    desc: 'Feelable paaainting by Natalya '
  }
];

/* ---------- Utility functions ---------- */
function $(sel){ return document.querySelector(sel) }
function $all(sel){ return Array.from(document.querySelectorAll(sel)) }

/* ---------- CART logic: stored in localStorage ---------- */
const CART_KEY = 'hd_cart_v1';
function getCart(){ return JSON.parse(localStorage.getItem(CART_KEY) || '[]') }
function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)) }

/* Add product to cart */
function addToCart(productId, qty=1){
  const prod = PRODUCTS.find(p => p.id === productId);
  if(!prod) return;
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  if(item) item.qty += qty;
  else cart.push({ id: productId, qty: qty, price: prod.price, title: prod.title });
  saveCart(cart);
  showToast(`${prod.title} added to cart`);
  updateCartCount();
}

/* Remove item from cart */
function removeFromCart(productId){
  let cart = getCart();
  cart = cart.filter(i => i.id !== productId);
  saveCart(cart);
  renderCartPage(); // re-render if on cart page
  updateCartCount();
}


function updateQty(productId, newQty){
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  if(!item) return;
  item.qty = newQty;
  if(item.qty <=0) removeFromCart(productId);
  else saveCart(cart);
  renderCartPage();
  updateCartCount();
}

/*  to Get cart totals */
function getCartTotals(){
  const cart = getCart();
  const subtotal = cart.reduce((s,i) => s + i.qty * i.price, 0);
  const discount = subtotal >= 100 ? subtotal * 0.05 : 0; // 5% discount if subtotal >= 100
  const tax = (subtotal - discount) * 0.12; // 12% tax
  const total = subtotal - discount + tax;
  return { subtotal, discount, tax, total };
}

/* should update cartcount */
function updateCartCount(){
  const countEl = document.getElementById('cart-count');
  if(!countEl) return;
  const cart = getCart();
  const count = cart.reduce((s,i)=> s + i.qty, 0);
  countEl.textContent = count;
}


function showToast(msg){
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.position = 'fixed';
  t.style.right = '16px';
  t.style.bottom = '16px';
  t.style.background = 'var(--primary)';
  t.style.color = 'white';
  t.style.padding = '0.6rem 1rem';
  t.style.borderRadius = '10px';
  t.style.boxShadow = '0 6px 16px rgba(11,103,164,0.2)';
  t.style.zIndex = 9999;
  document.body.appendChild(t);
  setTimeout(()=> t.remove(), 2000);
}

/* ---------- Render product listing on products.html ---------- */
function renderProducts(){
  const grid = document.getElementById('products-grid');
  if(!grid) return;
  grid.innerHTML = '';
  PRODUCTS.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p style="color:var(--muted)">${p.desc}</p>
      <div style="display:flex; gap:0.5rem; align-items:center; margin-top:0.6rem">
        <strong>$${p.price.toFixed(2)}</strong>
        <button class="btn" data-add="${p.id}">Add to cart</button>
        <a class="btn secondary" href="product.html?id=${p.id}">Details</a>
      </div>
    `;
    grid.appendChild(card);
  });

  
  grid.addEventListener('click', e => {
    const btn = e.target.closest('[data-add]');
    if(!btn) return;
    addToCart(btn.dataset.add, 1);
  });
}

/* ---------- Render single product on product.html - something wrong  in here i think ---------- */
function renderProductPage(){
  const el = document.getElementById('product-detail');
  if(!el) return;
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const p = PRODUCTS.find(x => x.id === id) || PRODUCTS[0];
  el.innerHTML = `
    <div class="card" style="display:flex; gap:1rem; align-items:flex-start">
      <img src="${p.img}" alt="${p.title}" style="width:280px; height:280px;">
      <div>
        <h2>${p.title}</h2>
        <p style="color:var(--muted)">${p.desc}</p>
        <h3>$${p.price.toFixed(2)}</h3>
        <div style="margin-top:1rem">
          <label>Quantity</label>
          <input id="pd-qty" type="number" min="1" value="1" style="width:80px; display:inline-block; margin-right:0.6rem">
          <button id="pd-add" class="btn">Add to cart</button>
        </div>
      </div>
    </div>
  `;
  $('#pd-add').addEventListener('click', () => {
    const qty = parseInt($('#pd-qty').value) || 1;
    addToCart(p.id, qty);
  });
}

/* ---------- Cart page rendering ---------- */
function renderCartPage(){
  const tbody = document.getElementById('cart-items');
  if(!tbody) return;
  const cart = getCart();
  tbody.innerHTML = '';
  cart.forEach(item => {
    const prod = PRODUCTS.find(p => p.id === item.id) || {};
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${prod.title || item.id}</td>
      <td>$${item.price.toFixed(2)}</td>
      <td>
        <input class="qty" data-id="${item.id}" type="number" min="1" value="${item.qty}" style="width:70px">
      </td>
      <td>$${(item.price * item.qty).toFixed(2)}</td>
      <td><button class="btn secondary remove" data-id="${item.id}">Remove</button></td>
    `;
    tbody.appendChild(tr);
  });

  $all('.qty').forEach(i => i.addEventListener('change', e => {
    const id = e.target.dataset.id;
    const val = parseInt(e.target.value) || 1;
    updateQty(id, val);
  }));
  $all('.remove').forEach(b => b.addEventListener('click', e => {
    removeFromCart(e.target.dataset.id);
  }));

  const totals = getCartTotals();
  $('#subtotal').textContent = `$${totals.subtotal.toFixed(2)}`;
  $('#discount').textContent = `$${totals.discount.toFixed(2)}`;
  $('#tax').textContent = `$${totals.tax.toFixed(2)}`;
  $('#total').textContent = `$${totals.total.toFixed(2)}`;
}

/* ---------- Checkout handling ---------- */
function handleCheckout(){
  const form = document.getElementById('checkout-form');
  if(!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('input[name="ship_name"]').value.trim();
    const address = form.querySelector('textarea[name="ship_address"]').value.trim();
    if(!name || !address){
      showToast('Please provide name and address');
      return;
    }
    const totals = getCartTotals();
    const payment = parseFloat(form.querySelector('input[name="amount"]').value) || 0;
    if(payment < totals.total){
      showToast('Payment amount is less than total');
      return;
    }
    localStorage.removeItem(CART_KEY);
    updateCartCount();
    showToast('Order confirmed! Thank you for your purchase.');
    setTimeout(()=> location.href = 'index.html', 1200);
  });

  const clearBtn = document.getElementById('clear-cart');
  if(clearBtn) clearBtn.addEventListener('click', () => {
    localStorage.removeItem(CART_KEY);
    updateCartCount();
    renderCartPage();
    showToast('Cart cleared');
  });
}

/* ---------- validation ---------- */
function attachAuthValidation(){
  const loginForm = document.getElementById('login-form');
  if(loginForm){
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const user = loginForm.querySelector('input[name="username"]').value.trim();
      const pass = loginForm.querySelector('input[name="password"]').value.trim();
      if(!user || !pass){
        showToast('Please enter username and password');
        return;
      }
      showToast('Login successful');
      setTimeout(()=> location.href='index.html', 800);
    });
  }

  const regForm = document.getElementById('register-form');
  if(regForm){
    regForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = regForm.querySelector('input[name="fullname"]').value.trim();
      const email = regForm.querySelector('input[name="email"]').value.trim();
      const username = regForm.querySelector('input[name="username"]').value.trim();
      const password = regForm.querySelector('input[name="password"]').value;
      if(!name || !email || !username || password.length < 6){
        showToast('Please complete all fields; password >= 6 chars');
        return;
      }
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if(!re.test(email)){
        showToast('Enter a valid email');
        return;
      }
      showToast('Registration successful — please login');
      setTimeout(()=> location.href='login.html', 900);
    });
  }
}

/* ---------- Init function ---------- */
function init(){
  updateCartCount();
  renderProducts();
  renderProductPage();
  renderCartPage();
  handleCheckout();
  attachAuthValidation();
}

/* ---------- Run init on DOM ready ---------- */
document.addEventListener('DOMContentLoaded', init);
