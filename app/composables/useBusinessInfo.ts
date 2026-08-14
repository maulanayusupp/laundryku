import { BUSINESS } from '#shared/config/site'

/**
 * Data bisnis yang dipakai UI.
 *
 * Nilai dasar berasal dari `shared/config/site.ts`, lalu ditimpa oleh
 * runtime config bila variabel environment-nya diisi. Dengan begitu nilai
 * seperti email atau nomor WhatsApp bisa diganti saat deploy tanpa mengubah
 * kode, dan `.env.example` benar-benar berpengaruh.
 *
 * Field yang kosong berarti "belum dikonfirmasi pemilik usaha" — komponen
 * wajib menyembunyikan blok terkait, bukan menampilkan data contoh.
 */
export function useBusinessInfo() {
  const config = useRuntimeConfig()

  return computed(() => {
    const email = (config.public.contactEmail as string) || BUSINESS.email
    const whatsapp = (config.public.contactWhatsapp as string) || BUSINESS.whatsapp
    const instagram = (config.public.instagramUrl as string) || BUSINESS.instagram

    return {
      ...BUSINESS,
      email,
      whatsapp,
      instagram,
      /** Tautan wa.me siap pakai, atau string kosong bila nomor belum ada. */
      whatsappLink: whatsapp ? `https://wa.me/${toWhatsAppNumber(whatsapp)}` : '',
      /** Tautan mailto siap pakai. */
      mailtoLink: `mailto:${email}`,
      /** Tautan tel: siap pakai, atau string kosong bila nomor belum ada. */
      telLink: BUSINESS.phone ? toTelHref(BUSINESS.phone) : '',
    }
  })
}
