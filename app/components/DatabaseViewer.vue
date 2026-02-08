<script setup lang="ts">
import { ref, watch } from 'vue'
import { Table, Play, Database } from 'lucide-vue-next'

const props = defineProps<{
  projectId: string
}>()

const tables = ref<string[]>([])
const selectedTable = ref<string | null>(null)
const queryResult = ref<any[] | null>(null)
const queryColumns = ref<string[]>([])
const customQuery = ref('')
const isLoading = ref(false)
const error = ref('')

const loadTables = async () => {
    try {
        const { data } = await useFetch('/api/db/tables', { query: { projectId: props.projectId } })
        tables.value = data.value?.tables || []
    } catch (e: any) {
        error.value = 'Failed to load tables. Ensure DATABASE_URL is set.'
    }
}

const runQuery = async (query: string) => {
    isLoading.value = true
    error.value = ''
    try {
        const { data } = await useFetch('/api/db/query', {
            method: 'POST',
            body: { projectId: props.projectId, query }
        })
        queryResult.value = data.value?.rows || []
        queryColumns.value = data.value?.fields || []
    } catch (e: any) {
        error.value = e.message || 'Query failed'
        queryResult.value = null
    } finally {
        isLoading.value = false
    }
}

const selectTable = (table: string) => {
    selectedTable.value = table
    customQuery.value = `SELECT * FROM ${table} LIMIT 100`
    runQuery(customQuery.value)
}

loadTables()
</script>

<template>
  <div class="flex h-[600px] border border-zinc-800 rounded-lg overflow-hidden">
    <!-- Sidebar -->
    <div class="w-1/4 bg-zinc-900 border-r border-zinc-800 flex flex-col">
       <div class="p-3 border-b border-zinc-800 font-bold text-white flex items-center gap-2">
           <Database class="w-4 h-4" /> Tables
       </div>
       <div class="flex-1 overflow-auto p-2 space-y-1">
           <div v-if="error && tables.length === 0" class="text-red-400 text-xs p-2">{{ error }}</div>
           <button 
             v-for="table in tables" 
             :key="table" 
             @click="selectTable(table)"
             class="w-full text-left px-3 py-2 rounded text-sm hover:bg-zinc-800 truncate flex items-center gap-2 transition-colors"
             :class="{ 'bg-zinc-800 text-white': selectedTable === table, 'text-zinc-400': selectedTable !== table }"
            >
             <Table class="w-3 h-3" />
             {{ table }}
           </button>
           <div v-if="tables.length === 0 && !error" class="text-zinc-500 text-xs p-2 text-center pointer-events-none">
              No tables found
           </div>
       </div>
    </div>
    
    <!-- Main Content -->
    <div class="flex-1 bg-zinc-950 flex flex-col">
        <!-- Editor -->
        <div class="h-1/3 border-b border-zinc-800 flex flex-col">
            <div class="p-2 border-b border-zinc-800 flex justify-between items-center bg-zinc-900">
                <span class="text-xs font-bold text-zinc-400">SQL Query</span>
                <button @click="runQuery(customQuery)" :disabled="isLoading" class="bg-emerald-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-emerald-500 flex items-center gap-1 disabled:opacity-50">
                    <Play class="w-3 h-3" /> Run
                </button>
            </div>
            <textarea 
                v-model="customQuery" 
                class="flex-1 bg-zinc-950 text-zinc-300 p-4 font-mono text-sm focus:outline-none resize-none"
                placeholder="SELECT * FROM table..."
            ></textarea>
        </div>

        <!-- Results -->
        <div class="flex-1 overflow-auto bg-zinc-900">
            <div v-if="error" class="p-4 text-red-400 font-mono text-sm">{{ error }}</div>
            <div v-else-if="isLoading" class="p-4 text-zinc-400 text-sm">Running query...</div>
            <div v-else-if="queryResult" class="min-w-full">
                <table class="w-full text-left border-collapse">
                    <thead class="bg-zinc-800 text-xs uppercase text-zinc-400 sticky top-0">
                        <tr>
                            <th v-for="col in queryColumns" :key="col" class="p-2 border-b border-zinc-700 font-medium">{{ col }}</th>
                        </tr>
                    </thead>
                    <tbody class="text-sm text-zinc-300 font-mono">
                        <tr v-for="(row, i) in queryResult" :key="i" class="hover:bg-zinc-800/50 border-b border-zinc-800/50 last:border-0">
                            <td v-for="col in queryColumns" :key="col" class="p-2 truncate max-w-[200px]" :title="String(row[col])">
                                {{ row[col] }}
                            </td>
                        </tr>
                    </tbody>
                </table>
                <div v-if="queryResult.length === 0" class="p-4 text-zinc-500 text-center text-sm">No results</div>
            </div>
             <div v-else class="flex-1 flex items-center justify-center text-zinc-600">
                Execute a query to see results
            </div>
        </div>
    </div>
  </div>
</template>
