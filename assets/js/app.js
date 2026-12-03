(() => {
  const scrollContainer = document.querySelector('.bg-fixed');

  function scrollToElement(selector, focusInputSelector) {
    const target = document.querySelector(selector);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (focusInputSelector) {
      setTimeout(() => {
        const input = document.querySelector(focusInputSelector);
        if (input) input.focus({ preventScroll: true });
      }, 450);
    }
  }

  // 1. CTA Buttons navigation
  const orderNowBtnIds = [
    'button-vHM4oHu8Iy_btn',
    'button-reT7LZCtF-_btn',
    'button-AsoDJxnsVM_btn',
    'button-9pQ2olCFWf_btn',
    'button-DtGlYjLGm9_btn',
    'button--PsBa5Il3Q_btn'
  ];

  orderNowBtnIds.forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener('click', () => {
        scrollToElement('#sub-heading-nSbpBbClJct');
      });
    }
  });

  const acceptBtn = document.getElementById('button-MvZyKzuCCff_btn');
  if (acceptBtn) {
    acceptBtn.addEventListener('click', () => {
      scrollToElement('#form-SIhh7uBB3o', '#full_name');
    });
  }

  // 2. Interactive Carousels (5 sliders, 4 slides each)
  document.querySelectorAll('.c-image-slider').forEach((sliderEl) => {
    const track = sliderEl.querySelector('.carousel__slides');
    const slides = sliderEl.querySelectorAll('.carousel__slide');
    const dots = sliderEl.querySelectorAll('.carousel__pagination');
    const prevArrow = sliderEl.querySelector('.carousel__arrow svg:first-child');
    const nextArrow = sliderEl.querySelector('.carousel__arrow svg:last-child');
    if (!track || slides.length === 0) return;

    let currentIndex = 0;
    let timer = null;

    function goTo(index) {
      currentIndex = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
      dots.forEach((dot, i) => {
        dot.classList.toggle('carousel__pagination-active', i === currentIndex);
        dot.classList.toggle('carousel__pagination-inactive', i !== currentIndex);
      });
    }

    function startAutoplay() {
      stopAutoplay();
      timer = setInterval(() => goTo(currentIndex + 1), 3500);
    }

    function stopAutoplay() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    if (prevArrow) {
      prevArrow.addEventListener('click', (e) => {
        e.preventDefault();
        goTo(currentIndex - 1);
        startAutoplay();
      });
    }

    if (nextArrow) {
      nextArrow.addEventListener('click', (e) => {
        e.preventDefault();
        goTo(currentIndex + 1);
        startAutoplay();
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        goTo(idx);
        startAutoplay();
      });
    });

    slides.forEach((slide) => {
      slide.addEventListener('click', (e) => e.preventDefault());
    });

    sliderEl.addEventListener('mouseenter', stopAutoplay);
    sliderEl.addEventListener('mouseleave', startAutoplay);

    goTo(0);
    startAutoplay();
  });

  // 3. Interactive Video Player UI (poster + sound toggle + simulated timeline + quality + fullscreen)
  document.querySelectorAll('.c-video').forEach((videoWrap) => {
    const vjs = videoWrap.querySelector('.video-js');
    const soundBtn = videoWrap.querySelector('.enable-sound-button');
    const soundLabel = videoWrap.querySelector('.enable-sound-label');
    const muteBtn = videoWrap.querySelector('.vjs-mute-control');
    const posterImg = videoWrap.querySelector('.vjs-poster-img');
    const playProgress = videoWrap.querySelector('.vjs-play-progress');
    const progressHolder = videoWrap.querySelector('.vjs-progress-holder');
    const qualityBtn = videoWrap.querySelector('.vjs-quality-selector > button');
    const qualityPopup = videoWrap.querySelector('.vjs-quality-menu-popup');
    const fullscreenBtn = videoWrap.querySelector('.vjs-fullscreen-control');
    if (!vjs) return;

    const totalSec = Number(vjs.dataset.duration || 30);
    let currentSec = Number(vjs.dataset.initialTime || 0);
    let playing = true;
    let muted = true;
    let playInterval = null;

    function formatTime(s) {
      const mins = Math.floor(s / 60);
      const secs = Math.floor(s % 60);
      return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    function updateProgressUI() {
      const pct = Math.min(100, Math.max(0, (currentSec / totalSec) * 100));
      if (playProgress) playProgress.style.width = `${pct.toFixed(2)}%`;
      if (progressHolder) {
        progressHolder.setAttribute('aria-valuenow', pct.toFixed(2));
        progressHolder.setAttribute('aria-valuetext', `${formatTime(currentSec)} of ${formatTime(totalSec)}`);
      }
    }

    function setMuted(nextMuted) {
      muted = nextMuted;
      if (muteBtn) {
        muteBtn.classList.toggle('vjs-vol-0', muted);
        muteBtn.classList.toggle('vjs-vol-3', !muted);
        muteBtn.title = muted ? 'Unmute' : 'Mute';
      }
      if (soundBtn && soundLabel) {
        soundLabel.textContent = muted ? 'Enable sound' : 'Sound enabled';
        soundBtn.style.opacity = muted ? '1' : '0.85';
      }
    }

    function setPlaying(nextPlaying) {
      playing = nextPlaying;
      vjs.classList.toggle('is-paused', !playing);
      vjs.classList.toggle('vjs-playing', playing);
      vjs.classList.toggle('vjs-paused', !playing);
      if (playInterval) {
        clearInterval(playInterval);
        playInterval = null;
      }
      if (playing) {
        playInterval = setInterval(() => {
          currentSec = currentSec + 0.5 >= totalSec ? 0 : currentSec + 0.5;
          updateProgressUI();
        }, 500);
      }
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', () => setMuted(!muted));
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => setMuted(!muted));
    }

    if (posterImg) {
      posterImg.addEventListener('click', () => setPlaying(!playing));
    }

    if (progressHolder) {
      progressHolder.addEventListener('click', (e) => {
        const rect = progressHolder.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        currentSec = ratio * totalSec;
        updateProgressUI();
      });
    }

    if (qualityBtn && qualityPopup) {
      qualityBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = qualityPopup.classList.toggle('open');
        qualityBtn.setAttribute('aria-expanded', String(isOpen));
      });
      qualityPopup.querySelectorAll('.vjs-quality-option').forEach((opt) => {
        opt.addEventListener('click', () => {
          qualityPopup.querySelectorAll('.vjs-quality-option').forEach((o) => o.classList.remove('active'));
          opt.classList.add('active');
          qualityPopup.classList.remove('open');
          qualityBtn.setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('click', () => {
        qualityPopup.classList.remove('open');
        qualityBtn.setAttribute('aria-expanded', 'false');
      });
    }

    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          vjs.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });
    }

    updateProgressUI();
    setPlaying(true);
  });

  // 4. Order Form Client-Side Validation & Web3Forms Submission
  const WEB3FORMS_ACCESS_KEY = 'ee1056ea-cdcd-4838-8574-d2f3614f872f';
  const formWrap = document.getElementById('_builder-form');
  if (formWrap) {
    const requiredFields = [
      { id: 'full_name', msg: 'Full Name is required' },
      { id: 'phone', msg: 'Phone is required' },
      { id: 'address', msg: 'Address is required' },
      { id: 'city', msg: 'City is required' },
      { id: 'state', msg: 'State is required' }
    ];

    const submitBtn = formWrap.querySelector('button[type="submit"]');
    const submitTitleEl = submitBtn ? submitBtn.querySelector('.button-text p') : null;
    const submitSubEl = submitBtn ? submitBtn.querySelector('div[style*="font-size:17px"] p') : null;
    const confirmationBox = document.getElementById('order-confirmation-box');

    function setFieldError(fieldId, message) {
      const input = document.getElementById(fieldId);
      const errEl = document.getElementById(`err-${fieldId}`);
      if (!input || !errEl) return;
      if (message) {
        input.classList.add('is-invalid');
        errEl.textContent = message;
        errEl.classList.add('visible');
      } else {
        input.classList.remove('is-invalid');
        errEl.textContent = '';
        errEl.classList.remove('visible');
      }
    }

    function setSubmitting(isSubmitting) {
      if (!submitBtn) return;
      submitBtn.disabled = isSubmitting;
      if (submitTitleEl) submitTitleEl.textContent = isSubmitting ? 'SENDING...' : 'ORDER NOW';
      if (submitSubEl) submitSubEl.textContent = isSubmitting ? 'Submitting your order...' : '(Free Delivery Nationwide)';
    }

    requiredFields.forEach(({ id }) => {
      const input = document.getElementById(id);
      if (input) {
        input.addEventListener('input', () => {
          if (input.value.trim()) setFieldError(id, '');
        });
      }
    });

    if (submitBtn) {
      submitBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        if (submitBtn.disabled) return;
        let firstInvalid = null;

        requiredFields.forEach(({ id, msg }) => {
          const input = document.getElementById(id);
          const val = input ? input.value.trim() : '';
          if (!val) {
            setFieldError(id, msg);
            if (!firstInvalid && input) firstInvalid = input;
          } else {
            setFieldError(id, '');
          }
        });

        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        const values = Object.fromEntries(
          requiredFields.map(({ id }) => [id, document.getElementById(id).value.trim()])
        );

        if (confirmationBox) {
          confirmationBox.classList.remove('visible', 'is-error');
        }

        setSubmitting(true);

        try {
          const response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json'
            },
            body: JSON.stringify({
              access_key: WEB3FORMS_ACCESS_KEY,
              subject: 'New Car Scanner Order (₦28,500 - Payment on Delivery)',
              from_name: values.full_name,
              name: values.full_name,
              full_name: values.full_name,
              phone: values.phone,
              address: values.address,
              town: values.city,
              city: values.city,
              state: values.state,
              price: '₦28,500',
              payment_method: 'Payment on Delivery',
              botcheck: false
            })
          });

          const result = await response.json();
          if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to submit order. Please try again.');
          }

          if (confirmationBox) {
            confirmationBox.classList.remove('is-error');
            confirmationBox.innerHTML = `
              <h3>Order Received!</h3>
              <p>Thank you, <strong>${escapeHtml(values.full_name)}</strong>. Your order for <strong>The Best Diagnostics Car Scanner</strong> has been submitted for <strong>Payment on Delivery (₦28,500)</strong>.</p>
              <p style="margin-top: 8px; color: #d6bcfa;">
                <strong>Phone:</strong> ${escapeHtml(values.phone)}<br>
                <strong>Delivery Address:</strong> ${escapeHtml(values.address)}, ${escapeHtml(values.city)}, ${escapeHtml(values.state)}
              </p>
              <button type="button" class="reset-order-btn">Place Another Order</button>
            `;
            confirmationBox.classList.add('visible');
            const resetBtn = confirmationBox.querySelector('.reset-order-btn');
            if (resetBtn) {
              resetBtn.addEventListener('click', () => {
                confirmationBox.classList.remove('visible', 'is-error');
                requiredFields.forEach(({ id }) => {
                  const input = document.getElementById(id);
                  if (input) input.value = '';
                });
              });
            }
          }
        } catch (err) {
          if (confirmationBox) {
            confirmationBox.classList.add('is-error', 'visible');
            confirmationBox.innerHTML = `
              <h3>Submission Failed</h3>
              <p>${escapeHtml(err && err.message ? err.message : 'Network error. Please check your connection and try again.')}</p>
            `;
          }
        } finally {
          setSubmitting(false);
        }
      });
    }
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})();
