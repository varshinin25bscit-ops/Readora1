(function () {
  if (typeof document === "undefined") return;

  /* 1. Ensure Skip-to-Content Link & Main Landmark */
  const mainEl = document.querySelector("main");
  if (mainEl) {
    if (!mainEl.id) mainEl.id = "main-content";
    if (!mainEl.hasAttribute("tabindex")) mainEl.setAttribute("tabindex", "-1");

    if (!document.querySelector(".skip-link")) {
      const skip = document.createElement("a");
      skip.href = `#${mainEl.id}`;
      skip.className = "skip-link";
      skip.textContent = "Skip to main content";
      document.body.insertBefore(skip, document.body.firstChild);
    }
  }

  /* 2. Ensure active nav items expose aria-current="page" */
  document.querySelectorAll("nav a.active").forEach((a) => {
    if (!a.hasAttribute("aria-current")) a.setAttribute("aria-current", "page");
  });

  /* 3. Keep tabs accessible via aria-selected */
  document.querySelectorAll('[role="tablist"]').forEach((tablist) => {
    const syncSelected = () => {
      tablist.querySelectorAll('[role="tab"]').forEach((tab) => {
        tab.setAttribute("aria-selected", String(tab.classList.contains("active")));
      });
    };
    syncSelected();
    tablist.addEventListener("click", () => setTimeout(syncSelected, 0));
  });
})();
