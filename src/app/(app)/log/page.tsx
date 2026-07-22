import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Wizard } from './Wizard';

export default async function LogPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  return (
    <section>
      <div className="page-head">
        <h1>Log a reel</h1>
        <p>A few quick questions. Add the numbers now, or come back for them later.</p>
      </div>
      <Wizard userId={user.id} />
    </section>
  );
}
