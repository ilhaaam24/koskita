import { Star } from "lucide-react"

interface Testimonial {
  id: string
  name: string
  role: string
  text: string
  rating: number
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: "1",
    name: "Rian Aditya",
    role: "Mahasiswa UGM",
    text: "Tinggal di Aura Premium House sangat membantu produktivitas kuliah saya. WiFi 100Mbps sangat cepat dan jarang sekali ada gangguan. Kamarnya bersih, AC dingin, dan lingkungannya tenang sekali untuk belajar.",
    rating: 5
  },
  {
    id: "2",
    name: "Clara Angelica",
    role: "Professional Banker",
    text: "Fasilitas laundry gratis dan cleaning service kamar sangat membantu saya yang sibuk bekerja. Keamanan CCTV 24 jam membuat saya merasa sangat aman meskipun sering pulang malam. Sangat direkomendasikan!",
    rating: 5
  },
  {
    id: "3",
    name: "Budi Santoso",
    role: "Software Engineer",
    text: "Sistem pencatatan tagihan dan pembayarannya sangat transparan. Adminnya ramah dan cepat merespon keluhan. Lokasinya juga strategis sekali, dekat dengan tempat makan dan pusat perbelanjaan di Jalan Kaliurang.",
    rating: 5
  }
]

export default function TestimonialsSection() {
  return (
    <section className="py-20 bg-canvas-parchment border-b border-hairline/60">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-[34px] md:text-[40px] font-semibold tracking-[-0.374px] text-ink mb-4">
            Apa Kata Penghuni Kami?
          </h2>
          <p className="text-[17px] md:text-[21px] text-ink-muted-80 font-normal leading-[1.47] tracking-[-0.374px]">
            Dengarkan langsung cerita kenyamanan dari para mahasiswa dan profesional yang memilih Aura Premium House sebagai rumah kedua mereka.
          </p>
        </div>

        {/* Testimonial Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="p-8 rounded-[18px] bg-canvas border border-hairline transition-transform duration-200 active:scale-[0.98] text-left flex flex-col justify-between min-h-[260px]"
            >
              <div>
                {/* Rating stars */}
                <div className="flex text-amber-400 mb-5">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-ink-muted-80 text-[14px] leading-[1.5] tracking-[-0.224px] mb-6 italic">
                  &ldquo;{t.text}&rdquo;
                </p>
              </div>

              {/* Reviewer Meta */}
              <div className="flex items-center gap-3 border-t border-divider-soft pt-4">
                <div className="w-10 h-10 rounded-full bg-canvas-parchment flex items-center justify-center text-primary font-semibold text-[14px] tracking-[-0.224px]">
                  {t.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <h4 className="font-semibold text-[14px] tracking-[-0.224px] text-ink">{t.name}</h4>
                  <p className="text-[12px] tracking-[-0.12px] text-ink-muted-48">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
