<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { useConvexQuery, useConvexMutation } from 'convex-vue'
import { api } from '../../convex/_generated/api'
import {
  formatRelativeTime,
  priorityColor,
  AGENT_BG_CLASSES,
  AGENT_TEXT_CLASSES,
} from '@/lib/agents'

const MENTION_REGEX = /@(main|scout|recon|scribe|mark|chip|canvas)\b/gi

function renderMentions(text: string): string {
  return text.replace(MENTION_REGEX, (_match, agentId: string) => {
    const id = agentId.toLowerCase()
    const bg = AGENT_BG_CLASSES[id] ?? ''
    const fg = AGENT_TEXT_CLASSES[id] ?? ''
    return `<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold ${bg} ${fg}">@${id}</span>`
  })
}
import { renderMarkdown } from '@/lib/markdown'

const props = defineProps<{
  taskId: string
}>()

const emit = defineEmits<{
  close: []
}>()

const { data: task } = useConvexQuery(
  api.tasks.get,
  () => ({ id: props.taskId as any })
)
const { data: comments } = useConvexQuery(
  api.comments.byTask,
  () => ({ taskId: props.taskId as any })
)
const { data: taskActivity } = useConvexQuery(
  api.activity.byTask,
  () => ({ taskId: props.taskId as any })
)
const { data: attachments } = useConvexQuery(
  api.attachments.byTask,
  () => ({ taskId: props.taskId as any })
)
const { data: agents } = useConvexQuery(api.agents.list, {})

const updateTask = useConvexMutation(api.tasks.update)
const createComment = useConvexMutation(api.comments.create)
const createAttachment = useConvexMutation(api.attachments.create)
const removeAttachment = useConvexMutation(api.attachments.remove)

const getAgent = (agentId: string) => agents.value?.find((a) => a.agentId === agentId)

const newComment = ref('')
const commentAgent = ref('main')
const showStatusDropdown = ref(false)
const showAgentDropdown = ref(false)
const commentsEnd = ref<HTMLElement | null>(null)

// Attachment form
const showAttachmentForm = ref(false)
const attachmentUrl = ref('')
const attachmentTitle = ref('')
const attachmentAgent = ref('main')

const statuses = [
  { id: 'inbox', label: 'Inbox', dotColor: 'bg-ink-muted' },
  { id: 'assigned', label: 'Assigned', dotColor: 'bg-agent-recon' },
  { id: 'in_progress', label: 'In Progress', dotColor: 'bg-agent-glitch' },
  { id: 'review', label: 'Review', dotColor: 'bg-agent-scribe' },
  { id: 'done', label: 'Done', dotColor: 'bg-agent-scout' },
]

const currentStatus = computed(() =>
  statuses.find((s) => s.id === task.value?.status)
)

const sortedComments = computed(() => {
  if (!comments.value) return []
  return [...comments.value].sort((a, b) => a.createdAt - b.createdAt)
})

const sortedAttachments = computed(() => {
  if (!attachments.value) return []
  return [...attachments.value].sort((a, b) => a.createdAt - b.createdAt)
})

const renderedOutput = computed(() => {
  if (!task.value?.output) return ''
  return renderMarkdown(task.value.output)
})

const renderedDescription = computed(() => {
  if (!task.value?.description) return ''
  return renderMarkdown(task.value.description)
})

const renderCommentContent = (content: string): string => {
  // First render markdown, then apply mention highlighting
  const markdownHtml = renderMarkdown(content)
  return markdownHtml.replace(MENTION_REGEX, (_match, agentId: string) => {
    const id = agentId.toLowerCase()
    const bg = AGENT_BG_CLASSES[id] ?? ''
    const fg = AGENT_TEXT_CLASSES[id] ?? ''
    return `<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold ${bg} ${fg}">@${id}</span>`
  })
}

const hasDeliverables = computed(() => {
  return !!(task.value?.output || sortedAttachments.value.length)
})

// File preview modal
const previewContent = ref<string | null>(null)
const previewTitle = ref('')

const isLocalPath = (url: string) => {
  return !url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('file://')
}

const isMarkdownFile = (url: string) => /\.md$/i.test(url)

