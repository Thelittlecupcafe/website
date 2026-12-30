/* The Little Cup Café: shared service-page enquiry forms.
 * Uses the same FormSubmit email receiver and Analytics event interface as the seasonal menus.
 * The service-page record and entered fields are never sent to Google. */
(function () {
  'use strict';
  const emailAddress = 'thelittlecupcafe@gmail.com';
  const services = Object.freeze({
    catering: { label: 'Sweet & savoury catering', enquiryType: 'catering' },
    'custom-cakes': { label: 'Custom cakes, cupcakes & baking', enquiryType: 'custom_cake' },
    'corporate-catering': { label: 'Corporate & workplace catering', enquiryType: 'catering' },
    wholesale: { label: 'Wholesale baking & stockists', enquiryType: 'wholesale' },
    'funeral-catering': { label: 'Funeral & memorial catering', enquiryType: 'catering' },
    'high-tea-desserts': { label: 'High tea & dessert catering', enquiryType: 'catering' },
    'club-sporting-catering': { label: 'Club & sporting event catering', enquiryType: 'catering' }
  });
  const busy = new WeakSet();

  function setup(form) {
    const service = services[form.dataset.service];
    if (!service) return;
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[data-enquiry-status]');
    const fallback = form.querySelector('[data-enquiry-fallback]');
    const isWholesale = service.enquiryType === 'wholesale';
    const date = form.querySelector('input[type=date]');
    if (date) {
      const parts = new Intl.DateTimeFormat('en-AU', {timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
      const part = type => parts.find(p => p.type === type).value;
      date.min = part('year') + '-' + part('month') + '-' + part('day');
    }
    button.disabled = false;
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (busy.has(form) || !form.reportValidity()) return;
      const fields = new FormData(form);
      const value = key => String(fields.get(key) || '').trim();
      const name = value('name'), phone = value('phone'), email = value('email'), message = value('message');
      const businessName = value('businessName');
      if (!name || !phone || !message || (isWholesale && !businessName)) {
        status.textContent = 'Please fill in the required fields.';
        status.dataset.state = 'error';
        return;
      }
      busy.add(form);
      button.disabled = true;
      form.setAttribute('aria-busy', 'true');
      status.textContent = 'Sending your enquiry…';
      status.dataset.state = 'pending';
      fallback.hidden = true;
      const timestamp = new Date().toISOString();
      const id = (isWholesale ? 'wholesale-' : 'enquiry-') + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
      const record = isWholesale
        ? { id, type: 'wholesale', timestamp, name, businessName, phone, email, sampleBox: fields.has('sampleBox'), message, itemsInterested: value('itemsInterested'), status: 'pending' }
        : { id, type: 'enquiry', timestamp, name, phone, email, eventDate: value('eventDate'), enquiryType: service.enquiryType, message: 'Service: ' + service.label + '\n' + (value('guestCount') ? 'Guest count: ' + value('guestCount') + '\n' : '') + message, status: 'pending' };
      const details = [
        'Service: ' + service.label, 'Reference: ' + id, 'Name: ' + name, 'Phone: ' + phone, 'Email: ' + (email || 'n/a'),
        ...(isWholesale ? ['Business: ' + businessName, 'Sample box requested: ' + (record.sampleBox ? 'Yes' : 'No'), 'Items interested in: ' + (record.itemsInterested || 'n/a')] : ['Event date: ' + (record.eventDate || 'Not specified'), 'Estimated guests or servings: ' + (value('guestCount') || 'Not specified')]),
        '', 'Details:', message
      ].join('\n');
      let confirmed = false;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      try {
        const res = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(emailAddress), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            _subject: 'New ' + service.label + ' enquiry — The Little Cup Café',
            _captcha: 'false',
            ...(email ? { _replyto: email } : {}),
            Name: name, Phone: phone, Email: email || 'n/a', Details: details
          }),
          signal: controller.signal
        });
        if (res.ok) {
          const result = await res.json();
          confirmed = !!result && (result.success === true || result.success === 'true');
        }
      } catch (_) {
        // Do not claim a failed, unreadable, or unconfirmed response was delivered.
      } finally {
        clearTimeout(timer);
      }
      if (confirmed) {
        // The main site only has a dashboard record store inside its original preview environment.
        // Reuse it when present without relying on it for live email delivery.
        try {
          if (window.storage && typeof window.storage.set === 'function') {
            Promise.resolve(window.storage.set(record.id, JSON.stringify(record), true)).catch(() => {});
          }
        } catch (_) {}
        try {
          if (isWholesale) window.tlcAnalytics?.submission('wholesale_enquiry_submitted');
          else window.tlcAnalytics?.enquirySubmission(service.enquiryType);
        } catch (_) {}
        form.reset();
        status.textContent = 'Thank you — your enquiry has been sent. Stacey will be in touch to discuss the details and confirm availability.';
        status.dataset.state = 'success';
      } else {
        status.textContent = 'I couldn’t confirm that your enquiry was delivered. Your details are still here. Please contact Stacey to check before resubmitting.';
        status.dataset.state = 'error';
        fallback.hidden = false;
      }
      form.removeAttribute('aria-busy');
      button.disabled = false;
      busy.delete(form);
    });
  }

  document.querySelectorAll('form[data-service-enquiry]').forEach(setup);
})();
