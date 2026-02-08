<script setup lang="ts">
import { ref, watch } from 'vue'
import { Terminal, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-vue-next'

const props = defineProps<{
  projectId: string
}>()

const deployments = ref<any[]>([])
const selectedDeployment = ref<any>(null)
const logs = ref('')
const isLoadingLogs = ref(false)

const loadDeployments = async () => {
    const { data } = await useFetch('/api/deployments/list', { query: { projectId: props.projectId } })
    deployments.value = data.value?.deployments || []
    
    // Auto select latest if none selected
    if (!selectedDeployment.value && deployments.value.length > 0) {
        selectDeployment(deployments.value[0])
    }
}

const selectDeployment = async (deployment: any) => {
    selectedDeployment.value = deployment
    isLoadingLogs.value = true
    try {
        const { data } = await useFetch(`/api/deployments/${deployment.id}`)
        logs.value = data.value?.logs || 'No logs available.'
    } catch (e) {
        logs.value = 'Failed to load logs.'
    } finally {
        isLoadingLogs.value = false
    }
}

// Refresh logic?
let interval: any
onMounted(() => {
    loadDeployments()
    interval = setInterval(loadDeployments, 5000) // Poll for new deployments
})
onUnmounted(() => clearInterval(interval))

watch(() => selectedDeployment.value, () => {
    // If selected deployment is running, poll logs?
    // For now simplistic.
})
</script>

<template>
  <div class="flex h-[600px] border border-zinc-800 rounded-lg overflow-hidden">
    <!-- Sidebar -->
    <div class="w-1/4 bg-zinc-900 border-r border-zinc-800 flex flex-col">
       <div class="p-3 border-b border-zinc-800 font-bold text-white flex items-center gap-2">
           <Clock class="w-4 h-4" /> History
       </div>
       <div class="flex-1 overflow-auto p-2 space-y-1">
           <button 
             v-for="dep in deployments" 
             :key="dep.id" 
             @click="selectDeployment(dep)"
             class="w-full text-left px-3 py-2 rounded text-sm hover:bg-zinc-800 flex items-center justify-between transition-colors"
             :class="{ 'bg-zinc-800 text-white': selectedDeployment?.id === dep.id, 'text-zinc-400': selectedDeployment?.id !== dep.id }"
            >
             <div class="flex items-center gap-2">
                 <span class="font-mono text-xs">#{{ dep.id }}</span>
                 <span class="text-xs">{{ new Date(dep.createdAt).toLocaleTimeString() }}</span>
             </div>
             <CheckCircle v-if="dep.status === 'success'" class="w-3 h-3 text-emerald-500" />
             <XCircle v-else-if="dep.status === 'failed'" class="w-3 h-3 text-red-500" />
             <Loader2 v-else class="w-3 h-3 text-yellow-500 animate-spin" />
           </button>
       </div>
    </div>
    
    <!-- Logs -->
    <div class="flex-1 bg-zinc-950 flex flex-col">
        <div class="p-2 border-b border-zinc-800 flex justify-between items-center bg-zinc-900 text-zinc-400 text-xs">
             <span v-if="selectedDeployment">
                Deployment #{{ selectedDeployment.id }} - {{ selectedDeployment.status }}
             </span>
             <span v-else>Select a deployment</span>
        </div>
        <pre 
            class="flex-1 bg-zinc-950 text-zinc-300 p-4 font-mono text-xs overflow-auto whitespace-pre-wrap"
        >{{ isLoadingLogs ? 'Loading logs...' : logs }}</pre>
    </div>
  </div>
</template>
