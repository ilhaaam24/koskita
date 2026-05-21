import Link from "next/link"
import Image from "next/image"
import { notFound, redirect } from "next/navigation"
import { 
  Bed, 
  Maximize, 
  MessageSquare, 
  ArrowLeft, 
  CheckCircle,
  AlertTriangle,
  Info
} from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { type Room } from "@/types/database"
import { formatRupiah, generateWhatsAppLink } from "@/lib/utils"
import { SITE_CONFIG, FACILITIES } from "@/lib/constants"
import { encryptId, decryptId, isEncryptedId } from "@/lib/crypto"

interface PageProps {
  params: Promise<{ id: string }>
}

interface RoomWithImages extends Room {
  room_images?: {
    id: string
    url: string
    is_primary: boolean
  }[]
}

const MOCK_ROOMS: RoomWithImages[] = [
  {
    id: "mock-room-1",
    room_number: "101",
    name: "Kamar Deluxe Executive (Putra)",
    type: "putra",
    description: "Kamar tipe Deluxe dengan rancangan interior minimalis modern. Dilengkapi dengan meja belajar ergonomis, lemari wardrobe, lemari pendingin portable, kamar mandi dalam dengan water heater, dan ranjang springbed berkualitas tinggi.",
    price: 1850000,
    size_sqm: 16,
    floor: 1,
    status: "available",
    facilities: ["wifi", "ac", "km-dalam", "parkir", "security"],
    is_featured: true,
    is_deleted: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    room_images: [{ id: "img-1", url: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80", is_primary: true }]
  },
  {
    id: "mock-room-2",
    room_number: "203",
    name: "Kamar Emerald Suite (Putri)",
    type: "putri",
    description: "Kamar premium tipe Suite eksklusif dengan area yang lebih luas dan pencahayaan alami yang melimpah. Dilengkapi dengan meja rias, smart TV, AC 1 PK, kamar mandi dalam dengan shower pancuran hangat, dan spring bed queen-size.",
    price: 2200000,
    size_sqm: 20,
    floor: 2,
    status: "available",
    facilities: ["wifi", "ac", "km-dalam", "parkir", "security", "dapur"],
    is_featured: true,
    is_deleted: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    room_images: [{ id: "img-2", url: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80", is_primary: true }]
  },
  {
    id: "mock-room-3",
    room_number: "305",
    name: "Kamar Aura Grand Executive (Campur)",
    type: "campur",
    description: "Tipe kamar terbaik di Aura Premium House dengan pemandangan langsung ke luar. Kamar ekstra luas, dilengkapi sofa santai, meja kerja besar, kulkas pribadi, kamar mandi dalam dengan bath-tub & water heater, dan ranjang king-size.",
    price: 2600000,
    size_sqm: 24,
    floor: 3,
    status: "available",
    facilities: ["wifi", "ac", "km-dalam", "parkir", "security", "dapur", "laundry", "cleaning"],
    is_featured: true,
    is_deleted: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    room_images: [{ id: "img-3", url: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80", is_primary: true }]
  }
]

export default async function RoomDetailPage({ params }: PageProps) {
  const { id } = await params

  // If the ID in URL is not encrypted, redirect to its encrypted form
  if (!isEncryptedId(id)) {
    redirect(`/kamar/${encryptId(id)}`)
  }

  const rawId = decryptId(id)
  if (!rawId) {
    notFound()
  }
  
  let room: RoomWithImages | undefined

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("rooms")
      .select("*, room_images(id, url, is_primary)")
      .eq("id", rawId)
      .eq("is_deleted", false)
      .single()

    if (data && !error) {
      room = data as RoomWithImages
    } else {
      const mockIdx = MOCK_ROOMS.findIndex(r => r.id === rawId)
      if (mockIdx !== -1) {
        room = MOCK_ROOMS[mockIdx]
      }
    }
  } catch {
    const mockIdx = MOCK_ROOMS.findIndex(r => r.id === rawId)
    if (mockIdx !== -1) {
      room = MOCK_ROOMS[mockIdx]
    }
  }

  if (!room) {
    notFound()
  }

  const typeLabels = {
    putra: "Putra",
    putri: "Putri",
    campur: "Campur",
  }

  const currentType = typeLabels[room.type]
  const photoUrl = room.room_images?.find(img => img.is_primary)?.url || room.room_images?.[0]?.url || "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80"
  const activeFacilities = FACILITIES.filter(f => room?.facilities.includes(f.id))

  const waLink = generateWhatsAppLink(
    SITE_CONFIG.phone,
    `Halo Admin Aura Premium House, saya ingin memesan Kamar Kos:\n\nNomor Kamar: ${room.room_number}\nTipe Kamar: ${room.name}\nKategori Kos: ${room.type.toUpperCase()}\nHarga Sewa: ${formatRupiah(room.price)}/bulan\n\nApakah kamar ini masih tersedia? Kapan saya bisa melakukan survei lokasi?`
  )

  return (
    <div className="pt-28 pb-20 bg-canvas min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 text-left">
        
        {/* Back Link */}
        <div className="mb-8">
          <Link 
            href="/kamar" 
            className="inline-flex items-center gap-1 text-[17px] font-normal text-primary hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Kamar
          </Link>
        </div>

        {/* Room Header Info */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-[5px] text-[12px] font-semibold bg-canvas-parchment text-ink border border-hairline">
                Kos {currentType}
              </span>
              {room.status === "available" ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-[5px] text-[12px] font-semibold bg-primary text-white">
                  Tersedia
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-[5px] text-[12px] font-semibold bg-ink-muted-48 text-white">
                  {room.status === "occupied" ? "Terisi" : "Perawatan"}
                </span>
              )}
              <span className="text-[13px] tracking-[-0.12px] text-ink-muted-48 ml-1">Lantai {room.floor || 1} • Kamar {room.room_number}</span>
            </div>
            <h1 className="text-[34px] md:text-[48px] font-semibold tracking-[-0.02em] text-ink leading-tight">
              {room.name}
            </h1>
          </div>
          <div className="text-left md:text-right">
            <p className="text-[12px] text-ink-muted-48 tracking-[-0.12px]">Harga Sewa Bulanan</p>
            <p className="text-[28px] md:text-[34px] font-semibold tracking-[-0.02em] text-primary leading-none mt-1">
              {formatRupiah(room.price)}
              <span className="text-[15px] font-normal text-ink-muted-80"> / bulan</span>
            </p>
          </div>
        </div>

        {/* Grid Layout: Photo & Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column (2/3 size): Image + Description + Facilities */}
          <div className="lg:col-span-8 space-y-8">
            {/* Main Image */}
            <div className="relative aspect-video w-full rounded-[18px] overflow-hidden border border-hairline bg-canvas-parchment">
              <Image
                src={photoUrl}
                alt={room.name}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 66vw"
              />
            </div>

            {/* Room Specs Quick Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-[18px] bg-canvas-parchment border border-hairline text-center">
              <div>
                <p className="text-[11px] text-ink-muted-48 uppercase font-semibold tracking-[-0.12px] mb-1">Ukuran Kamar</p>
                <div className="font-semibold text-ink flex items-center justify-center gap-1.5 text-[15px]">
                  <Maximize className="w-4 h-4 text-primary shrink-0" /> {room.size_sqm || "16"} m²
                </div>
              </div>
              <div>
                <p className="text-[11px] text-ink-muted-48 uppercase font-semibold tracking-[-0.12px] mb-1">Kategori Kos</p>
                <div className="font-semibold text-ink flex items-center justify-center gap-1.5 text-[15px] capitalize">
                  <Bed className="w-4 h-4 text-primary shrink-0" /> {room.type}
                </div>
              </div>
              <div>
                <p className="text-[11px] text-ink-muted-48 uppercase font-semibold tracking-[-0.12px] mb-1">Letak Lantai</p>
                <div className="font-semibold text-ink text-[15px]">
                  Lantai {room.floor || 1}
                </div>
              </div>
              <div>
                <p className="text-[11px] text-ink-muted-48 uppercase font-semibold tracking-[-0.12px] mb-1">Nomor Kamar</p>
                <div className="font-semibold text-ink text-[15px]">
                  Kamar {room.room_number}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-4">
              <h3 className="text-[17px] font-semibold tracking-[-0.374px] text-ink border-b border-divider-soft pb-2">Deskripsi Kamar</h3>
              <div className="text-[15px] text-ink-muted-80 leading-[1.47] tracking-[-0.224px] space-y-3">
                <p>
                  {room.description || "Nikmati kenyamanan tinggal di kamar eksklusif Aura Premium House. Kamar tidur yang dirancang dengan estetika minimalis modern, pencahayaan optimal, dan ventilasi udara yang baik demi menjamin kenyamanan istirahat Anda."}
                </p>
                <p>
                  Setiap penyewa kamar mendapatkan hak akses ke seluruh fasilitas umum seperti dapur bersama modern, kulkas umum, area parkir kendaraan berpagar yang luas, dan area berkumpul/lobby. Layanan kebersihan kamar serta pencucian pakaian (laundry) mingguan sudah termasuk di dalam paket biaya sewa bulanan.
                </p>
              </div>
            </div>

            {/* Facilities grid */}
            <div className="space-y-4 pt-4">
              <h3 className="text-[17px] font-semibold tracking-[-0.374px] text-ink border-b border-divider-soft pb-2">Fasilitas Kamar & Umum</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeFacilities.length > 0 ? (
                  activeFacilities.map((f, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-4 rounded-[18px] bg-canvas border border-hairline">
                      <div className="w-7 h-7 rounded-sm bg-canvas-parchment flex items-center justify-center text-primary shrink-0">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-[14px] tracking-[-0.224px] text-ink">{f.label}</h4>
                        <p className="text-[12px] tracking-[-0.12px] text-ink-muted-80 mt-0.5">{f.desc}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[14px] text-ink-muted-80">Fasilitas kamar standar (AC, Kamar mandi dalam, Kasur, Lemari, Wi-Fi).</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column (1/3 size): Booking Sidebar Card */}
          <div className="lg:col-span-4 space-y-6">
            {/* Booking Action Card */}
            <div className="p-6 rounded-[18px] bg-canvas-parchment border border-hairline sticky top-24 space-y-6">
              <div className="border-b border-divider-soft pb-4">
                <h3 className="font-semibold text-[17px] tracking-[-0.374px] text-ink">Booking / Sewa Kamar</h3>
                <p className="text-[12px] text-ink-muted-80 mt-1">Lakukan pemesanan langsung ke pengelola via WhatsApp</p>
              </div>

              {/* Price Calculation details */}
              <div className="space-y-3.5 text-[14px] tracking-[-0.224px] text-ink-muted-80">
                <div className="flex justify-between">
                  <span>Biaya Sewa (1 Bulan)</span>
                  <span className="font-semibold text-ink">{formatRupiah(room.price)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Deposit Jaminan sewa <span className="text-[12px] text-ink-muted-48">(Sekali)</span></span>
                  <span className="font-semibold text-ink">{formatRupiah(500000)}</span>
                </div>
                <div className="flex justify-between border-t border-divider-soft pt-3.5 text-[17px] tracking-[-0.374px]">
                  <span className="font-semibold text-ink">Total Pembayaran Pertama</span>
                  <span className="font-semibold text-primary">{formatRupiah(room.price + 500000)}</span>
                </div>
              </div>

              {/* Terms Warning Alert */}
              <div className="p-4 rounded-[11px] bg-canvas border border-hairline flex gap-2.5 text-[12px] text-ink-muted-80 leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-ink">Ketentuan Deposit:</span> Uang jaminan sewa sebesar Rp 500.000 wajib dibayarkan saat check-in pertama kali dan akan dikembalikan 100% setelah masa sewa berakhir.
                </div>
              </div>

              {/* Send message CTA */}
              <a 
                href={waLink} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-full inline-flex items-center justify-center text-[15px] font-normal h-11 px-6 bg-primary hover:bg-primary/95 text-white rounded-pill transition-transform active:scale-95 text-center gap-2"
              >
                <MessageSquare className="w-4 h-4" /> Ajukan Booking Kamar
              </a>

              {/* Info note */}
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-ink-muted-48 text-center leading-relaxed">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>Pembayaran resmi hanya via Rekening Bank Mandiri/BCA atas nama pengelola.</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}
