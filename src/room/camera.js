// Screen coordinates in the room's 960 × 640 reference frame.
const clamp = (value, max) => Math.max(0, Math.min(value, max));

export function followCamera(world) {
  const viewport = world.parentElement;
  let left = 0, top = 0, initialized = false;
  let panel, zoom, height, visibleHeight;

  function measure() {
    const bounds = viewport.getBoundingClientRect();
    const units = 960 / bounds.width;
    visibleHeight = bounds.height * units;
    height = panel ? panel.offsetTop * units : visibleHeight;
    // Reveal more of the map vertically before zooming to fill tall screens.
    const baseZoom = Number(getComputedStyle(viewport).getPropertyValue('--camera-zoom'));
    zoom = Math.max(baseZoom, visibleHeight / 640);
  }
  const observer = new ResizeObserver(measure);
  observer.observe(viewport);

  function update(x, y, dt, reduced) {
    const speech = viewport.querySelector(':scope > .speech');
    if (panel !== speech) {
      if (panel) observer.unobserve(panel);
      panel = speech;
      if (panel) observer.observe(panel);
      measure();
    }
    // Keep following at the edges, leaving some space ahead of the player.
    const targetX = (x-480)*(zoom-0.72) + 480*(zoom-1);
    const torso = clamp((y-48)*zoom - height/2, 640*zoom-height);
    // Anchor the opening shot at the spawn point, even on tall screens.
    const targetY = torso*0.8 + (y-192)*0.2*zoom;
    const blend = !initialized || reduced ? 1 : 1-Math.exp(-12*dt);
    left += (targetX-left)*blend;
    top += (targetY-top)*blend;
    // Keep feet above dialogue.
    top = Math.max(top, y*zoom-height+12);
    initialized = true;
    world.style.transform = `translate(${-left/9.6}%,${-top/6.4}%) scale(${zoom})`;
  }

  return {update, disconnect:()=>observer.disconnect()};
}
