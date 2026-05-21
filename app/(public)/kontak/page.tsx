"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { SITE_CONFIG } from "@/lib/constants";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateWhatsAppLink } from "@/lib/utils";

const contactFormSchema = z.object({
  name: z.string().min(2, { message: "Nama lengkap minimal 2 karakter." }),
  email: z.string().email({ message: "Format email tidak valid." }).optional().or(z.literal("")),
  phone: z.string().min(10, { message: "Nomor telepon minimal 10 digit." }),
  message: z.string().min(10, { message: "Pesan minimal 10 karakter." }),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("contact_messages").insert([
        {
          name: values.name,
          email: values.email || null,
          phone: values.phone,
          message: values.message,
          is_read: false,
        },
      ]);

      if (error) throw error;

      setIsSuccess(true);
      toast.success("Pesan terkirim! Admin kami akan menghubungi Anda segera.");
      reset();
    } catch (error: unknown) {
      console.error("Error submitting contact form:", error);
      const err = error as Error;
      toast.error(err.message || "Gagal mengirim pesan. Silakan coba kembali atau hubungi via WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const waLink = generateWhatsAppLink(SITE_CONFIG.phone, "Halo Admin Aura Premium House, saya ingin menanyakan tentang pemesanan kamar.");

  return (
    <div className="pt-28 pb-20 bg-canvas min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 text-left">
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[13px] font-semibold uppercase tracking-[-0.12px] text-primary mb-4 block">Hubungi Kami</span>
          <h1 className="text-[34px] md:text-[56px] font-semibold tracking-[-0.03em] text-ink mb-4 leading-[1.07]">Hubungi Aura Premium House</h1>
          <p className="text-[17px] md:text-[21px] text-ink-muted-80 font-normal leading-[1.47] tracking-[-0.374px]">
            Apakah Anda memiliki pertanyaan atau ingin melakukan survei kamar kos? Kirim pesan Anda di bawah ini atau hubungi kami langsung via WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start max-w-6xl mx-auto">
          {/* Left Column: Contact Cards */}
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-[20px] font-semibold tracking-[-0.374px] text-ink mb-4">Informasi Kontak</h2>

            {/* Card 1: Address */}
            <div className="p-6 rounded-[18px] bg-canvas border border-hairline flex gap-4 transition-transform duration-200 active:scale-[0.99]">
              <div className="w-10 h-10 rounded-sm bg-canvas-parchment flex items-center justify-center text-primary shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-[14px] tracking-[-0.224px] text-ink mb-1">Alamat Kami</h4>
                <p className="text-[13px] leading-relaxed text-ink-muted-80">{SITE_CONFIG.address}</p>
              </div>
            </div>

            {/* Card 2: WhatsApp */}
            <div className="p-6 rounded-[18px] bg-canvas border border-hairline flex gap-4 transition-transform duration-200 active:scale-[0.99]">
              <div className="w-10 h-10 rounded-sm bg-canvas-parchment flex items-center justify-center text-primary shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-[14px] tracking-[-0.224px] text-ink mb-1">Telepon & WhatsApp</h4>
                <a href={waLink} target="_blank" rel="noopener noreferrer" className="text-[13px] text-ink-muted-80 hover:text-primary transition-colors block">
                  {SITE_CONFIG.phone} (Respon Cepat)
                </a>
              </div>
            </div>

            {/* Card 3: Email */}
            <div className="p-6 rounded-[18px] bg-canvas border border-hairline flex gap-4 transition-transform duration-200 active:scale-[0.99]">
              <div className="w-10 h-10 rounded-sm bg-canvas-parchment flex items-center justify-center text-primary shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-[14px] tracking-[-0.224px] text-ink mb-1">E-mail Resmi</h4>
                <a href={`mailto:${SITE_CONFIG.email}`} className="text-[13px] text-ink-muted-80 hover:text-primary transition-colors block">
                  {SITE_CONFIG.email}
                </a>
              </div>
            </div>

            {/* Card 4: Operating Hours */}
            <div className="p-6 rounded-[18px] bg-canvas border border-hairline flex gap-4 transition-transform duration-200 active:scale-[0.99]">
              <div className="w-10 h-10 rounded-sm bg-canvas-parchment flex items-center justify-center text-primary shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-[14px] tracking-[-0.224px] text-ink mb-1">Jam Operasional</h4>
                <p className="text-[13px] text-ink-muted-80">{SITE_CONFIG.operatingHours}</p>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7 bg-canvas-parchment border border-hairline rounded-[18px] p-6 md:p-8">
            <h2 className="text-[20px] font-semibold tracking-[-0.374px] text-ink mb-6">Kirim Pesan Langsung</h2>

            {isSuccess ? (
              <div className="py-12 text-center flex flex-col items-center justify-center">
                <CheckCircle2 className="w-16 h-16 text-primary mb-4" />
                <h3 className="text-[17px] font-semibold tracking-[-0.374px] mb-2">Pesan Berhasil Terkirim!</h3>
                <p className="text-[14px] text-ink-muted-80  mb-6">Terima kasih telah menghubungi kami. Kami akan memeriksa pesan Anda dan membalasnya secepat mungkin.</p>
                <button
                  onClick={() => setIsSuccess(false)}
                  className="inline-flex items-center justify-center text-[13px] font-normal h-8 px-4 bg-canvas border border-hairline text-ink-muted-80 rounded-[11px] transition-colors hover:bg-white hover:text-ink active:scale-95">
                  Kirim Pesan Lainnya
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-2 text-left">
                  <Label htmlFor="name" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">
                    Nama Lengkap <span className="text-primary">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="Masukkan nama lengkap Anda"
                    {...register("name")}
                    className={`h-10 rounded-[11px] bg-canvas border-hairline focus-visible:ring-primary-focus focus-visible:border-primary-focus shadow-none ${errors.name ? "border-primary" : ""}`}
                  />
                  {errors.name && <p className="text-[12px] text-primary mt-1 pl-1">{errors.name.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 text-left">
                    <Label htmlFor="phone" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">
                      No. WhatsApp <span className="text-primary">*</span>
                    </Label>
                    <Input
                      id="phone"
                      placeholder="Contoh: 08123456789"
                      {...register("phone")}
                      className={`h-10 rounded-[11px] bg-canvas border-hairline focus-visible:ring-primary-focus focus-visible:border-primary-focus shadow-none ${errors.phone ? "border-primary" : ""}`}
                    />
                    {errors.phone && <p className="text-[12px] text-primary mt-1 pl-1">{errors.phone.message}</p>}
                  </div>

                  <div className="space-y-2 text-left">
                    <Label htmlFor="email" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">
                      Email <span className="text-ink-muted-48 text-[11px] font-normal tracking-none">(Opsional)</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Masukkan alamat email Anda"
                      {...register("email")}
                      className={`h-10 rounded-[11px] bg-canvas border-hairline focus-visible:ring-primary-focus focus-visible:border-primary-focus shadow-none ${errors.email ? "border-primary" : ""}`}
                    />
                    {errors.email && <p className="text-[12px] text-primary mt-1 pl-1">{errors.email.message}</p>}
                  </div>
                </div>

                <div className="space-y-2 text-left">
                  <Label htmlFor="message" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">
                    Pesan Anda <span className="text-primary">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    rows={5}
                    placeholder="Tuliskan pertanyaan Anda secara lengkap (misal: Apakah kamar Deluxe A1 masih kosong untuk bulan depan?)"
                    {...register("message")}
                    className={`rounded-[18px] bg-canvas border-hairline focus-visible:ring-primary-focus focus-visible:border-primary-focus shadow-none ${errors.message ? "border-primary" : ""}`}
                  />
                  {errors.message && <p className="text-[12px] text-primary mt-1 pl-1">{errors.message.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center text-[15px] font-normal h-11 px-6 bg-primary hover:bg-primary/95 text-white rounded-pill transition-transform active:scale-95 text-center gap-2">
                  {isSubmitting ? (
                    "Mengirim..."
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Kirim Formulir Pesan
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Map Embed Section */}
        <div className="mt-20 max-w-6xl mx-auto">
          <h2 className="text-[20px] font-semibold tracking-[-0.374px] text-ink mb-6">Lokasi Pada Peta</h2>
          <div className="relative w-full h-[400px] rounded-[18px] overflow-hidden border border-hairline bg-canvas-parchment">
            <iframe src={SITE_CONFIG.mapEmbedUrl} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Aura Premium House Location Map" />
          </div>
        </div>
      </div>
    </div>
  );
}
