/**
 * CALDAPAY — Merchant Products
 * products.js v2
 * CMLTECH © 2026
 */
'use strict';

const API     = 'http://127.0.0.1:8000/api';
const token   = localStorage.getItem('token');
const userRaw = localStorage.getItem('user');
const user    = userRaw ? JSON.parse(userRaw) : null;

// Auth headers sin Content-Type (lo maneja FormData automáticamente)
const authHeaders = () => ({
  'Accept':        'application/json',
  'Authorization': `Bearer ${token}`
});

// Headers para JSON puro
const jsonHeaders = () => ({
  'Content-Type':  'application/json',
  'Accept':        'application/json',
  'Authorization': `Bearer ${token}`
});

/* ── TOAST ────────────────────────────────────────── */
function toast(msg, type = 'info', ms = 3500) {
  const c  = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = msg;
  c.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, ms);
}

/* ── ESTADO GLOBAL ────────────────────────────────── */
let allProducts  = [];
let exchangeRate = 1;
let deleteTarget = null;

/* ── SIDEBAR: PINTAR USUARIO ──────────────────────── */
function initUser() {
  if (!user) return;
  const name    = user.merchant?.store_name || user.name || 'Comerciante';
  const initial = name.charAt(0).toUpperCase();
  document.getElementById('sidebarUserName').textContent   = name;
  document.getElementById('userAvatarInitial').textContent = initial;
}

/* ── LOGOUT ───────────────────────────────────────── */
document.getElementById('btnLogout').addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('user');
  window.location.href = '/FROND/Auth.html';
});

/* ══════════════════════════════════════════════════
   TASA DE CAMBIO
═══════════════════════════════════════════════════ */
async function loadExchangeRate() {
  try {
    const res  = await fetch(`${API}/merchant/exchange-rate`, { headers: authHeaders() });
    const data = await res.json();
    exchangeRate = parseFloat(data.rate || 1);
    document.getElementById('rateDisplay').textContent =
      `Bs.S ${exchangeRate.toLocaleString('es-VE', { minimumFractionDigits: 2 })} / $1`;
    document.getElementById('rateInput').value = exchangeRate;
  } catch {
    document.getElementById('rateDisplay').textContent = 'No disponible';
  }
}

document.getElementById('btnSaveRate').addEventListener('click', async () => {
  const val = parseFloat(document.getElementById('rateInput').value);
  if (!val || val <= 0) { toast('Ingresa una tasa válida', 'error'); return; }
  try {
    const res = await fetch(`${API}/merchant/exchange-rate`, {
      method: 'POST',
      headers: jsonHeaders(),
      body: JSON.stringify({ rate: val })
    });
    if (!res.ok) throw new Error();
    exchangeRate = val;
    document.getElementById('rateDisplay').textContent =
      `Bs.S ${val.toLocaleString('es-VE', { minimumFractionDigits: 2 })} / $1`;
    toast('Tasa actualizada correctamente', 'success');
    updateBsPreview();
  } catch {
    toast('No se pudo actualizar la tasa', 'error');
  }
});

/* ══════════════════════════════════════════════════
   CARGAR PRODUCTOS — sin parpadeo
═══════════════════════════════════════════════════ */
async function loadProducts(silent = false) {
  const grid = document.getElementById('productsGrid');

  try {
    const res  = await fetch(`${API}/merchant/products`, { headers: authHeaders() });
    const data = await res.json();
    allProducts = data.data || data || [];
    renderProducts(allProducts, silent);
  } catch {
    toast('No se pudieron cargar los productos', 'error');
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <h3>Error de conexión</h3>
        <p>Verifica que el servidor esté corriendo.</p>
      </div>`;
  }
}

/* ── RENDER GRID — con fade suave ─────────────────── */
function renderProducts(products) {
  const grid  = document.getElementById('productsGrid');
  const count = document.getElementById('productCount');

  count.textContent = `${products.length} producto${products.length !== 1 ? 's' : ''} en tu tienda`;

  if (!products.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📦</div>
        <h3>Aún no tienes productos</h3>
        <p>Agrega tu primer producto y empieza a vender en CALDAPAY.</p>
        <button class="btn-primary" onclick="openCreateModal()">+ Agregar primer producto</button>
      </div>`;
    return;
  }

  // Fade out → actualizar → fade in
  grid.style.opacity = '0';
  grid.style.transition = 'opacity .2s ease';

  setTimeout(() => {
    grid.innerHTML = products.map(p => productCard(p)).join('');
    grid.style.opacity = '1';
  }, 150);
}

