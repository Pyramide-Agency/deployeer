<script setup lang="ts">
import { ref, watch } from 'vue'
import { Folder, File, ChevronRight, ChevronDown, Save } from 'lucide-vue-next'

const props = defineProps<{
  initialPath: string
}>()

const currentPath = ref(props.initialPath)
const files = ref<any[]>([])
const selectedFile = ref<any>(null)
const fileContent = ref('')
const isSaving = ref(false)

const loadFiles = async (path: string) => {
  try {
      const { data } = await useFetch('/api/files/list', { query: { path } })
      files.value = data.value?.files || []
      currentPath.value = path
  } catch (e) {
      console.error(e)
  }
}

const selectFile = async (file: any) => {
    if (file.isDirectory) {
        loadFiles(file.path)
    } else {
        selectedFile.value = file
        const { data } = await useFetch('/api/files/read', { query: { path: file.path } })
        fileContent.value = data.value?.content || ''
    }
}

const saveFile = async () => {
    if (!selectedFile.value) return
    isSaving.value = true
    try {
        await useFetch('/api/files/save', {
            method: 'POST',
            body: { path: selectedFile.value.path, content: fileContent.value }
        })
        alert('Saved!')
    } catch (e: any) {
        alert(e.message)
    } finally {
        isSaving.value = false
    }
}

const goUp = () => {
    const parentPath = currentPath.value.split('/').slice(0, -1).join('/')
    loadFiles(parentPath)
}

// Initial load
loadFiles(props.initialPath)
</script>

<template>
  <div class="flex h-[600px] border border-zinc-800 rounded-lg overflow-hidden">
    <!-- Sidebar -->
    <div class="w-1/3 bg-zinc-900 border-r border-zinc-800 flex flex-col">
       <div class="p-2 border-b border-zinc-800 flex items-center gap-2">
           <button @click="goUp" class="p-1 hover:bg-zinc-800 rounded text-zinc-400">Wait Up</button> <!-- minimal UI -->
           <span class="text-xs text-zinc-500 truncate">{{ currentPath }}</span>
       </div>
       <div class="flex-1 overflow-auto p-2">
           <div 
             v-for="file in files" 
             :key="file.path" 
             @click="selectFile(file)"
             class="flex items-center gap-2 p-2 hover:bg-zinc-800 rounded cursor-pointer text-sm text-zinc-300"
             :class="{ 'bg-zinc-800 text-white': selectedFile?.path === file.path }"
            >
             <Folder v-if="file.isDirectory" class="w-4 h-4 text-blue-400" />
             <File v-else class="w-4 h-4 text-zinc-500" />
             <span class="truncate">{{ file.name }}</span>
           </div>
       </div>
    </div>
    
    <!-- Editor -->
    <div class="flex-1 bg-zinc-950 flex flex-col">
        <div class="p-2 border-b border-zinc-800 flex items-center justify-between text-zinc-400">
            <span v-if="selectedFile">{{ selectedFile.name }}</span>
            <span v-else>Select a file</span>
            
            <button v-if="selectedFile" @click="saveFile" :disabled="isSaving" class="flex items-center gap-1 hover:text-white">
                <Save class="w-4 h-4" />
                {{ isSaving ? 'Saving...' : 'Save' }}
            </button>
        </div>
        <textarea 
            v-if="selectedFile" 
            v-model="fileContent" 
            class="flex-1 bg-zinc-950 text-zinc-300 p-4 font-mono text-sm focus:outline-none resize-none"
        ></textarea>
        <div v-else class="flex-1 flex items-center justify-center text-zinc-600">
            No file selected
        </div>
    </div>
  </div>
</template>
