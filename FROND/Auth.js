/**
 * CALDAPAY Auth Page — auth.js v4 Integrado Full (Registro + Login Real)
 * CMLTECH © 2026
 */
'use strict';

/* ============================================
   ROUTER DE VISTAS
   ============================================ */
const AuthRouter = (() => {
  let current = 'select';

  const goTo = (viewName) => {
    if (viewName === current) return;
    const fromEl = document.getElementById(`view-${current}`);
    const toEl   = document.getElementById(`view-${viewName}`);
    if (!toEl) return;

    if (fromEl) {
      fromEl.classList.remove('active');
      fromEl.classList.remove('view-leaving');
    }
    toEl.classList.add('active');
    current = viewName;

    const heading = toEl.querySelector('h1');
    if (heading) heading.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
  };

  const init = () => {
    document.querySelectorAll('[data-goto]').forEach(el => {
      el.addEventListener('click', () => goTo(el.dataset.goto));
    });
    if (window.location.hash === '#crear') {
      goTo('role');
      history.replaceState(null, '', window.location.pathname);
    }
  };

  return { init, goTo };
})();


/* ============================================
   TOGGLE VISIBILIDAD CONTRASEÑA
   ============================================ */
const PasswordToggle = (() => {
  const init = () => {
    document.querySelectorAll('.input-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.toggleFor);
        if (!input) return;
        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        btn.classList.toggle('is-active', isHidden);
      });
    });
  };
  return { init };
})();


/* ============================================
   TOASTS
   ============================================ */
const Toast = (() => {
  const container = document.getElementById('toastContainer');

  const show = (message, type = 'info', duration = 3500) => {
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, duration);
  };

  return { show };
})();


/* ============================================
   VALIDADORES
   ============================================ */
const Validators = {
  required:  (v) => v.trim().length > 0,
  email:     (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  minLength: (v, n) => v.trim().length >= n,
  phone:     (v) => /^[0-9+\s-]{7,15}$/.test(v.trim()),
  matches:   (v, o) => v === o,
};

const FieldMessages = {
  required:          'Este campo es obligatorio.',
  email:             'Ingresa un correo electrónico válido.',
  phone:             'Ingresa un número de teléfono válido.',
  minLengthPassword: 'La contraseña debe tener al menos 8 caracteres.',
  minLengthLogin:    'La contraseña debe tener al menos 6 caracteres.',
  matches:           'Las contraseñas no coinciden.',
  terms:             'Debes aceptar los términos y condiciones.',
  select:            'Selecciona una opción.',
};

function setFieldError(fieldId, message) {
  const errorEl = document.querySelector(`[data-error-for="${fieldId}"]`);
  const inputEl = document.getElementById(fieldId);
  const wrapEl  = inputEl?.closest('.form-field');
  if (errorEl) {
    errorEl.textContent = message || '';
    errorEl.classList.toggle('show', Boolean(message));
  }
  if (wrapEl) {
    wrapEl.classList.toggle('is-invalid', Boolean(message));
    wrapEl.classList.toggle('is-valid', !message && inputEl?.value.trim());
  }
}

function setCheckboxError(fieldId, message) {
  const errorEl = document.querySelector(`[data-error-for="${fieldId}"]`);
  if (errorEl) {
    errorEl.textContent = message || '';
    errorEl.classList.toggle('show', Boolean(message));
  }
}


/* ============================================
   INDICADOR FUERZA DE CONTRASEÑA
   ============================================ */
const PasswordStrength = (() => {
  const calc = (v) => {
    let s = 0;
    if (v.length >= 8) s++;
    if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++;
    if (/\d/.test(v)) s++;
    if (/[^A-Za-z0-9]/.test(v)) s++;
    return Math.min(s, 4);
  };

  const bind = (inputId, indicatorId) => {
    const input     = document.getElementById(inputId);
    const indicator = document.getElementById(indicatorId);
    if (!input || !indicator) return;
    input.addEventListener('input', () => {
      indicator.dataset.strength = input.value ? String(calc(input.value)) : '0';
    });
  };

  const init = () => {
    bind('clientPassword',   'clientPasswordStrength');
    bind('merchantPassword', 'merchantPasswordStrength');
    bind('riderPassword',    'riderPasswordStrength');
  };
  return { init };
})();


/* ============================================
   LOADING STATE EN BOTONES
   ============================================ */
function setButtonLoading(button, isLoading) {
  if (!button) return;
  button.classList.toggle('is-loading', isLoading);
  button.disabled = isLoading;
}


/* ============================================
   PREFIJO DE RUTAS FRONTEND
   Cambia '/FROND' si renombras tu carpeta
   ============================================ */
// AHORA — detecta la carpeta automáticamente
const BASE = '/FROND';


/* ============================================
   FUNCION AUXILIAR PARA ENVIAR REGISTROS
   ============================================ */
async function sendAuthRequest(payload) {
  try {
    const response = await fetch('http://127.0.0.1:8000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      if (data.errors && data.errors.email) {
        throw new Error(data.errors.email[0]);
      }
      throw new Error(data.message || 'Error interno en el servidor.');
    }

    return data;
  } catch (error) {
    throw error;
  }
}

