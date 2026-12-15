import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { motion, AnimatePresence } from "framer-motion"

interface ConfettiParticle {
  id: number
  x: number
  y: number
  rotate: number
  color: string
}

const colors = ["#facc15", "#22c55e", "#3b82f6", "#f472b6", "#f97316"]

export default function GamifiedLoginCard() {
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [success, setSuccess] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [particles, setParticles] = React.useState<ConfettiParticle[]>([])

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (loading || success) return

    setError(null)

    if (!email.trim() || !password) {
      setError("Email dan password wajib diisi.")
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        setLoading(false)

        if (response.status === 419) {
          setError("Sesi halaman telah kedaluwarsa. Silakan muat ulang halaman dan coba lagi.")
        } else if (response.status === 429) {
          setError("Terlalu banyak percobaan login. Silakan tunggu beberapa saat sebelum mencoba lagi.")
        } else if (response.status >= 500) {
          setError("Terjadi kesalahan pada server. Silakan coba lagi nanti.")
        } else {
          setError(
            errorData.errors?.email?.[0] ||
            errorData.errors?.password?.[0] ||
            errorData.message ||
            "Email atau password yang Anda masukkan salah."
          )
        }
        return
      }

      const data = await response.json()

      const newParticles: ConfettiParticle[] = Array.from({ length: 30 }).map((_, i) => ({
        id: Date.now() + i,
        x: 0,
        y: 0,
        rotate: Math.random() * 360,
        color: colors[Math.floor(Math.random() * colors.length)],
      }))
      setParticles(newParticles)
      setSuccess(true)

      setTimeout(() => setParticles([]), 1000)
      setTimeout(() => {
        if (data.redirect) {
          window.location.href = data.redirect
        }
      }, 1200)
    } catch {
      setError("Gagal terhubung ke server. Silakan periksa koneksi internet Anda.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center overflow-hidden bg-gray-900">

      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute w-3 h-3 rounded-full"
            style={{ backgroundColor: p.color }}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: p.rotate }}
            animate={{
              x: (Math.random() - 0.5) * 150,
              y: -Math.random() * 200,
              scale: 0,
              opacity: 0,
              rotate: p.rotate + Math.random() * 360,
            }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>

      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative z-10 w-full max-w-md bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-8 flex flex-col gap-6"
      >
        <h2 className="text-3xl font-bold text-center text-white">
          {success ? "Welcome!" : "Sign In"}
        </h2>

        <form onSubmit={handleLogin} className="flex flex-col gap-6" noValidate>
          <div className="flex flex-col gap-4 mt-2">
            <div className="space-y-1">
              <Label htmlFor="email" className="text-gray-300">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 focus-visible:ring-[#ec7d43]"
                disabled={loading}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="password" className="text-gray-300">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 focus-visible:ring-[#ec7d43]"
                disabled={loading}
              />
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="p-3 rounded-lg bg-red-500/10 border border-red-500/50 text-sm text-center text-red-400"
            >
              {error}
            </motion.div>
          )}

          <Button
            type="submit"
            className="w-full mt-4 bg-[#ec7d43] hover:bg-[#d96a2d] text-white"
            disabled={loading || success}
          >
            {success ? "Logged In!" : loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        {!success && (
          <p className="text-center text-sm text-gray-400 mt-2">
            Don&apos;t have an account?{" "}
            <a href="#" className="text-[#ec7d43] hover:underline">Sign up</a>
          </p>
        )}
      </motion.div>
    </div>
  )
}
