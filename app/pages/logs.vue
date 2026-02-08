<script setup lang="ts">
import { ref } from 'vue'
import { Terminal, RefreshCw, Layers } from 'lucide-vue-next'

const deployments = ref<any[]>([])
const selectedDeployment = ref<any>(null)
const logs = ref('')
const isLoading = ref(false)
const isLoadingLogs = ref(false)

// We need a new API to get GLOBAL deployments or just query the existing one with no project ID (if supported)
// But currently list.get.ts requires projectId.
// I should update list.get.ts to support optional projectId for global list.
// For now, let's assume we update the API.

const loadDeployments = async () => {
    isLoading.value = true
    try {
        const { data } = await useFetch('/api/deployments/list')
        deployments.value = data.value?.deployments || []
         if (!selectedDeployment.value && deployments.value.length > 0) {
            selectDeployment(deployments.value[0])
        }
    } finally {
        isLoading.value = false
    }
}

const selectDeployment = async (dep: any) => {
    selectedDeployment.value = dep
    isLoadingLogs.value = true
    try {
        const { data } = await useFetch(`/api/deployments/${dep.id}`)
        logs.value = data.value?.logs || 'No logs found.'
    } catch {
        logs.value = 'Failed to load logs.'
    } finally {
        isLoadingLogs.value = false
    }
}

onMounted(() => {
    loadDeployments()
})
</script>

<template>
  <div class="h-[calc(100vh-2rem)] flex flex-col space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-white flex items-center gap-2">
          <Terminal class="w-6 h-6 text-teal-400" /> System Logs
      </h1>
      <button @click="loadDeployments" class="p-2 bg-zinc-800 rounded-md hover:bg-zinc-700 text-white transition-colors">
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isLoading }" />
      </button>
    </div>

    <div class="flex-1 flex border border-zinc-800 rounded-lg overflow-hidden">
        <!-- Sidebar List -->
        <div class="w-1/3 bg-zinc-900 border-r border-zinc-800 flex flex-col">
            <div class="p-3 border-b border-zinc-800 text-xs font-bold text-zinc-500 uppercase">Recent Deployments</div>
            <div class="flex-1 overflow-auto p-2 space-y-1">
                <button 
                    v-for="dep in deployments" 
                    :key="dep.id" 
                    @click="selectDeployment(dep)"
                    class="w-full text-left px-3 py-3 rounded-md hover:bg-zinc-800 transition-colors flex flex-col gap-1 border border-transparent"
                    :class="{ 'bg-zinc-800 border-zinc-700': selectedDeployment?.id === dep.id }"
                >
                    <div class="flex justify-between items-center w-full">
                        <span class="font-bold text-zinc-200">#{{ dep.id }}</span>
                        <span 
                            class="text-[10px] px-1.5 py-0.5 rounded-full uppercase font-bold"
                            :class="{
                                'bg-emerald-500/10 text-emerald-500': dep.status === 'success',
                                'bg-red-500/10 text-red-500': dep.status === 'failed',
                                'bg-yellow-500/10 text-yellow-500': dep.status === 'building' || dep.status === 'pending'
                            }"
                        >{{ dep.status }}</span>
                    </div>
                    <div class="text-xs text-zinc-500 flex items-center justify-between">
                         <span class="flex items-center gap-1"><Layers class="w-3 h-3"/> Project {{ dep.projectId }}</span>
                         <span>{{ new Date(dep.createdAt).toLocaleString() }}</span>
                    </div>
                </button>
            </div>
        </div>

        <!-- Log Viewer -->
        <div class="flex-1 bg-zinc-950 flex flex-col">
            <div class="p-3 border-b border-zinc-800 bg-zinc-900 flex justify-between items-center">
                <span class="text-sm font-mono text-zinc-400">
                    {{ selectedDeployment ? `Deployment #${selectedDeployment.id}` : 'Select a deployment' }}
                </span>
            </div>
            <pre class="flex-1 p-4 font-mono text-xs text-zinc-300 overflow-auto whitespace-pre-wrap">{{ isLoadingLogs ? 'Loading...' : logs }}</pre>
        </div>
    </div>
  </div>
</template>
