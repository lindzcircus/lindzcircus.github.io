// ============================================================================
// SITE CONFIGURATION — Update these two values when ready to go live
// ============================================================================
const SITE_CONFIG = {
  // Lindsay's email address. The intake form submits via FormSubmit.co (no backend needed),
  // with an automatic mailto: fallback if offline.
  coachEmail: 'lindsaykathryn3@gmail.com',

  // Lindsay's Calendly or Cal.com link. While this is empty, the intro call buttons lead to
  // the intake form instead. Paste a link here and they all switch to it automatically.
  bookingUrl: '',
};

const isPlaceholderEmail = (email) =>
  !email || email.includes('LINDSAY_EMAIL_HERE') || email.endsWith('@example.com');

// Intro call buttons: open the booking page if there is one, otherwise lead to the intake form
const introCallBox = document.getElementById('intakeIntroCall');
const bookingLinkConfirm = document.getElementById('bookingLinkConfirm');

document.querySelectorAll('[data-booking-link]').forEach((link) => {
  if (SITE_CONFIG.bookingUrl) {
    link.href = SITE_CONFIG.bookingUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = link.id === 'bookingLinkMain' ? 'Book a 15-Min Intro Call ↗' : 'Book an intro call ↗';
  } else {
    link.addEventListener('click', () => {
      // Bring the form back if a previous check-in left the confirmation showing
      document.getElementById('intakeConfirmation').hidden = true;
      document.getElementById('intakeForm').hidden = false;
      introCallBox.checked = true;
    });
  }
});

if (SITE_CONFIG.bookingUrl) {
  document.getElementById('bookingHint').textContent = 'Opens the booking page';
  bookingLinkConfirm.href = SITE_CONFIG.bookingUrl;
  bookingLinkConfirm.target = '_blank';
  bookingLinkConfirm.rel = 'noopener noreferrer';
  bookingLinkConfirm.hidden = false;
}

// Phone menu: open/close, and close after picking a link, tapping outside, or Escape
const navToggle = document.getElementById('navToggle');
const primaryNav = document.getElementById('primaryNav');

if (navToggle && primaryNav) {
  const setMenu = (open) => {
    primaryNav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  };
  const isOpen = () => primaryNav.classList.contains('is-open');

  navToggle.addEventListener('click', () => setMenu(!isOpen()));
  primaryNav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('click', (e) => {
    if (isOpen() && !e.target.closest('.site-header')) setMenu(false);
  });
  // Taps inside an embedded Instagram video never reach this page, but they do blur it
  window.addEventListener('blur', () => setMenu(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      setMenu(false);
      navToggle.focus();
    }
  });
}

