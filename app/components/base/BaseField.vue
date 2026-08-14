<script setup lang="ts">
/**
 * BaseField — pembungkus label, hint, dan pesan error untuk satu input.
 * Menyediakan id yang konsisten sehingga label, hint, dan error saling
 * terhubung lewat atribut `for` dan `aria-describedby`.
 */
const props = withDefaults(defineProps<{
  /** Id input; dibuat otomatis bila tidak diisi. */
  id?: string
  label: string
  hint?: string
  /** Kunci i18n pesan error, atau string kosong bila tidak ada error. */
  error?: string
  required?: boolean
}>(), {
  id: undefined,
  hint: undefined,
  error: undefined,
  required: false,
})

const generatedId = useId()
const fieldId = computed(() => props.id ?? generatedId)
const hintId = computed(() => `${fieldId.value}-hint`)
const errorId = computed(() => `${fieldId.value}-error`)

const describedBy = computed(() => {
  const ids: string[] = []
  if (props.hint) ids.push(hintId.value)
  if (props.error) ids.push(errorId.value)
  return ids.length ? ids.join(' ') : undefined
})
</script>

<template>
  <div class="field">
    <label class="field__label" :for="fieldId">
      {{ label }}
      <span v-if="required" class="field__required" aria-hidden="true">*</span>
    </label>

    <slot
      :id="fieldId"
      :described-by="describedBy"
      :invalid="Boolean(error)"
    />

    <p v-if="hint" :id="hintId" class="field__hint">
      {{ hint }}
    </p>

    <p v-if="error" :id="errorId" class="field__error" role="alert">
      <BaseIcon name="alert" :size="14" />
      {{ $t(error) }}
    </p>
  </div>
</template>
