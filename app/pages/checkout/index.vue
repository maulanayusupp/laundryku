<script setup lang="ts">
import type { CustomerDetails, DeliveryMethod, PaymentMethod, ValidationErrors } from '#shared/types'
import { PICKUP_SLOTS, SCHEDULING_WINDOW_DAYS } from '#shared/config/site'
import { orderService } from '~/services/order.service'
import type { ServiceError } from '~/services/http'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'
import { useOrderConfirmation } from '~/composables/useOrderConfirmation'

/**
 * Halaman checkout.
 *
 * Validasi dijalankan di client untuk umpan balik cepat, lalu diulang di server
 * (`server/api/orders.post.ts`). Total harga TIDAK dikirim dari sini — server
 * menghitungnya sendiri dari katalog.
 */
const cart = useCartStore()
const ui = useUiStore()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { packageText, price, unitShort } = useCatalogContent()
const confirmation = useOrderConfirmation()

useSeo(() => ({
  title: t('checkout.seo.title'),
  description: t('checkout.seo.description'),
  noindex: true,
}))

const customer = reactive<CustomerDetails>({
  fullName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  postalCode: '',
  notes: '',
})

const deliveryMethod = ref<DeliveryMethod>(cart.deliveryMethod)
const paymentMethod = ref<PaymentMethod>('cod')
const scheduledDate = ref('')
const scheduledSlot = ref<string>(PICKUP_SLOTS[0].id)
const consent = ref(false)

const errors = ref<ValidationErrors>({})
const isSubmitting = ref(false)
const submitError = ref('')

watch(deliveryMethod, method => cart.setDeliveryMethod(method))

/**
 * Pilihan tanggal dibuat setelah mount supaya markup server dan client identik
 * (tanggal "hari ini" bisa berbeda antara keduanya).
 */
const dateOptions = ref<Array<{ value: string; label: string }>>([])

onMounted(() => {
  const today = new Date()
  dateOptions.value = Array.from({ length: SCHEDULING_WINDOW_DAYS }, (_, offset) => {
    const date = new Date(today)
    date.setDate(today.getDate() + offset + 1)
    return { value: toISODate(date), label: formatDateShort(date, locale.value) }
  })

  scheduledDate.value = dateOptions.value[0]?.value ?? ''
})

const requiresAddress = computed(() => deliveryMethod.value === 'pickup')

function validate(): boolean {
  const fieldErrors: ValidationErrors = validateCustomer(customer, {
    requireAddress: requiresAddress.value,
  })

  if (!scheduledDate.value) fieldErrors.scheduledDate = 'validation.date'
  if (!scheduledSlot.value) fieldErrors.scheduledSlot = 'validation.slot'
  if (!consent.value) fieldErrors.consent = 'validation.consent'
  if (cart.isEmpty) fieldErrors.items = 'validation.cartEmpty'

  errors.value = fieldErrors
  return !hasErrors(fieldErrors)
}

async function submit() {
  submitError.value = ''

  if (!validate()) {
    submitError.value = 'validation.formHasErrors'
    return
  }

  isSubmitting.value = true

  try {
    const result = await orderService.submit({
      customer: { ...customer },
      deliveryMethod: deliveryMethod.value,
      paymentMethod: paymentMethod.value,
      scheduledDate: scheduledDate.value,
      scheduledSlot: scheduledSlot.value,
      items: cart.items.map(item => ({ ...item })),
      consent: consent.value,
      locale: locale.value,
    })

    confirmation.value = result
    cart.clear()
    ui.notify('toast.orderSent', 'success')
    await navigateTo(localePath('/checkout/success'))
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

const breadcrumb = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('cart.title'), to: '/cart' },
  { label: t('checkout.title') },
])
</script>

