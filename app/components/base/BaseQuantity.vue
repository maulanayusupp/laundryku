<script setup lang="ts">
/**
 * BaseQuantity — pengatur jumlah dengan tombol tambah/kurang.
 * Nilai tidak pernah turun di bawah `min` maupun naik melewati `max`.
 */
const props = withDefaults(defineProps<{
  min?: number
  max?: number
  step?: number
  /** Label satuan yang ditampilkan di samping angka (mis. "kg"). */
  unit?: string
}>(), {
  min: 1,
  max: 99,
  step: 1,
  unit: undefined,
})

const model = defineModel<number>({ required: true })

const canDecrease = computed(() => model.value > props.min)
const canIncrease = computed(() => model.value < props.max)

function decrease() {
  model.value = Math.max(props.min, model.value - props.step)
}

function increase() {
  model.value = Math.min(props.max, model.value + props.step)
}
</script>

<template>
  <div class="quantity">
    <button
      type="button"
      class="quantity__btn"
      :disabled="!canDecrease"
      :aria-label="$t('common.decrease')"
      @click="decrease"
    >
      <BaseIcon name="minus" />
    </button>

    <span class="quantity__value" role="status" aria-live="polite">{{ model }}</span>
    <span v-if="unit" class="quantity__unit">{{ unit }}</span>

    <button
      type="button"
      class="quantity__btn"
      :disabled="!canIncrease"
      :aria-label="$t('common.increase')"
      @click="increase"
    >
      <BaseIcon name="plus" />
    </button>
  </div>
</template>
