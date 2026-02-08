<script setup lang="ts">
import { ref } from 'vue'
import { Server, Save, RotateCw, FileCode } from 'lucide-vue-next'

const sites = ref<string[]>([])
const selectedSite = ref<string | null>(null)
const configContent = ref('')
const isLoading = ref(false)
const isSaving = ref(false)
const isReloading = ref(false)

const loadSites = async () => {
    const { data } = await useFetch('/api/nginx/list')
    sites.value = data.value?.sites || []
}

const selectSite = async (site: string) => {
    selectedSite.value = site
    isLoading.value = true
    try {
        const { data } = await useFetch(`/api/nginx/${site}`)
        configContent.value = data.value?.content || ''
    } finally {
        isLoading.value = false
    }
}

const saveConfig = async () => {
    if (!selectedSite.value) return
    isSaving.value = true
    try {
        await useFetch(`/api/nginx/${selectedSite.value}`, {
            method: 'POST',
            body: { content: configContent.value }
        })
        alert('Configuration saved & Nginx reloaded!')
    } catch (e: any) {
        alert('Failed to save: ' + e.message)
    } finally {
        isSaving.value = false
    }
}

const reloadNginx = async () => {
    isReloading.value = true
    try {
        // Can reuse the save endpoint or create a specific reload one. 
        // Save endpoint already reloads.
        // Or we can just trigger a save with same content.
        await saveConfig() 
    } finally {
        isReloading.value = false
    }
}

onMounted(() => {
    loadSites()
})
</script>

<template>
  <div class="h-[calc(100vh-2rem)] flex flex-col space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-white flex items-center gap-2">
          <Server class="w-6 h-6 text-indigo-400" /> Nginx Editor
      </h1>
      <button @click="loadSites" class="text-sm text-zinc-400 hover:text-white underline">Refresh List</button>
    </div>

    <div class="flex-1 flex border border-zinc-800 rounded-lg overflow-hidden">
        <!-- Sidebar -->
        <div class="w-1/4 bg-zinc-900 border-r border-zinc-800 flex flex-col">
            <div class="p-3 border-b border-zinc-800 text-xs font-bold text-zinc-500 uppercase">Sites Available</div>
            <div class="flex-1 overflow-auto p-2 space-y-1">
                <button 
                  v-for="site in sites" 
                  :key="site" 
                  @click="selectSite(site)"
                  class="w-full text-left px-3 py-2 rounded text-sm hover:bg-zinc-800 transition-colors flex items-center gap-2"
                  :class="{ 'bg-zinc-800 text-white': selectedSite === site, 'text-zinc-400': selectedSite !== site }"
                >
                  <FileCode class="w-4 h-4" />
                  {{ site }}
                </button>
            </div>
        </div>

        <!-- Editor -->
        <div class="flex-1 bg-zinc-950 flex flex-col">
            <div class="p-2 border-b border-zinc-800 bg-zinc-900 flex justify-between items-center">
                <span class="text-sm font-bold text-zinc-300">
                    {{ selectedSite || 'Select a file' }}
                </span>
                <div class="flex gap-2" v-if="selectedSite">
                    <button @click="saveConfig" :disabled="isSaving" class="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1 transition-colors disabled:opacity-50">
                        <Save class="w-3 h-3" /> Save & Reload
                    </button>
                </div>
            </div>
            
            <textarea 
                v-if="selectedSite"
                v-model="configContent" 
                class="flex-1 bg-zinc-950 text-zinc-300 p-4 font-mono text-sm leading-relaxed focus:outline-none resize-none"
                spellcheck="false"
            ></textarea>
            
            <div v-else class="flex-1 flex items-center justify-center text-zinc-600">
                Select a configuration file to edit
            </div>
        </div>
    </div>
  </div>
</template>
