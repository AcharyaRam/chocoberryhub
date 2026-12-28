/**
 * A browser pauses, up to a fifth of a second, the first time it draws each new
 * kind of large shape. This draws the sections after the opening once, all but
 * invisibly, while the page stands still, so scrolling into them never waits.
 * `lib/warm.ts` does the same for the current home page.
 */
export async function warmSections(sections: (HTMLElement | null)[], stillWanted: () => boolean) {
  await document.fonts.ready;
  const stage = document.createElement("div");
  stage.setAttribute("aria-hidden", "true");
  stage.inert = true;
  stage.style.cssText =
    "position:fixed;inset:0;z-index:20;overflow:hidden;opacity:0.01;will-change:opacity;pointer-events:none";

  for (const section of sections) {
    if (!section) continue;
    // Tall sections are drawn a screen at a time, as scrolling will show them.
    const screens = Math.min(3, Math.ceil(section.offsetHeight / window.innerHeight));
    const copy = section.cloneNode(true) as HTMLElement;
    copy.removeAttribute("id");
    // Pictures would be fetched early, and a copied choice would undo the real one.
    copy.querySelectorAll("img, input").forEach((node) => node.remove());
    copy.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
    copy.style.marginTop = "0";
    copy.style.setProperty("--pour", "0.8");
    if (copy.dataset.on) copy.dataset.on = "true";
    if (!stage.isConnected) document.body.append(stage);
    for (let screen = 0; screen < screens; screen++) {
      if (!stillWanted()) break;
      copy.style.transform = `translateY(${-100 * screen}svh)`;
      stage.replaceChildren(copy);
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
    }
  }
  stage.remove();
}