const handleAttachmentClick = async (att: { url: string; title: string }) => {
  if (isLocalPath(att.url) && isMarkdownFile(att.url)) {
    try {
      const resp = await fetch(`/${att.url}`)
      if (resp.ok) {
        const text = await resp.text()
        previewContent.value = renderMarkdown(text)
        previewTitle.value = att.title
      }
    } catch {
      // Fall through to default link behaviour
    }
  }
}

const closePreview = () => {
  previewContent.value = null
  previewTitle.value = ''
}

const attachmentTypeIcon = (type: string) => {
  switch (type) {
    case 'doc': return 'D'
    case 'spreadsheet': return 'S'
    case 'link': return 'L'
    case 'image': return 'I'
    case 'pdf': return 'P'
    default: return 'F'
  }
}

const attachmentTypeBg = (type: string) => {
  switch (type) {
    case 'doc': return 'bg-agent-recon/10 text-agent-recon'
    case 'spreadsheet': return 'bg-agent-scout/10 text-agent-scout'
    case 'link': return 'bg-agent-scribe/10 text-agent-scribe'
    default: return 'bg-cream-dark text-ink-muted'
  }
}

const attachmentHref = (url: string) => {
  if (isLocalPath(url)) return `/${url}`
  return url
}

const actionIcon = (action: string) => {
  switch (action) {
    case 'task_created': return '+'
    case 'task_assigned': return '>'
    case 'comment': return '#'
    case 'finding': return '!'
    case 'status_change': return '~'
    default: return '-'
  }
}

const handleStatusChange = async (statusId: string) => {
  showStatusDropdown.value = false
  if (task.value && statusId !== task.value.status) {
    await updateTask.mutate({
      id: props.taskId as any,
      status: statusId,
    })
  }
}

const handleAgentChange = async (agentId: string) => {
  showAgentDropdown.value = false
  if (task.value) {
    await updateTask.mutate({
      id: props.taskId as any,
      assignedTo: agentId,
    })
  }
}

const handleSubmitComment = async () => {
  const content = newComment.value.trim()
  if (!content) return
  await createComment.mutate({
    taskId: props.taskId as any,
    agentId: commentAgent.value,
    content,
  })
  newComment.value = ''
  await nextTick()
  commentsEnd.value?.scrollIntoView({ behavior: 'smooth' })
}

const handleAddAttachment = async () => {
  const url = attachmentUrl.value.trim()
  if (!url) return
  const title = attachmentTitle.value.trim() || url

  await createAttachment.mutate({
    taskId: props.taskId as any,
    title,
    url,
    addedBy: attachmentAgent.value,
  })
  attachmentUrl.value = ''
  attachmentTitle.value = ''
  showAttachmentForm.value = false
}

const handleRemoveAttachment = async (id: string) => {
  await removeAttachment.mutate({ id: id as any })
}

// Active tab for mobile
const activeTab = ref<'details' | 'deliverables' | 'comments' | 'activity'>('details')
</script>

