'use client'

import NavigationOperator from '@/components/common/navigationOperator'

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <NavigationOperator />
      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
    </div>
  )
}

