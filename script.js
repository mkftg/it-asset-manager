import * as THREE from 'https://unpkg.com/three@0.162.0/build/three.module.js';

const products = [
  {
    id: 'bag-001',
    name: 'Celeste Mini Bag',
    price: 129,
    category: 'Accessory',
    image:
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dress-001',
    name: 'Satin Slip Dress',
    price: 149,
    category: 'Apparel',
    image:
      'https://images.unsplash.com/photo-1495385794356-15371f348c31?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'shoe-001',
    name: 'Luna Heels',
    price: 179,
    category: 'Footwear',
    image:
      'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'jacket-001',
    name: 'Noir Structured Blazer',
    price: 210,
    category: 'Apparel',
    image:
      'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=800&q=80',
  },
];

const state = {
  cart: JSON.parse(localStorage.getItem('lune_cart') || '[]'),
};

const productGrid = document.getElementById('productGrid');
const cartButton = document.getElementById('cartButton');
const cartCount = document.getElementById('cartCount');
const cartDrawer = document.getElementById('cartDrawer');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const toast = document.getElementById('toast');
const checkoutForm = document.getElementById('checkoutForm');
const checkoutMessage = document.getElementById('checkoutMessage');

function currency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function persistCart() {
  localStorage.setItem('lune_cart', JSON.stringify(state.cart));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1600);
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  const existing = state.cart.find((item) => item.id === productId);

  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }

  persistCart();
  renderCart();
  showToast(`${product.name} added to cart`);
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  persistCart();
  renderCart();
}

function cartTotals() {
  return state.cart.reduce(
    (acc, item) => {
      acc.count += item.qty;
      acc.total += item.qty * item.price;
      return acc;
    },
    { count: 0, total: 0 },
  );
}

function renderProducts() {
  productGrid.innerHTML = products
    .map(
      (product) => `
      <article class="product-card">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        <div class="product-meta">
          <div>
            <strong>${product.name}</strong><br />
            <small>${product.category}</small>
          </div>
          <span>${currency(product.price)}</span>
        </div>
        <button data-product-id="${product.id}">Add to Cart</button>
      </article>
    `,
    )
    .join('');

  productGrid.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => addToCart(button.dataset.productId));
  });
}

function renderCart() {
  const { count, total } = cartTotals();
  cartCount.textContent = String(count);
  cartTotal.textContent = currency(total);

  if (state.cart.length === 0) {
    cartItems.innerHTML = '<p>Your cart is empty.</p>';
    return;
  }

  cartItems.innerHTML = state.cart
    .map(
      (item) => `
      <div class="cart-row">
        <div>
          <strong>${item.name}</strong><br />
          <small>${item.qty} × ${currency(item.price)}</small>
        </div>
        <button data-remove-id="${item.id}">Remove</button>
      </div>
    `,
    )
    .join('');

  cartItems.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => removeFromCart(button.dataset.removeId));
  });
}

function toggleCart(forceOpen) {
  const open = forceOpen ?? !cartDrawer.classList.contains('open');
  cartDrawer.classList.toggle('open', open);
  cartDrawer.setAttribute('aria-hidden', String(!open));
}

cartButton.addEventListener('click', () => toggleCart(true));
closeCart.addEventListener('click', () => toggleCart(false));

checkoutForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (state.cart.length === 0) {
    checkoutMessage.textContent = 'Your cart is empty. Add items before checkout.';
    checkoutMessage.style.color = '#b42318';
    return;
  }

  state.cart = [];
  persistCart();
  renderCart();
  checkoutForm.reset();
  checkoutMessage.textContent = 'Order placed successfully. Confirmation sent to your email.';
  checkoutMessage.style.color = '#067647';
  showToast('Thank you for your order ✨');
});

function initHero3D() {
  const canvas = document.getElementById('heroCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0.5, 4.5);

  const ambient = new THREE.AmbientLight(0xffffff, 1.2);
  const key = new THREE.DirectionalLight(0xfff6e9, 1.5);
  key.position.set(5, 6, 4);
  scene.add(ambient, key);

  const group = new THREE.Group();
  scene.add(group);

  const orb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 1),
    new THREE.MeshPhysicalMaterial({
      color: 0xd1b894,
      roughness: 0.2,
      metalness: 0.4,
      transmission: 0.2,
      thickness: 0.6,
      clearcoat: 1,
    }),
  );

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.65, 0.1, 24, 120),
    new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.7, roughness: 0.35 }),
  );
  ring.rotation.x = Math.PI / 2.2;

  group.add(orb, ring);

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (clientWidth === 0 || clientHeight === 0) {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }

  let pointerX = 0;
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
  });

  function animate(time) {
    const t = time * 0.001;
    group.rotation.y += 0.004;
    group.rotation.x = Math.sin(t * 0.8) * 0.15;
    group.position.y = Math.sin(t * 1.3) * 0.08;
    group.rotation.z = pointerX * 0.12;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(animate);
}

renderProducts();
renderCart();
initHero3D();
