'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function LoginError() {
  const params = useSearchParams();
  if (params.get('error') !== 'auth') return null;
  return <p className="login-error">That sign-in didn&apos;t go through. Give it another try.</p>;
}

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleLogin() {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="brand">
          <div className="mark display">
            reel<span className="accent">log</span>
          </div>
          <div className="tag">your reels, your patterns</div>
        </div>
        <p className="login-copy">
          Instagram Insights hides your data past 90 days and can&apos;t compare posts side by side.
          ReelLog logs every post through a fast guided flow and shows you what actually works.
        </p>
        <button className="btn btn-primary btn-google" onClick={handleGoogleLogin} disabled={loading}>
          {loading ? 'Connecting…' : 'Continue with Google'}
        </button>
        <Suspense fallback={null}>
          <LoginError />
        </Suspense>
        {error && <p className="login-error">{error}</p>}
        <p className="footer-note">Your data is private to your account, enforced at the database level.</p>
      </div>
    </div>
  );
}
