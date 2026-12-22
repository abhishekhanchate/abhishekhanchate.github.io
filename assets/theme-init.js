(() => {
  try {
    const theme = localStorage.getItem("abhi-theme");
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.ambient = localStorage.getItem("abhi-ambient") === "off" ? "off" : "on";
  } catch {
    document.documentElement.dataset.ambient = "on";
  }
})();
