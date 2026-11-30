/* ============================================================
   HER Website — Main JavaScript (pure behavior, no HTML generation)
   All HTML lives in the .html files. This file only handles:
   - Mobile drawer toggle
   - Navbar scroll effect
   - Scroll reveal animations
   - Animated counters (impact page)
   - File upload widget
   - Donate form interactions
   - Form submission → success state
   - Toast notifications
   ============================================================ */

(function () {
  'use strict';

  /* --- Mobile drawer --- */
  function initDrawer() {
    var toggle = document.getElementById('menu-toggle');
    var drawer = document.getElementById('drawer');
    var overlay = document.getElementById('drawer-overlay');
    var closeBtn = document.getElementById('drawer-close');
    if (!toggle || !drawer || !overlay) return;

    function open() {
      drawer.classList.add('open');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      drawer.classList.remove('open');
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
    toggle.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', close);
  }

  /* --- Navbar scroll effect --- */
  function initNavbarScroll() {
    var navbar = document.getElementById('navbar');
    if (!navbar) return;
    function onScroll() {
      if (window.scrollY > 16) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* --- Scroll reveal (IntersectionObserver) --- */
  function initReveal() {
    var reveals = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -80px 0px' });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = ((i % 4) * 0.08) + 's';
      observer.observe(el);
    });
  }

  /* --- Animated counters --- */
  function initCounters() {
    var counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { observer.observe(el); });
  }

  function animateCount(el) {
    var target = parseInt(el.dataset.count, 10);
    var suffix = el.dataset.suffix || '';
    var duration = 1400;
    var start = performance.now();
    function step(now) {
      var elapsed = now - start;
      var progress = Math.min(elapsed / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.round(target * eased);
      el.textContent = value.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* --- File upload widget --- */
  function initFileUploads() {
    var containers = document.querySelectorAll('.file-upload');
    containers.forEach(function (container, i) {
      var inputId = container.dataset.inputId || ('file-input-' + i);
      var input = document.createElement('input');
      input.type = 'file';
      input.id = inputId;
      input.className = 'file-upload-input';
      input.accept = 'image/*,application/pdf';
      input.addEventListener('change', function (e) {
        if (e.target.files && e.target.files.length > 0) {
          showFileResult(container, e.target.files[0].name, inputId);
        }
      });
      container.innerHTML = '';
      var label = document.createElement('label');
      label.className = 'file-upload-label';
      label.htmlFor = inputId;
      label.innerHTML = svgIcon('upload', 16) + ' <span>Click to upload a file</span>';
      container.appendChild(label);
      container.appendChild(input);
    });
  }

  function showFileResult(container, fileName, inputId) {
    container.innerHTML =
      '<div class="file-upload-result">' +
        '<div style="display:flex;align-items:center;gap:0.5rem;min-width:0;flex:1">' +
          svgIcon('check', 16) +
          '<span class="file-upload-result-name"></span>' +
        '</div>' +
        '<button type="button" class="file-upload-clear" data-input-id="' + inputId + '">' + svgIcon('x', 16) + '</button>' +
      '</div>';
    container.querySelector('.file-upload-result-name').textContent = fileName;
    var clearBtn = container.querySelector('.file-upload-clear');
    clearBtn.addEventListener('click', function () {
      resetFileUpload(container, inputId);
    });
  }

  function resetFileUpload(container, inputId) {
    var input = document.createElement('input');
    input.type = 'file';
    input.id = inputId;
    input.className = 'file-upload-input';
    input.accept = 'image/*,application/pdf';
    input.addEventListener('change', function (e) {
      if (e.target.files && e.target.files.length > 0) {
        showFileResult(container, e.target.files[0].name, inputId);
      }
    });
    container.innerHTML = '';
    var label = document.createElement('label');
    label.className = 'file-upload-label';
    label.htmlFor = inputId;
    label.innerHTML = svgIcon('upload', 16) + ' <span>Click to upload a file</span>';
    container.appendChild(label);
    container.appendChild(input);
  }

  /* --- SVG icon helper (returns markup for behavioral icons only) --- */
  function svgIcon(name, size) {
    size = size || 24;
    var icons = {
      upload: '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
      check: '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
      x: '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
    };
    return icons[name] || '';
  }

  /* --- Donate form --- */
  /* --- Donate form (event delegation — survives page swaps) --- */
  // State lives at module scope so it persists across re-renders.
  var donateState = { tier: 1500, custom: '', freq: 'one-time', purpose: "Where it's needed most" };

  function initDonateForm() {
    var form = document.getElementById('donate-form');
    if (!form) {
      // Reset state when leaving the donate page
      donateState = { tier: 1500, custom: '', freq: 'one-time', purpose: "Where it's needed most" };
      return;
    }
    // Just refresh the submit text (listeners are delegated, attached once)
    updateDonateSubmitText();
  }

  function updateDonateSubmitText() {
    var text = document.getElementById('donate-submit-text');
    if (!text) return;
    var amount = donateState.custom ? Number(donateState.custom) : (donateState.tier || 0);
    if (amount > 0) {
      text.textContent = 'Donate KES ' + amount.toLocaleString() + (donateState.freq === 'monthly' ? ' / month' : '');
    } else {
      text.textContent = 'Choose an amount to continue';
    }
  }

  // Delegated click handler for donate form elements (attached once, globally)
  document.addEventListener('click', function (e) {
    var form = document.getElementById('donate-form');
    if (!form) return;

    // Frequency toggle
    var freqBtn = e.target.closest('.donate-freq-btn');
    if (freqBtn && form.contains(freqBtn)) {
      donateState.freq = freqBtn.dataset.freq;
      form.querySelectorAll('.donate-freq-btn').forEach(function (b) { b.classList.remove('selected'); });
      freqBtn.classList.add('selected');
      updateDonateSubmitText();
      return;
    }

    // Tier selection
    var tierBtn = e.target.closest('.donate-tier');
    if (tierBtn && form.contains(tierBtn)) {
      donateState.tier = parseInt(tierBtn.dataset.amount, 10);
      donateState.custom = '';
      var customInput = document.getElementById('donate-custom');
      if (customInput) customInput.value = '';
      form.querySelectorAll('.donate-tier').forEach(function (b) { b.classList.remove('selected'); });
      tierBtn.classList.add('selected');
      updateDonateSubmitText();
      return;
    }

    // Purpose chips
    var chip = e.target.closest('.donate-purpose-chip');
    if (chip && form.contains(chip)) {
      form.querySelectorAll('.donate-purpose-chip').forEach(function (c) { c.classList.remove('selected'); });
      chip.classList.add('selected');
      donateState.purpose = chip.textContent.trim();
      return;
    }
  });

  // Delegated input handler for custom amount
  document.addEventListener('input', function (e) {
    var customInput = e.target.closest('#donate-custom');
    if (!customInput) return;
    donateState.custom = customInput.value;
    donateState.tier = null;
    var form = document.getElementById('donate-form');
    if (form) form.querySelectorAll('.donate-tier').forEach(function (b) { b.classList.remove('selected'); });
    updateDonateSubmitText();
  });

  // Delegated submit handler for donate form
  document.addEventListener('submit', function (e) {
    var form = document.getElementById('donate-form');
    if (!form || e.target !== form) return;
    e.preventDefault();
    var amount = donateState.custom ? Number(donateState.custom) : (donateState.tier || 0);
    if (!amount || amount <= 0) {
      showToast('Please choose or enter an amount', 'Every gift helps a child in Kalobeyei.');
      return;
    }
    form.classList.add('submitted');
    var success = document.getElementById('donate-success');
    if (success) {
      var desc = success.querySelector('.form-success-desc');
      if (desc) {
        desc.textContent = 'Your ' + donateState.freq + ' gift of KES ' + amount.toLocaleString() + (donateState.freq === 'monthly' ? ' / month' : '') + ' toward ' + donateState.purpose + ' helps a child in Kalobeyei learn, stay safe, eat well and thrive. We\'ll be in touch shortly to arrange payment.';
      }
      success.classList.add('visible');
    }
    showToast('Thank you for standing with children.', 'We\'ve received your ' + donateState.freq + ' gift of KES ' + amount.toLocaleString() + '.');
  });

  /* --- Generic form submission (equipment, partner, volunteer, contact) --- */
  // Uses delegated submit handler (attached once, survives page swaps)
  var genericMessages = {
    'equipment': ['Equipment donation received!', 'Thank you. Our team will reach out within a few days to arrange the details.'],
    'partner': ['Partnership enquiry received!', 'Thank you for your interest in partnering with HER. We\'ll be in touch within a few days.'],
    'volunteer': ['Volunteer application received!', 'Thank you for offering your time and skills. Our team will reach out within a few days.'],
    'contact': ['Message received', 'Thank you for reaching out. Our team will respond within a few days.']
  };

  document.addEventListener('submit', function (e) {
    var form = e.target;
    var type = form.dataset && form.dataset.formType;
    if (!type) return; // not a generic form (donate handled separately)
    e.preventDefault();
    var m = genericMessages[type] || genericMessages['contact'];
    form.classList.add('submitted');
    var success = document.getElementById(type + '-success');
    if (success) success.classList.add('visible');
    showToast(m[0], m[1]);
  });

  function initGenericForms() {
    // No-op: delegated handler attached above handles everything.
    // Kept for compatibility with initPageBehaviors call.
  }

  /* --- Toast notifications --- */
  function showToast(title, desc) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var toast = document.createElement('div');
    toast.className = 'toast';
    var titleEl = document.createElement('p');
    titleEl.className = 'toast-title';
    titleEl.textContent = title;
    toast.appendChild(titleEl);
    if (desc) {
      var descEl = document.createElement('p');
      descEl.className = 'toast-desc';
      descEl.textContent = desc;
      toast.appendChild(descEl);
    }
    container.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s';
      setTimeout(function () { toast.remove(); }, 300);
    }, 5000);
  }

  /* --- "Give again" / reset buttons (delegated) --- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-reset-form]');
    if (!btn) return;
    var formType = btn.dataset.resetForm;
    var form = document.querySelector('form[data-form-type="' + formType + '"]') || document.getElementById('donate-form');
    var success = document.getElementById(formType + '-success') || document.getElementById('donate-success');
    if (form) {
      form.classList.remove('submitted');
      form.reset();
    }
    if (success) success.classList.remove('visible');
    // Reset donate state if it was the donate form
    if (form && form.id === 'donate-form') {
      donateState = { tier: 1500, custom: '', freq: 'one-time', purpose: "Where it's needed most" };
      updateDonateSubmitText();
    }
  });

  function initResetButtons() {
    // No-op: delegated handler above.
  }

  /* --- Init on DOM ready --- */
  function init() {
    initDrawer();
    initNavbarScroll();
    initReveal();
    initCounters();
    initFileUploads();
    initDonateForm();
    initGenericForms();
    initResetButtons();
  }

  // Expose page-specific init functions so the single-file router
  // can re-initialize behaviors after swapping page content.
  window.initPageBehaviors = function () {
    initReveal();
    initCounters();
    initFileUploads();
    initDonateForm();
    initGenericForms();
    initResetButtons();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
