/**
 * CALDAPAY — Perfil de Tienda
 * store-profile.js v1
 * CMLTECH © 2026
 */
'use strict';

const API   = 'http://127.0.0.1:8000/api';
const token = localStorage.getItem('token');
let user    = JSON.parse(localStorage.getItem('user') || 'null');

const authHeaders = () => ({ 'Accept': 'application/json', 'Authorization': `Bearer ${token}` });

let selectedLogoFile   = null;
let selectedCoverFile  = null;

function toast(msg, type = 'info', ms = 3500) {
  const c  = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = msg;
  c.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, ms);
}

function initSidebarUser() {
  if (!user) return;
  const name = user.merchant?.store_name || user.name || 'Comerciante';
  document.getElementById('sidebarUserName').textContent = name;
  document.getElementById('userAvatarInitial').textContent = name.charAt(0).toUpperCase();
}

document.getElementById('btnLogout').addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('user');
  window.location.href = '/FROND/Auth.html';
});

/* ── CARGAR PERFIL ────────────────────────────────── */
async function loadProfile() {
  try {
    const res  = await fetch(`${API}/merchant/profile`, { headers: authHeaders() });
    if (!res.ok) throw new Error();
    const m = await res.json();

    document.getElementById('storeName').value     = m.store_name || '';
    document.getElementById('storeDesc').value      = m.description || '';
    document.getElementById('storeCategory').value  = m.category || '';
    document.getElementById('storeCity').value      = m.city || '';
    document.getElementById('storePhone').value     = m.phone || '';
    document.getElementById('coverStoreName').textContent = m.store_name || 'Mi Tienda';

    if (m.logo_url) {
      const img = document.getElementById('logoImg');
      img.src = m.logo_url;
      img.style.display = 'block';
      document.getElementById('logoPlaceholder').style.display = 'none';
    }
    if (m.banner_url) {
      const img = document.getElementById('coverImg');
      img.src = m.banner_url;
      img.style.display = 'block';
      document.getElementById('coverPlaceholder').style.display = 'none';
    }
  } catch {
    toast('No se pudo cargar el perfil de la tienda', 'error');
  }
}

/* ── PREVIEWS DE IMÁGENES ─────────────────────────── */
document.getElementById('logoInput').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { toast('El logo no puede superar 2MB', 'error'); return; }
  selectedLogoFile = file;
  const reader = new FileReader();
  reader.onload = ev => {
    const img = document.getElementById('logoImg');
    img.src = ev.target.result;
    img.style.display = 'block';
    document.getElementById('logoPlaceholder').style.display = 'none';
  };
  reader.readAsDataURL(file);
});

document.getElementById('coverInput').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 4 * 1024 * 1024) { toast('La portada no puede superar 4MB', 'error'); return; }
  selectedCoverFile = file;
  const reader = new FileReader();
  reader.onload = ev => {
    const img = document.getElementById('coverImg');
    img.src = ev.target.result;
    img.style.display = 'block';
    document.getElementById('coverPlaceholder').style.display = 'none';
  };
  reader.readAsDataURL(file);
});

/* ── GUARDAR ──────────────────────────────────────── */
document.getElementById('storeForm').addEventListener('submit', async e => {
  e.preventDefault();

  const storeName = document.getElementById('storeName').value.trim();
  if (!storeName) { toast('El nombre de la tienda es obligatorio', 'error'); return; }

  const btn = document.getElementById('saveBtn');
  btn.disabled = true;
  btn.textContent = 'Guardando...';

  const formData = new FormData();
  formData.append('store_name',  storeName);
  formData.append('description', document.getElementById('storeDesc').value.trim());
  formData.append('category',    document.getElementById('storeCategory').value);
  formData.append('city',        document.getElementById('storeCity').value.trim());
  formData.append('phone',       document.getElementById('storePhone').value.trim());
  formData.append('_method',     'PUT');

  if (selectedLogoFile)  formData.append('logo', selectedLogoFile);
  if (selectedCoverFile) formData.append('banner', selectedCoverFile);

  try {
    const res = await fetch(`${API}/merchant/profile`, {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Authorization': `Bearer ${token}` },
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al guardar');

    // Sincroniza el nombre de la tienda en localStorage para que el resto del sistema lo refleje
    if (user) {
      user.merchant = { ...(user.merchant || {}), ...data.merchant };
      localStorage.setItem('user', JSON.stringify(user));
    }

    document.getElementById('coverStoreName').textContent = data.merchant.store_name;
    initSidebarUser();
    toast('Perfil de tienda actualizado ✅', 'success');
  } catch (err) {
    toast(err.message || 'No se pudo guardar el perfil', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> Guardar cambios`;
  }
});

/* ── BOOT ─────────────────────────────────────────── */
(async () => {
  initSidebarUser();
  await loadProfile();
})();