import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div className="flex min-h-screen w-full overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Sidebar user={session.user} />
      <main className="flex-1 md:ml-64 pt-24 md:pt-8 p-4 md:p-8 min-h-screen max-w-full overflow-x-hidden">
        {children}
      </main>
    </div>
  )
}
