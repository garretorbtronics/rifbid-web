"use client"

import { LoginForm } from "@/components/login-form"
import { LoginBanner } from "@/components/login-banner"
import Image from "next/image"

export default function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center md:justify-start">
          <Image src="/logo-with-text.svg" alt="Rifbid" width={120} height={32} />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm />
          </div>
        </div>
      </div>
      <div className="relative hidden lg:block">
        <LoginBanner />
      </div>
    </div>
  )
}
