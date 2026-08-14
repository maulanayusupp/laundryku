<script setup lang="ts">
/** Empat langkah alur layanan. */
const { t } = useI18n()

const STEP_KEYS = ['0', '1', '2', '3'] as const
</script>

<template>
  <section class="process">
    <div class="container">
      <SectionHead
        :eyebrow="t('home.process.eyebrow')"
        :title="t('home.process.title')"
      />

      <ol class="steps">
        <li
          v-for="(key, index) in STEP_KEYS"
          :key="key"
          v-reveal="{ delay: index * 90 }"
          class="step"
        >
          <span class="step__number">{{ String(index + 1).padStart(2, '0') }}</span>
          <h3 class="step__title">
            {{ t(`home.process.steps.${key}.title`) }}
          </h3>
          <p class="step__text">
            {{ t(`home.process.steps.${key}.text`) }}
          </p>
        </li>
      </ol>
    </div>
  </section>
</template>
