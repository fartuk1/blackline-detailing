const studioLayout = document.querySelector(".studio-layout");

if (studioLayout && "IntersectionObserver" in window) {
  const studioObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;

    studioLayout.classList.add("studio-visible");
    studioObserver.disconnect();
  }, { threshold: 0.12 });

  studioObserver.observe(studioLayout);
}
