import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getStore } from '@/lib/db';
import { AuthView } from '@/components/AuthView';

export const dynamic = 'force-dynamic';

export default async function RegisterPage() {
  const [user, store] = await Promise.all([getCurrentUser(), getStore()]);
  if (user) {
    redirect(
      user.role === 'admin' ? '/admin' : user.role === 'company' ? '/empresa' : '/dashboard'
    );
  }
  const blocks = await store.listBlocks();
  return <AuthView defaultTab="register" blocks={blocks} />;
}
