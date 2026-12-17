'use client';

export function CmsRouteError({ english }: { english: boolean }) {
  return <main className="section" aria-labelledby="cms-error-title">
    <div className="container">
      <h1 id="cms-error-title">{english ? 'This page could not load' : 'No pudimos cargar esta página'}</h1>
      <p>{english ? 'Please try again in a moment.' : 'Vuelve a intentarlo en unos instantes.'}</p>
      <button type="button" className="button button-gold" onClick={() => window.location.reload()}>
        {english ? 'Reload page' : 'Volver a cargar'}
      </button>
    </div>
  </main>;
}
