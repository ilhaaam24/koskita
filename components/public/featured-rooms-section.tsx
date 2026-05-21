import Link from "next/link";
import RoomCard from "@/components/public/room-card";
import { createClient } from "@/lib/supabase/server";
import { type Room } from "@/types/database";

// Mock rooms matching Room schema to serve as premium fallback content
const MOCK_FEATURED_ROOMS: Room[] = [
  {
    id: "mock-room-1",
    room_number: "A101",
    name: "Kamar Deluxe Executive (Putra)",
    type: "putra",
    description:
      "Kamar tipe Deluxe dengan rancangan interior minimalis modern. Dilengkapi dengan meja belajar ergonomis, lemari wardrobe, lemari pendingin portable, kamar mandi dalam dengan water heater, dan ranjang springbed berkualitas tinggi.",
    price: 1850000,
    size_sqm: 16,
    floor: 1,
    status: "available",
    facilities: ["wifi", "ac", "km-dalam", "parkir", "security"],
    is_featured: true,
    is_deleted: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "mock-room-2",
    room_number: "B203",
    name: "Kamar Emerald Suite (Putri)",
    type: "putri",
    description:
      "Kamar premium tipe Suite eksklusif dengan area yang lebih luas dan pencahayaan alami yang melimpah. Dilengkapi dengan meja rias, smart TV, AC 1 PK, kamar mandi dalam dengan shower pancuran hangat, dan spring bed queen-size.",
    price: 2200000,
    size_sqm: 20,
    floor: 2,
    status: "available",
    facilities: ["wifi", "ac", "km-dalam", "parkir", "security", "dapur"],
    is_featured: true,
    is_deleted: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "mock-room-3",
    room_number: "C305",
    name: "Kamar Aura Grand Executive (Campur)",
    type: "campur",
    description:
      "Tipe kamar terbaik di Aura Premium House dengan pemandangan langsung ke luar. Kamar ekstra luas, dilengkapi sofa santai, meja kerja besar, kulkas pribadi, kamar mandi dalam dengan bath-tub & water heater, dan ranjang king-size.",
    price: 2600000,
    size_sqm: 24,
    floor: 3,
    status: "available",
    facilities: ["wifi", "ac", "km-dalam", "parkir", "security", "dapur", "laundry", "cleaning"],
    is_featured: true,
    is_deleted: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Sample photos corresponding to the mock rooms
const MOCK_ROOM_PHOTOS = [
  "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80",
];

export default async function FeaturedRoomsSection() {
  let featuredRooms: Room[] = [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("rooms").select("*").eq("is_featured", true).eq("is_deleted", false).eq("status", "available").limit(3);

    if (data && data.length > 0 && !error) {
      featuredRooms = data as Room[];
    } else {
      featuredRooms = MOCK_FEATURED_ROOMS;
    }
  } catch {
    // Fail silently and use fallback mocks
    featuredRooms = MOCK_FEATURED_ROOMS;
  }

  return (
    <section className="py-20 bg-canvas border-b border-hairline/60">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4 text-left">
          <div>
            <h2 className="text-[34px] md:text-[40px] font-semibold tracking-[-0.374px] text-ink mb-4">Kamar Unggulan Kami</h2>
            <p className="text-[17px] md:text-[21px] text-ink-muted-80 font-normal leading-[1.47] tracking-[-0.374px] ">Jelajahi tipe kamar terfavorit pilihan penghuni kos. Dilengkapi perabotan premium dan berada di lokasi yang tenang.</p>
          </div>
          <Link href="/kamar" className="text-primary hover:underline text-[17px] font-normal tracking-[-0.374px] whitespace-nowrap">
            Lihat Semua Kamar &rarr;
          </Link>
        </div>

        {/* Rooms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredRooms.map((room, idx) => (
            <RoomCard key={room.id} room={room} image={MOCK_ROOM_PHOTOS[idx % MOCK_ROOM_PHOTOS.length]} />
          ))}
        </div>
      </div>
    </section>
  );
}
