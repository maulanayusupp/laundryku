<script setup lang="ts">
/**
 * BaseAccordion — daftar tanya-jawab yang bisa dibuka satu per satu.
 * Menggunakan tombol dengan `aria-expanded` + region ber-`role="region"`
 * agar terbaca benar oleh pembaca layar.
 */
export interface AccordionEntry {
  id: string
  question: string
  answer: string
}

const props = withDefaults(defineProps<{
  items: AccordionEntry[]
  /** Id item yang terbuka saat pertama kali dirender. */
  defaultOpen?: string
  /** Bila true, hanya satu panel boleh terbuka. */
  single?: boolean
}>(), {
  defaultOpen: undefined,
  single: true,
})

const openIds = ref<string[]>(props.defaultOpen ? [props.defaultOpen] : [])

function isOpen(id: string): boolean {
  return openIds.value.includes(id)
}

function toggle(id: string): void {
  if (isOpen(id)) {
    openIds.value = openIds.value.filter(item => item !== id)
    return
  }

  openIds.value = props.single ? [id] : [...openIds.value, id]
}
</script>

<template>
  <div class="accordion">
    <div v-for="entry in items" :key="entry.id" class="accordion__item">
      <h3>
        <button
          :id="`accordion-trigger-${entry.id}`"
          type="button"
          class="accordion__trigger"
          :aria-expanded="isOpen(entry.id)"
          :aria-controls="`accordion-panel-${entry.id}`"
          @click="toggle(entry.id)"
        >
          <span>{{ entry.question }}</span>
          <span class="accordion__icon" aria-hidden="true" />
        </button>
      </h3>

      <Transition name="slide-up">
        <div
          v-show="isOpen(entry.id)"
          :id="`accordion-panel-${entry.id}`"
          class="accordion__panel"
          role="region"
          :aria-labelledby="`accordion-trigger-${entry.id}`"
        >
          <p class="accordion__content">
            {{ entry.answer }}
          </p>
        </div>
      </Transition>
    </div>
  </div>
</template>
