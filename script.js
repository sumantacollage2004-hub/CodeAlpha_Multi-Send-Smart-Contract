/* ================================================================
   MULTISEND — script.js
   Handles: Copy-to-clipboard, ETH split calculator, scroll animations
   ================================================================ */

/* ─── Copy Contract Code ──────────────────────────────────────── */

function copyCode() {
  const btn = document.getElementById('copyBtn');

  // Extract plain text from the syntax-highlighted <pre>
  const pre = document.getElementById('contractCode');
  const plainText = pre.innerText;

  navigator.clipboard.writeText(plainText).then(() => {
    btn.textContent = 'Copied ✓';
    btn.style.background = 'rgba(0,229,160,0.15)';
    btn.style.borderColor = 'rgba(0,229,160,0.4)';
    btn.style.color = '#00e5a0';

    setTimeout(() => {
      btn.textContent = 'Copy';
      btn.style.background = '';
      btn.style.borderColor = '';
      btn.style.color = '';
    }, 2200);
  }).catch(() => {
    btn.textContent = 'Error';
    setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
  });
}

/* ─── ETH Split Calculator ────────────────────────────────────── */

function calcSplit() {
  const ethInput  = parseFloat(document.getElementById('ethAmount').value);
  const numInput  = parseInt(document.getElementById('numRecipients').value, 10);
  const resultEl  = document.getElementById('calcResult');

  // Validate
  if (!ethInput || ethInput <= 0 || !numInput || numInput < 1) {
    shakeInputs();
    return;
  }

  // Convert ETH → wei (BigInt for precision)
  const WEI = 1_000_000_000_000_000_000n;
  const totalWei = BigInt(Math.round(ethInput * 1e18));
  const count    = BigInt(numInput);

  const share     = totalWei / count;
  const remainder = totalWei % count;

  // Format results
  document.getElementById('resShare').textContent =
    `${formatWei(share)} ETH`;

  document.getElementById('resDust').textContent =
    remainder === 0n ? '0 ETH (perfect split)' : `${formatWei(remainder)} ETH`;
  document.getElementById('resDust').classList.toggle('dim', remainder === 0n);

  document.getElementById('resTotal').textContent =
    `${ethInput.toFixed(4)} ETH`;

  // Reveal with animation
  resultEl.style.display = 'block';
  resultEl.style.opacity = '0';
  resultEl.style.transform = 'translateY(12px)';
  requestAnimationFrame(() => {
    resultEl.style.transition = 'opacity .4s ease, transform .4s ease';
    resultEl.style.opacity = '1';
    resultEl.style.transform = 'translateY(0)';
  });
}

/**
 * Converts wei (BigInt) to a readable ETH string up to 8 decimal places.
 */
function formatWei(wei) {
  const WEI_PER_ETH = 1_000_000_000_000_000_000n;
  const ethWhole = wei / WEI_PER_ETH;
  const remainder = wei % WEI_PER_ETH;

  if (remainder === 0n) return ethWhole.toString();

  // Pad remainder to 18 digits and trim trailing zeros
  let fracStr = remainder.toString().padStart(18, '0').replace(/0+$/, '');
  // Truncate to 8 significant decimal places
  if (fracStr.length > 8) fracStr = fracStr.slice(0, 8);

  return `${ethWhole}.${fracStr}`;
}

function shakeInputs() {
  const card = document.querySelector('.calc-card');
  card.classList.add('shake');
  setTimeout(() => card.classList.remove('shake'), 500);
}

/* ─── Shake animation (added dynamically) ─────────────────────── */

(function injectShakeCSS() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%,100% { transform: translateX(0); }
      20%     { transform: translateX(-8px); }
      40%     { transform: translateX(8px); }
      60%     { transform: translateX(-5px); }
      80%     { transform: translateX(5px); }
    }
    .shake { animation: shake 0.4s ease; }
  `;
  document.head.appendChild(style);
})();

/* ─── Enter key on calculator inputs ─────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  ['ethAmount', 'numRecipients'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', e => { if (e.key === 'Enter') calcSplit(); });
  });

  initScrollAnimations();
  initNavHighlight();
});

/* ─── Scroll-based Reveal Animations ─────────────────────────── */

function initScrollAnimations() {
  // Cards with --i delay are already animated via CSS animation-delay.
  // For other elements we add a simple intersection observer.

  const targets = document.querySelectorAll(
    '.feature-card, .deploy-step, .abi-card, .calc-card, .code-wrapper'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  targets.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = `opacity 0.55s ease ${i * 0.04}s, transform 0.55s ease ${i * 0.04}s`;
    observer.observe(el);
  });
}

/* ─── Active Nav Link Highlight ───────────────────────────────── */

function initNavHighlight() {
  const sections = document.querySelectorAll('section[id], header[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}` ? 'var(--text)' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => io.observe(s));
}

/* ─── Navbar scroll shadow ────────────────────────────────────── */

window.addEventListener('scroll', () => {
  const nav = document.querySelector('.navbar');
  if (window.scrollY > 40) {
    nav.style.boxShadow = '0 4px 40px rgba(0,0,0,0.5)';
  } else {
    nav.style.boxShadow = '';
  }
}, { passive: true });
