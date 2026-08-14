<script setup lang="ts">
import { catalogService } from '~/services/catalog.service'

/** Enam paket unggulan di beranda, mengarah ke katalog lengkap. */
const { t } = useI18n()
const featured = computed(() => catalogService.getFeatured(6))
</script>

<template>
  <section class="signature">
    <div class="container">
      <SectionHead
        :eyebrow="t('home.signature.eyebrow')"
        :title="t('home.signature.title')"
        :text="t('home.signature.text')"
        align="split"
      >
        <BaseButton variant="outline" to="/services" icon-right="arrowRight">
          {{ t('common.seeAllPackages') }}
        </BaseButton>
      </SectionHead>

      <div class="signature__grid">
        <div
          v-for="(item, index) in featured"
          :key="item.slug"
          v-reveal="{ delay: (index % 3) * 90 }"
        >
          <PackageCard :laundry-package="item" :eager="index < 3" />
        </div>
      </div>
    </div>
  </section>
</template>
