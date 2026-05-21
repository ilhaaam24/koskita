import { Wifi, Wind, ShowerHead, Car, ShieldCheck, ChefHat, Shirt, Sparkles } from "lucide-react"
import { FACILITIES } from "@/lib/constants"

// Map icon name string to Lucide component
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Wifi: Wifi,
  Wind: Wind,
  ShowerHead: ShowerHead,
  Car: Car,
  ShieldAlert: ShieldCheck, // map ShieldAlert to ShieldCheck to look more premium
  ChefHat: ChefHat,
  Shirt: Shirt,
  Sparkles: Sparkles
}

export default function FacilitiesSection() {
  return (
    <section className="py-20 bg-canvas-parchment border-b border-hairline/60">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-[34px] md:text-[40px] font-semibold tracking-[-0.374px] text-ink mb-4">
            Fasilitas Eksklusif & Terlengkap
          </h2>
          <p className="text-[17px] md:text-[21px] text-ink-muted-80 font-normal leading-[1.47] tracking-[-0.374px]">
            Aura Premium House dirancang khusus untuk menunjang kenyamanan istirahat serta produktivitas harian Anda dengan kelengkapan fasilitas setara hotel.
          </p>
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FACILITIES.map((facility) => {
            const IconComponent = iconMap[facility.icon] || Sparkles
            return (
              <div
                key={facility.id}
                className="p-6 rounded-[18px] bg-canvas border border-hairline transition-transform duration-200 active:scale-[0.98] text-left flex flex-col justify-between min-h-[200px]"
              >
                <div>
                  <div className="w-10 h-10 rounded-[8px] bg-canvas-parchment flex items-center justify-center mb-5 text-primary">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-[17px] tracking-[-0.374px] text-ink mb-2">
                    {facility.label}
                  </h3>
                  <p className="text-[14px] leading-[1.43] tracking-[-0.224px] text-ink-muted-80">
                    {facility.desc}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
