import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white relative overflow-hidden px-4">
      {/* Background mesh blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />

      <div className="text-center relative z-10 max-w-md mx-auto space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto text-primary border border-primary/20 animate-float mb-6">
          <Compass className="w-8 h-8 animate-spin-slow" />
        </div>

        <h1 className="text-8xl font-black tracking-tighter text-slate-800">404</h1>

        <h2 className="text-2xl font-bold tracking-tight text-white font-heading">Halaman Tidak Ditemukan</h2>

        <p className="text-slate-400 text-sm leading-relaxed max-w-2xl  mx-auto">Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan ke alamat lain.</p>

        <Button asChild rounded-full className="mt-8 px-6 py-5 rounded-full shadow-lg shadow-primary/20 gap-2">
          <Link href="/">
            <ArrowLeft className="w-4 h-4" /> Kembali Ke Beranda
          </Link>
        </Button>
      </div>
    </div>
  );
}
