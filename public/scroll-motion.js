(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  const sections = [...document.querySelectorAll(".feature, .downloads")];
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) reveal(entry.target);
    }
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  function reveal(section) {
    section.dataset.motion = "revealed";
    observer.unobserve(section);
  }

  for (const section of sections) {
    const items = [...section.querySelectorAll(
      ".feature-copy, .feature > .preview-frame, .product-editor, .sync-desktop, .sync-phone, .sync-connection, .download-intro, .platform",
    )];
    items.forEach((item, index) => {
      item.classList.add("motion-item");
      item.style.setProperty("--enter-delay", `${Math.min(index, 4) * 70}ms`);
    });
    if (section.matches(".feature:not(.editor-feature):not(.sync-feature)")) {
      section.querySelectorAll(".product-event:not(.demo-event)").forEach((item, index) => {
        item.classList.add("motion-event");
        item.style.setProperty("--enter-delay", `${140 + index * 45}ms`);
      });
    }
    section.dataset.motion = "pending";
    observer.observe(section);
  }

  document.addEventListener("focusin", (event) => {
    const section = event.target.closest("[data-motion='pending']");
    if (section) reveal(section);
  });
  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;
    observer.disconnect();
    sections.forEach((section) => { delete section.dataset.motion; });
  });

  for (const demo of document.querySelectorAll(".week-demo, .editor-feature, .sync-feature")) {
    let inView = false;

    function updateDemo() {
      const enabled = !reducedMotion.matches;
      demo.toggleAttribute("data-demo-ready", enabled);
      demo.toggleAttribute("data-demo-running", enabled && inView && !document.hidden);
    }

    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.4;
      updateDemo();
    }, { threshold: 0.4 }).observe(demo.querySelector(".preview-frame"));

    document.addEventListener("visibilitychange", updateDemo);
    reducedMotion.addEventListener("change", updateDemo);
    updateDemo();
  }
})();
