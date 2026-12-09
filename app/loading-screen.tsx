export function LoadingScreen() {
  return (
    <main className="loading-screen" aria-busy="true">
      <div className="loading-screen-content" role="status">
        <span className="loading-screen-wordmark">Elovate Immobilien</span>
        <span className="loading-screen-indicator" aria-hidden="true" />
        <p className="loading-screen-message">Loading...</p>
      </div>
    </main>
  );
}
