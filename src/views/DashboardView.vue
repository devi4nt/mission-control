<script setup lang="ts">
import { ref } from 'vue'
import AgentSidebar from '@/components/AgentSidebar.vue'
import KanbanBoard from '@/components/KanbanBoard.vue'
import LiveFeed from '@/components/LiveFeed.vue'
import TaskDetailPanel from '@/components/TaskDetailPanel.vue'

const props = defineProps<{
  activePanel?: string
}>()

const emit = defineEmits<{
  'update:activePanel': [panel: string]
}>()

const selectedAgent = ref<string | null>(null)
const selectedTaskId = ref<string | null>(null)
</script>

<template>
  <!-- Desktop: 3-panel layout -->
  <div class="hidden md:flex h-[calc(100vh-88px)]">
    <AgentSidebar
      :selectedAgent="selectedAgent"
      @select-agent="selectedAgent = $event"
    />
    <KanbanBoard
      :selectedAgent="selectedAgent"
      @select-task="selectedTaskId = $event"
    />
    <LiveFeed :selectedAgent="selectedAgent" />
  </div>

  <!-- Mobile: single panel at a time -->
  <div class="md:hidden h-[calc(100vh-48px-56px)] overflow-hidden">
    <AgentSidebar
      v-show="props.activePanel === 'agents'"
      :selectedAgent="selectedAgent"
      @select-agent="(id) => { selectedAgent = id; emit('update:activePanel', 'tasks') }"
      class="mobile-panel"
    />
    <KanbanBoard
      v-show="props.activePanel === 'tasks'"
      :selectedAgent="selectedAgent"
      @select-task="selectedTaskId = $event"
      class="mobile-panel"
    />
    <LiveFeed
      v-show="props.activePanel === 'feed'"
      :selectedAgent="selectedAgent"
      class="mobile-panel"
    />
  </div>

  <!-- Task detail slide-over / full-screen -->
  <TaskDetailPanel
    v-if="selectedTaskId"
    :taskId="selectedTaskId"
    @close="selectedTaskId = null"
  />
</template>

<style scoped>
.mobile-panel {
  width: 100% !important;
  height: 100%;
  flex-shrink: 0;
  border: none !important;
}
</style>