/* ============================================
   HELPER: REDIRIGIR POR ROL
   ============================================ */
function redirectByRole(rol) {
  if (rol === 'merchant')     window.location.href = BASE + '/merchant/dashboard.html';
  else if (rol === 'rider')   window.location.href = BASE + '/rider/dashboard.html';
  else if (rol === 'admin')   window.location.href = BASE + '/admin/dashboard.html';
  else                        window.location.href = BASE + '/client/dashboard.html';
}


/* ============================================
   FORMULARIO: INICIAR SESIÓN
   ============================================ */
const LoginForm = (() => {
  const form      = document.getElementById('formLogin');
  const submitBtn = document.getElementById('loginSubmitBtn');

  const validate = () => {
    let valid = true;
    const email    = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (!Validators.required(email))        { setFieldError('loginEmail', FieldMessages.required); valid = false; }
    else if (!Validators.email(email))      { setFieldError('loginEmail', FieldMessages.email);    valid = false; }
    else                                      setFieldError('loginEmail', '');

    if (!Validators.required(password))          { setFieldError('loginPassword', FieldMessages.required);       valid = false; }
    else if (!Validators.minLength(password, 6)) { setFieldError('loginPassword', FieldMessages.minLengthLogin); valid = false; }
    else                                           setFieldError('loginPassword', '');

    return valid;
  };

  const init = () => {
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate()) return;
      setButtonLoading(submitBtn, true);

      const email    = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;

      try {
        const response = await fetch('http://127.0.0.1:8000/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Credenciales incorrectas.');
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('role',  data.user.role);
        localStorage.setItem('user',  JSON.stringify(data.user));

        setButtonLoading(submitBtn, false);
        Toast.show(`¡Bienvenido, ${data.user.name}!`, 'success');

        window.location.replace('/FROND/merchant/dashboard.html');

      } catch (error) {
        setButtonLoading(submitBtn, false);
        Toast.show(error.message, 'error');
      }
    });
  };

  return { init };
})();


/* ============================================
   FORMULARIO: REGISTRO CLIENTE
   ============================================ */
