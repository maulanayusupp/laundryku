<script setup lang="ts">
import type { ContactMessage, ValidationErrors } from '#shared/types'
import { OPERATING_HOURS } from '#shared/config/site'
import { contactService } from '~/services/contact.service'
import type { ServiceError } from '~/services/http'
import { useUiStore } from '~/stores/ui'

/**
 * Halaman kontak.
 *
 * Blok informasi hanya menampilkan kanal yang datanya benar-benar tersedia di
 * `shared/config/site.ts`. Nomor telepon dan alamat sengaja tidak ditampilkan
 * selama nilainya kosong, dan alasannya dijelaskan ke pengunjung.
 */
const ui = useUiStore()
const business = useBusinessInfo()
const { t, locale } = useI18n()

useSeo(() => ({
  title: t('contact.seo.title'),
  description: t('contact.seo.description'),
  type: 'website',
}))

const form = reactive<ContactMessage>({
  name: '',
  email: '',
  subject: '',
  message: '',
  consent: false,
  locale: locale.value,
})

const errors = ref<ValidationErrors>({})
const isSubmitting = ref(false)
const submitError = ref('')
const reference = ref('')

const hasPendingChannels = computed(() =>
  !business.value.phone && !business.value.whatsapp && !business.value.addressLine)

async function submit() {
  submitError.value = ''
  form.locale = locale.value

  const fieldErrors = validateContactMessage(form)
  errors.value = fieldErrors

  if (hasErrors(fieldErrors)) {
    submitError.value = 'validation.formHasErrors'
    return
  }

  isSubmitting.value = true

  try {
    const receipt = await contactService.send({ ...form })
    reference.value = receipt.reference
    ui.notify('toast.messageSent', 'success')

    form.name = ''
    form.email = ''
    form.subject = ''
    form.message = ''
    form.consent = false
  }
  catch (error) {
    const serviceError = error as ServiceError
    submitError.value = serviceError.messageKey
    errors.value = { ...errors.value, ...serviceError.fieldErrors }
  }
  finally {
    isSubmitting.value = false
  }
}

function resetSuccess() {
  reference.value = ''
}

const breadcrumb = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('nav.contact') },
])
</script>

