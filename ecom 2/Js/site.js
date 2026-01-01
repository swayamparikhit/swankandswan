// site.js — GitHub Pages compatible (cleaned & stable)

(function () {
  'use strict';

  /* =========================
     UTILITIES
  ========================= */
  function throttle(fn, wait) {
    let last = 0;
    return function (...args) {
      const now = Date.now();
      if (now - last >= wait) {
        last = now;
        fn.apply(this, args);
      }
    };
  }

  /* =========================
     NAVBAR
  ========================= */
  const navbar = document.querySelector('.navbar');

  function handleNavScroll() {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', throttle(handleNavScroll, 100));
  handleNavScroll();

  function setActiveNav() {
    const links = document.querySelectorAll('.navbar .nav-link');
    const path = window.location.pathname.split('/').pop() || 'index.html';

    links.forEach((a) => {
      const href = a.getAttribute('href') || '';
      const file = href.split('/').pop();
      a.classList.toggle('active', file === path);
    });
  }
  setActiveNav();

  /* =========================
     SMOOTH SCROLL
  ========================= */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* =========================
     REVEAL ON SCROLL
  ========================= */
  function setupRevealCards() {
    const cards = document.querySelectorAll('.products-page .card, .home-page .card, .about-hero');
    if (!cards.length) return;

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });

    cards.forEach(c => obs.observe(c));
  }
  setupRevealCards();

  /* =========================
     CAROUSEL PAUSE
  ========================= */
  const carouselEl = document.querySelector('#carouselExampleCaptions');
  if (carouselEl && typeof bootstrap !== 'undefined') {
    const carousel = bootstrap.Carousel.getOrCreateInstance(carouselEl);
    carouselEl.addEventListener('mouseenter', () => carousel.pause());
    carouselEl.addEventListener('mouseleave', () => carousel.cycle());
  }

  /* =========================
     TOAST
  ========================= */
  function showToast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    Object.assign(t.style, {
      position: 'fixed',
      top: '80px',
      right: '20px',
      background: '#0f172a',
      color: '#fff',
      padding: '10px 14px',
      borderRadius: '10px',
      zIndex: 2000,
      opacity: 0,
      transition: '0.25s'
    });
    document.body.appendChild(t);
    requestAnimationFrame(() => t.style.opacity = 1);
    setTimeout(() => {
      t.style.opacity = 0;
      setTimeout(() => t.remove(), 300);
    }, 1600);
  }

  /* =========================
     STORAGE
  ========================= */
  const get = (k, d = []) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  /* =========================
     CART
  ========================= */
  const CART_KEY = 'ecom_cart';

  function updateCartBadge() {
    const badge = document.getElementById('badge-cart');
    const total = get(CART_KEY).reduce((s, i) => s + (i.qty || 0), 0);
    if (badge) badge.textContent = total;
  }

  function addToCart(item) {
    const cart = get(CART_KEY);
    const ex = cart.find(i => i.id === item.id);
    ex ? ex.qty++ : cart.push({ ...item, qty: 1 });
    set(CART_KEY, cart);
    updateCartBadge();
    showToast(`${item.title} added to cart`);
  }

  function setupAddToCart() {
    document.querySelectorAll('.btn-add, [data-add-to-cart]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const card = btn.closest('.card');
        if (!card) return;
        addToCart({
          id: card.dataset.id,
          title: card.querySelector('.card-title')?.textContent || 'Item',
          price: parseFloat(card.dataset.price || 0),
          img: card.dataset.img || ''
        });
      });
    });
  }
  setupAddToCart();

  /* =========================
     FAVORITES
  ========================= */
  const FAV_KEY = 'ecom_favorites';

  function updateFavBadge() {
    const badge = document.getElementById('badge-fav');
    if (badge) badge.textContent = get(FAV_KEY).length;
  }

  function toggleFav(item) {
    let favs = get(FAV_KEY);
    const idx = favs.findIndex(f => f.id === item.id);
    idx === -1 ? favs.push(item) : favs.splice(idx, 1);
    set(FAV_KEY, favs);
    updateFavBadge();
  }

  /* =========================
     AUTH (LOCAL DEMO)
  ========================= */
  const USER_KEY = 'ecom_currentUser';
  const USERS_KEY = 'ecom_users';

  const getUser = () => JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  const setUser = u => localStorage.setItem(USER_KEY, JSON.stringify(u));

  function updateAuthUI() {
    const user = getUser();
    const link = document.getElementById('navUserLink');
    const menu = document.getElementById('navUserMenu');
    if (!link || !menu) return;

    if (user) {
      link.href = '#';
      link.innerHTML = `<span class="nav-user-avatar">${(user.name || user.email)[0].toUpperCase()}</span>`;
      menu.innerHTML = `
        <li><h6 class="dropdown-header">Hello, ${user.name || user.email}</h6></li>
        <li><a class="dropdown-item" href="HTML/profile.html">Profile</a></li>
        <li><a class="dropdown-item" href="#" id="logoutBtn">Sign out</a></li>
      `;
      document.getElementById('logoutBtn')?.addEventListener('click', () => {
        localStorage.removeItem(USER_KEY);
        updateAuthUI();
        showToast('Signed out');
      });
    } else {
      link.href = 'HTML/login.html';
      link.innerHTML = `<i class="bi bi-person-circle fs-5"></i>`;
      menu.innerHTML = `
        <li><a class="dropdown-item" href="HTML/login.html">Sign in</a></li>
        <li><a class="dropdown-item" href="HTML/signup.html">Sign up</a></li>
      `;
    }
  }

  /* =========================
     LOGIN / SIGNUP
  ========================= */
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'loginForm') {
      e.preventDefault();
      const email = emailInput.value.trim().toLowerCase();
      const pass = password.value;
      const users = get(USERS_KEY);
      const user = users.find(u => u.email === email && u.password === pass);
      if (!user) return showToast('Invalid credentials');
      setUser(user);
      window.location.href = '../index.html';
    }

    if (e.target.id === 'signupForm') {
      e.preventDefault();
      const name = signupName.value.trim();
      const email = signupEmail.value.trim().toLowerCase();
      const pass = signupPassword.value;
      const users = get(USERS_KEY);
      if (users.some(u => u.email === email)) return showToast('Email exists');
      users.push({ id: Date.now(), name, email, password: pass });
      set(USERS_KEY, users);
      setUser({ name, email });
      window.location.href = '../index.html';
    }
  });

  /* =========================
     INIT
  ========================= */
  document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();
    updateFavBadge();
    updateAuthUI();
  });

})();
