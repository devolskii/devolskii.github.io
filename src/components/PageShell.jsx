import { createContext, useContext } from 'react';

// True when a page is shown in the homepage panel instead of on its own.
export const InPanel = createContext(false);

export default function PageShell({ title, children }) {
  if (useContext(InPanel)) {
    return (
      <>
        <h1 id="panel-title">{title}</h1>
        {children}
      </>
    );
  }
  return (
    <main className="page">
      <p><a href="index.html">&larr; back to the workshop</a></p>
      <h1>{title}</h1>
      {children}
    </main>
  );
}
