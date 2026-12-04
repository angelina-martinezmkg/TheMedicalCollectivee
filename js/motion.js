const motionPreference = window.matchMedia('(prefers-reduced-motion: no-preference)');

if (motionPreference.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('reveal-pending');
      observer.unobserve(entry.target);
    }
  });

  const elements = Array.from(document.querySelectorAll('[data-reveal]')).filter(
    (element) => element.getBoundingClientRect().top >= window.innerHeight
  );

  for (const element of elements) {
    element.classList.add('reveal-pending');
    observer.observe(element);
  }

  motionPreference.addEventListener('change', () => {
    observer.disconnect();
    for (const element of elements) element.classList.remove('reveal-pending');
  }, { once: true });
}
