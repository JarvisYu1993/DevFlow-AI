<script setup lang="ts">
defineProps<{ label: string; value: string; items: readonly (readonly [string, string])[] }>()
defineEmits<{ choose: [value: string] }>()
</script>
<template>
  <fieldset>
    <legend>{{ label }}</legend>
    <button
      v-for="[key, text] of items"
      :key="key"
      :aria-pressed="value === key"
      @click="$emit('choose', key)"
    >
      {{ text }}
    </button>
  </fieldset>
</template>