function productCard(p) {
  const priceUSD = parseFloat(p.price || 0);
  const priceBs  = (priceUSD * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2 });
  const stock    = parseInt(p.stock || 0);
  const minStock = parseInt(p.min_stock || 5);
  const active   = p.is_active === 1 || p.is_active === true;

  let stockClass = 'stock-ok', stockLabel = `${stock} en stock`;
  if (stock <= 0)            { stockClass = 'stock-out'; stockLabel = 'Sin stock'; }
  else if (stock <= minStock){ stockClass = 'stock-low'; stockLabel = `Stock bajo: ${stock}`; }

  const imgHtml = p.image
    ? `<img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;" />`
    : `<span style="font-size:2.5rem;">📦</span>`;

  return `
    <div class="product-card" data-id="${p.id}">
      <div class="product-img ${p.image ? '' : 'no-img'}">${imgHtml}</div>
      <span class="product-status-badge ${active ? 'badge-active' : 'badge-inactive'}">
        ${active ? '● Activo' : '● Inactivo'}
      </span>
      <div class="product-body">
        <div class="product-category">${p.category || 'General'}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.description || 'Sin descripción'}</div>
        <div class="product-prices">
          <div class="price-block">
            <span class="price-label">Precio $</span>
            <span class="price-value">$${priceUSD.toFixed(2)}</span>
          </div>
          <div class="price-block">
            <span class="price-label">Precio Bs.S</span>
            <span class="price-value bs">Bs.S ${priceBs}</span>
          </div>
        </div>
        <div class="product-stock">
          <span class="stock-dot ${stockClass}"></span>
          <span>${stockLabel}</span>
        </div>
        <div class="product-actions">
          <button class="btn-edit"   onclick="openEditModal(${p.id})">✏️ Editar</button>
          <button class="btn-toggle" onclick="toggleProduct(${p.id}, ${active})">${active ? '⏸ Pausar' : '▶ Activar'}</button>
          <button class="btn-delete" onclick="confirmDeleteProduct(${p.id})">🗑️</button>
        </div>
      </div>
    </div>`;
}

/* ── FILTROS ──────────────────────────────────────── */
function applyFilters() {
  const search   = document.getElementById('searchInput').value.toLowerCase();
  const category = document.getElementById('filterCategory').value;
  const status   = document.getElementById('filterStatus').value;

  const filtered = allProducts.filter(p => {
    const matchSearch   = !search || p.name.toLowerCase().includes(search) || (p.category || '').toLowerCase().includes(search);
    const matchCategory = !category || p.category === category;
    const matchStatus   = !status || (status === 'active' ? p.is_active : !p.is_active);
    return matchSearch && matchCategory && matchStatus;
  });

  renderProducts(filtered);
}

document.getElementById('searchInput').addEventListener('input', applyFilters);
document.getElementById('filterCategory').addEventListener('change', applyFilters);
document.getElementById('filterStatus').addEventListener('change', applyFilters);

/* ══════════════════════════════════════════════════
   MODAL CREAR / EDITAR
═══════════════════════════════════════════════════ */
function openModal() {
  document.getElementById('productModal').classList.add('open');
}
function closeModal() {
  document.getElementById('productModal').classList.remove('open');
  document.getElementById('productForm').reset();
  document.getElementById('productId').value = '';
  document.getElementById('imgPreview').style.display = 'none';
  document.getElementById('bsPreview').textContent = 'Bs.S 0.00';
}

function openCreateModal() {
  document.getElementById('modalTitle').textContent = 'Agregar Producto';
  document.getElementById('modalSub').textContent   = 'Completa la información de tu producto.';
  openModal();
}

function openEditModal(id) {
  const p = allProducts.find(x => x.id === id);
  if (!p) return;

  document.getElementById('modalTitle').textContent    = 'Editar Producto';
  document.getElementById('modalSub').textContent      = `Editando: ${p.name}`;
  document.getElementById('productId').value           = p.id;
  document.getElementById('productName').value         = p.name || '';
  document.getElementById('productDesc').value         = p.description || '';
  document.getElementById('productCategory').value     = p.category || '';
  document.getElementById('productUnit').value         = p.unit || 'UND';
  document.getElementById('productPrice').value        = p.price || '';
  document.getElementById('productMargin').value       = p.margin || 30;
  document.getElementById('productStock').value        = p.stock || 0;
  document.getElementById('productMinStock').value     = p.min_stock || 5;

  if (p.image) {
    const preview     = document.getElementById('imgPreview');
    preview.src       = p.image;
    preview.style.display = 'block';
  }

  updateBsPreview();
  openModal();
}

