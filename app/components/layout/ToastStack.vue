<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

/** Tumpukan notifikasi ringan di sudut layar. */
const ui = useUiStore()

const iconByTone = {
  success: 'checkCircle',
  info: 'info',
  error: 'alert',
} as const
</script>

<template>
  <Teleport to="body">
    <div class="toast-stack" role="status" aria-live="polite">
      <TransitionGroup name="slide-up">
        <div
          v-for="toast in ui.toasts"
          :key="toast.id"
          class="toast"
          :class="`toast--${toast.tone}`"
        >
          <BaseIcon :name="iconByTone[toast.tone]" class="toast__icon" />
          <span>{{ $t(toast.messageKey, toast.params ?? {}) }}</span>
          <button
            type="button"
            class="toast__close"
            :aria-label="$t('common.close')"
            @click="ui.dismiss(toast.id)"
          >
            <BaseIcon name="close" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
