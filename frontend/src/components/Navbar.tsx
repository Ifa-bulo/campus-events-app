import Link from 'next/link';

export default function Navbar() {
  return (
    <header className="nav-wrap">
      <nav className="navbar">
        <Link className="brand" href="/">
          <span className="brand-mark">✦</span>
          Campus
          <span className="brand-light">Events</span>
        </Link>

        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/events">Events</Link>
          <Link className="nav-create" href="/create-event">
            ＋ Create event
          </Link>
        </div>
      </nav>
    </header>
  );
}