<template>
  <!-- Backdrop -->
  <div class="fixed inset-0 z-50 flex justify-end bg-ink/20 md:bg-ink/30" @click.self="emit('close')">
    <!-- Desktop: slide-over panel -->
    <div
      class="hidden md:flex flex-col w-full max-w-lg bg-cream border-l border-border shadow-xl h-full animate-slide-in"
      @click.stop
    >
      <!-- Header -->
      <div class="flex items-center justify-between px-6 py-4 border-b border-border bg-white shrink-0">
        <div class="flex items-center gap-2">
          <span
            v-if="task"
            class="text-[10px] font-bold uppercase"
            :class="priorityColor(task.priority)"
          >
            {{ task.priority }}
          </span>
          <span class="text-xs text-ink-muted">Task Details</span>
        </div>
        <button
          @click="emit('close')"
          class="w-8 h-8 flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-cream-dark transition-colors"
        >
          x
        </button>
      </div>

      <!-- Content (scrollable) -->
      <div v-if="task" class="flex-1 overflow-y-auto">
        <!-- Title & Description -->
        <div class="px-6 py-5 border-b border-border">
          <h2 class="editorial-title text-lg font-bold text-ink leading-snug mb-2">
            {{ task.title }}
          </h2>
          <div class="text-sm text-ink-light leading-relaxed" v-html="renderedDescription"></div>
        </div>

        <!-- Meta fields -->
        <div class="px-6 py-4 border-b border-border space-y-3">
          <!-- Status -->
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Status</span>
            <div class="relative">
              <button
                @click="showStatusDropdown = !showStatusDropdown"
                class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-border hover:border-border-dark transition-colors text-xs"
              >
                <span class="inline-block w-2 h-2 rounded-full" :class="currentStatus?.dotColor"></span>
                {{ currentStatus?.label }}
                <span class="text-ink-muted text-[10px]">v</span>
              </button>
              <div
                v-if="showStatusDropdown"
                class="absolute right-0 top-full mt-1 bg-white border border-border rounded-lg shadow-lg z-10 py-1 min-w-[160px]"
              >
                <button
                  v-for="s in statuses"
                  :key="s.id"
                  @click="handleStatusChange(s.id)"
                  class="w-full text-left px-3 py-2 text-xs hover:bg-cream-dark flex items-center gap-2 transition-colors"
                  :class="task.status === s.id ? 'bg-cream-dark font-semibold' : ''"
                >
                  <span class="inline-block w-2 h-2 rounded-full" :class="s.dotColor"></span>
                  {{ s.label }}
                </button>
              </div>
            </div>
          </div>

          <!-- Assigned To -->
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Assigned To</span>
            <div class="relative">
              <button
                @click="showAgentDropdown = !showAgentDropdown"
                class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-border hover:border-border-dark transition-colors text-xs"
              >
                <template v-if="task.assignedTo && getAgent(task.assignedTo)">
                  <div
                    class="w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
                    :class="AGENT_BG_CLASSES[task.assignedTo]"
                  >
                    {{ getAgent(task.assignedTo)?.emoji }}
                  </div>
                  <span :class="AGENT_TEXT_CLASSES[task.assignedTo]">
                    {{ getAgent(task.assignedTo)?.name }}
                  </span>
                </template>
                <template v-else>
                  <span class="text-ink-muted">Unassigned</span>
                </template>
                <span class="text-ink-muted text-[10px]">v</span>
              </button>
              <div
                v-if="showAgentDropdown"
                class="absolute right-0 top-full mt-1 bg-white border border-border rounded-lg shadow-lg z-10 py-1 min-w-[180px]"
              >
                <button
                  v-for="agent in agents"
                  :key="agent.agentId"
                  @click="handleAgentChange(agent.agentId)"
                  class="w-full text-left px-3 py-2 text-xs hover:bg-cream-dark flex items-center gap-2 transition-colors"
                  :class="task.assignedTo === agent.agentId ? 'bg-cream-dark font-semibold' : ''"
                >
                  <div
                    class="w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
                    :class="AGENT_BG_CLASSES[agent.agentId]"
                  >
                    {{ agent.emoji }}
                  </div>
                  <span :class="AGENT_TEXT_CLASSES[agent.agentId]">{{ agent.name }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Created By -->
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Created By</span>
            <div class="flex items-center gap-2 text-xs" v-if="getAgent(task.createdBy)">
              <div
                class="w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
                :class="AGENT_BG_CLASSES[task.createdBy]"
              >
                {{ getAgent(task.createdBy)?.emoji }}
              </div>
              <span :class="AGENT_TEXT_CLASSES[task.createdBy]">{{ getAgent(task.createdBy)?.name }}</span>
            </div>
          </div>

          <!-- Tags -->
          <div v-if="task.tags.length">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-1.5">Tags</span>
            <div class="flex flex-wrap gap-1">
              <span
                v-for="tag in task.tags"
                :key="tag"
                class="text-[10px] px-2 py-0.5 rounded bg-cream-dark text-ink-muted"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <!-- Timestamps -->
          <div class="flex items-center justify-between text-[10px] text-ink-muted/60">
            <span>Created {{ formatRelativeTime(task.createdAt) }}</span>
            <span>Updated {{ formatRelativeTime(task.updatedAt) }}</span>
          </div>
        </div>

        <!-- Deliverables -->
        <div class="px-6 py-4 border-b border-border">
          <h3 class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted mb-3">
            Deliverables
            <span v-if="sortedAttachments.length" class="text-ink-muted/50 ml-1">{{ sortedAttachments.length }}</span>
          </h3>

          <!-- Output / markdown content -->
          <div v-if="task.output" class="bg-white rounded-lg border border-border p-4 mb-3">
            <div v-html="renderedOutput"></div>
          </div>
          <div v-else class="text-xs text-ink-muted/50 mb-3">No output yet</div>

          <!-- Attachments list -->
          <div v-if="sortedAttachments.length" class="space-y-1.5 mb-3">
            <a
              v-for="att in sortedAttachments"
              :key="att._id"
              :href="attachmentHref(att.url)"
              :target="isLocalPath(att.url) ? undefined : '_blank'"
              rel="noopener"
              class="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-border hover:border-border-dark hover:shadow-sm transition-all group bg-white"
              @click="isLocalPath(att.url) && isMarkdownFile(att.url) ? ($event.preventDefault(), handleAttachmentClick(att)) : undefined"
            >
              <span
                class="w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold shrink-0"
                :class="attachmentTypeBg(att.type)"
              >
                {{ attachmentTypeIcon(att.type) }}
              </span>
              <div class="min-w-0 flex-1">
                <span class="text-xs font-medium text-ink group-hover:text-ink-light truncate block">
                  {{ att.title }}
                </span>
                <div class="flex items-center gap-1.5">
                  <span v-if="isLocalPath(att.url)" class="text-[10px] text-agent-recon font-medium">View File</span>
                  <span class="text-[10px] text-ink-muted/50 truncate">{{ att.url }}</span>
                </div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <span
                  v-if="getAgent(att.addedBy)"
                  class="text-[10px]"
                  :class="AGENT_TEXT_CLASSES[att.addedBy]"
                >
                  {{ getAgent(att.addedBy)?.emoji }}
                </span>
                <button
                  @click.prevent.stop="handleRemoveAttachment(att._id)"
                  class="w-5 h-5 rounded flex items-center justify-center text-[10px] text-ink-muted/30 hover:text-priority-high hover:bg-priority-high/10 transition-colors opacity-0 group-hover:opacity-100"
                >
                  x
                </button>
              </div>
            </a>
          </div>

          <!-- Add attachment -->
          <div v-if="!showAttachmentForm">
            <button
              @click="showAttachmentForm = true"
              class="text-[10px] text-ink-muted hover:text-ink font-medium underline underline-offset-2"
            >
              + Add attachment
            </button>
          </div>
          <div v-else class="bg-white rounded-lg border border-border p-3 space-y-2">
            <input
              v-model="attachmentUrl"
              type="url"
              placeholder="URL (https://...)"
              class="w-full text-xs bg-cream-dark border border-border rounded-lg px-3 py-2 focus:outline-none focus:border-border-dark placeholder:text-ink-muted/40"
            />
            <input
              v-model="attachmentTitle"
              type="text"
              placeholder="Title (optional)"
              class="w-full text-xs bg-cream-dark border border-border rounded-lg px-3 py-2 focus:outline-none focus:border-border-dark placeholder:text-ink-muted/40"
            />
            <div class="flex items-center gap-2">
              <select
                v-model="attachmentAgent"
                class="text-[10px] bg-cream-dark border border-border rounded-lg px-2 py-1.5 text-ink-muted"
              >
                <option v-for="agent in agents" :key="agent.agentId" :value="agent.agentId">
                  {{ agent.emoji }} {{ agent.name }}
                </option>
              </select>
              <div class="flex gap-1.5 ml-auto">
                <button
                  @click="showAttachmentForm = false; attachmentUrl = ''; attachmentTitle = ''"
                  class="px-2.5 py-1.5 text-xs text-ink-muted hover:text-ink rounded-lg hover:bg-cream-dark transition-colors"
                >
                  Cancel
                </button>
                <button
                  @click="handleAddAttachment"
                  :disabled="!attachmentUrl.trim()"
                  class="px-3 py-1.5 bg-ink text-cream text-xs font-medium rounded-lg hover:bg-ink-light transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Comments -->
        <div class="px-6 py-4 border-b border-border">
          <h3 class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted mb-3">
            Comments
            <span class="text-ink-muted/50 ml-1">{{ sortedComments.length }}</span>
          </h3>

          <div class="space-y-3 mb-4">
            <div
              v-for="comment in sortedComments"
              :key="comment._id"
              class="flex gap-2.5"
            >
              <div
                v-if="getAgent(comment.agentId)"
                class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5"
                :class="AGENT_BG_CLASSES[comment.agentId]"
              >
                {{ getAgent(comment.agentId)?.emoji }}
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 mb-0.5">
                  <span class="text-xs font-semibold" :class="AGENT_TEXT_CLASSES[comment.agentId]">
                    {{ getAgent(comment.agentId)?.name ?? comment.agentId }}
                  </span>
                  <span class="text-[10px] text-ink-muted/50">{{ formatRelativeTime(comment.createdAt) }}</span>
                </div>
                <div class="text-xs text-ink-light leading-relaxed" v-html="renderCommentContent(comment.content)"></div>
              </div>
            </div>
            <div v-if="!sortedComments.length" class="text-center py-4 text-xs text-ink-muted/50">
              No comments yet
            </div>
            <div ref="commentsEnd"></div>
          </div>

          <!-- Add comment -->
          <div class="flex gap-2">
            <select
              v-model="commentAgent"
              class="shrink-0 text-[10px] bg-cream-dark border border-border rounded-lg px-2 py-2 text-ink-muted"
            >
              <option v-for="agent in agents" :key="agent.agentId" :value="agent.agentId">
                {{ agent.emoji }} {{ agent.name }}
              </option>
            </select>
            <div class="flex-1 flex gap-1.5">
              <input
                v-model="newComment"
                @keydown.enter="handleSubmitComment"
                type="text"
                placeholder="Add a comment..."
                class="flex-1 text-xs bg-white border border-border rounded-lg px-3 py-2 focus:outline-none focus:border-border-dark placeholder:text-ink-muted/40"
              />
              <button
                @click="handleSubmitComment"
                :disabled="!newComment.trim()"
                class="px-3 py-2 bg-ink text-cream text-xs font-medium rounded-lg hover:bg-ink-light transition-colors disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
              >
                Send
              </button>
            </div>
          </div>
        </div>

        <!-- Activity Log -->
        <div class="px-6 py-4">
          <h3 class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted mb-3">
            Activity
            <span class="text-ink-muted/50 ml-1">{{ taskActivity?.length ?? 0 }}</span>
          </h3>

          <div class="space-y-2.5">
            <div
              v-for="activity in taskActivity"
              :key="activity._id"
              class="flex gap-2.5"
            >
              <div
                v-if="getAgent(activity.agentId)"
                class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5"
                :class="AGENT_BG_CLASSES[activity.agentId]"
              >
                {{ getAgent(activity.agentId)?.emoji }}
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 mb-0.5">
                  <span class="text-xs font-semibold" :class="AGENT_TEXT_CLASSES[activity.agentId]">
                    {{ getAgent(activity.agentId)?.name ?? activity.agentId }}
                  </span>
                  <span class="text-[10px] font-mono text-ink-muted/50 bg-cream-dark rounded px-1">
                    {{ actionIcon(activity.action) }}
                  </span>
                </div>
                <p class="text-xs text-ink-light leading-relaxed">{{ activity.summary }}</p>
                <span class="text-[10px] text-ink-muted/50 mt-0.5 block">{{ formatRelativeTime(activity.createdAt) }}</span>
              </div>
            </div>
            <div v-if="!taskActivity?.length" class="text-center py-4 text-xs text-ink-muted/50">
              No activity recorded
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile: full-screen view -->
    <div
      class="md:hidden flex flex-col w-full bg-cream h-full"
      @click.stop
    >
      <!-- Mobile header -->
      <div class="flex items-center gap-3 px-4 py-3 border-b border-border bg-white shrink-0">
        <button
          @click="emit('close')"
          class="w-10 h-10 flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-cream-dark transition-colors"
        >
          <span class="text-lg">&larr;</span>
        </button>
        <div class="flex-1 min-w-0">
          <span class="text-xs text-ink-muted">Task Details</span>
        </div>
        <span
          v-if="task"
          class="text-[10px] font-bold uppercase"
          :class="priorityColor(task.priority)"
        >
          {{ task.priority }}
        </span>
      </div>

      <!-- Mobile tab bar -->
      <div class="flex border-b border-border bg-cream-dark/50 shrink-0 overflow-x-auto">
        <button
          v-for="tab in ([
            { id: 'details', label: 'Details' },
            { id: 'deliverables', label: `Output${hasDeliverables ? ' *' : ''}` },
            { id: 'comments', label: `Comments (${sortedComments.length})` },
            { id: 'activity', label: `Activity (${taskActivity?.length ?? 0})` },
          ] as const)"
          :key="tab.id"
          @click="activeTab = tab.id"
          class="flex-1 py-3 text-xs font-medium transition-colors relative min-h-[44px] whitespace-nowrap px-2"
          :class="
            activeTab === tab.id
              ? 'text-ink after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-ink'
              : 'text-ink-muted'
          "
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Mobile content -->
      <div v-if="task" class="flex-1 overflow-y-auto">
        <!-- Details tab -->
        <div v-show="activeTab === 'details'" class="p-4 space-y-4 pb-24">
          <div>
            <h2 class="editorial-title text-lg font-bold text-ink leading-snug mb-2">
              {{ task.title }}
            </h2>
            <div class="text-sm text-ink-light leading-relaxed" v-html="renderedDescription"></div>
          </div>

          <!-- Status -->
          <div class="bg-white rounded-lg border border-border p-3">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-2">Status</span>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="s in statuses"
                :key="s.id"
                @click="handleStatusChange(s.id)"
                class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors min-h-[44px]"
                :class="
                  task.status === s.id
                    ? 'bg-ink text-cream'
                    : 'border border-border text-ink-muted hover:bg-cream-dark'
                "
              >
                <span class="inline-block w-2 h-2 rounded-full" :class="s.dotColor"></span>
                {{ s.label }}
              </button>
            </div>
          </div>

          <!-- Assigned To -->
          <div class="bg-white rounded-lg border border-border p-3">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-2">Assigned To</span>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="agent in agents"
                :key="agent.agentId"
                @click="handleAgentChange(agent.agentId)"
                class="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors min-h-[44px]"
                :class="
                  task.assignedTo === agent.agentId
                    ? 'bg-ink text-cream'
                    : 'border border-border text-ink-muted hover:bg-cream-dark'
                "
              >
                <span>{{ agent.emoji }}</span>
                <span>{{ agent.name }}</span>
              </button>
            </div>
          </div>

          <!-- Created By -->
          <div class="bg-white rounded-lg border border-border p-3" v-if="getAgent(task.createdBy)">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-2">Created By</span>
            <div class="flex items-center gap-2 text-sm">
              <div
                class="w-6 h-6 rounded-full flex items-center justify-center text-xs"
                :class="AGENT_BG_CLASSES[task.createdBy]"
              >
                {{ getAgent(task.createdBy)?.emoji }}
              </div>
              <span class="font-medium" :class="AGENT_TEXT_CLASSES[task.createdBy]">
                {{ getAgent(task.createdBy)?.name }}
              </span>
            </div>
          </div>

          <!-- Tags -->
          <div class="bg-white rounded-lg border border-border p-3" v-if="task.tags.length">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-2">Tags</span>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="tag in task.tags"
                :key="tag"
                class="text-xs px-2.5 py-1 rounded bg-cream-dark text-ink-muted"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <div class="text-[10px] text-ink-muted/60 flex justify-between">
            <span>Created {{ formatRelativeTime(task.createdAt) }}</span>
            <span>Updated {{ formatRelativeTime(task.updatedAt) }}</span>
          </div>
        </div>

        <!-- Deliverables tab -->
        <div v-show="activeTab === 'deliverables'" class="p-4 space-y-4 pb-24">
          <!-- Output -->
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-2">Output</span>
            <div v-if="task.output" class="bg-white rounded-lg border border-border p-4">
              <div v-html="renderedOutput"></div>
            </div>
            <div v-else class="text-center py-8 text-xs text-ink-muted/50 border border-dashed border-border rounded-lg">
              No output yet
            </div>
          </div>

          <!-- Attachments -->
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-2">
              Attachments
              <span v-if="sortedAttachments.length" class="text-ink-muted/50 ml-1">{{ sortedAttachments.length }}</span>
            </span>

            <div v-if="sortedAttachments.length" class="space-y-1.5 mb-3">
              <a
                v-for="att in sortedAttachments"
                :key="att._id"
                :href="attachmentHref(att.url)"
                :target="isLocalPath(att.url) ? undefined : '_blank'"
                rel="noopener"
                class="flex items-center gap-3 px-3 py-3 rounded-lg border border-border bg-white min-h-[44px]"
                @click="isLocalPath(att.url) && isMarkdownFile(att.url) ? ($event.preventDefault(), handleAttachmentClick(att)) : undefined"
              >
                <span
                  class="w-8 h-8 rounded flex items-center justify-center text-xs font-bold shrink-0"
                  :class="attachmentTypeBg(att.type)"
                >
                  {{ attachmentTypeIcon(att.type) }}
                </span>
                <div class="min-w-0 flex-1">
                  <span class="text-sm font-medium text-ink truncate block">{{ att.title }}</span>
                  <div class="flex items-center gap-1.5">
                    <span v-if="isLocalPath(att.url)" class="text-[10px] text-agent-recon font-medium">View File</span>
                    <span class="text-[10px] text-ink-muted/50 truncate">{{ att.url }}</span>
                  </div>
                </div>
                <span
                  v-if="getAgent(att.addedBy)"
                  class="text-xs shrink-0"
                >
                  {{ getAgent(att.addedBy)?.emoji }}
                </span>
              </a>
            </div>
            <div v-else class="text-center py-6 text-xs text-ink-muted/50 border border-dashed border-border rounded-lg mb-3">
              No attachments
            </div>

            <!-- Add attachment (mobile) -->
            <div v-if="!showAttachmentForm">
              <button
                @click="showAttachmentForm = true"
                class="w-full py-3 text-xs font-medium text-ink-muted border border-border rounded-lg min-h-[44px]"
              >
                + Add attachment
              </button>
            </div>
            <div v-else class="bg-white rounded-lg border border-border p-3 space-y-2">
              <input
                v-model="attachmentUrl"
                type="url"
                placeholder="URL (https://...)"
                class="w-full text-sm bg-cream-dark border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:border-border-dark placeholder:text-ink-muted/40 min-h-[44px]"
              />
              <input
                v-model="attachmentTitle"
                type="text"
                placeholder="Title (optional)"
                class="w-full text-sm bg-cream-dark border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:border-border-dark placeholder:text-ink-muted/40 min-h-[44px]"
              />
              <div class="flex items-center gap-2">
                <select
                  v-model="attachmentAgent"
                  class="text-xs bg-cream-dark border border-border rounded-lg px-2 py-2 text-ink-muted min-h-[44px]"
                >
                  <option v-for="agent in agents" :key="agent.agentId" :value="agent.agentId">
                    {{ agent.emoji }}
                  </option>
                </select>
                <div class="flex gap-1.5 ml-auto">
                  <button
                    @click="showAttachmentForm = false; attachmentUrl = ''; attachmentTitle = ''"
                    class="px-4 py-2.5 text-sm text-ink-muted rounded-lg min-h-[44px]"
                  >
                    Cancel
                  </button>
                  <button
                    @click="handleAddAttachment"
                    :disabled="!attachmentUrl.trim()"
                    class="px-4 py-2.5 bg-ink text-cream text-sm font-medium rounded-lg disabled:opacity-30 disabled:cursor-not-allowed min-h-[44px]"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Comments tab -->
        <div v-show="activeTab === 'comments'" class="flex flex-col h-full">
          <div class="flex-1 overflow-y-auto p-4 space-y-3">
            <div
              v-for="comment in sortedComments"
              :key="comment._id"
              class="flex gap-2.5"
            >
              <div
                v-if="getAgent(comment.agentId)"
                class="w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5"
                :class="AGENT_BG_CLASSES[comment.agentId]"
              >
                {{ getAgent(comment.agentId)?.emoji }}
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 mb-0.5">
                  <span class="text-xs font-semibold" :class="AGENT_TEXT_CLASSES[comment.agentId]">
                    {{ getAgent(comment.agentId)?.name ?? comment.agentId }}
                  </span>
                  <span class="text-[10px] text-ink-muted/50">{{ formatRelativeTime(comment.createdAt) }}</span>
                </div>
                <div class="text-sm text-ink-light leading-relaxed" v-html="renderCommentContent(comment.content)"></div>
              </div>
            </div>
            <div v-if="!sortedComments.length" class="text-center py-12 text-xs text-ink-muted/50">
              No comments yet
            </div>
            <div ref="commentsEnd"></div>
          </div>

          <!-- Fixed comment input at bottom -->
          <div class="shrink-0 border-t border-border bg-white p-3 pb-20">
            <div class="flex gap-2">
              <select
                v-model="commentAgent"
                class="shrink-0 text-xs bg-cream-dark border border-border rounded-lg px-2 py-2.5 text-ink-muted min-h-[44px]"
              >
                <option v-for="agent in agents" :key="agent.agentId" :value="agent.agentId">
                  {{ agent.emoji }}
                </option>
              </select>
              <input
                v-model="newComment"
                @keydown.enter="handleSubmitComment"
                type="text"
                placeholder="Add a comment..."
                class="flex-1 text-sm bg-cream-dark border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:border-border-dark placeholder:text-ink-muted/40 min-h-[44px]"
              />
              <button
                @click="handleSubmitComment"
                :disabled="!newComment.trim()"
                class="px-4 py-2.5 bg-ink text-cream text-sm font-medium rounded-lg disabled:opacity-30 disabled:cursor-not-allowed shrink-0 min-h-[44px]"
              >
                Send
              </button>
            </div>
          </div>
        </div>

        <!-- Activity tab -->
        <div v-show="activeTab === 'activity'" class="p-4 space-y-3 pb-24">
          <div
            v-for="activity in taskActivity"
            :key="activity._id"
            class="flex gap-2.5"
          >
            <div
              v-if="getAgent(activity.agentId)"
              class="w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5"
              :class="AGENT_BG_CLASSES[activity.agentId]"
            >
              {{ getAgent(activity.agentId)?.emoji }}
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 mb-0.5">
                <span class="text-xs font-semibold" :class="AGENT_TEXT_CLASSES[activity.agentId]">
                  {{ getAgent(activity.agentId)?.name ?? activity.agentId }}
                </span>
                <span class="text-[10px] font-mono text-ink-muted/50 bg-cream-dark rounded px-1">
                  {{ actionIcon(activity.action) }}
                </span>
              </div>
              <p class="text-sm text-ink-light leading-relaxed">{{ activity.summary }}</p>
              <span class="text-[10px] text-ink-muted/50 mt-0.5 block">{{ formatRelativeTime(activity.createdAt) }}</span>
            </div>
          </div>
          <div v-if="!taskActivity?.length" class="text-center py-12 text-xs text-ink-muted/50">
            No activity recorded
          </div>
        </div>
      </div>
    </div>

    <!-- Markdown preview modal -->
    <div
      v-if="previewContent"
      class="fixed inset-0 z-[60] flex items-center justify-center bg-ink/40 p-4 md:p-8"
      @click.self="closePreview"
    >
      <div class="bg-cream rounded-xl border border-border shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col" @click.stop>
        <div class="flex items-center justify-between px-5 py-3 border-b border-border bg-white rounded-t-xl shrink-0">
          <span class="text-sm font-semibold text-ink truncate">{{ previewTitle }}</span>
          <button
            @click="closePreview"
            class="w-8 h-8 flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-cream-dark transition-colors min-h-[44px] min-w-[44px]"
          >
            x
          </button>
        </div>
        <div class="flex-1 overflow-y-auto p-5">
          <div v-html="previewContent"></div>
        </div>
      </div>
    </div>
  </div>
</template>
