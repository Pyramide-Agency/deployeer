<script setup lang="ts">
import { ref } from 'vue'
import { Play, Square, RefreshCcw, FileText, Database, Settings, Terminal } from 'lucide-vue-next'

const route = useRoute()
const id = route.params.id as string

const { data: project, refresh } = await useFetch(`/api/projects/${id}`)

const activeTab = ref('overview')

const isDeploying = ref(false)

const deploy = async () => {
  isDeploying.value = true
  try {
      const { data } = await useFetch(`/api/projects/${id}/deploy`, { method: 'POST' })
      alert(`Deployment started! ID: ${data.value?.deploymentId}`)
  } catch (e: any) {
      alert(e.message)
  } finally {
      isDeploying.value = false
  }
}

const stop = async () => {
    // Implement stop logic via API
    alert('Stop not implemented yet')
}


const projectEnvString = ref(JSON.stringify(project.value?.env || {}, null, 2))

const updateProject = async () => {
    try {
        await useFetch(`/api/projects/${id}`, {
            method: 'POST',
            body: {
                ...project.value,
                env: JSON.parse(projectEnvString.value)
            }
        })
        alert('Project updated!')
    } catch (e: any) {
        alert(e.message)
    }
}


</script>

<template>
  <div v-if="project" class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-white mb-2">{{ project.name }}</h1>
        <div class="flex items-center gap-2 text-zinc-400">
           <span class="bg-zinc-800 px-2 py-1 rounded text-xs font-mono">{{ project.type }}</span>
           <span v-if="project.repoUrl">{{ project.repoUrl }}</span>
           <span v-else>{{ project.path }}</span>
        </div>
      </div>
      <div class="flex items-center gap-2">
         <div class="flex items-center gap-2 mr-4">
            <span class="w-2 h-2 rounded-full" :class="project.status === 'online' ? 'bg-emerald-500' : 'bg-red-500'"></span>
            <span class="uppercase text-sm font-bold" :class="project.status === 'online' ? 'text-emerald-500' : 'text-red-500'">{{ project.status }}</span>
         </div>
         <button @click="deploy" :disabled="isDeploying" class="bg-emerald-600 text-white px-4 py-2 rounded-md font-medium hover:bg-emerald-500 flex items-center gap-2 disabled:opacity-50">
            <Play class="w-4 h-4" /> Deploy
         </button>
         <button @click="restart" class="bg-zinc-800 text-white px-4 py-2 rounded-md font-medium hover:bg-zinc-700">
            <RefreshCcw class="w-4 h-4" />
         </button>
         <button @click="stop" class="bg-red-900/50 text-red-500 px-4 py-2 rounded-md font-medium hover:bg-red-900/80">
            <Square class="w-4 h-4" />
         </button>
      </div>
    </div>

    <!-- Tabs -->
    <div class="border-b border-zinc-800">
      <nav class="flex space-x-6">
        <button @click="activeTab = 'overview'" :class="activeTab === 'overview' ? 'border-b-2 border-white text-white' : 'text-zinc-500 hover:text-zinc-300'" class="pb-4 px-1 font-medium transition-colors">Overview</button>
        <button @click="activeTab = 'logs'" :class="activeTab === 'logs' ? 'border-b-2 border-white text-white' : 'text-zinc-500 hover:text-zinc-300'" class="pb-4 px-1 font-medium transition-colors flex items-center gap-2"><Terminal class="w-4 h-4" /> Logs</button>
        <button @click="activeTab = 'files'" :class="activeTab === 'files' ? 'border-b-2 border-white text-white' : 'text-zinc-500 hover:text-zinc-300'" class="pb-4 px-1 font-medium transition-colors flex items-center gap-2"><FileText class="w-4 h-4" /> Files</button>
        <button @click="activeTab = 'database'" :class="activeTab === 'database' ? 'border-b-2 border-white text-white' : 'text-zinc-500 hover:text-zinc-300'" class="pb-4 px-1 font-medium transition-colors flex items-center gap-2"><Database class="w-4 h-4" /> Database</button>
        <button @click="activeTab = 'settings'" :class="activeTab === 'settings' ? 'border-b-2 border-white text-white' : 'text-zinc-500 hover:text-zinc-300'" class="pb-4 px-1 font-medium transition-colors flex items-center gap-2"><Settings class="w-4 h-4" /> Settings</button>
      </nav>
    </div>

    <!-- Tab Content -->
    <div class="mt-6">
       <!-- Overview -->
       <div v-if="activeTab === 'overview'" class="grid grid-cols-2 gap-6">
          <div class="bg-zinc-900 border border-zinc-800 p-6 rounded-lg">
             <h3 class="text-lg font-bold text-white mb-4">Configuration</h3>
             <dl class="space-y-2 text-sm">
                <div class="flex justify-between">
                   <dt class="text-zinc-500">Domain</dt>
                   <dd class="text-white">{{ project.domain || 'N/A' }}</dd>
                </div>
                <div class="flex justify-between">
                   <dt class="text-zinc-500">Port</dt>
                   <dd class="text-white">{{ project.port }}</dd>
                </div>
                <div class="flex justify-between">
                   <dt class="text-zinc-500">Build Command</dt>
                   <dd class="text-white font-mono bg-zinc-950 px-2 rounded">{{ project.buildCommand }}</dd>
                </div>
                <div class="flex justify-between">
                   <dt class="text-zinc-500">Start Command</dt>
                   <dd class="text-white font-mono bg-zinc-950 px-2 rounded">{{ project.startCommand }}</dd>
                </div>
             </dl>
          </div>
       </div>

       <!-- Settings -->
       <div v-if="activeTab === 'settings'">
           <div class="bg-zinc-900 border border-zinc-800 p-6 rounded-lg space-y-6">
              <h3 class="text-lg font-bold text-white mb-4">Deployment Configuration</h3>
              
              <div class="grid grid-cols-2 gap-6">
                 <div>
                    <label class="block text-sm font-medium text-zinc-400 mb-1">Build Command</label>
                    <input v-model="project.buildCommand" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" />
                 </div>
                 <div>
                    <label class="block text-sm font-medium text-zinc-400 mb-1">Start Command</label>
                    <input v-model="project.startCommand" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" />
                 </div>
              </div>

              <div class="grid grid-cols-2 gap-6">
                 <div>
                    <label class="block text-sm font-medium text-zinc-400 mb-1">Domain</label>
                    <input v-model="project.domain" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" />
                 </div>
                 <div>
                    <label class="block text-sm font-medium text-zinc-400 mb-1">Port</label>
                    <input v-model="project.port" type="number" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" />
                 </div>
              </div>
              
              <div>
                  <label class="block text-sm font-medium text-zinc-400 mb-1">Environment Variables (JSON)</label>
                  <textarea v-model="projectEnvString" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600 font-mono text-sm h-32 resize-none" placeholder='{"KEY": "VALUE"}'></textarea>
              </div>

              <div class="flex justify-end">
                  <button @click="updateProject" class="bg-white text-zinc-900 px-6 py-2 rounded-md font-medium hover:bg-zinc-200">
                      Save Changes
                  </button>
              </div>
           </div>
       </div>
    </div>
  </div>
</template>
