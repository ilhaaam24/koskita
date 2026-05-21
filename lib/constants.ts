export const SITE_CONFIG = {
  name: "Aura Premium House",
  tagline: "Hunian Kos Premium Nyaman & Strategis",
  phone: "081615697675",
  email: "contact@aurapremiumhouse.com",
  address: "Jl. Kaliurang KM 5, Sleman, Daerah Istimewa Yogyakarta 55281",
  socials: {
    whatsapp: "081615697675",
    instagram: "aura.premiumhouse",
    facebook: "aura.premiumhouse"
  },
  operatingHours: "Setiap Hari (08.00 - 22.00 WIB)",
  mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3953.284792610582!2d110.3789508!3d-7.7596001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7a59a721c5fdfb%3A0xc39f9eb8e3a27774!2sJl.%20Kaliurang%20KM%205%2C%20Sleman!5e0!3m2!1sid!2sid!4v1716300000000!5m2!1sid!2sid"
}

export const NAV_ITEMS = [
  { label: "Beranda", path: "/" },
  { label: "Cari Kamar", path: "/kamar" },
  { label: "Tentang Kami", path: "/about" },
  { label: "Hubungi Kami", path: "/kontak" }
]

export const ADMIN_NAV_ITEMS = [
  { label: "Dashboard", path: "/admin/dashboard", icon: "LayoutDashboard" },
  { label: "Manajemen Kamar", path: "/admin/kamar", icon: "Bed" },
  { label: "Promo Kamar", path: "/admin/promo", icon: "Percent" },
  { label: "Data Penghuni", path: "/admin/penghuni", icon: "Users" },
  { label: "Laporan Keuangan", path: "/admin/keuangan", icon: "Wallet" },
  { label: "Pesan Masuk", path: "/admin/pesan", icon: "Mail" }
]

export const FACILITIES = [
  { id: "wifi", label: "WiFi Cepat 100Mbps", icon: "Wifi", desc: "Akses internet berkecepatan tinggi di seluruh area." },
  { id: "ac", label: "AC Sharp 1 PK", icon: "Wind", desc: "Pendingin udara di setiap kamar untuk kenyamanan tidur Anda." },
  { id: "km-dalam", label: "Kamar Mandi Dalam", icon: "ShowerHead", desc: "Kamar mandi pribadi dilengkapi water heater & shower premium." },
  { id: "parkir", label: "Parkir Luas & Aman", icon: "Car", desc: "Area parkir mobil dan motor luas dengan sistem keamanan gate." },
  { id: "security", label: "Keamanan 24 Jam & CCTV", icon: "ShieldAlert", desc: "Keamanan terjaga dengan petugas keamanan dan pantauan CCTV 24 jam." },
  { id: "dapur", label: "Dapur Bersama Modern", icon: "ChefHat", desc: "Dapur lengkap dengan kompor gas, microwave, dan kulkas besar." },
  { id: "laundry", label: "Layanan Laundry Gratis", icon: "Shirt", desc: "Layanan laundry mingguan gratis untuk penghuni kos." },
  { id: "cleaning", label: "Cleaning Service Kamar", icon: "Sparkles", desc: "Pembersihan kamar berkala oleh staf kebersihan profesional." }
]

export const ROOM_TYPES = [
  { id: "putra", label: "Putra" },
  { id: "putri", label: "Putri" },
  { id: "campur", label: "Campur" }
]
