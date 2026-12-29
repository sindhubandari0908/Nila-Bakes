/* =========================================================
   NILA BAKES — VANILLA JAVASCRIPT
   Handles:
   1. Sticky header shadow on scroll
   2. Responsive mobile hamburger navigation menu
   3. Active navigation link highlighting on scroll
   4. "Order This" buttons selecting the product & scrolling to form
   5. Dynamic minimum pickup date (today's local date)
   6. Complete client-side order enquiry form validation
   7. Subtle scroll-reveal animations using IntersectionObserver
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // Element references
  const siteHeader = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const primaryNav = document.getElementById('primaryNav');
  const navLinks = document.querySelectorAll('.primary-nav a');
  const sections = document.querySelectorAll('main section[id]');
  const orderThisButtons = document.querySelectorAll('.order-this-btn');

  // Form elements
  const orderForm = document.getElementById('orderForm');
  const fullNameInput = document.getElementById('fullName');
  const phoneNumberInput = document.getElementById('phoneNumber');
  const bakeryItemSelect = document.getElementById('bakeryItem');
  const pickupDateInput = document.getElementById('pickupDate');

  // Error message containers
  const fullNameError = document.getElementById('fullNameError');
  const phoneNumberError = document.getElementById('phoneNumberError');
  const bakeryItemError = document.getElementById('bakeryItemError');
  const pickupDateError = document.getElementById('pickupDateError');

  // Success message banner
  const formSuccess = document.getElementById('formSuccess');
  const formSuccessText = document.getElementById('formSuccessText');

  // Back to Top button
  const backToTopBtn = document.getElementById('backToTop');

  /* -------------------------------------------------------
     1. HELPER: GET TODAY'S LOCAL DATE IN YYYY-MM-DD FORMAT
     Using local date avoids timezone shifts caused by toISOString().
     ------------------------------------------------------- */
  function getTodayDateString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function setMinimumPickupDate() {
    if (pickupDateInput) {
      pickupDateInput.setAttribute('min', getTodayDateString());
    }
  }

  setMinimumPickupDate();

  /* -------------------------------------------------------
     2. MOBILE HAMBURGER NAVIGATION MENU
     ------------------------------------------------------- */
  function closeMobileMenu() {
    primaryNav.classList.remove('is-open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  function toggleMobileMenu() {
    const isOpen = primaryNav.classList.toggle('is-open');
    navToggle.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', toggleMobileMenu);

    // Close menu automatically when a navigation link or CTA button is clicked
    navLinks.forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close menu when clicking outside the header
    document.addEventListener('click', (event) => {
      if (
        primaryNav.classList.contains('is-open') &&
        !siteHeader.contains(event.target)
      ) {
        closeMobileMenu();
      }
    });

    // Close menu on Escape key press for accessibility
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        closeMobileMenu();
        navToggle.focus();
      }
    });
  }

  /* -------------------------------------------------------
     3. HEADER SCROLL EFFECT & ACTIVE NAV LINK HIGHLIGHT
     ------------------------------------------------------- */
  function handleScrollState() {
    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', window.scrollY > 24);
    }

    const scrollPosition = window.scrollY + 130;
    let currentSectionId = 'home';

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    document.querySelectorAll('.nav-link').forEach((link) => {
      const target = link.getAttribute('href').replace('#', '');
      link.classList.toggle('active', target === currentSectionId);
    });

    // Show Back to Top button after scrolling down
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', window.scrollY > 360);
    }
  }

  window.addEventListener('scroll', handleScrollState, { passive: true });
  handleScrollState();

  /* -------------------------------------------------------
     4. "ORDER THIS" BUTTONS ON PRODUCT CARDS
     Selects the corresponding product in the dropdown and
     smoothly scrolls to the order enquiry form.
     ------------------------------------------------------- */
  orderThisButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const productName = button.getAttribute('data-product');
      const orderSection = document.getElementById('order');

      if (bakeryItemSelect && productName) {
        bakeryItemSelect.value = productName;
        clearFieldError(bakeryItemSelect, bakeryItemError);

        // Hide any previous success message so the user sees the new selection clearly
        hideSuccessMessage();

        // Briefly highlight the dropdown to give visual confirmation
        bakeryItemSelect.classList.add('is-highlighted');
        setTimeout(() => {
          bakeryItemSelect.classList.remove('is-highlighted');
        }, 1600);
      }

      if (orderSection) {
        orderSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* -------------------------------------------------------
     5. FORM VALIDATION HELPERS
     ------------------------------------------------------- */
  function showFieldError(inputElement, errorElement, message) {
    inputElement.classList.add('is-invalid');
    inputElement.setAttribute('aria-invalid', 'true');
    errorElement.textContent = message;
  }

  function clearFieldError(inputElement, errorElement) {
    inputElement.classList.remove('is-invalid');
    inputElement.removeAttribute('aria-invalid');
    errorElement.textContent = '';
  }

  function hideSuccessMessage() {
    if (formSuccess) {
      formSuccess.hidden = true;
      formSuccessText.textContent = '';
    }
  }

  // A. Full Name validation
  function validateFullName() {
    const value = fullNameInput.value.trim();
    if (!value) {
      showFieldError(fullNameInput, fullNameError, 'Please enter your full name.');
      return false;
    }
    clearFieldError(fullNameInput, fullNameError);
    return true;
  }

  // B. Phone Number validation (must be exactly 10 digits, no letters or special characters)
  function validatePhoneNumber() {
    const value = phoneNumberInput.value.trim();
    const tenDigitPattern = /^\d{10}$/;
    if (!tenDigitPattern.test(value)) {
      showFieldError(
        phoneNumberInput,
        phoneNumberError,
        'Please enter a valid 10-digit phone number.'
      );
      return false;
    }
    clearFieldError(phoneNumberInput, phoneNumberError);
    return true;
  }

  // C. Bakery Item validation
  function validateBakeryItem() {
    if (!bakeryItemSelect.value) {
      showFieldError(bakeryItemSelect, bakeryItemError, 'Please select a bakery item.');
      return false;
    }
    clearFieldError(bakeryItemSelect, bakeryItemError);
    return true;
  }

  // D. Pickup Date validation (cannot be empty or earlier than today)
  function validatePickupDate() {
    const selectedDate = pickupDateInput.value;
    const todayDate = getTodayDateString();

    if (!selectedDate) {
      showFieldError(pickupDateInput, pickupDateError, 'Please select a pickup date.');
      return false;
    }

    if (selectedDate < todayDate) {
      showFieldError(
        pickupDateInput,
        pickupDateError,
        'Pickup date cannot be earlier than today.'
      );
      return false;
    }

    clearFieldError(pickupDateInput, pickupDateError);
    return true;
  }

  /* -------------------------------------------------------
     6. LIVE ERROR REMOVAL WHEN USER CORRECTS A FIELD
     ------------------------------------------------------- */
  if (fullNameInput) {
    fullNameInput.addEventListener('input', () => {
      if (fullNameInput.classList.contains('is-invalid')) {
        validateFullName();
      }
    });
  }

  if (phoneNumberInput) {
    phoneNumberInput.addEventListener('input', () => {
      if (phoneNumberInput.classList.contains('is-invalid')) {
        validatePhoneNumber();
      }
    });
  }

  if (bakeryItemSelect) {
    bakeryItemSelect.addEventListener('change', () => {
      if (bakeryItemSelect.classList.contains('is-invalid')) {
        validateBakeryItem();
      }
    });
  }

  if (pickupDateInput) {
    pickupDateInput.addEventListener('input', () => {
      if (pickupDateInput.classList.contains('is-invalid')) {
        validatePickupDate();
      }
    });
    pickupDateInput.addEventListener('change', () => {
      if (pickupDateInput.classList.contains('is-invalid')) {
        validatePickupDate();
      }
    });
  }

  /* -------------------------------------------------------
     7. FORM SUBMISSION HANDLER
     ------------------------------------------------------- */
  if (orderForm) {
    orderForm.addEventListener('submit', (event) => {
      event.preventDefault();
      hideSuccessMessage();

      // Run all validations so every missing/invalid field shows its error message
      const isNameValid = validateFullName();
      const isPhoneValid = validatePhoneNumber();
      const isItemValid = validateBakeryItem();
      const isDateValid = validatePickupDate();

      const isFormValid = isNameValid && isPhoneValid && isItemValid && isDateValid;

      if (!isFormValid) {
        // Move focus to the first invalid field for better usability
        const firstInvalid = orderForm.querySelector('.is-invalid');
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      // Show exact requested success message
      formSuccessText.textContent =
        'Thank you for choosing Nila Bakes! Your order enquiry has been submitted successfully. We look forward to serving you!';
      formSuccess.hidden = false;

      // Reset the form and keep today's minimum date active
      orderForm.reset();
      setMinimumPickupDate();

      // Scroll the success message into clear view on smaller screens
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  /* -------------------------------------------------------
     8. SUBTLE SCROLL-REVEAL ANIMATIONS
     ------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  } else {
    // Fallback for very old browsers: show all elements immediately
    revealElements.forEach((element) => {
      element.classList.add('is-visible');
    });
  }

  /* -------------------------------------------------------
     9. BACK TO TOP BUTTON INTERACTION
     ------------------------------------------------------- */
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});
