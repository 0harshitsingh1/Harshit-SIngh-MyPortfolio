export function jumpToSection(sectionId: string): boolean {
  const target = document.getElementById(sectionId);
  if (!target) return false;

  const html = document.documentElement;
  const previousScrollBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";

  const targetY = target.getBoundingClientRect().top + window.scrollY;
  window.scrollTo(0, targetY);
  window.history.replaceState(null, "", `#${sectionId}`);

  // Restore scroll-behavior on the next frame so the jump itself is instantaneous
  requestAnimationFrame(() => {
    html.style.scrollBehavior = previousScrollBehavior;
  });

  return true;
}