const RegisterClientForm = (() => {
  const form      = document.getElementById('formRegisterClient');
  const submitBtn = document.getElementById('clientSubmitBtn');

  const validate = () => {
    let valid = true;
    const get = (id) => document.getElementById(id).value;

    if (!Validators.required(get('clientFirstName'))) { setFieldError('clientFirstName', FieldMessages.required); valid = false; }
    else setFieldError('clientFirstName', '');

    if (!Validators.required(get('clientLastName'))) { setFieldError('clientLastName', FieldMessages.required); valid = false; }
    else setFieldError('clientLastName', '');

    const email = get('clientEmail');
    if (!Validators.required(email))   { setFieldError('clientEmail', FieldMessages.required); valid = false; }
    else if (!Validators.email(email)) { setFieldError('clientEmail', FieldMessages.email);    valid = false; }
    else setFieldError('clientEmail', '');

    const phone = get('clientPhone');
    if (!Validators.required(phone))   { setFieldError('clientPhone', FieldMessages.required); valid = false; }
    else if (!Validators.phone(phone)) { setFieldError('clientPhone', FieldMessages.phone);    valid = false; }
    else setFieldError('clientPhone', '');

    const pass = get('clientPassword');
    const conf = get('clientPasswordConfirm');
    if (!Validators.required(pass))          { setFieldError('clientPassword', FieldMessages.required);          valid = false; }
    else if (!Validators.minLength(pass, 8)) { setFieldError('clientPassword', FieldMessages.minLengthPassword); valid = false; }
    else setFieldError('clientPassword', '');

    if (!Validators.required(conf))           { setFieldError('clientPasswordConfirm', FieldMessages.required); valid = false; }
    else if (!Validators.matches(pass, conf)) { setFieldError('clientPasswordConfirm', FieldMessages.matches);  valid = false; }
    else setFieldError('clientPasswordConfirm', '');

    if (!document.getElementById('clientTerms').checked) { setCheckboxError('clientTerms', FieldMessages.terms); valid = false; }
    else setCheckboxError('clientTerms', '');

    return valid;
  };

  const init = () => {
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate()) return;
      setButtonLoading(submitBtn, true);

      const get = (id) => document.getElementById(id).value.trim();

      const payload = {
        role: 'client',
        name: `${get('clientFirstName')} ${get('clientLastName')}`,
        email: get('clientEmail'),
        phone: get('clientPhone'),
        password: get('clientPassword'),
        password_confirmation: get('clientPasswordConfirm')
      };

      try {
        const data = await sendAuthRequest(payload);
        localStorage.setItem('token', data.token);
        localStorage.setItem('role',  data.user.role);
        localStorage.setItem('user',  JSON.stringify(data.user));
        setButtonLoading(submitBtn, false);
        Toast.show(data.message || '¡Cuenta de cliente creada con éxito!', 'success');
        form.reset();
        document.querySelectorAll('#view-register-client .form-field').forEach(f => f.classList.remove('is-valid','is-invalid'));
        document.getElementById('clientPasswordStrength')?.removeAttribute('data-strength');
        setTimeout(() => redirectByRole('client'), 1500);
      } catch (error) {
        setButtonLoading(submitBtn, false);
        Toast.show(error.message, 'error');
      }
    });
  };

  return { init };
})();


/* ============================================
   FORMULARIO: REGISTRO COMERCIANTE
   ============================================ */
const RegisterMerchantForm = (() => {
  const form      = document.getElementById('formRegisterMerchant');
  const submitBtn = document.getElementById('merchantSubmitBtn');

  const validate = () => {
    let valid = true;
    const get = (id) => document.getElementById(id).value;

    if (!Validators.required(get('merchantOwnerName'))) { setFieldError('merchantOwnerName', FieldMessages.required); valid = false; }
    else setFieldError('merchantOwnerName', '');

    if (!Validators.required(get('merchantStoreName'))) { setFieldError('merchantStoreName', FieldMessages.required); valid = false; }
    else setFieldError('merchantStoreName', '');

    const email = get('merchantEmail');
    if (!Validators.required(email))   { setFieldError('merchantEmail', FieldMessages.required); valid = false; }
    else if (!Validators.email(email)) { setFieldError('merchantEmail', FieldMessages.email);    valid = false; }
    else setFieldError('merchantEmail', '');

    const phone = get('merchantPhone');
    if (!Validators.required(phone))   { setFieldError('merchantPhone', FieldMessages.required); valid = false; }
    else if (!Validators.phone(phone)) { setFieldError('merchantPhone', FieldMessages.phone);    valid = false; }
    else setFieldError('merchantPhone', '');

    if (!Validators.required(get('merchantCity')))     { setFieldError('merchantCity',     FieldMessages.required); valid = false; }
    else setFieldError('merchantCity', '');

    if (!Validators.required(get('merchantCategory'))) { setFieldError('merchantCategory', FieldMessages.select);   valid = false; }
    else setFieldError('merchantCategory', '');

    const pass = get('merchantPassword');
    const conf = get('merchantPasswordConfirm');
    if (!Validators.required(pass))          { setFieldError('merchantPassword', FieldMessages.required);          valid = false; }
    else if (!Validators.minLength(pass, 8)) { setFieldError('merchantPassword', FieldMessages.minLengthPassword); valid = false; }
    else setFieldError('merchantPassword', '');

    if (!Validators.required(conf))           { setFieldError('merchantPasswordConfirm', FieldMessages.required); valid = false; }
    else if (!Validators.matches(pass, conf)) { setFieldError('merchantPasswordConfirm', FieldMessages.matches);  valid = false; }
    else setFieldError('merchantPasswordConfirm', '');

    if (!document.getElementById('merchantTerms').checked) { setCheckboxError('merchantTerms', FieldMessages.terms); valid = false; }
    else setCheckboxError('merchantTerms', '');

    return valid;
  };

  const init = () => {
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate()) return;
      setButtonLoading(submitBtn, true);

      const get = (id) => document.getElementById(id).value.trim();

      const payload = {
        role: 'merchant',
        name: get('merchantOwnerName'),
        email: get('merchantEmail'),
        phone: get('merchantPhone'),
        store_name: get('merchantStoreName'),
        city: get('merchantCity'),
        category: get('merchantCategory'),
        password: get('merchantPassword'),
        password_confirmation: get('merchantPasswordConfirm')
      };

      try {
        const data = await sendAuthRequest(payload);
        localStorage.setItem('token', data.token);
        localStorage.setItem('role',  data.user.role);
        localStorage.setItem('user',  JSON.stringify(data.user));
        setButtonLoading(submitBtn, false);
        Toast.show(data.message || '¡Cuenta comercial creada con éxito!', 'success');
        form.reset();
        document.querySelectorAll('#view-register-merchant .form-field').forEach(f => f.classList.remove('is-valid','is-invalid'));
        document.getElementById('merchantPasswordStrength')?.removeAttribute('data-strength');
        setTimeout(() => redirectByRole('merchant'), 1500);
      } catch (error) {
        setButtonLoading(submitBtn, false);
        Toast.show(error.message, 'error');
      }
    });
  };

  return { init };
})();


