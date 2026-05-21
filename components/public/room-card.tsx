import Link from "next/link"
import Image from "next/image"
import { Bed, Maximize, MessageSquare, Wifi } from "lucide-react"
import { type Room } from "@/types/database"
import { generateWhatsAppLink } from "@/lib/utils"
import { SITE_CONFIG } from "@/lib/constants"
import { encryptId } from "@/lib/crypto"

interface RoomCardProps {
  room: Room
  image?: string
}

export default function RoomCard({ room, image }: RoomCardProps) {
  const typeLabels = {
    putra: "Putra",
    putri: "Putri",
    campur: "Campur",
  }

  const currentType = typeLabels[room.type]

  // Default premium image if none provided
  const imageUrl = image || "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80"

  const waLink = generateWhatsAppLink(
    SITE_CONFIG.phone,
    `Halo Admin Aura Premium House, saya ingin bertanya tentang ketersediaan kamar nomor ${room.room_number} (${room.name}). Apakah masih kosong?`
  )

  return (
    <div className="p-4 rounded-[18px] bg-canvas border border-hairline transition-transform duration-200 active:scale-[0.99] flex flex-col justify-between min-h-[440px] text-left">
      <div>
        {/* Room Image Container */}
        <div className="relative aspect-video w-full overflow-hidden bg-canvas-parchment rounded-[8px]">
          <Image
            src={imageUrl}
            alt={room.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          
          {/* Floating Badges */}
          <div className="absolute top-3 left-3 flex gap-1.5">
            <span className="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[11px] font-semibold bg-white/90 text-ink backdrop-blur-sm border border-hairline">
              {currentType}
            </span>
            {room.status === "available" ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[11px] font-semibold bg-primary/90 text-white backdrop-blur-sm">
                Tersedia
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[11px] font-semibold bg-ink-muted-48/90 text-white backdrop-blur-sm">
                {room.status === "occupied" ? "Terisi" : "Perawatan"}
              </span>
            )}
          </div>
        </div>

        {/* Room Details Info */}
        <div className="pt-4 pb-2">
          <div className="flex items-center justify-between text-[12px] text-ink-muted-48 mb-1.5 font-normal tracking-[-0.12px]">
            <span>Lantai {room.floor || 1} • Kamar {room.room_number}</span>
            <span className="flex items-center gap-1">
              <Maximize className="w-3.5 h-3.5" /> {room.size_sqm || "16"} m²
            </span>
          </div>
          <h3 className="font-semibold text-[17px] tracking-[-0.374px] text-ink leading-tight mb-1.5 line-clamp-1 hover:text-primary transition-colors">
            <Link href={`/kamar/${encryptId(room.id)}`}>
              {room.name}
            </Link>
          </h3>
          <p className="text-[14px] leading-[1.43] tracking-[-0.224px] text-ink-muted-80 line-clamp-2 h-10 mb-4">
            {room.description || "Fasilitas lengkap dengan AC, Kamar Mandi Dalam, air panas, dan perabotan berkualitas."}
          </p>

          {/* Feature Badges list */}
          <div className="flex items-center gap-3 text-[12px] text-ink-muted-80 border-t border-divider-soft pt-3">
            <div className="flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>Wi-Fi Fast</span>
            </div>
            <div className="flex items-center gap-1">
              <Bed className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>AC & KM Dalam</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <Link 
          href={`/kamar/${encryptId(room.id)}`} 
          className="flex-1 inline-flex items-center justify-center text-[13px] font-normal h-8 bg-surface-pearl text-ink-muted-80 border border-hairline rounded-[11px] transition-colors hover:bg-canvas-parchment hover:text-ink active:scale-95"
        >
          Detail
        </Link>
        <a 
          href={waLink} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="flex-1 inline-flex items-center justify-center text-[13px] font-normal h-8 bg-primary hover:bg-primary/95 text-white rounded-pill transition-transform active:scale-95 text-center gap-1"
        >
          <MessageSquare className="w-3 h-3" /> Tanya WA
        </a>
      </div>
    </div>
  )
}
