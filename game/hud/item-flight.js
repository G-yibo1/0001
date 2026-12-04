const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

export function flyInventoryItem(src, character, target, onArrival, className = "office-journal-flight") {
  if (reducedMotion.matches || !target.animate || !target.getClientRects().length) {
    onArrival();
    return;
  }
  const slot = target.getBoundingClientRect();
  const initialSize = character.width * 1.1;
  const finalSize = slot.width * .57;
  const startX = character.right + character.width * .17;
  const startY = character.top - initialSize * .18;
  const dx = slot.left + (slot.width - finalSize) / 2 - startX;
  const dy = slot.top + (slot.height - finalSize) / 2 - startY;
  const icon = new Image();
  icon.src = src;
  icon.alt = "";
  icon.className = className;
  Object.assign(icon.style, { left: `${startX}px`, top: `${startY}px`, width: `${initialSize}px` });
  document.body.append(icon);
  const animation = icon.animate([
    { transform: "translateY(6px) scale(.82)", opacity: 0 },
    { transform: "translate(0) scale(1)", opacity: 1, offset: .12 },
    { transform: "translate(0) scale(1)", offset: .39, easing: "ease-in-out" },
    { transform: `translate(${dx}px, ${dy}px) scale(${finalSize / initialSize})` },
  ], { duration: 2600, fill: "forwards" });
  animation.finished.then(onArrival, () => {}).finally(() => icon.remove());
  return animation;
}
