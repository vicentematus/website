import Room from '../room/main';

export default function Home() {
  return <main className="game">
    <noscript>
      <style>{'.room{display:none}'}</style>
      Enable JavaScript to explore Vicente Matus’s website.
    </noscript>
    <div className="room"><Room/></div>
  </main>;
}
