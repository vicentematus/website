import Room from '../room/main';

export default function Home() {
  return <main className="game" id="casa" aria-label="Casa de Vicente">
    <noscript>
      <style>{'.room{display:none}'}</style>
      Enable JavaScript to play Casa de Vicente.
    </noscript>
    <div className="room"><Room/></div>
  </main>;
}