<template>
  <div>
    <PageHead
      :eyebrow="t('contact.head.eyebrow')"
      :title="t('contact.head.title')"
      :text="t('contact.head.text')"
    >
      <template #breadcrumb>
        <AppBreadcrumb :items="breadcrumb" />
      </template>
    </PageHead>

    <section class="content-page">
      <div class="content-page__inner">
        <div class="contact-layout">
          <aside class="contact-panel theme-dark">
            <div class="stack">
              <h2 class="heading-3">
                {{ t('contact.panel.title') }}
              </h2>
              <p class="body-sm text-muted">
                {{ t('contact.panel.text') }}
              </p>
            </div>

            <div class="contact-panel__list">
              <div class="contact-panel__item">
                <span class="contact-panel__icon" aria-hidden="true">
                  <BaseIcon name="mail" />
                </span>
                <div>
                  <p class="contact-panel__label">
                    {{ t('common.email') }}
                  </p>
                  <p class="contact-panel__value">
                    <a :href="business.mailtoLink">{{ business.email }}</a>
                  </p>
                </div>
              </div>

              <div v-if="business.telLink" class="contact-panel__item">
                <span class="contact-panel__icon" aria-hidden="true">
                  <BaseIcon name="phone" />
                </span>
                <div>
                  <p class="contact-panel__label">
                    {{ t('common.phone') }}
                  </p>
                  <p class="contact-panel__value">
                    <a :href="business.telLink">{{ business.phone }}</a>
                  </p>
                </div>
              </div>

              <div v-if="business.addressLine" class="contact-panel__item">
                <span class="contact-panel__icon" aria-hidden="true">
                  <BaseIcon name="mapPin" />
                </span>
                <div>
                  <p class="contact-panel__label">
                    {{ t('common.address') }}
                  </p>
                  <p class="contact-panel__value">
                    {{ business.addressLine }}
                  </p>
                </div>
              </div>

              <div class="contact-panel__item">
                <span class="contact-panel__icon" aria-hidden="true">
                  <BaseIcon name="users" />
                </span>
                <div>
                  <p class="contact-panel__label">
                    {{ t('contact.panel.ownerLabel') }}
                  </p>
                  <p class="contact-panel__value">
                    {{ business.ownerName }}
                  </p>
                </div>
              </div>

              <div class="contact-panel__item">
                <span class="contact-panel__icon" aria-hidden="true">
                  <BaseIcon name="clock" />
                </span>
                <div>
                  <p class="contact-panel__label">
                    {{ t('common.hours') }}
                  </p>
                  <div class="table-scroll">
                    <table class="data-table">
                      <tbody>
                        <tr v-for="entry in OPERATING_HOURS" :key="entry.day">
                          <th scope="row">
                            {{ t(`days.${entry.day}`) }}
                          </th>
                          <td>{{ entry.open }}–{{ entry.close }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <div class="stack">
              <h3 class="heading-3">
                {{ t('contact.panel.responseTitle') }}
              </h3>
              <p class="body-sm text-muted">
                {{ t('contact.panel.responseText') }}
              </p>
              <p v-if="hasPendingChannels" class="body-sm text-muted">
                {{ t('contact.panel.pendingNote') }}
              </p>
            </div>
          </aside>

          <div class="contact-form">
            <template v-if="!reference">
              <h2 class="heading-1">
                {{ t('contact.form.title') }}
              </h2>

              <form class="stack" novalidate @submit.prevent="submit">
                <div class="form-grid">
                  <BaseField :label="t('contact.form.name')" :error="errors.name" required>
                    <template #default="{ id, describedBy, invalid }">
                      <input
                        :id="id"
                        v-model="form.name"
                        class="input"
                        :class="{ 'has-error': invalid }"
                        type="text"
                        autocomplete="name"
                        :aria-describedby="describedBy"
                        :aria-invalid="invalid"
                      >
                    </template>
                  </BaseField>

                  <BaseField :label="t('contact.form.email')" :error="errors.email" required>
                    <template #default="{ id, describedBy, invalid }">
                      <input
                        :id="id"
                        v-model="form.email"
                        class="input"
                        :class="{ 'has-error': invalid }"
                        type="email"
                        autocomplete="email"
                        :aria-describedby="describedBy"
                        :aria-invalid="invalid"
                      >
                    </template>
                  </BaseField>

                  <BaseField
                    class="form-grid__full"
                    :label="t('contact.form.subject')"
                    :error="errors.subject"
                    required
                  >
                    <template #default="{ id, describedBy, invalid }">
                      <input
                        :id="id"
                        v-model="form.subject"
                        class="input"
                        :class="{ 'has-error': invalid }"
                        type="text"
                        :aria-describedby="describedBy"
                        :aria-invalid="invalid"
                      >
                    </template>
                  </BaseField>

                  <BaseField
                    class="form-grid__full"
                    :label="t('contact.form.message')"
                    :hint="t('contact.form.messageHint')"
                    :error="errors.message"
                    required
                  >
                    <template #default="{ id, describedBy, invalid }">
                      <textarea
                        :id="id"
                        v-model="form.message"
                        class="textarea"
                        :class="{ 'has-error': invalid }"
                        :aria-describedby="describedBy"
                        :aria-invalid="invalid"
                      />
                    </template>
                  </BaseField>
                </div>

                <label class="checkbox">
                  <input v-model="form.consent" class="checkbox__input" type="checkbox">
                  <span>{{ t('contact.form.consent') }}</span>
                </label>
                <p v-if="errors.consent" class="field__error" role="alert">
                  <BaseIcon name="alert" :size="14" />
                  {{ t(errors.consent) }}
                </p>

                <p v-if="submitError" class="alert alert--error" role="alert">
                  <BaseIcon name="alert" class="alert__icon" />
                  {{ t(submitError) }}
                </p>

                <BaseButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  :loading="isSubmitting"
                  icon-right="arrowRight"
                >
                  {{ isSubmitting ? t('common.sending') : t('common.send') }}
                </BaseButton>
              </form>
            </template>

            <div v-else class="empty-state">
              <BaseIcon name="checkCircle" class="empty-state__icon" :size="56" />
              <h2 class="empty-state__title">
                {{ t('contact.form.successTitle') }}
              </h2>
              <p class="empty-state__text">
                {{ t('contact.form.successText', { reference }) }}
              </p>
              <BaseButton variant="outline" @click="resetSuccess">
                {{ t('contact.form.sendAnother') }}
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
