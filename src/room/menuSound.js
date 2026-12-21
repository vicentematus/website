// Short stepped pitches keep the cursor distinct from speech and footsteps.
const notes = {
  move: [1175, 1568],
  yes: [784, 1175, 1568],
  no: [740, 494],
};

export function menuSound(ctx, cue) {
  if (!ctx || ctx.state === 'closed') return;
  const step = cue === 'move' ? .024 : .052;
  const start = ctx.currentTime;
  notes[cue].forEach((frequency, index) => {
    const at = start + step * index;
    const end = at + step * 1.6;
    const tone = ctx.createOscillator();
    const volume = ctx.createGain();
    tone.type = 'square';
    tone.frequency.setValueAtTime(frequency, at);
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(.038, at + .002);
    volume.gain.exponentialRampToValueAtTime(.0001, end);
    tone.connect(volume).connect(ctx.destination);
    tone.start(at);
    tone.stop(end);
  });
}
