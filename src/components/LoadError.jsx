import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function LoadError({ message }) {
  return (
    <div className="page empty-state" role="alert">
      <AlertTriangle size={48} />
      <p className="mt-4">Pharmora cannot reach its database right now.</p>
      <p className="text-sm text-muted mt-2">{message}</p>
      <button className="btn btn-primary mt-4" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}
