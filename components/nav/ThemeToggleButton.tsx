"use client";

interface ThemeToggleButtonProps {
  className?: string;
}

export function ThemeToggleButton({
  className = "icon-btn",
}: ThemeToggleButtonProps) {
  const handleToggle = () => {
    const root = document.documentElement;
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = nextTheme;
    try {
      localStorage.setItem("raka-theme", nextTheme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    window.dispatchEvent(new CustomEvent("raka-theme-change", { detail: nextTheme }));
  };

  return (
    <button
      type="button"
      className={className}
      onClick={handleToggle}
      aria-label="Ubah tema terang atau gelap"
    >
      <svg
        className="i-moon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" />
      </svg>
      <svg
        className="i-sun"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" />
      </svg>
    </button>
  );
}
