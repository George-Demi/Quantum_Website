// ====== MOBILE HAMBURGER MENU FUNCTIONALITY ======
// Shared across all pages - only runs when hamburger elements exist

document.addEventListener("DOMContentLoaded", () => {
  const hamburger = document.getElementById('hamburger-btn');
  const navMobile = document.getElementById('nav-mobile');
  const navOverlay = document.getElementById('nav-overlay');
  const navClose = document.getElementById('nav-close');

  // Only initialize hamburger menu if elements exist
  if (hamburger && navMobile && navOverlay && navClose) {

    // Function to open mobile menu
    function openMobileMenu() {
      hamburger.classList.add('active');
      navMobile.classList.add('active');
      navOverlay.classList.add('active');
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    // Function to close mobile menu
    function closeMobileMenu() {
      hamburger.classList.remove('active');
      navMobile.classList.remove('active');
      navOverlay.classList.remove('active');
      document.body.style.overflow = ''; // Restore scrolling
    }

    // Hamburger button click handler
    hamburger.addEventListener('click', function() {
      if (navMobile.classList.contains('active')) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    // Close when clicking overlay
    navOverlay.addEventListener('click', closeMobileMenu);

    // Close when clicking close button
    navClose.addEventListener('click', closeMobileMenu);

    // Close when clicking any mobile menu link
    const mobileLinks = document.querySelectorAll('.nav-mobile-menu a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close menu when resizing from mobile to desktop
    window.addEventListener('resize', function() {
      if (window.innerWidth > 768) {
        closeMobileMenu();
      }
    });

    // Close menu when pressing Escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && navMobile.classList.contains('active')) {
        closeMobileMenu();
      }
    });
  }
});
