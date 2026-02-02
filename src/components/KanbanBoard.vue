<script setup lang="ts">
import { computed, ref } from 'vue'
import { useConvexQuery } from '@convex-vue/core'
import { api } from '../../convex/_generated/api'
import TaskCard from './TaskCard.vue'

const props = defineProps<{
  selectedAgent: string | null
}>()

const emit = defineEmits<{
  'select-task': [taskId: string]
}>()

const { data: tasks } = useConvexQuery(api.tasks.list, {})

const columns = [
  { id: 'inbox', label: 'Inbox', dotColor: 'bg-ink-muted' },
  { id: 'assigned', label: 'Assigned', dotColor: 'bg-agent-recon' },
  { id: 'in_progress', label: 'In Progress', dotColor: 'bg-agent-glitch' },
  { id: 'review', label: 'Review', dotColor: 'bg-agent-scribe' },
  { id: 'done', label: 'Done', dotColor: 'bg-agent-scout' },
]

// Mobile: which column is expanded (null = show all collapsed)
const expandedColumn = ref<string | null>('in_progress')

const filteredTasks = computed(() => {
  if (!tasks.value) return []
  if (!props.selectedAgent) return tasks.value
  return tasks.value.filter(
    (t) => t.assignedTo === props.selectedAgent || t.createdBy === props.selectedAgent
  )
})

const tasksByStatus = computed(() => {
  const map: Record<string, typeof filteredTasks.value> = {}
  for (const col of columns) {
    map[col.id] = filteredTasks.value.filter((t) => t.status === col.id)
  }
  return map
})

const toggleColumn = (colId: string) => {
  expandedColumn.value = expandedColumn.value === colId ? null : colId
}
</script>

<template>
  <div class="flex-1 overflow-x-auto md:overflow-x-auto p-4 overflow-y-auto">
    <div class="flex items-center gap-2 mb-4">
      <h2 class="editorial-title text-xl font-bold text-ink">Mission Queue</h2>
      <span class="text-xs text-ink-muted bg-cream-dark px-2 py-0.5 rounded-full">
        {{ filteredTasks.length }} task{{ filteredTasks.length !== 1 ? 's' : '' }}
      </span>
    </div>

    <!-- Desktop: horizontal kanban columns -->
    <div class="hidden md:flex gap-3 min-w-max">
      <div
        v-for="column in columns"
        :key="column.id"
        class="w-64 shrink-0"
      >
        <!-- Column header -->
        <div class="flex items-center gap-2 mb-3 px-1">
          <span class="inline-block w-2 h-2 rounded-full" :class="column.dotColor"></span>
          <h3 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {{ column.label }}
          </h3>
          <span class="text-[10px] text-ink-muted/60 ml-auto">
            {{ tasksByStatus[column.id]?.length ?? 0 }}
          </span>
        </div>

        <!-- Cards -->
        <div class="space-y-2 min-h-[200px]">
          <TaskCard
            v-for="task in tasksByStatus[column.id]"
            :key="task._id"
            :task="task"
            @select="emit('select-task', $event)"
          />

          <div
            v-if="!tasksByStatus[column.id]?.length"
            class="text-center py-8 text-xs text-ink-muted/50 border border-dashed border-border rounded-lg"
          >
            No tasks
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile: collapsible list view -->
    <div class="md:hidden space-y-2">
      <div
        v-for="column in columns"
        :key="column.id"
      >
        <!-- Column header (tappable) -->
        <button
          @click="toggleColumn(column.id)"
          class="w-full flex items-center gap-2 px-3 py-3 rounded-lg transition-colors min-h-[44px]"
          :class="expandedColumn === column.id ? 'bg-cream-dark' : 'hover:bg-cream-dark/50'"
        >
          <span class="inline-block w-2 h-2 rounded-full" :class="column.dotColor"></span>
          <h3 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {{ column.label }}
          </h3>
          <span class="text-xs font-medium text-ink-muted bg-cream-dark/80 px-1.5 py-0.5 rounded-full ml-auto">
            {{ tasksByStatus[column.id]?.length ?? 0 }}
          </span>
          <span class="text-ink-muted text-xs transition-transform" :class="expandedColumn === column.id ? 'rotate-90' : ''">
            >
          </span>
        </button>

        <!-- Expanded cards -->
        <div v-if="expandedColumn === column.id" class="space-y-2 pt-2 pb-3 px-1">
          <TaskCard
            v-for="task in tasksByStatus[column.id]"
            :key="task._id"
            :task="task"
            @select="emit('select-task', $event)"
          />
          <div
            v-if="!tasksByStatus[column.id]?.length"
            class="text-center py-6 text-xs text-ink-muted/50 border border-dashed border-border rounded-lg"
          >
            No tasks
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
