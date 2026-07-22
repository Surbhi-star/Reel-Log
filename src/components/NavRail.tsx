'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useReels } from '@/lib/reels-context';
import { createClient } from '@/lib/supabase/client';
import { CountUp } from './CountUp';

export function NavRail({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { reels } = useReels();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <nav className="rail">
      <div className="brand">
        <div className="mark display">
          reel<span className="accent">log</span>
        </div>
        <div className="tag">your reels, your patterns</div>
      </div>

      <div className="rail-nav">
        <Link href="/log" className={`rail-btn${pathname === '/log' ? ' active' : ''}`}>
          <span className="dot" />
          Log a reel
        </Link>
        <Link href="/dashboard" className={`rail-btn${pathname === '/dashboard' ? ' active' : ''}`}>
          <span className="dot" />
          Dashboard
        </Link>
      </div>

      <div className="rail-stats">
        <div className="num mono">
          <CountUp value={reels.length} />
        </div>
        <div className="lbl">reels logged</div>
      </div>

      <div className="rail-account">
        <span className="rail-email" title={userEmail}>
          {userEmail}
        </span>
        <button className="rail-signout" onClick={handleSignOut}>
          Sign out
        </button>
      </div>
    </nav>
  );
}
