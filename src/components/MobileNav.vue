<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const props = defineProps<{
  activePanel?: string
}>()

const emit = defineEmits<{
  'update:activePanel': [panel: string]
}>()

const tabs = [
  { id: 'agents', label: 'Agents', icon: 'A', route: '/' },
  { id: 'tasks', label: 'Tasks', icon: 'T', route: '/' },
  { id: 'feed', label: 'Feed', icon: 'F', route: '/' },
  { id: 'findings', label: 'Findings', icon: '!', route: '/findings' },
  { id: 'docs', label: 'Docs', icon: 'D', route: '/documents' },
]

const handleTab = (tab: typeof tabs[number]) => {
  if (tab.route !== '/') {
    router.push(tab.route)
  } else {
    if (route.path !== '/') {
      router.push('/')
    }
    emit('update:activePanel', tab.id)
  }
}

const isActive = (tab: typeof tabs[number]) => {
  if (tab.route !== '/') {
    return route.path === tab.route
  }
  return route.path === '/' && props.activePanel === tab.id
}
</script>

<template>
  <nav class="fixed bottom-0 left-0 right-0 z-50 bg-ink border-t border-ink-light/20 md:hidden safe-bottom">
    <div class="flex items-stretch">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        @click="handleTab(tab)"
        class="flex-1 flex flex-col items-center justify-center py-2 min-h-[56px] transition-colors"
        :class="
          isActive(tab)
            ? 'text-cream'
            : 'text-cream/40 active:text-cream/70'
        "
      >
        <span class="text-xs font-mono font-bold w-6 h-6 flex items-center justify-center rounded-md mb-0.5"
          :class="isActive(tab) ? 'bg-cream/15' : ''"
        >
          {{ tab.icon }}
        </span>
        <span class="text-[10px] font-medium">{{ tab.label }}</span>
      </button>
    </div>
  </nav>
</template>