<template>
  <div>
    <PageHead
      :eyebrow="t('nav.cart')"
      :title="t('checkout.title')"
      :text="t('checkout.subtitle')"
    >
      <template #breadcrumb>
        <AppBreadcrumb :items="breadcrumb" />
      </template>
    </PageHead>

    <section class="checkout-page">
      <div class="container">
        <div v-if="!cart.isEmpty" class="checkout-page__layout">
          <form class="checkout-form" novalidate @submit.prevent="submit">
            <!-- 1. Data pemesan -->
            <fieldset class="checkout-block">
              <legend class="checkout-block__head">
                <span class="checkout-block__index" aria-hidden="true">1</span>
                <span class="checkout-block__title">{{ t('checkout.steps.contact') }}</span>
              </legend>

              <div class="form-grid">
                <BaseField
                  :label="t('checkout.fields.fullName')"
                  :error="errors.fullName"
                  required
                >
                  <template #default="{ id, describedBy, invalid }">
                    <input
                      :id="id"
                      v-model="customer.fullName"
                      class="input"
                      :class="{ 'has-error': invalid }"
                      type="text"
                      autocomplete="name"
                      :aria-describedby="describedBy"
                      :aria-invalid="invalid"
                    >
                  </template>
                </BaseField>

                <BaseField
                  :label="t('checkout.fields.phone')"
                  :hint="t('checkout.fields.phoneHint')"
                  :error="errors.phone"
                  required
                >
                  <template #default="{ id, describedBy, invalid }">
                    <input
                      :id="id"
                      v-model="customer.phone"
                      class="input"
                      :class="{ 'has-error': invalid }"
                      type="tel"
                      inputmode="tel"
                      autocomplete="tel"
                      :aria-describedby="describedBy"
                      :aria-invalid="invalid"
                    >
                  </template>
                </BaseField>

                <BaseField
                  class="form-grid__full"
                  :label="t('checkout.fields.email')"
                  :hint="t('checkout.fields.emailHint')"
                  :error="errors.email"
                  required
                >
                  <template #default="{ id, describedBy, invalid }">
                    <input
                      :id="id"
                      v-model="customer.email"
                      class="input"
                      :class="{ 'has-error': invalid }"
                      type="email"
                      autocomplete="email"
                      :aria-describedby="describedBy"
                      :aria-invalid="invalid"
                    >
                  </template>
                </BaseField>
              </div>
            </fieldset>

            <!-- 2. Pengambilan & pengantaran -->
            <fieldset class="checkout-block">
              <legend class="checkout-block__head">
                <span class="checkout-block__index" aria-hidden="true">2</span>
                <span class="checkout-block__title">{{ t('checkout.steps.delivery') }}</span>
              </legend>

              <div class="checkout-options">
                <label class="option-card">
                  <input
                    v-model="deliveryMethod"
                    class="option-card__input"
                    type="radio"
                    name="delivery"
                    value="pickup"
                  >
                  <span class="option-card__body">
                    <span class="option-card__title">{{ t('checkout.delivery.pickupTitle') }}</span>
                    <span class="option-card__description">{{ t('checkout.delivery.pickupText') }}</span>
                  </span>
                </label>

                <label class="option-card">
                  <input
                    v-model="deliveryMethod"
                    class="option-card__input"
                    type="radio"
                    name="delivery"
                    value="dropoff"
                  >
                  <span class="option-card__body">
                    <span class="option-card__title">{{ t('checkout.delivery.dropoffTitle') }}</span>
                    <span class="option-card__description">{{ t('checkout.delivery.dropoffText') }}</span>
                  </span>
                </label>
              </div>

              <div v-if="requiresAddress" class="form-grid">
                <BaseField
                  class="form-grid__full"
                  :label="t('checkout.fields.address')"
                  :hint="t('checkout.fields.addressHint')"
                  :error="errors.address"
                  required
                >
                  <template #default="{ id, describedBy, invalid }">
                    <textarea
                      :id="id"
                      v-model="customer.address"
                      class="textarea"
                      :class="{ 'has-error': invalid }"
                      autocomplete="street-address"
                      :aria-describedby="describedBy"
                      :aria-invalid="invalid"
                    />
                  </template>
                </BaseField>

                <BaseField :label="t('checkout.fields.city')" :error="errors.city" required>
                  <template #default="{ id, describedBy, invalid }">
                    <input
                      :id="id"
                      v-model="customer.city"
                      class="input"
                      :class="{ 'has-error': invalid }"
                      type="text"
                      autocomplete="address-level2"
                      :aria-describedby="describedBy"
                      :aria-invalid="invalid"
                    >
                  </template>
                </BaseField>

                <BaseField :label="t('checkout.fields.postalCode')" :error="errors.postalCode" required>
                  <template #default="{ id, describedBy, invalid }">
                    <input
                      :id="id"
                      v-model="customer.postalCode"
                      class="input"
                      :class="{ 'has-error': invalid }"
                      type="text"
                      inputmode="numeric"
                      autocomplete="postal-code"
                      maxlength="5"
                      :aria-describedby="describedBy"
                      :aria-invalid="invalid"
                    >
                  </template>
                </BaseField>
              </div>
            </fieldset>

            <!-- 3. Jadwal -->
            <fieldset class="checkout-block">
              <legend class="checkout-block__head">
                <span class="checkout-block__index" aria-hidden="true">3</span>
                <span class="checkout-block__title">{{ t('checkout.steps.schedule') }}</span>
              </legend>

              <BaseField :label="t('checkout.fields.date')" :error="errors.scheduledDate" required>
                <template #default="{ id, describedBy, invalid }">
                  <select
                    :id="id"
                    v-model="scheduledDate"
                    class="select"
                    :class="{ 'has-error': invalid }"
                    :aria-describedby="describedBy"
                  >
                    <option v-for="option in dateOptions" :key="option.value" :value="option.value">
                      {{ option.label }}
                    </option>
                  </select>
                </template>
              </BaseField>

              <div class="field">
                <span class="field__label">{{ t('checkout.fields.slot') }}</span>
                <div class="slot-grid">
                  <label v-for="slot in PICKUP_SLOTS" :key="slot.id" class="slot-option">
                    <input v-model="scheduledSlot" type="radio" name="slot" :value="slot.id">
                    <span class="slot-option__label">{{ t(`slots.${slot.id}`) }}</span>
                    <span class="slot-option__time">{{ slot.start }}–{{ slot.end }}</span>
                  </label>
                </div>
              </div>

              <BaseField :label="t('checkout.fields.notes')" :hint="t('checkout.fields.notesHint')">
                <template #default="{ id, describedBy }">
                  <textarea
                    :id="id"
                    v-model="customer.notes"
                    class="textarea"
                    :aria-describedby="describedBy"
                  />
                </template>
              </BaseField>

              <p class="alert alert--info">
                <BaseIcon name="calendar" class="alert__icon" />
                {{ t('checkout.scheduleNote') }}
              </p>
            </fieldset>

            <!-- 4. Pembayaran -->
            <fieldset class="checkout-block">
              <legend class="checkout-block__head">
                <span class="checkout-block__index" aria-hidden="true">4</span>
                <span class="checkout-block__title">{{ t('checkout.steps.payment') }}</span>
              </legend>

              <div class="checkout-options">
                <label class="option-card">
                  <input
                    v-model="paymentMethod"
                    class="option-card__input"
                    type="radio"
                    name="payment"
                    value="cod"
                  >
                  <span class="option-card__body">
                    <span class="option-card__title">{{ t('checkout.payment.codTitle') }}</span>
                    <span class="option-card__description">{{ t('checkout.payment.codText') }}</span>
                  </span>
                </label>

                <label class="option-card">
                  <input
                    v-model="paymentMethod"
                    class="option-card__input"
                    type="radio"
                    name="payment"
                    value="transfer"
                  >
                  <span class="option-card__body">
                    <span class="option-card__title">{{ t('checkout.payment.transferTitle') }}</span>
                    <span class="option-card__description">{{ t('checkout.payment.transferText') }}</span>
                  </span>
                </label>
              </div>

              <p class="alert alert--warning">
                <BaseIcon name="info" class="alert__icon" />
                {{ t('checkout.payment.onlineUnavailable') }}
              </p>

              <label class="checkbox">
                <input v-model="consent" class="checkbox__input" type="checkbox">
                <span>{{ t('checkout.consent') }}</span>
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
                block
                :loading="isSubmitting"
                icon-right="arrowRight"
              >
                {{ isSubmitting ? t('checkout.submitting') : t('checkout.submit') }}
              </BaseButton>
            </fieldset>
          </form>

          <aside class="order-summary">
            <h2 class="order-summary__title">
              {{ t('cart.summaryTitle') }}
            </h2>

            <div class="order-summary__list">
              <div v-for="line in cart.lines" :key="line.key" class="order-summary__item">
                <span class="order-summary__item-name">
                  {{ packageText(line.laundryPackage).name }}
                  <span class="order-summary__item-qty">
                    {{ line.quantity }} {{ unitShort(line.laundryPackage.unit) }}
                  </span>
                </span>
                <span class="order-summary__item-price">{{ price(line.subtotal) }}</span>
              </div>
            </div>

            <div class="summary">
              <div class="summary__row">
                <span>{{ t('cart.subtotal') }}</span>
                <span class="summary__value">{{ price(cart.itemsTotal) }}</span>
              </div>
              <div class="summary__row">
                <span>{{ t('cart.delivery') }}</span>
                <span class="summary__value" :class="{ 'summary__value--free': cart.deliveryFee === 0 }">
                  {{ cart.deliveryFee === 0 ? t('common.free') : price(cart.deliveryFee) }}
                </span>
              </div>
              <div class="summary__row summary__row--total">
                <span>{{ t('cart.total') }}</span>
                <span class="summary__total">{{ price(cart.total) }}</span>
              </div>
            </div>

            <p class="order-summary__note">
              {{ t('cart.priceNote') }}
            </p>
          </aside>
        </div>

        <div v-else class="empty-state">
          <BaseIcon name="cart" class="empty-state__icon" :size="56" />
          <h2 class="empty-state__title">
            {{ t('checkout.emptyCartTitle') }}
          </h2>
          <p class="empty-state__text">
            {{ t('checkout.emptyCartText') }}
          </p>
          <BaseButton variant="primary" to="/services" icon-right="arrowRight">
            {{ t('common.seeAllPackages') }}
          </BaseButton>
        </div>
      </div>
    </section>
  </div>
</template>
