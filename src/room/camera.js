// Screen coordinates in the room's 960 × 640 reference frame.
const zoom = 1.25;
const clamp = (value, max) => Math.max(0, Math.min(value, max));

export function followCamera(world) {
  let left = 0, top = 0, initialized = false;
  const viewport = world.parentElement;
  let height = 640;
  const observer = new ResizeObserver(() => {
    const speech = viewport.querySelector(':scope > .speech');
    height = speech ? speech.offsetTop * 640 / viewport.clientHeight : 640;
  });
  observer.observe(viewport);
  let panel;

  function update(x, y, dt, reduced) {
    const speech = viewport.querySelector(':scope > .speech');
    if (panel !== speech) {
      if (panel) observer.unobserve(panel);
      panel = speech;
      if (panel) observer.observe(panel);
      else height = 640;
    }
    // Pan gradually across the room. Follow the torso vertically and stop at the floor.
    const targetX = clamp((x-180)/640, 1) * 960 * (zoom-1);
    const targetY = clamp((y-48)*zoom - height/2, 640*zoom-height);
    const blend = !initialized || reduced ? 1 : 1-Math.exp(-12*dt);
    left += (targetX-left)*blend;
    top += (targetY-top)*blend;
    // Even on a dialogue change, keep the feet above the panel.
    top = Math.max(top, y*zoom-height+12);
    initialized = true;
    world.style.transform = `translate(${-Math.round(left)/9.6}%,${-Math.round(top)/6.4}%) scale(${zoom})`;
  }

  return {update, disconnect:()=>observer.disconnect()};
}
