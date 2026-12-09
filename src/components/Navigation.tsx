export type PageId = 'simulation' | 'learn' | 'references';

const TABS: { id: PageId; label: string }[] = [
  { id: 'simulation', label: 'Simulation' },
  { id: 'learn', label: 'Learn' },
  { id: 'references', label: 'References' },
];

export default function Navigation({ page, onNavigate }: { page: PageId; onNavigate: (p: PageId) => void }) {
  return (
    <header className="nav">
      <div className="nav-inner">
        <a className="brand" href="#/simulation" aria-label="MESH LAB home">
          <img className="brand-mark" src="./mesh-icon.svg" alt="" />
          <span className="brand-text">MESH LAB</span> <small>Six-fold vs four-fold protein networks</small>
        </a>
        <nav className="tabs" aria-label="Main">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`tab ${page === t.id ? 'active' : ''}`}
              aria-current={page === t.id ? 'page' : undefined}
              onClick={() => onNavigate(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
