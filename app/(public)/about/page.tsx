import Image from "next/image";
import { Building, Users, Clock, Award, Shield, Wifi, HeartHandshake, Sparkles } from "lucide-react";

interface StatItem {
  number: string;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STATS: StatItem[] = [
  { number: "3+", label: "Tahun Pengalaman", desc: "Konsisten memberikan layanan hunian terbaik", icon: Clock },
  { number: "40+", label: "Kamar Premium", desc: "Kamar kos modern dengan fasilitas lengkap", icon: Building },
  { number: "150+", label: "Puas Tinggal", desc: "Mahasiswa & profesional yang merekomendasikan kami", icon: Users },
  { number: "100%", label: "Tingkat Keamanan", desc: "Lingkungan kondusif dengan penjagaan penuh", icon: Shield },
];

const BENEFITS = [
  {
    title: "Lokasi Sangat Strategis",
    desc: "Hanya 5 menit dari kampus Universitas Gadjah Mada (UGM) dan berada di pusat kuliner & minimarket Jalan Kaliurang KM 5.",
    icon: Award,
  },
  {
    title: "Layanan Serba Praktis",
    desc: "Fasilitas laundry gratis dan cleaning service kamar berkala agar Anda bisa fokus belajar atau bekerja.",
    icon: Sparkles,
  },
  {
    title: "Internet Super Cepat",
    desc: "Dilengkapi WiFi dedicated 100Mbps untuk kelancaran kuliah online, video conference, dan hiburan tanpa buffer.",
    icon: Wifi,
  },
  {
    title: "Manajemen Profesional",
    desc: "Tim pengelola siap membantu merespon cepat keluhan teknis atau pemeliharaan fasilitas di kamar Anda.",
    icon: HeartHandshake,
  },
];

const GALLERY_PHOTOS = [
  { url: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80", title: "Kamar Deluxe" },
  { url: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=600&q=80", title: "Kamar Superior" },
  { url: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80", title: "Ranjang Premium" },
  { url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80", title: "Dapur Bersama" },
  { url: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=600&q=80", title: "Area Bersantai" },
  { url: "https://images.unsplash.com/photo-1560185127-6a2806647f81?auto=format&fit=crop&w=600&q=80", title: "Tampak Bangunan" },
];

export default function AboutPage() {
  return (
    <div className="pt-28 pb-20 bg-canvas min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 text-left">
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[13px] font-semibold uppercase tracking-[-0.12px] text-primary mb-4 block">Tentang Kami</span>
          <h1 className="text-[34px] md:text-[56px] font-semibold tracking-[-0.03em] text-ink mb-4 leading-[1.07]">Aura Premium House</h1>
          <p className="text-[17px] md:text-[21px] text-ink-muted-80 font-normal leading-[1.47] tracking-[-0.374px]">
            Menyediakan standar baru hunian kos eksklusif di Yogyakarta yang menggabungkan kenyamanan istirahat dan fasilitas produktivitas modern.
          </p>
        </div>

        {/* Story Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-24">
          <div className="relative aspect-video lg:aspect-square w-full rounded-[18px] overflow-hidden border border-hairline bg-canvas-parchment">
            <Image src="https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=800&q=80" alt="Lobby Aura Premium House" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" priority />
          </div>
          <div className="space-y-6">
            <h2 className="text-[28px] md:text-[34px] font-semibold tracking-[-0.02em] text-ink leading-tight">Komitmen Kami adalah Kenyamanan Anda</h2>
            <div className="text-[15px] text-ink-muted-80 font-normal leading-[1.47] tracking-[-0.224px] space-y-4">
              <p>Didirikan dengan visi untuk menciptakan lingkungan hunian yang sehat, aman, dan menunjang kegiatan akademis maupun pekerjaan, Aura Premium House hadir sebagai pilihan utama di kawasan Kaliurang, Sleman.</p>
              <p>
                Kami menyadari bahwa kamar kos bukan sekadar tempat tidur, melainkan ruang di mana ide-ide kreatif dikembangkan dan energi dipulihkan setelah seharian beraktivitas. Oleh karena itu, kami memberikan perhatian khusus pada
                kualitas kasur, pencahayaan, kecepatan internet, serta kebersihan area bersama.
              </p>
              <p>Dengan manajemen kos yang profesional, setiap keluhan teknis seperti AC tidak dingin atau lampu padam akan ditangani dalam waktu kurang dari 24 jam demi ketenangan tinggal Anda.</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-24">
          {STATS.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="p-6 rounded-[18px] bg-canvas border border-hairline text-center transition-transform duration-200 active:scale-[0.98]">
                <div className="w-10 h-10 rounded-sm bg-canvas-parchment flex items-center justify-center text-primary mx-auto mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-[28px] md:text-[34px] font-semibold tracking-[-0.02em] text-ink mb-1">{stat.number}</div>
                <div className="font-semibold text-[14px] tracking-[-0.224px] text-ink mb-1">{stat.label}</div>
                <p className="text-[12px] tracking-[-0.12px] text-ink-muted-80">{stat.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Benefits Grid */}
        <div className="mb-24">
          <div className="text-center  mx-auto mb-16">
            <h2 className="text-[28px] md:text-[34px] font-semibold tracking-[-0.02em] text-ink mb-4">Mengapa Memilih Kami?</h2>
            <p className="text-[15px] text-ink-muted-80">Kelebihan yang membedakan Aura Premium House dengan kos konvensional lainnya.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {BENEFITS.map((benefit, idx) => {
              const Icon = benefit.icon;
              return (
                <div key={idx} className="flex gap-4 p-6 rounded-[18px] bg-canvas border border-hairline transition-transform duration-200 active:scale-[0.99]">
                  <div className="w-12 h-12 rounded-sm bg-canvas-parchment flex items-center justify-center text-primary shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[17px] tracking-[-0.374px] text-ink mb-2">{benefit.title}</h3>
                    <p className="text-[14px] leading-[1.43] tracking-[-0.224px] text-ink-muted-80">{benefit.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gallery Section */}
        <div>
          <div className="text-center mx-auto mb-16">
            <h2 className="text-[28px] md:text-[34px] font-semibold tracking-[-0.02em] text-ink mb-4">Galeri Foto</h2>
            <p className="text-[15px] text-ink-muted-80">Melihat lebih dekat sudut estetis dan fasilitas Aura Premium House.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {GALLERY_PHOTOS.map((photo, idx) => (
              <div key={idx} className="group relative aspect-[4/3] rounded-[18px] overflow-hidden border border-hairline bg-canvas-parchment transition-transform duration-200 active:scale-[0.99]">
                <Image src={photo.url} alt={photo.title} fill className="object-cover transition-transform duration-300 group-hover:scale-102" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-[5px] border border-hairline">
                  <span className="text-[11px] font-semibold tracking-[-0.12px] text-ink">{photo.title}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
