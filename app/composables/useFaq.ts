import type { AccordionEntry } from '~/components/base/BaseAccordion.vue'

/**
 * Daftar FAQ.
 *
 * Jumlah entri ditentukan konstanta di bawah dan teksnya diambil dari locale
 * (`faq.items.<index>`). Menambah pertanyaan = tambah teks di kedua file
 * locale, lalu naikkan `FAQ_COUNT`.
 */
export const FAQ_COUNT = 10

export function useFaq(limit?: number) {
  const { t } = useI18n()

  const items = computed<AccordionEntry[]>(() =>
    Array.from({ length: limit ?? FAQ_COUNT }, (_, index) => ({
      id: `faq-${index}`,
      question: t(`faq.items.${index}.q`),
      answer: t(`faq.items.${index}.a`),
    })))

  /** JSON-LD FAQPage untuk rich result di hasil pencarian. */
  const jsonLd = computed(() => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': items.value.map(entry => ({
      '@type': 'Question',
      'name': entry.question,
      'acceptedAnswer': { '@type': 'Answer', 'text': entry.answer },
    })),
  }))

  return { items, jsonLd }
}
