'use strict';

/* =========================================================
   CLOUDExify — Luxury Dental Clinic
   Project 3 | CloudExify Summer Internship 2026
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* =======================================================
     1. MOBILE NAVBAR
     ======================================================= */

  const navbarToggler = document.querySelector('.navbar-toggler');
  const navbarCollapse = document.querySelector('#mainNav');
  const navLinks = document.querySelectorAll('.navbar-nav .nav-link');

  if (navbarToggler && navbarCollapse) {

    navLinks.forEach(link => {
      link.addEventListener('click', () => {

        if (
          navbarCollapse.classList.contains('show') &&
          window.bootstrap
        ) {
          const collapseInstance =
            bootstrap.Collapse.getInstance(navbarCollapse) ||
            new bootstrap.Collapse(navbarCollapse, {
              toggle: false
            });

          collapseInstance.hide();
        }

      });
    });

  }


  /* =======================================================
     2. NAVBAR SCROLL EFFECT
     ======================================================= */

  const navbar = document.querySelector('.navbar');

  const handleNavbarScroll = () => {

    if (!navbar) return;

    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

  };

  window.addEventListener(
    'scroll',
    handleNavbarScroll,
    { passive: true }
  );

  handleNavbarScroll();


  /* =======================================================
     3. SMOOTH SCROLL
     ======================================================= */

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener('click', event => {

      const targetId = anchor.getAttribute('href');

      if (!targetId || targetId === '#') {
        return;
      }

      const target = document.querySelector(targetId);

      if (!target) {
        return;
      }

      event.preventDefault();

      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });

    });

  });


  /* =======================================================
     4. ANIMATED STATISTICS COUNTER
     ======================================================= */

  const statNumbers =
    document.querySelectorAll('.stat-number[data-target]');

  const animateCounter = element => {

    const target = Number(element.dataset.target);

    if (Number.isNaN(target)) {
      return;
    }

    const duration = 1800;
    const startTime = performance.now();

    const updateCounter = currentTime => {

      const elapsed = currentTime - startTime;

      const progress =
        Math.min(elapsed / duration, 1);

      // Ease-out animation
      const easedProgress =
        1 - Math.pow(1 - progress, 3);

      const currentValue =
        Math.floor(easedProgress * target);

      element.textContent =
        currentValue.toLocaleString();

      if (progress < 1) {

        requestAnimationFrame(updateCounter);

      } else {

        element.textContent =
          target.toLocaleString();

      }

    };

    requestAnimationFrame(updateCounter);

  };


  if (
    'IntersectionObserver' in window &&
    statNumbers.length
  ) {

    const statsObserver =
      new IntersectionObserver(
        entries => {

          entries.forEach(entry => {

            if (!entry.isIntersecting) {
              return;
            }

            const number = entry.target;

            if (number.dataset.animated === 'true') {
              return;
            }

            number.dataset.animated = 'true';

            animateCounter(number);

            statsObserver.unobserve(number);

          });

        },
        {
          threshold: 0.5
        }
      );

    statNumbers.forEach(number => {
      statsObserver.observe(number);
    });

  } else {

    statNumbers.forEach(number => {

      const target =
        Number(number.dataset.target);

      if (!Number.isNaN(target)) {

        number.textContent =
          target.toLocaleString();

      }

    });

  }


  /* =======================================================
     5. BEFORE / AFTER IMAGE SLIDER
     ======================================================= */

  const comparison =
    document.querySelector('#beforeAfter');

  const beforeWrapper =
    comparison?.querySelector('.before-image-wrapper');

  const sliderHandle =
    document.querySelector('#sliderHandle');

  if (
    comparison &&
    beforeWrapper &&
    sliderHandle
  ) {

    let sliderPosition = 50;
    let isDragging = false;


    /*
       FIX: previously this shrank beforeWrapper's WIDTH (%) while the
       before-image inside had width:100vw. That only lined up with the
       after-image when the container spanned the full viewport width,
       which it doesn't (max-width:1000px, centered) — so before/after
       slices were misaligned on both desktop and mobile.

       Now the wrapper always stays 100% of the container, and we reveal
       it with clip-path instead. The image inside is width:100% of the
       wrapper, so it always matches the after-image beneath it exactly.
    */

    const applyClip = percentage => {

      beforeWrapper.style.clipPath =
        `inset(0 ${100 - percentage}% 0 0)`;

      sliderHandle.style.left =
        `${percentage}%`;

      sliderHandle.setAttribute(
        'aria-valuenow',
        String(Math.round(percentage))
      );

    };


    const updateSlider = clientX => {

      const rect =
        comparison.getBoundingClientRect();

      if (!rect.width) {
        return;
      }

      let percentage =
        ((clientX - rect.left) / rect.width) * 100;

      percentage =
        Math.max(0, Math.min(100, percentage));

      sliderPosition = percentage;

      applyClip(percentage);

    };


    const updateSliderFromKeyboard = percentage => {

      percentage =
        Math.max(0, Math.min(100, percentage));

      sliderPosition = percentage;

      applyClip(percentage);

    };


    /* Pointer Down */

    const startDragging = event => {

      event.preventDefault();

      isDragging = true;

      comparison.classList.add('is-dragging');

      if (sliderHandle.setPointerCapture) {
        try {
          sliderHandle.setPointerCapture(
            event.pointerId
          );
        } catch (error) {
          // Pointer capture may not be available
        }
      }

      updateSlider(event.clientX);

    };


    /* Pointer Move */

    const handlePointerMove = event => {

      if (!isDragging) {
        return;
      }

      updateSlider(event.clientX);

    };


    /* Pointer Up */

    const stopDragging = () => {

      if (!isDragging) {
        return;
      }

      isDragging = false;

      comparison.classList.remove(
        'is-dragging'
      );

    };


    sliderHandle.addEventListener(
      'pointerdown',
      startDragging
    );

    window.addEventListener(
      'pointermove',
      handlePointerMove
    );

    window.addEventListener(
      'pointerup',
      stopDragging
    );

    window.addEventListener(
      'pointercancel',
      stopDragging
    );


    /* Clicking comparison moves divider */

    comparison.addEventListener(
      'pointerdown',
      event => {

        if (event.target === sliderHandle) {
          return;
        }

        updateSlider(event.clientX);

      }
    );


    /* Accessibility */

    sliderHandle.setAttribute(
      'role',
      'slider'
    );

    sliderHandle.setAttribute(
      'tabindex',
      '0'
    );

    sliderHandle.setAttribute(
      'aria-valuemin',
      '0'
    );

    sliderHandle.setAttribute(
      'aria-valuemax',
      '100'
    );

    sliderHandle.setAttribute(
      'aria-valuenow',
      '50'
    );

    sliderHandle.setAttribute(
      'aria-label',
      'Before and after comparison slider'
    );


    /* Set initial clip so it matches the 50% starting handle position */

    applyClip(sliderPosition);


    /* Keyboard Controls */

    sliderHandle.addEventListener(
      'keydown',
      event => {

        let nextPosition =
          sliderPosition;

        const step = 5;

        switch (event.key) {

          case 'ArrowLeft':
          case 'ArrowDown':

            nextPosition -= step;
            break;

          case 'ArrowRight':
          case 'ArrowUp':

            nextPosition += step;
            break;

          case 'Home':

            nextPosition = 0;
            break;

          case 'End':

            nextPosition = 100;
            break;

          default:
            return;

        }

        event.preventDefault();

        updateSliderFromKeyboard(
          nextPosition
        );

      }
    );

  }


  /* =======================================================
     6. APPOINTMENT DATE SETUP
     ======================================================= */

  const appointmentDate =
    document.querySelector('#appointmentDate');

  if (appointmentDate) {

    const today = new Date();

    const year =
      today.getFullYear();

    const month =
      String(today.getMonth() + 1)
        .padStart(2, '0');

    const day =
      String(today.getDate())
        .padStart(2, '0');

    appointmentDate.min =
      `${year}-${month}-${day}`;

  }


  /* =======================================================
     7. APPOINTMENT FORM VALIDATION & SUBMISSION
     ======================================================= */

  const appointmentForm =
    document.querySelector('#appointmentForm');

  const appointmentStatus =
    document.querySelector('#appointmentStatus');

  if (appointmentForm) {

    appointmentForm.addEventListener(
      'submit',
      event => {

        event.preventDefault();
        event.stopPropagation();


        /* Browser validation */

        if (!appointmentForm.checkValidity()) {

          appointmentForm.classList.add(
            'was-validated'
          );

          if (appointmentStatus) {

            appointmentStatus.textContent =
              'Please complete all required fields correctly.';

            appointmentStatus.classList.remove(
              'success',
              'error'
            );

            appointmentStatus.classList.add(
              'error'
            );

          }

          return;

        }


        appointmentForm.classList.add(
          'was-validated'
        );


        /* Get form values */

        const name =
          document.querySelector('#patientName')?.value.trim();

        const service =
          document.querySelector('#serviceType');

        const selectedService =
          service?.options[
            service.selectedIndex
          ]?.text || 'your selected service';


        /* Frontend booking simulation */

        if (appointmentStatus) {

          appointmentStatus.textContent =
            `Thank you${name ? `, ${name}` : ''}! ` +
            `Your appointment request for ${selectedService} ` +
            `has been received. Our team will contact you shortly.`;

          appointmentStatus.classList.remove(
            'error'
          );

          appointmentStatus.classList.add(
            'success'
          );

        }


        /* Disable submit button */

        const submitButtons =
          appointmentForm.querySelectorAll(
            'button[type="submit"]'
          );

        submitButtons.forEach(button => {

          button.disabled = true;

          button.dataset.originalText =
            button.innerHTML;

          button.innerHTML =
            'Appointment Requested <i class="bi bi-check-circle"></i>';

        });


        /* Reset form after delay */

        setTimeout(() => {

          appointmentForm.reset();

          appointmentForm.classList.remove(
            'was-validated'
          );


          if (appointmentStatus) {

            appointmentStatus.textContent = '';

            appointmentStatus.classList.remove(
              'success',
              'error'
            );

          }


          submitButtons.forEach(button => {

            button.disabled = false;

            if (button.dataset.originalText) {

              button.innerHTML =
                button.dataset.originalText;

              delete button.dataset.originalText;

            }

          });

        }, 5000);

      }
    );

  }


  /* =======================================================
     8. PHONE INPUT — BASIC CLEANUP
     ======================================================= */

  const phoneInput =
    document.querySelector('#patientPhone');

  if (phoneInput) {

    phoneInput.addEventListener(
      'input',
      () => {

        phoneInput.value =
          phoneInput.value.replace(
            /[^\d+\-\s()]/g,
            ''
          );

      }
    );

  }


  /* =======================================================
     9. SCROLL REVEAL ANIMATIONS
     ======================================================= */

  const revealElements =
    document.querySelectorAll(
      '.reveal, .fade-up'
    );

  if (
    'IntersectionObserver' in window &&
    revealElements.length
  ) {

    const revealObserver =
      new IntersectionObserver(
        entries => {

          entries.forEach(entry => {

            if (!entry.isIntersecting) {
              return;
            }

            entry.target.classList.add(
              'visible'
            );

            revealObserver.unobserve(
              entry.target
            );

          });

        },
        {
          threshold: 0.15
        }
      );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

  } else {

    revealElements.forEach(element => {

      element.classList.add(
        'visible'
      );

    });

  }


  /* =======================================================
     10. ACTIVE NAVIGATION LINK
     ======================================================= */

  const sections =
    document.querySelectorAll(
      'main section[id]'
    );

  const navigationLinks =
    document.querySelectorAll(
      '.navbar-nav .nav-link'
    );

  if (
    'IntersectionObserver' in window &&
    sections.length &&
    navigationLinks.length
  ) {

    const sectionObserver =
      new IntersectionObserver(
        entries => {

          entries.forEach(entry => {

            if (!entry.isIntersecting) {
              return;
            }

            const sectionId =
              entry.target.getAttribute('id');

            navigationLinks.forEach(link => {

              const href =
                link.getAttribute('href');

              link.classList.toggle(
                'active',
                href === `#${sectionId}`
              );

            });

          });

        },
        {
          rootMargin:
            '-25% 0px -65% 0px',
          threshold: 0
        }
      );


    sections.forEach(section => {
      sectionObserver.observe(section);
    });

  }


  /* =======================================================
     11. APPOINTMENT MODAL RESET
     ======================================================= */

  const appointmentModal =
    document.querySelector('#appointmentModal');

  if (appointmentModal) {

    appointmentModal.addEventListener(
      'hidden.bs.modal',
      () => {

        if (!appointmentForm) {
          return;
        }


        appointmentForm.reset();

        appointmentForm.classList.remove(
          'was-validated'
        );


        if (appointmentStatus) {

          appointmentStatus.textContent = '';

          appointmentStatus.classList.remove(
            'success',
            'error'
          );

        }


        appointmentForm
          .querySelectorAll(
            'button[type="submit"]'
          )
          .forEach(button => {

            button.disabled = false;

            if (button.dataset.originalText) {

              button.innerHTML =
                button.dataset.originalText;

              delete button.dataset.originalText;

            }

          });

      }
    );

  }


  /* =======================================================
     12. UPDATE FOOTER YEAR
     ======================================================= */

  const footerYear =
    document.querySelector('#footerYear');

  if (footerYear) {

    footerYear.textContent =
      new Date().getFullYear();

  }


  /* =======================================================
     13. CONSOLE CONFIRMATION
     ======================================================= */

  console.log(
    'Aurelia Dental — Project 3 initialized successfully.'
  );

});