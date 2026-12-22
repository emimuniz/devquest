import type { ReactNode } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SchoolLandscape } from './school-landscape'

export function AuthCard({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-[#214758] px-4 py-10">
      <SchoolLandscape />
      <div className="relative w-full max-w-sm rounded-2xl border-[3px] border-[#563845] bg-[#142f3b] p-1 shadow-[0_7px_0_#503546,0_22px_50px_#10213270]">
        <div className="overflow-hidden rounded-xl border-2 border-[#ffc564]">
          <p className="flex items-center justify-center gap-2 py-4 text-3xl font-black tracking-tight text-[#fff7dc]">
            <img src="/favicon.svg" alt="" className="size-12" />
            <span>Dev<span className="text-[#ffcf64]">Quest</span></span>
          </p>
          <Card className="rounded-none border-t-2 border-[#f4b665] bg-[#fff8e8] p-2 py-6 dark:bg-[#172631] [&_button]:min-h-11 [&_button]:bg-[#186562] [&_button]:text-base [&_button]:text-white [&_button:hover]:bg-[#134d4c] [&_input]:min-h-10 [&_input]:bg-white dark:[&_input]:bg-[#1e3a47]">
            <CardHeader>
              <CardTitle><h1 className="text-xl font-bold">{title}</h1></CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>{children}</CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
