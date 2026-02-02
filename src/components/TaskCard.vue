<script setup lang="ts">
import { useConvexQuery } from '@convex-vue/core'
import { api } from '../../convex/_generated/api'
import { formatRelativeTime, priorityColor, AGENT_TEXT_CLASSES, AGENT_BG_CLASSES } from '@/lib/agents'

const props = defineProps<{
  task: {
    _id: string
    title: string
    description: string
    status: string
    priority: string
    assignedTo?: string
    createdBy: string
    tags: string[]
    createdAt: number
    updatedAt: number
  }
}>()

const emit = defineEmits<{
  select: [taskId: string]
}>()

const { data: agents } = useConvexQuery(api.agents.list, {})

const getAgent = (agentId: string) => agents.value?.find((a) => a.agentId === agentId)
</script>

<template>
  <div
    @click="emit('select', task._id)"
    class="bg-white rounded-lg border border-border p-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer group active:shadow-md"
  >
    <!-- Priority + time -->
    <div class="flex items-center justify-between mb-2">
      <span
        class="text-[10px] font-bold uppercase"
        :class="priorityColor(task.priority)"
      >
        {{ task.priority }}
      </span>
      <span class="text-[10px] text-ink-muted">{{ formatRelativeTime(task.updatedAt) }}</span>
    </div>

    <!-- Title -->
    <h4 class="text-sm font-semibold text-ink leading-snug mb-1 group-hover:text-ink-light transition-colors">
      {{ task.title }}
    </h4>

    <!-- Description preview -->
    <p class="text-xs text-ink-muted leading-relaxed mb-3 line-clamp-2">
      {{ task.description }}
    </p>

    <!-- Tags (hidden on mobile to save space) -->
    <div class="hidden sm:flex flex-wrap gap-1 mb-3" v-if="task.tags.length">
      <span
        v-for="tag in task.tags"
        :key="tag"
        class="text-[10px] px-1.5 py-0.5 rounded bg-cream-dark text-ink-muted"
      >
        {{ tag }}
      </span>
    </div>

    <!-- Assigned agent -->
    <div class="flex items-center gap-2 pt-2 border-t border-border/50" v-if="task.assignedTo && getAgent(task.assignedTo)">
      <div
        class="w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
        :class="AGENT_BG_CLASSES[task.assignedTo]"
      >
        {{ getAgent(task.assignedTo)?.emoji }}
      </div>
      <span class="text-[10px] font-medium" :class="AGENT_TEXT_CLASSES[task.assignedTo]">
        {{ getAgent(task.assignedTo)?.name }}
      </span>
    </div>
  </div>
</template>
