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
    zoom = Math.max(1.25, visibleHeight / 640);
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
    // Keep the original gentle pan, tracking the torso as the sides crop.
    const maxX = 960 * (zoom-1);
    const pan = clamp((x-180)/640, 1) * 240;
    const targetX = clamp(pan + (zoom-1.25)*x, maxX);
    const targetY = clamp((y-48)*zoom - height/2, 640*zoom-height);
    const blend = !initialized || reduced ? 1 : 1-Math.exp(-12*dt);
    left = clamp(left + (targetX-left)*blend, maxX);
    top += (targetY-top)*blend;
    // Keep feet above dialogue and prevent gaps after rotation.
    top = Math.max(clamp(top, 640*zoom-visibleHeight), y*zoom-height+12);
    initialized = true;
    world.style.transform = `translate(${-left/9.6}%,${-top/6.4}%) scale(${zoom})`;
  }

  return {update, disconnect:()=>observer.disconnect()};
}
