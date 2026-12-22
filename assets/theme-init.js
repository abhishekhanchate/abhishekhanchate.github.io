(() => {
  try {
    const theme = localStorage.getItem("abhi-theme");
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
    if (localStorage.getItem("abhi-ambient") !== "off") document.documentElement.dataset.ambient = "on";
  } catch {
    document.documentElement.dataset.ambient = "on";
  }
})();
