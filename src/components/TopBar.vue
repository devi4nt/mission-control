<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useConvexQuery } from '@convex-vue/core'
import { api } from '../../convex/_generated/api'

const { data: agents } = useConvexQuery(api.agents.list, {})
const { data: tasks } = useConvexQuery(api.tasks.list, {})

const currentTime = ref(new Date())
let timer: ReturnType<typeof setInterval>

onMounted(() => {
  timer = setInterval(() => {
    currentTime.value = new Date()
  }, 1000)
})

onUnmounted(() => {
  clearInterval(timer)
})

const formatTime = (date: Date) => {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

const workingAgents = () =>
  agents.value?.filter((a) => a.status === 'WORKING').length ?? 0
const activeTasks = () =>
  tasks.value?.filter((t) => t.status === 'in_progress').length ?? 0
</script>

<template>
  <header class="bg-ink text-cream px-4 md:px-6 py-2.5 md:py-3 flex items-center justify-between">
    <div class="flex items-center gap-3 md:gap-6">
      <h1 class="font-serif text-base md:text-lg font-bold tracking-tight">MISSION CONTROL</h1>
      <div class="hidden sm:flex items-center gap-1 text-xs text-cream/60">
        <span class="px-2 py-0.5 rounded bg-cream/10">Pixelhop</span>
        <span class="px-2 py-0.5 rounded bg-cream/5 cursor-pointer hover:bg-cream/10 transition">Chat Thing</span>
        <span class="px-2 py-0.5 rounded bg-cream/5 cursor-pointer hover:bg-cream/10 transition">All</span>
      </div>
    </div>

    <div class="flex items-center gap-3 md:gap-6">
      <div class="hidden sm:flex items-center gap-4 text-xs">
        <span class="flex items-center gap-1.5 text-cream/70">
          <span class="inline-block w-1.5 h-1.5 rounded-full bg-status-working"></span>
          {{ workingAgents() }} active
        </span>
        <span class="text-cream/40">|</span>
        <span class="text-cream/70">{{ activeTasks() }} in progress</span>
      </div>

      <div class="text-right text-xs">
        <div class="font-mono text-cream/90">{{ formatTime(currentTime) }}</div>
        <div class="text-cream/50 hidden sm:block">{{ formatDate(currentTime) }}</div>
      </div>

      <div class="flex items-center gap-1.5">
        <span class="inline-block w-2 h-2 rounded-full bg-status-working animate-pulse"></span>
        <span class="text-xs text-cream/60 hidden sm:inline">ONLINE</span>
      </div>
    </div>
  </header>
</template>
