
let products = [];
let cartState = { items: [], totalCantidad: 0, totalPagar: 0 };
let currentUser = JSON.parse(localStorage.getItem('politech_user') || 'null');
let authMode = 'login';

const fmtCOP = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

function getProductSVG(category, color = '#1B365D', size = 110) {
  const icons = {
    'Periféricos': `<svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
      <rect x="14" y="34" width="92" height="54" rx="10" fill="${color}" opacity="0.15" stroke="${color}" stroke-width="3"/>
      <rect x="24" y="44" width="12" height="10" rx="2" fill="${color}"/><rect x="40" y="44" width="12" height="10" rx="2" fill="${color}"/>
      <rect x="56" y="44" width="12" height="10" rx="2" fill="${color}"/><rect x="72" y="44" width="12" height="10" rx="2" fill="${color}"/>
      <rect x="34" y="72" width="52" height="8" rx="3" fill="${color}"/>
    </svg>`,
    'Audio': `<svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
      <path d="M26 66V58C26 39.2 41.2 24 60 24C78.8 24 94 39.2 94 58V66" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
      <rect x="18" y="60" width="18" height="34" rx="8" fill="${color}" opacity="0.2" stroke="${color}" stroke-width="3"/>
      <rect x="84" y="60" width="18" height="34" rx="8" fill="${color}" opacity="0.2" stroke="${color}" stroke-width="3"/>
    </svg>`,
    'Almacenamiento': `<svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
      <rect x="26" y="20" width="68" height="80" rx="10" fill="${color}" opacity="0.14" stroke="${color}" stroke-width="3"/>
      <circle cx="60" cy="52" r="18" stroke="${color}" stroke-width="3" fill="#fff"/>
      <circle cx="60" cy="52" r="5" fill="${color}"/>
      <rect x="38" y="80" width="44" height="8" rx="4" fill="${color}"/>
    </svg>`,
    'Monitores': `<svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
      <rect x="14" y="22" width="92" height="60" rx="8" fill="${color}" opacity="0.14" stroke="${color}" stroke-width="3.5"/>
      <path d="M48 82L44 98H76L72 82" stroke="${color}" stroke-width="3.5" stroke-linejoin="round"/>
      <line x1="36" y1="98" x2="84" y2="98" stroke="${color}" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
    'Accesorios': `<svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
      <rect x="22" y="36" width="76" height="48" rx="12" fill="${color}" opacity="0.14" stroke="${color}" stroke-width="3"/>
      <circle cx="42" cy="60" r="8" fill="${color}"/><circle cx="64" cy="60" r="8" fill="${color}" opacity="0.6"/>
    </svg>`
  };
  return icons[category] || icons['Accesorios'];
}

function handleImgError(imgEl, category, size) {
  const parent = imgEl.parentElement;
  if (!parent) return;
  imgEl.remove();
  const wrap = document.createElement('div');
  wrap.style.padding = '16px';
  wrap.innerHTML = getProductSVG(category, '#1B365D', size);
  parent.appendChild(wrap);
}

function switchView(view) {
  document.querySelectorAll('.view-section').forEach((s) => s.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach((b) => b.classList.remove('active'));
  document.getElementById('view-' + view).classList.add('active');
  document.getElementById('tab-' + view).classList.add('active');
}

function resetFilters() {
  document.getElementById('basicSearch').value = '';
  document.getElementById('catFilter').value = 'Todas';
  document.getElementById('minPrice').value = '';
  document.getElementById('maxPrice').value = '';
  document.getElementById('onlyInStock').checked = false;
  renderProducts();
}

async function fetchProducts() {
  const res = await fetch('/api/articulos');
  products = await res.json();
  renderProducts();
}

function renderProducts() {
  const query = document.getElementById('basicSearch').value.trim().toLowerCase();
  const cat = document.getElementById('catFilter').value;
  const minP = parseFloat(document.getElementById('minPrice').value) || 0;
  const maxP = parseFloat(document.getElementById('maxPrice').value) || Infinity;
  const onlyStock = document.getElementById('onlyInStock').checked;

  const filtered = products.filter((p) => {
    const matchName = p.nombre.toLowerCase().includes(query) || p.descripcion.toLowerCase().includes(query);
    const matchCat = cat === 'Todas' || p.categoria === cat;
    const matchPrice = p.precio >= minP && p.precio <= maxP;
    const matchStock = !onlyStock || p.stock > 0;
    return matchName && matchCat && matchPrice && matchStock;
  });

  document.getElementById('resultsCount').textContent = `Mostrando ${filtered.length} de ${products.length} artículos`;
  document.getElementById('inStockCount').textContent = products.filter((p) => p.stock > 0).length;

  const grid = document.getElementById('productGrid');
  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:48px; background:#fff; border-radius:14px; border:1px solid var(--border);">
      <h3 style="color:var(--navy); margin-bottom:8px;">No se encontraron artículos</h3>
      <p style="color:var(--muted);">Intenta ajustar los términos de búsqueda o el rango de precio.</p>
    </div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((p) => {
      const stockClass = p.stock === 0 ? 'stock-out' : p.stock <= 5 ? 'stock-low' : 'stock-ok';
      const stockLabel = p.stock === 0 ? 'Agotado (0)' : `Stock: ${p.stock}`;
      return `
        <article class="product-card">
          <div class="product-img-box" onclick="openDetailModal(${p.id})" title="Clic para ampliar detalles">
            <span class="cat-tag">${p.categoria}</span>
            <span class="stock-tag ${stockClass}">${stockLabel}</span>
            <img src="${p.imagen}" alt="${p.nombre}" loading="lazy" onerror="handleImgError(this, '${p.categoria}', 104)" />
            <span class="zoom-hint">Ampliar detalle</span>
          </div>
          <div class="product-body">
            <div class="product-title" onclick="openDetailModal(${p.id})">${p.nombre}</div>
            <p class="product-desc">${p.descripcion}</p>
            <div class="product-price">${fmtCOP(p.precio)}</div>
            <div class="buy-controls">
              <input type="number" class="qty-input" id="qty-${p.id}" value="1" min="1" max="${Math.max(1, p.stock)}" ${p.stock === 0 ? 'disabled' : ''} />
              <button class="btn ${p.stock === 0 ? 'btn-secondary' : 'btn-navy'}" ${p.stock === 0 ? 'disabled' : ''} onclick="addToCart(${p.id})">
                ${p.stock === 0 ? 'Sin Stock' : '+ Agregar'}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function openDetailModal(id) {
  const p = products.find((item) => item.id === id);
  if (!p) return;
  document.getElementById('detailTitle').textContent = p.nombre;
  document.getElementById('detailBody').innerHTML = `
    <div class="detail-grid">
      <div class="detail-visual"><img src="${p.imagen}" alt="${p.nombre}" onerror="handleImgError(this, '${p.categoria}', 150)" /></div>
      <div>
        <span style="display:inline-block; background:#EBF4FF; color:var(--navy); padding:4px 10px; border-radius:999px; font-size:12px; font-weight:700; margin-bottom:8px;">${p.categoria}</span>
        <p style="font-size:14.5px; color:var(--text); margin-bottom:10px;">${p.descripcion}</p>
        <ul class="specs-list">
          <li><strong>Código SKU:</strong><span>PT-${String(p.id).padStart(3, '0')}</span></li>
          <li><strong>Disponibilidad:</strong><span>${p.stock > 0 ? p.stock + ' unidades en inventario' : 'Agotado (Bloqueado por RN-04)'}</span></li>
          <li><strong>Precio Unitario:</strong><span style="font-size:18px; font-weight:800; color:var(--navy);">${fmtCOP(p.precio)}</span></li>
        </ul>
        <div class="buy-controls">
          <input type="number" class="qty-input" id="modal-qty-${p.id}" value="1" min="1" max="${Math.max(1, p.stock)}" ${p.stock === 0 ? 'disabled' : ''} />
          <button class="btn ${p.stock === 0 ? 'btn-secondary' : 'btn-primary'}" ${p.stock === 0 ? 'disabled' : ''} onclick="addToCart(${p.id}, true)">
            ${p.stock === 0 ? 'No Disponible (Stock 0)' : 'Agregar al Carro de Compras'}
          </button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('detailModal').classList.add('open');
}

async function fetchCart() {
  if (!currentUser) {
    cartState = { items: [], totalCantidad: 0, totalPagar: 0 };
    document.getElementById('cartCount').textContent = '0';
    return;
  }
  const res = await fetch(`/api/carrito/${currentUser.id}`);
  cartState = await res.json();
  document.getElementById('cartCount').textContent = cartState.totalCantidad || 0;
}

async function addToCart(id, fromModal = false) {
  if (!currentUser) {
    openAuthModal();
    showToast('Debes iniciar sesión o registrarte para agregar artículos al carrito.');
    return;
  }
  const p = products.find((item) => item.id === id);
  const input = document.getElementById(fromModal ? `modal-qty-${id}` : `qty-${id}`);
  const qty = parseInt(input.value, 10);

  const res = await fetch('/api/carrito/agregar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuarioId: currentUser.id, articuloId: id, cantidad: qty })
  });
  const data = await res.json();
  if (!res.ok) {
    showToast(data.error || 'No se pudo agregar al carrito.');
    return;
  }
  cartState = data;
  document.getElementById('cartCount').textContent = cartState.totalCantidad;
  showToast(`Agregado: ${qty}x ${p.nombre}`);
  if (fromModal) closeModal('detailModal');
}

async function openCartModal() {
  await fetchCart();
  renderCart();
  document.getElementById('cartModal').classList.add('open');
}

function renderCart() {
  const body = document.getElementById('cartBody');
  if (!currentUser) {
    body.innerHTML = `<div style="text-align:center; padding:32px;">
      <p style="color:var(--muted); margin-bottom:14px;">Inicia sesión para gestionar tu carro de compras.</p>
      <button class="btn btn-navy" onclick="closeModal('cartModal'); openAuthModal();">Iniciar Sesión</button>
    </div>`;
    return;
  }
  if (!cartState.items || cartState.items.length === 0) {
    body.innerHTML = `<div style="text-align:center; padding:32px;">
      <p style="color:var(--muted); margin-bottom:14px;">Tu carro de compras está vacío.</p>
      <button class="btn btn-navy" onclick="closeModal('cartModal')">Explorar Catálogo</button>
    </div>`;
    return;
  }

  const rows = cartState.items
    .map(
      (item) => `<tr>
        <td><strong>${item.nombre}</strong></td>
        <td>${fmtCOP(item.precio_unitario)}</td>
        <td>${item.cantidad}</td>
        <td><strong>${fmtCOP(item.subtotal)}</strong></td>
        <td><button class="btn btn-secondary" style="padding:5px 9px; font-size:12px;" onclick="removeCartItem(${item.id})">Quitar</button></td>
      </tr>`
    )
    .join('');

  body.innerHTML = `
    <table class="cart-table">
      <thead>
        <tr><th>Artículo</th><th>Precio Unit.</th><th>Cantidad</th><th>Subtotal</th><th>Acción</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="cart-summary">
      <div>
        <div style="font-size:12.5px; color:var(--muted);">Total de la Compra (IVA incluido)</div>
        <div class="cart-total">${fmtCOP(cartState.totalPagar)}</div>
      </div>
      <div style="display:flex; gap:10px;">
        <button class="btn btn-success" onclick="checkout()">Confirmar Pedido</button>
      </div>
    </div>
  `;
}

async function removeCartItem(detalleId) {
  const res = await fetch(`/api/carrito/item/${detalleId}?usuarioId=${currentUser.id}`, { method: 'DELETE' });
  cartState = await res.json();
  document.getElementById('cartCount').textContent = cartState.totalCantidad;
  renderCart();
}

async function checkout() {
  if (!currentUser) return;
  const res = await fetch('/api/pedidos/confirmar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuarioId: currentUser.id })
  });
  const data = await res.json();
  if (!res.ok) {
    showToast(data.error || 'Error al confirmar pedido.');
    return;
  }
  await Promise.all([fetchProducts(), fetchCart()]);
  closeModal('cartModal');
  showToast(`¡Pedido #${data.pedidoId} confirmado exitosamente para ${currentUser.nombre}!`);
}

function openAuthModal() {
  document.getElementById('authError').textContent = '';
  if (currentUser) {
    document.getElementById('authForm').style.display = 'none';
    document.querySelector('.auth-tabs').style.display = 'none';
    document.getElementById('logoutSection').style.display = 'block';
    document.getElementById('loggedUserName').textContent = `${currentUser.nombre} (${currentUser.email})`;
  } else {
    document.getElementById('authForm').style.display = 'block';
    document.querySelector('.auth-tabs').style.display = 'flex';
    document.getElementById('logoutSection').style.display = 'none';
  }
  document.getElementById('authModal').classList.add('open');
}

function setAuthMode(mode) {
  authMode = mode;
  document.getElementById('tabLogin').classList.toggle('active', mode === 'login');
  document.getElementById('tabRegister').classList.toggle('active', mode === 'register');
  document.getElementById('nameField').style.display = mode === 'register' ? 'block' : 'none';
  document.getElementById('authSubmitBtn').textContent =
    mode === 'register' ? 'Crear Cuenta e Ingresar' : 'Ingresar a PoliTech Store';
  document.getElementById('authError').textContent = '';
}

async function handleAuth(e) {
  e.preventDefault();
  const email = document.getElementById('authEmail').value.trim();
  const pass = document.getElementById('authPass').value.trim();
  const name = document.getElementById('authName').value.trim();
  const err = document.getElementById('authError');

  if (authMode === 'register') {
    const res = await fetch('/api/auth/registro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: name, email, password: pass })
    });
    const data = await res.json();
    if (!res.ok) {
      err.textContent = data.error;
      return;
    }
    currentUser = data.usuario;
    showToast(`Cuenta creada. ¡Bienvenido, ${currentUser.nombre}!`);
  } else {
    let res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass })
    });
    let data = await res.json();
    if (!res.ok && email === 'cliente@politech.co' && pass === 'poli2026') {
      const regRes = await fetch('/api/auth/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: 'Jonathan López', email, password: pass })
      });
      data = await regRes.json();
      res = regRes;
    }
    if (!res.ok) {
      err.textContent = data.error || 'Credenciales incorrectas.';
      return;
    }
    currentUser = data.usuario;
    showToast(`Sesión iniciada como ${currentUser.nombre}`);
  }

  localStorage.setItem('politech_user', JSON.stringify(currentUser));
  updateAuthUI();
  await fetchCart();
  closeModal('authModal');
}

function logout() {
  currentUser = null;
  localStorage.removeItem('politech_user');
  updateAuthUI();
  fetchCart();
  closeModal('authModal');
  showToast('Sesión cerrada correctamente.');
}

function updateAuthUI() {
  if (currentUser) {
    document.getElementById('authBtnText').textContent = `Hola, ${currentUser.nombre.split(' ')[0]}`;
    document.getElementById('userStatusBar').textContent = `Sesión activa: ${currentUser.nombre} (${currentUser.email})`;
  } else {
    document.getElementById('authBtnText').textContent = 'Iniciar Sesión / Registro';
    document.getElementById('userStatusBar').textContent =
      'Sesión: Invitado (requiere registro/inicio de sesión para finalizar compra)';
  }
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

document.querySelectorAll('.modal-overlay').forEach((ov) => {
  ov.addEventListener('click', (e) => {
    if (e.target === ov) ov.classList.remove('open');
  });
});

updateAuthUI();
fetchProducts();
fetchCart();
