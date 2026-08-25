/* ==========================================================================
   Dev Masters — script.js
   Vanilla JS. No frameworks, no dependencies.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileDrawer();
  initHeaderScroll();
  initStatCounters();
  initDeveloperFilters();
  initBookButtons();
  initBookingForm();
  initBackToTop();
  initFooterYear();
});

/* ---------- Mobile Hamburger Drawer ---------- */
function initMobileDrawer() {
  const hamburger = document.getElementById('hamburgerBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (!hamburger || !drawer) return;

  const toggleDrawer = (open) => {
    const shouldOpen = open !== undefined ? open : !drawer.classList.contains('open');
    drawer.classList.toggle('open', shouldOpen);
    hamburger.classList.toggle('open', shouldOpen);
    hamburger.setAttribute('aria-expanded', String(shouldOpen));
  };

  hamburger.addEventListener('click', () => toggleDrawer());

  // Close drawer whenever a mobile link is tapped (smooth scroll handles the rest)
  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => toggleDrawer(false));
  });
}

/* ---------- Sticky Header Shadow on Scroll ---------- */
function initHeaderScroll() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 12) {
      header.style.boxShadow = '0 12px 32px -16px rgba(0,0,0,0.6)';
      header.style.background = 'rgba(10, 15, 29, 0.92)';
    } else {
      header.style.boxShadow = 'none';
      header.style.background = 'rgba(10, 15, 29, 0.75)';
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- Animated Stat Counters (trigger on scroll into view) ---------- */
function initStatCounters() {
  const statNumbers = document.querySelectorAll('.stat-number');
  if (!statNumbers.length) return;

  const animateCount = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  statNumbers.forEach((el) => observer.observe(el));
}

/* ---------- Talent Directory Filters ---------- */
function initDeveloperFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const devCards = document.querySelectorAll('.dev-card');
  if (!filterButtons.length || !devCards.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      devCards.forEach((card) => {
        const matches = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('hidden', !matches);
      });
    });
  });
}

/* ---------- "Book This Developer" buttons: pre-select + scroll to booking ---------- */
function initBookButtons() {
  const bookButtons = document.querySelectorAll('.btn-book');
  const devSelect = document.getElementById('devSelect');
  const bookingSection = document.getElementById('booking');
  if (!bookButtons.length || !devSelect) return;

  bookButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-name');

      // Pre-select the matching developer in the booking dropdown
      const optionExists = Array.from(devSelect.options).some((opt) => opt.value === name);
      if (optionExists) {
        devSelect.value = name;
      }

      // Briefly highlight the select so the user notices the pre-fill
      devSelect.style.transition = 'box-shadow 300ms ease';
      devSelect.style.boxShadow = '0 0 0 3px rgba(6, 182, 212, 0.4)';
      setTimeout(() => {
        devSelect.style.boxShadow = '';
      }, 1200);

      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ---------- Booking Form: validate, submit, render confirmation ---------- */
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const confirmationBox = document.getElementById('bookingConfirmation');
  if (!form || !confirmationBox) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const devSelect = document.getElementById('devSelect');
    const hiringModel = document.getElementById('hiringModel');
    const companyName = document.getElementById('companyName');
    const workEmail = document.getElementById('workEmail');
    const onboardDate = document.getElementById('onboardDate');

    const fields = [devSelect, hiringModel, companyName, workEmail, onboardDate];
    let isValid = true;

    fields.forEach((field) => field.classList.remove('field-error'));

    fields.forEach((field) => {
      if (!field.value || !field.value.trim()) {
        field.classList.add('field-error');
        isValid = false;
      }
    });

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (workEmail.value && !emailPattern.test(workEmail.value.trim())) {
      workEmail.classList.add('field-error');
      isValid = false;
    }

    if (!isValid) {
      confirmationBox.innerHTML = `
        <div class="confirmation-placeholder">
          <span class="confirmation-icon">⚠️</span>
          <p>Please fill in every field with a valid work email before confirming.</p>
        </div>
      `;
      return;
    }

    const bookingId = generateBookingId();
    const formattedDate = formatDate(onboardDate.value);

    confirmationBox.innerHTML = `
      <div class="confirmation-card">
        <div class="conf-head">
          <span class="conf-check">✓</span>
          <span>Booking Confirmed</span>
        </div>
        <div class="conf-row"><span>Developer</span><span>${escapeHtml(devSelect.value)}</span></div>
        <div class="conf-row"><span>Hiring Model</span><span>${escapeHtml(hiringModel.value)}</span></div>
        <div class="conf-row"><span>Company</span><span>${escapeHtml(companyName.value.trim())}</span></div>
        <div class="conf-row"><span>Interview Date</span><span>${formattedDate}</span></div>
        <div class="conf-row"><span>Booking ID</span><span>${bookingId}</span></div>
        <div class="conf-status">Interview Slot Reserved — 48h Match Guaranteed</div>
      </div>
    `;

    form.reset();
  });
}

/* Generates an ID like #DM-BOOK-9402 */
function generateBookingId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#DM-BOOK-${num}`;
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- Back to Top Button ---------- */
function initBackToTop() {
  const button = document.getElementById('backToTop');
  if (!button) return;

  window.addEventListener(
    'scroll',
    () => {
      button.classList.toggle('visible', window.scrollY > 500);
    },
    { passive: true }
  );

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------- Footer Year ---------- */
function initFooterYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}