
(() => {
  const links = [
    ["index.html", "Dashboard"],
    ["topics.html", "Topic Map"],
    ["challenges.html", "Challenges"],
    ["rewards.html", "Rewards"],
    ["performance.html", "Performance"],
    ["tutor.html", "AI Tutor"],
    ["settings.html", "Settings"]
  ];

  const currentPage =
    location.pathname.split("/").pop() || "index.html";

  const isTutorPage =
    document.body.classList.contains("tutor-page");

  const app = document.querySelector(".app-container");
  const tutorApp = document.querySelector(".tutor-app");

  let drawer;

  if (isTutorPage) {
    if (!tutorApp) return;

    drawer = document.createElement("aside");
    drawer.className = "mobile-navigation-drawer";
    drawer.setAttribute("aria-label", "Main navigation");

    const navLinks = links.map(([href, label]) => {
      const active = currentPage === href;

      return `
        <a href="${href}"
           class="nav-link${active ? " active" : ""}"
           ${active ? 'aria-current="page"' : ""}>
          ${label}
        </a>`;
    }).join("");

    drawer.innerHTML = `
      <div class="logo">
        <img src="img/logo.jpg" alt="Revision Quest" />
        <h1>Revision <span>Quest</span></h1>
      </div>

      <nav class="sidebar-navigation" aria-label="Main navigation">
        ${navLinks}
      </nav>

      <div class="sidebar-footer">
        <p>Keep learning. Keep growing.</p>
        <span>© 2026 Revision Quest</span>
      </div>
    `;

    tutorApp.prepend(drawer);

  } else {
    if (!app) return;

    drawer = app.querySelector(":scope > .sidebar");

    if (!drawer) return;
  }

  const toggle = document.createElement("button");

  toggle.type = "button";
  toggle.className = "mobile-menu-toggle";
  toggle.setAttribute("aria-label", "Open main navigation");
  toggle.setAttribute("aria-expanded", "false");
  toggle.innerHTML = "☰";

  if (isTutorPage) {
    const topbar = document.querySelector(".tutor-topbar");

    if (!topbar) return;

    topbar.append(toggle);

  } else {
    const header = document.createElement("header");

    header.className = "mobile-site-header";

    header.innerHTML = `
      <a class="mobile-site-brand" href="index.html">
        <img src="img/logo.jpg" alt="" />
        <span>Revision <span>Quest</span></span>
      </a>
    `;

    header.append(toggle);
    app.prepend(header);
  }

  const backdrop = document.createElement("button");

  backdrop.type = "button";
  backdrop.className = "mobile-nav-backdrop";
  backdrop.setAttribute("aria-label", "Close navigation menu");

  const container = isTutorPage ? tutorApp : app;

  container.append(backdrop);

  function closeMenu() {
    document.body.classList.remove("mobile-nav-open");

    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open main navigation");
  }

  function openMenu() {
    document.body.classList.add("mobile-nav-open");

    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close main navigation");
  }

  toggle.addEventListener("click", () => {
    const isOpen =
      document.body.classList.contains("mobile-nav-open");

    isOpen ? closeMenu() : openMenu();
  });

  backdrop.addEventListener("click", closeMenu);

  drawer.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });

  closeMenu();
})();
