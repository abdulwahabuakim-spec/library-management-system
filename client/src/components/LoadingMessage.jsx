import { useEffect, useState } from 'react';

export default function LoadingMessage() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ padding: 24, textAlign: 'center' }}>
      <p>Loading...</p>
      {slow && (
        <p style={{ color: '#666' }}>
          Waking up the server, this can take up to a minute on the first visit.
        </p>
      )}
    </div>
  );
}