/* ============================================
   FORMULARIO: REGISTRO REPARTIDOR
   ============================================ */
const RegisterRiderForm = (() => {
  const form      = document.getElementById('formRegisterRider');
  const submitBtn = document.getElementById('riderSubmitBtn');

  const validate = () => {
    let valid = true;
    const get = (id) => document.getElementById(id).value;

    if (!Validators.required(get('riderFirstName'))) { setFieldError('riderFirstName', FieldMessages.required); valid = false; }
    else setFieldError('riderFirstName', '');

    if (!Validators.required(get('riderLastName'))) { setFieldError('riderLastName', FieldMessages.required); valid = false; }
    else setFieldError('riderLastName', '');

    const email = get('riderEmail');
    if (!Validators.required(email))   { setFieldError('riderEmail', FieldMessages.required); valid = false; }
    else if (!Validators.email(email)) { setFieldError('riderEmail', FieldMessages.email);    valid = false; }
    else setFieldError('riderEmail', '');

    const phone = get('riderPhone');
    if (!Validators.required(phone))   { setFieldError('riderPhone', FieldMessages.required); valid = false; }
    else if (!Validators.phone(phone)) { setFieldError('riderPhone', FieldMessages.phone);    valid = false; }
    else setFieldError('riderPhone', '');

    if (!Validators.required(get('riderCity')))    { setFieldError('riderCity',    FieldMessages.required); valid = false; }
    else setFieldError('riderCity', '');

    if (!Validators.required(get('riderVehicle'))) { setFieldError('riderVehicle', FieldMessages.select);   valid = false; }
    else setFieldError('riderVehicle', '');

    const pass = get('riderPassword');
    const conf = get('riderPasswordConfirm');
    if (!Validators.required(pass))          { setFieldError('riderPassword', FieldMessages.required);          valid = false; }
    else if (!Validators.minLength(pass, 8)) { setFieldError('riderPassword', FieldMessages.minLengthPassword); valid = false; }
    else setFieldError('riderPassword', '');

    if (!Validators.required(conf))           { setFieldError('riderPasswordConfirm', FieldMessages.required); valid = false; }
    else if (!Validators.matches(pass, conf)) { setFieldError('riderPasswordConfirm', FieldMessages.matches);  valid = false; }
    else setFieldError('riderPasswordConfirm', '');

    if (!document.getElementById('riderTerms').checked) { setCheckboxError('riderTerms', FieldMessages.terms); valid = false; }
    else setCheckboxError('riderTerms', '');

    return valid;
  };

  const init = () => {
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate()) return;
      setButtonLoading(submitBtn, true);

      const get = (id) => document.getElementById(id).value.trim();

      const payload = {
        role: 'rider',
        name: `${get('riderFirstName')} ${get('riderLastName')}`,
        email: get('riderEmail'),
        phone: get('riderPhone'),
        city: get('riderCity'),
        vehicle_type: get('riderVehicle'),
        password: get('riderPassword'),
        password_confirmation: get('riderPasswordConfirm')
      };

      try {
        const data = await sendAuthRequest(payload);
        localStorage.setItem('token', data.token);
        localStorage.setItem('role',  data.user.role);
        localStorage.setItem('user',  JSON.stringify(data.user));
        setButtonLoading(submitBtn, false);
        Toast.show(data.message || '¡Cuenta de repartidor creada con éxito!', 'success');
        form.reset();
        document.querySelectorAll('#view-register-rider .form-field').forEach(f => f.classList.remove('is-valid','is-invalid'));
        document.getElementById('riderPasswordStrength')?.removeAttribute('data-strength');
        setTimeout(() => redirectByRole('rider'), 1500);
      } catch (error) {
        setButtonLoading(submitBtn, false);
        Toast.show(error.message, 'error');
      }
    });
  };

  return { init };
})();


