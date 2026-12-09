export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <b>MESH LAB</b> is a simplified educational spring-network model of membrane protein networks with six-fold and four-fold
          connectivity. It is not clinically or experimentally validated.
        </div>
        <nav className="footer-links" aria-label="Footer">
          <a href="#/simulation">Simulation</a>
          <a href="#/learn">Learn</a>
          <a href="#/references">References</a>
        </nav>
      </div>
    </footer>
  );
}