// Click-to-play Instagram reel embeds (keeps page fast & avoids Instagram simultaneous embed limits)
document.querySelectorAll('.video-card__embed[data-reel-id]').forEach((container) => {
  const posterBtn = container.querySelector('.reel-poster');
  if (!posterBtn) return;

  posterBtn.addEventListener('click', () => {
    const reelId = container.dataset.reelId;
    const title = container.dataset.reelTitle || 'Instagram reel by @circuslindz';
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.instagram.com/reel/${reelId}/embed/`;
    iframe.title = title;
    iframe.setAttribute('frameborder', '0');
    iframe.setAttribute('scrolling', 'no');
    iframe.setAttribute('allowtransparency', 'true');
    iframe.setAttribute('allowfullscreen', '');
    container.innerHTML = '';
    container.appendChild(iframe);
  });
});

// Filter reels by category
const filterButtons = document.querySelectorAll('.filter-btn');
const videoCards = document.querySelectorAll('.video-card');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const selected = btn.dataset.filter;

    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    videoCards.forEach((card) => {
      const match = selected === 'all' || card.dataset.category === selected;
      card.classList.toggle('is-hidden', !match);
    });
  });
});

// Copy @mikabodywear discount code
const copyCodeBtn = document.getElementById('copyCodeBtn');
const copyCodeHint = document.getElementById('copyCodeHint');

if (copyCodeBtn && copyCodeHint) {
  copyCodeBtn.addEventListener('click', async () => {
    const code = copyCodeBtn.dataset.code || 'lindz15';
    try {
      await navigator.clipboard.writeText(code);
      copyCodeHint.textContent = 'Copied!';
      setTimeout(() => {
        copyCodeHint.textContent = 'Copy';
      }, 1800);
    } catch {
      copyCodeHint.textContent = code;
    }
  });
}

// Coaching Intake Form (FormSubmit.co zero-backend email delivery + mailto: fallback)
const intakeForm = document.getElementById('intakeForm');
const intakeSubmitBtn = document.getElementById('intakeSubmitBtn');
const intakeError = document.getElementById('intakeError');
const intakeConfirmation = document.getElementById('intakeConfirmation');
const confirmBadge = document.getElementById('confirmBadge');
const confirmHeading = document.getElementById('confirmHeading');
const confirmMessage = document.getElementById('confirmMessage');
const confirmSummary = document.getElementById('confirmSummary');
const mailtoFallbackBtn = document.getElementById('mailtoFallbackBtn');
const copyIntakeSummaryBtn = document.getElementById('copyIntakeSummaryBtn');
const resetIntakeBtn = document.getElementById('resetIntakeBtn');

let latestPlainSummary = '';

if (intakeForm && intakeConfirmation) {
  intakeForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = intakeForm.elements.name.value.trim();
    const email = intakeForm.elements.email.value.trim();
    const instagram = intakeForm.elements.instagram.value.trim();
    const level = intakeForm.elements.level.value.trim();
    const schedule = intakeForm.elements.schedule.value.trim();
    const injuries = intakeForm.elements.injuries.value.trim();
    const notes = intakeForm.elements.notes.value.trim();

    const goals = Array.from(intakeForm.querySelectorAll('input[name="goals"]:checked')).map(
      (el) => el.value
    );
    const equipment = Array.from(
      intakeForm.querySelectorAll('input[name="equipment"]:checked')
    ).map((el) => el.value);
    const styleEl = intakeForm.querySelector('input[name="coachingStyle"]:checked');
    const coachingStyle = styleEl ? styleEl.value : 'Online Coaching';
    const wantsIntroCall = introCallBox.checked;

    if (!name || !email || !level || !schedule) {
      intakeError.textContent =
        'Quick check—please fill in your name, email, experience level, and weekly availability so Lindsay knows how to reach you!';
      intakeError.hidden = false;
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      intakeError.textContent = 'That email looks a little off—mind double-checking it?';
      intakeError.hidden = false;
      return;
    }

    intakeError.hidden = true;

    const normalizedIg = instagram ? (instagram.startsWith('@') ? instagram : `@${instagram}`) : '';
    const summaryRows = [
      { label: 'Name', value: name },
      { label: 'Email', value: email },
      ...(normalizedIg ? [{ label: 'Instagram', value: normalizedIg }] : []),
      { label: 'Starting Point', value: level },
      { label: 'Goals', value: goals.length ? goals.join(', ') : 'Exploring & getting strong!' },
      { label: 'Schedule', value: schedule },
      { label: 'Equipment', value: equipment.length ? equipment.join(', ') : 'No gear / flexible' },
      { label: 'Coaching Style', value: coachingStyle },
      { label: 'Injuries / Limitations', value: injuries || 'None shared' },
      { label: 'Intro Call', value: wantsIntroCall ? 'Yes, please' : 'Not requested' },
      ...(notes ? [{ label: 'Notes for Lindsay', value: notes }] : []),
    ];

    latestPlainSummary =
      `Hey Lindsay! Here’s my CircusLindz calisthenics check-in:\n` +
      summaryRows.map((row) => `• ${row.label}: ${row.value}`).join('\n');

    const mailSubject = encodeURIComponent(`CircusLindz Calisthenics Intake — ${name}`);
    const mailBody = encodeURIComponent(latestPlainSummary);
    const mailtoHref = `mailto:${SITE_CONFIG.coachEmail}?subject=${mailSubject}&body=${mailBody}`;

    if (mailtoFallbackBtn) {
      mailtoFallbackBtn.href = mailtoHref;
    }

    let deliveredViaEmailService = false;

    if (!isPlaceholderEmail(SITE_CONFIG.coachEmail)) {
      if (intakeSubmitBtn) {
        intakeSubmitBtn.disabled = true;
        intakeSubmitBtn.textContent = 'Sending to Lindsay…';
      }

      try {
        const res = await fetch(
          `https://formsubmit.co/ajax/${encodeURIComponent(SITE_CONFIG.coachEmail)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              _subject: `CircusLindz Calisthenics Intake — ${name}`,
              _replyto: email,
              _template: 'table',
              name,
              email,
              instagram: normalizedIg || 'Not provided',
              experience_level: level,
              goals: goals.length ? goals.join(', ') : 'Exploring & getting strong',
              schedule,
              equipment: equipment.length ? equipment.join(', ') : 'No gear / flexible',
              coaching_style: coachingStyle,
              injuries_or_limitations: injuries || 'None shared',
              intro_call: wantsIntroCall ? 'Yes, please' : 'Not requested',
              additional_notes: notes || 'None',
            }),
          }
        );
        // FormSubmit replies "200 OK" even when it rejects a message (e.g. the address isn't
        // activated yet), so check the success flag in the reply too. It can be text or true/false.
        const reply = await res.json();
        deliveredViaEmailService = res.ok && String(reply.success) === 'true';
        if (!deliveredViaEmailService) console.warn('FormSubmit:', reply.message);
      } catch {
        deliveredViaEmailService = false;
      } finally {
        if (intakeSubmitBtn) {
          intakeSubmitBtn.disabled = false;
          intakeSubmitBtn.textContent = 'Send My Starting Point to Lindsay →';
        }
      }
    }

    if (confirmBadge) {
      confirmBadge.textContent = deliveredViaEmailService
        ? 'Sent to Lindsay ✨'
        : 'One More Step';
    }

    confirmHeading.textContent = deliveredViaEmailService
      ? `You’re on Lindsay’s radar, ${name}!`
      : `Almost there, ${name}!`;
    confirmMessage.textContent = deliveredViaEmailService
      ? `Your starting point has been emailed straight to Lindsay—they’ll follow up at ${email}${wantsIntroCall ? ' to set up your intro call' : ''}.`
      : `Your check-in hasn’t been sent yet. Please send this summary with your email app, or copy it into a quick DM to @lindsay.calisthenics.`;

    confirmSummary.innerHTML = '';
    summaryRows.forEach((row) => {
      const item = document.createElement('div');
      item.className = 'confirm-summary__item';
      const strong = document.createElement('strong');
      strong.textContent = row.label;
      const span = document.createElement('span');
      span.textContent = row.value;
      item.append(strong, span);
      confirmSummary.appendChild(item);
    });

    intakeForm.hidden = true;
    intakeConfirmation.hidden = false;
    intakeConfirmation.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  if (copyIntakeSummaryBtn) {
    copyIntakeSummaryBtn.addEventListener('click', async () => {
      if (!latestPlainSummary) return;
      try {
        await navigator.clipboard.writeText(latestPlainSummary);
        copyIntakeSummaryBtn.textContent = 'Copied! Ready for DM ✓';
        setTimeout(() => {
          copyIntakeSummaryBtn.textContent = 'Copy Summary for IG DM';
        }, 2400);
      } catch {
        copyIntakeSummaryBtn.textContent = 'Select & Copy Above';
      }
    });
  }

  if (resetIntakeBtn) {
    resetIntakeBtn.addEventListener('click', () => {
      intakeConfirmation.hidden = true;
      intakeForm.hidden = false;
    });
  }
}
