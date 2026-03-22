export default function HeroPanel() {
  return (
    <aside className="hero-panel">
      <div className="eyebrow">Banking Ledger System</div>
      <h1>Move money with a ledger-first control surface.</h1>
      <p className="hero-copy">
        Register operators, create customer accounts, inspect balances derived from immutable ledger entries, and
        submit idempotent transfers from one workspace.
      </p>

      <div className="hero-grid">
        <div className="hero-stat">
          <span>Auth</span>
          <strong>JWT + cookie</strong>
        </div>
        <div className="hero-stat">
          <span>Balances</span>
          <strong>Ledger-derived</strong>
        </div>
        <div className="hero-stat">
          <span>Transfers</span>
          <strong>Idempotent</strong>
        </div>
        <div className="hero-stat">
          <span>Scope</span>
          <strong>Accounts + payments</strong>
        </div>
      </div>

      <div className="system-note">
        <p>Current backend gap</p>
        <strong>Transaction and ledger history are not exposed by a read API yet.</strong>
        <span>The dashboard currently shows live balances and transfer submission only.</span>
      </div>
    </aside>
  )
}
