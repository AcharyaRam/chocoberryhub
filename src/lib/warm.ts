/**
 * The first time a browser draws each new kind of shape it pauses to prepare,
 * up to a fifth of a second. This draws the later sections once, all but
 * invisibly, so scrolling never waits. The loader covers it on the home page.
 * Elsewhere it runs as the page opens, before anyone has scrolled.
 */
export async function warmDrawings(stillWaiting: () => boolean) {
  await document.fonts.ready;
  const range = document.getElementById("range");
  const footer = document.querySelector("footer");
  if (!footer) return;

  const stage = document.createElement("div");
  stage.setAttribute("aria-hidden", "true");
  stage.inert = true;
  stage.style.cssText =
    "position:fixed;inset:0;z-index:60;overflow:hidden;opacity:0.01;will-change:opacity;pointer-events:none";
  document.body.append(stage);

  const show = async (section: HTMLElement | null, adjust: (copy: HTMLElement) => void) => {
    if (!section || !stillWaiting()) return;
    const copy = section.cloneNode(true) as HTMLElement;
    copy.removeAttribute("id");
    adjust(copy);
    stage.replaceChildren(copy);
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  };

  await show(range, (copy) => {
    copy.style.paddingTop = "0";
  });
  await show(range, (copy) => {
    copy.style.paddingTop = "0";
    const rail = copy.querySelector("ul");
    if (rail) rail.style.transform = "translateX(calc(100vw - 100%))";
  });
  await show(footer, (copy) => {
    copy.style.cssText = "position:absolute;inset:auto 0 0";
  });
  stage.remove();
}