/* ============================================
   MODAL: ACCESO ADMINISTRADOR
   ============================================ */
const AdminModal = (() => {
  const link      = document.getElementById('adminDiscreetLink');
  const overlay   = document.getElementById('adminModalOverlay');
  const closeBtn  = document.getElementById('adminModalClose');
  const form      = document.getElementById('formAdminLogin');
  const submitBtn = document.getElementById('adminSubmitBtn');

  const open  = () => { overlay.classList.add('open'); document.body.style.overflow = 'hidden'; document.getElementById('adminUser')?.focus(); };
  const close = () => { overlay.classList.remove('open'); document.body.style.overflow = ''; };

  const validate = () => {
    let valid = true;
    if (!Validators.required(document.getElementById('adminUser').value))     { setFieldError('adminUser',     FieldMessages.required); valid = false; } else setFieldError('adminUser', '');
    if (!Validators.required(document.getElementById('adminPassword').value)) { setFieldError('adminPassword', FieldMessages.required); valid = false; } else setFieldError('adminPassword', '');
    return valid;
  };

  const init = () => {
    if (!link || !overlay) return;
    link.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay.classList.contains('open')) close(); });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate()) return;
      setButtonLoading(submitBtn, true);
      setTimeout(() => {
        setButtonLoading(submitBtn, false);
        Toast.show('Acceso administrativo simulado.', 'info');
        form.reset();
        close();
      }, 1400);
    });
  };

  return { init };
})();


/* ============================================
   VALIDACIÓN EN TIEMPO REAL (blur)
   ============================================ */
const LiveValidation = (() => {
  const init = () => {
    document.querySelectorAll('.auth-form input[required], .auth-form select[required]').forEach(input => {
      input.addEventListener('blur', () => {
        if (input.type === 'checkbox') return;
        const val     = input.value.trim();
        const fieldEl = input.closest('.form-field');
        if (!fieldEl) return;
        if (!val) { fieldEl.classList.remove('is-valid'); return; }
        if (input.type === 'email' && !Validators.email(val)) return;
        fieldEl.classList.add('is-valid');
        fieldEl.classList.remove('is-invalid');
      });
    });
  };
  return { init };
})();


/* ============================================
   RECUPERACIÓN DE CONTRASEÑA (placeholder)
   ============================================ */
const ForgotPassword = (() => {
  const init = () => {
    const link = document.getElementById('forgotPasswordLink');
    if (!link) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      Toast.show('Función de recuperación próximamente disponible.', 'info');
    });
  };
  return { init };
})();


/* ============================================
   BOOT
   ============================================ */
const AuthApp = {
  boot() {
    AuthRouter.init();
    PasswordToggle.init();
    PasswordStrength.init();
    LoginForm.init();
    RegisterClientForm.init();
    RegisterMerchantForm.init();
    RegisterRiderForm.init();
    AdminModal.init();
    LiveValidation.init();
    ForgotPassword.init();

    console.log(
      '%c CALDAPAY AUTH 🔐 %c CMLTECH · Venezuela 🇻🇪 ',
      'background:linear-gradient(135deg,#f97316,#ef4444);color:#fff;padding:6px 16px;border-radius:4px 0 0 4px;font-weight:800;font-size:13px;',
      'background:#1a1612;color:#f97316;padding:6px 16px;border-radius:0 4px 4px 0;font-size:12px;'
    );
  },

  init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.boot());
    } else {
      this.boot();
    }
  }
};

AuthApp.init();