document.getElementById('btnNewProduct').addEventListener('click', openCreateModal);
document.getElementById('closeProductModal').addEventListener('click', closeModal);
document.getElementById('cancelProductModal').addEventListener('click', closeModal);
document.getElementById('productModal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});

/* ── PREVIEW BS ───────────────────────────────────── */
function updateBsPreview() {
  const price  = parseFloat(document.getElementById('productPrice').value) || 0;
  const margin = parseFloat(document.getElementById('productMargin').value) || 0;
  const bs     = price * exchangeRate * (1 + margin / 100);
  document.getElementById('bsPreview').textContent =
    `Bs.S ${bs.toLocaleString('es-VE', { minimumFractionDigits: 2 })}`;
}

document.getElementById('productPrice').addEventListener('input', updateBsPreview);
document.getElementById('productMargin').addEventListener('input', updateBsPreview);

/* ── PREVIEW IMAGEN ───────────────────────────────── */
document.getElementById('productImage').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { toast('La imagen no puede superar 2MB', 'error'); return; }
  const reader = new FileReader();
  reader.onload = ev => {
    const preview     = document.getElementById('imgPreview');
    preview.src       = ev.target.result;
    preview.style.display = 'block';
  };
  reader.readAsDataURL(file);
});

/* ── GUARDAR PRODUCTO (FormData para imagen) ──────── */
document.getElementById('productForm').addEventListener('submit', async e => {
  e.preventDefault();

  const id       = document.getElementById('productId').value;
  const name     = document.getElementById('productName').value.trim();
  const category = document.getElementById('productCategory').value;
  const price    = parseFloat(document.getElementById('productPrice').value);

  if (!name)     { toast('El nombre es obligatorio', 'error'); return; }
  if (!category) { toast('Selecciona una categoría', 'error'); return; }
  if (!price)    { toast('El precio es obligatorio', 'error'); return; }

  const btn = document.getElementById('saveProductBtn');
  btn.disabled    = true;
  btn.textContent = 'Guardando...';

  // Usar FormData para poder enviar imagen
  const formData = new FormData();
  formData.append('name',        name);
  formData.append('description', document.getElementById('productDesc').value.trim());
  formData.append('category',    category);
  formData.append('unit',        document.getElementById('productUnit').value);
  formData.append('price',       price);
  formData.append('margin',      document.getElementById('productMargin').value || 0);
  formData.append('stock',       document.getElementById('productStock').value || 0);
  formData.append('min_stock',   document.getElementById('productMinStock').value || 5);

  const imageFile = document.getElementById('productImage').files[0];
  if (imageFile) formData.append('image', imageFile);

  // Laravel necesita _method=PUT para actualizar con FormData
  if (id) formData.append('_method', 'PUT');

  try {
    const url    = id ? `${API}/merchant/products/${id}` : `${API}/merchant/products`;
    const method = 'POST'; // siempre POST con FormData, _method hace el PUT

    const res  = await fetch(url, {
      method,
      headers: { 'Accept': 'application/json', 'Authorization': `Bearer ${token}` },
      body: formData
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.message || 'Error al guardar');

    toast(id ? 'Producto actualizado ✅' : 'Producto creado ✅', 'success');
    closeModal();
    await loadProducts(true); // silent = sin skeletons

  } catch (err) {
    toast(err.message || 'Error al guardar el producto', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> Guardar producto`;
  }
});

/* ══════════════════════════════════════════════════
   TOGGLE ACTIVO / INACTIVO
═══════════════════════════════════════════════════ */
async function toggleProduct(id, currentActive) {
  try {
    const res = await fetch(`${API}/merchant/products/${id}/toggle`, {
      method: 'POST', headers: authHeaders()
    });
    if (!res.ok) throw new Error();
    toast(currentActive ? 'Producto pausado' : 'Producto activado', 'info');
    await loadProducts(true);
  } catch {
    toast('No se pudo cambiar el estado', 'error');
  }
}

/* ══════════════════════════════════════════════════
   ELIMINAR PRODUCTO
═══════════════════════════════════════════════════ */
function confirmDeleteProduct(id) {
  deleteTarget = id;
  document.getElementById('confirmModal').classList.add('open');
}

document.getElementById('cancelDelete').addEventListener('click', () => {
  deleteTarget = null;
  document.getElementById('confirmModal').classList.remove('open');
});

document.getElementById('confirmDelete').addEventListener('click', async () => {
  if (!deleteTarget) return;
  document.getElementById('confirmModal').classList.remove('open');
  try {
    const res = await fetch(`${API}/merchant/products/${deleteTarget}`, {
      method: 'DELETE', headers: authHeaders()
    });
    if (!res.ok) throw new Error();
    toast('Producto eliminado', 'success');
    deleteTarget = null;
    await loadProducts(true);
  } catch {
    toast('No se pudo eliminar el producto', 'error');
  }
});

/* ══════════════════════════════════════════════════
   BOOT
═══════════════════════════════════════════════════ */
(async () => {
  initUser();
  await Promise.all([loadExchangeRate(), loadProducts()]);
})();