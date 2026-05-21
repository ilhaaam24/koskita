"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { ShieldCheck, Eye, EyeOff, Lock, Mail, ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const loginSchema = z.object({
  email: z.string().email({ message: "Format email tidak valid." }),
  password: z.string().min(6, { message: "Password minimal 6 karakter." })
})

type LoginValues = z.infer<typeof loginSchema>

export default function AdminLoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  })

  const onSubmit = async (values: LoginValues) => {
    setIsLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password
      })

      if (error) throw error

      toast.success("Login berhasil! Mengalihkan ke dashboard...")
      
      setTimeout(() => {
        router.push("/admin/dashboard")
        router.refresh()
      }, 800)
    } catch (error: unknown) {
      console.error("Auth error:", error)
      const err = error as Error
      toast.error(err.message || "Email atau password salah. Silakan coba kembali.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canvas-parchment relative overflow-hidden px-4 font-sans text-ink">
      
      {/* Decorative premium aura background glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[140px] pointer-events-none" />

      {/* Floating Link Back to Public */}
      <div className="absolute top-6 left-6 z-10">
        <Link 
          href="/" 
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted-48 hover:text-primary transition-colors duration-200"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-[420px] bg-canvas border border-hairline rounded-[24px] shadow-[3px_5px_30px_0px_rgba(0,0,0,0.06)] relative z-10 p-8 sm:p-10 flex flex-col transition-all duration-300">
        {/* Logo/Icon */}
        <div className="flex flex-col items-center text-center space-y-3 mb-8">
          <div className="w-14 h-14 rounded-[16px] bg-primary flex items-center justify-center shadow-[0_10px_25px_-5px_rgba(0,102,204,0.3)] transition-transform hover:scale-105 duration-300">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-[22px] font-bold tracking-[-0.5px] text-ink">
              Portal Pengelola Kos
            </h2>
            <p className="text-[13px] text-ink-muted-48 mt-1">
              Aura Premium House Management System
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Email field */}
          <div className="space-y-1.5 text-left">
            <Label htmlFor="email" className="text-[11px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">
              Email Pengelola
            </Label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3.5 flex items-center text-ink-muted-48">
                <Mail className="w-4 h-4" />
              </span>
              <Input
                id="email"
                type="email"
                placeholder="admin@koskita.com"
                {...register("email")}
                className={`h-11 rounded-[11px] bg-canvas-parchment border-hairline text-[14px] text-ink pl-10 focus-visible:ring-1 focus-visible:ring-primary shadow-none transition-colors duration-200 ${
                  errors.email ? "border-primary focus-visible:ring-primary" : ""
                }`}
              />
            </div>
            {errors.email && (
              <p className="text-[12px] text-primary mt-1 pl-1">{errors.email.message}</p>
            )}
          </div>

          {/* Password field */}
          <div className="space-y-1.5 text-left">
            <Label htmlFor="password" className="text-[11px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">
              Kata Sandi
            </Label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3.5 flex items-center text-ink-muted-48">
                <Lock className="w-4 h-4" />
              </span>
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                {...register("password")}
                className={`h-11 rounded-[11px] bg-canvas-parchment border-hairline text-[14px] text-ink pl-10 pr-10 focus-visible:ring-1 focus-visible:ring-primary shadow-none transition-colors duration-200 ${
                  errors.password ? "border-primary focus-visible:ring-primary" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3.5 flex items-center text-ink-muted-48 hover:text-ink transition-colors duration-200"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-[12px] text-primary mt-1 pl-1">{errors.password.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={isLoading} 
            className="w-full h-11 bg-primary hover:bg-primary/95 text-white font-medium rounded-pill shadow-[0_4px_12px_rgba(0,102,204,0.2)] transition-all duration-200 active:scale-[0.98] hover:translate-y-[-1px] disabled:opacity-70 disabled:pointer-events-none mt-6 text-[14px]"
          >
            {isLoading ? "Menyambungkan..." : "Masuk ke Dashboard"}
          </button>
        </form>

        {/* Footer info */}
        <div className="mt-8 pt-5 border-t border-divider-soft text-center">
          <p className="text-[11px] text-ink-muted-48 tracking-[0.02em]">
            KosKita Management v1.0.0 • Secure HTTPS Connection
          </p>
        </div>
      </div>
    </div>
  )
}
