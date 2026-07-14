/**
 * CALDAPAY Merchant Dashboard — dashboard.js v6
 * CMLTECH © 2026
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

  const userRaw = localStorage.getItem('user');
  let user = null;
  if (userRaw) {
    try { user = JSON.parse(userRaw); } catch (e) {}
  }

  const storeName = user?.merchant?.store_name || user?.name || 'Comerciante';
  const firstName = storeName.split(' ')[0];
  const initial   = firstName.charAt(0).toUpperCase();

  const welcomeNameEl = document.getElementById('welcomeName');
  if (welcomeNameEl) welcomeNameEl.textContent = firstName;

  const sidebarNameEl = document.getElementById('sidebarUserName');
  if (sidebarNameEl) sidebarNameEl.textContent = storeName;

  const avatarEl = document.getElementById('userAvatarInitial');
  if (avatarEl) avatarEl.textContent = initial;

  const dateEl = document.getElementById('welcomeDate');
  if (dateEl) {
    const hoy = new Date().toLocaleDateString('es-VE', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    dateEl.textContent = hoy.charAt(0).toUpperCase() + hoy.slice(1);
  }

  const uid        = user?.id || user?.email || 'u';
  const bannerKey  = `cp_ob_${uid}`;
  const bannerEl   = document.getElementById('onboardingBanner');
  const dismissBtn = document.getElementById('dismissBanner');

  if (localStorage.getItem(bannerKey) === '1' && bannerEl) {
    bannerEl.style.display = 'none';
  }
  dismissBtn?.addEventListener('click', () => {
    if (bannerEl) bannerEl.style.display = 'none';
    localStorage.setItem(bannerKey, '1');
  });

  const logoutBtn = document.getElementById('btnLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('user');
      window.location.href = '/FROND/Auth.html';
    });
  }

});