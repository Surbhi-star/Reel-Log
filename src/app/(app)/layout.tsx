import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ReelsProvider } from '@/lib/reels-context';
import { ToastProvider } from '@/lib/toast-context';
import { NavRail } from '@/components/NavRail';
import type { Reel } from '@/lib/types';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data } = await supabase.from('reels').select('*').order('posted_at', { ascending: false });
  const reels = (data ?? []) as Reel[];

  return (
    <ToastProvider>
      <ReelsProvider initialReels={reels}>
        <div id="app-shell">
          <NavRail userEmail={user.email ?? ''} />
          <main>{children}</main>
        </div>
      </ReelsProvider>
    </ToastProvider>
  );
}
