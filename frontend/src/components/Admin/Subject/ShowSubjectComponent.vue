<template>
    <div class="min-h-screen">
        <div class="max-w-12xl mx-auto">
            <h1
                class="text-4xl font-extrabold text-center mb-8 bg-gradient-to-r from-red-600 via-rose-700 to-red-900 bg-clip-text text-transparent drop-shadow">
                แสดงรายวิชา
            </h1>

            <div class="flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-4">
                <div class="flex items-center gap-2">
                    <input v-model.trim="q" type="text" placeholder="ค้นหาด้วยรหัสวิชา / ชื่อไทย / ชื่ออังกฤษ"
                        class="w-full md:w-96 rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-gray-900 shadow-sm focus:outline-none focus:ring-4 focus:ring-red-200 focus:border-red-500" />
                    <button @click="resetSearch"
                        class="rounded-xl px-3 py-2 text-lg font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50">
                        ล้างการค้นหา
                    </button>
                </div>

                <div class="flex items-center gap-2">
                    <label class="text-lg text-gray-600">แสดง</label>
                    <select v-model.number="pageSize"
                        class="rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-4 focus:ring-red-200 focus:border-red-500">
                        <option :value="5">5</option>
                        <option :value="10">10</option>
                        <option :value="20">20</option>
                    </select>
                    <span class="text-lg text-gray-600">แถวต่อหน้า</span>
                </div>
            </div>

            <div class="rounded-2xl bg-white/80 backdrop-blur shadow-xl border border-gray-200">
                <div class="p-4 md:p-6">
                    <div class="overflow-x-auto">
                        <table class="min-w-full text-left text-lg">
                            <thead>
                                <tr class="text-gray-700">
                                    <th class="px-3 py-2">
                                        <button class="flex items-center gap-1 font-semibold"
                                            @click="toggleSort('course_code')">
                                            รหัสวิชา
                                            <SortIcon :field="'course_code'" :state="sortState" />
                                        </button>
                                    </th>
                                    <th class="px-3 py-2">
                                        <button class="flex items-center gap-1 font-semibold"
                                            @click="toggleSort('name_th')">
                                            ชื่อไทย
                                            <SortIcon :field="'name_th'" :state="sortState" />
                                        </button>
                                    </th>
                                    <th class="px-3 py-2 hidden md:table-cell">
                                        <button class="flex items-center gap-1 font-semibold"
                                            @click="toggleSort('name_en')">
                                            ชื่ออังกฤษ
                                            <SortIcon :field="'name_en'" :state="sortState" />
                                        </button>
                                    </th>
                                    <th class="px-3 py-2">หน่วยกิต</th>
                                    <th class="px-3 py-2 hidden lg:table-cell">ทฤษฎี</th>
                                    <th class="px-3 py-2 hidden lg:table-cell">ปฏิบัติ</th>
                                    <th class="px-3 py-2">สมรรถนะ</th>
                                    <th class="px-3 py-2 w-32 text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-if="loading">
                                    <td colspan="8" class="px-3 py-6 text-center text-gray-600">
                                        กำลังโหลดข้อมูล…
                                    </td>
                                </tr>
                                <tr v-else-if="pagedRows.length === 0">
                                    <td colspan="8" class="px-3 py-6 text-center text-gray-600">
                                        ไม่พบข้อมูลที่ตรงกับเงื่อนไข
                                    </td>
                                </tr>
                                <tr v-for="row in pagedRows" :key="row.id"
                                    class="border-t border-gray-100 hover:bg-gray-50">
                                    <td class="px-3 py-2 font-medium text-gray-900">{{ row.course_code }}</td>
                                    <td class="px-3 py-2">{{ row.name_th }}</td>
                                    <td class="px-3 py-2 hidden md:table-cell text-gray-700">{{ row.name_en }}</td>
                                    <td class="px-3 py-2">{{ row.credits }}</td>
                                    <td class="px-3 py-2 hidden lg:table-cell">{{ row.theory }}</td>
                                    <td class="px-3 py-2 hidden lg:table-cell">{{ row.practice }}</td>
                                    <td class="px-3 py-2">
                                        <div v-if="Array.isArray(row.competencies) && row.competencies.length"
                                            class="flex flex-wrap gap-1">
                                            <span
                                                class="inline-flex items-center px-2 py-0.5 rounded-full text-lg font-semibold bg-gray-200 text-gray-700">
                                                {{ row.competencies.length }} สมรรถนะ
                                            </span>
                                        </div>
                                        <span v-else class="text-gray-400 text-lg">-</span>
                                    </td>
                                    <td class="px-3 py-2 text-center">
                                        <button @click="openDetail(row)"
                                            class="rounded-xl px-3 py-2 text-lg font-semibold text-white bg-red-600 hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-200">
                                            เพิ่มเติม
                                        </button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div class="mt-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                        <div class="text-lg text-gray-600">
                            แสดง {{ startIndex + 1 }}–{{ endIndex }} จาก {{ filteredRows.length }} รายการ
                        </div>
                        <div class="flex items-center gap-2">
                            <button
                                class="rounded-xl px-3 py-2 text-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                :disabled="page === 1" @click="page--">
                                ก่อนหน้า
                            </button>
                            <span class="text-lg text-gray-700">หน้า {{ page }} / {{ totalPages }}</span>
                            <button
                                class="rounded-xl px-3 py-2 text-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                :disabled="page === totalPages || totalPages === 0" @click="page++">
                                ถัดไป
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="detail" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                <div class="w-[min(92vw,700px)] rounded-2xl bg-white shadow-2xl border border-gray-200">
                    <div class="p-6 border-b border-gray-100 flex items-start justify-between">
                        <div>
                            <div class="text-lg text-gray-500">รหัสวิชา {{ detail.course_code }}</div>
                            <h2 class="mt-1 text-2xl font-bold text-gray-900">{{ detail.name_th }}</h2>
                            <div class="text-gray-600">{{ detail.name_en }}</div>
                        </div>
                        <button @click="detail = null"
                            class="rounded-xl border border-gray-300 px-3 py-1.5 text-lg text-gray-700 hover:bg-gray-50">
                            ปิด
                        </button>
                    </div>
                    <div class="p-6 space-y-4">
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <InfoStat label="หน่วยกิต" :value="detail.credits" />
                            <InfoStat label="ทฤษฎี" :value="detail.theory" />
                            <InfoStat label="ปฏิบัติ" :value="detail.practice" />
                            <div v-if="Array.isArray(detail.competencies)" class="col-span-2 md:col-span-4">
                                <div class="text-lg font-semibold text-gray-700 mb-1">สมรรถนะ</div>
                                <div class="flex flex-col gap-1"> 
                                    <span v-for="(c, i) in detail.competencies" :key="i"
                                        class="inline-flex items-center px-2 py-0.5 rounded-md text-lg font-semibold bg-gray-200 text-gray-700">
                                        {{ i + 1 }}. {{ c }}
                                    </span>
                                </div>
                            </div>

                        </div>

                        <div>
                            <div class="text-lg font-semibold text-gray-700 mb-1">คำอธิบายรายวิชา</div>
                            <p class="text-gray-800 whitespace-pre-line text-lg">
                                {{ detail.description || '-' }}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="fixed right-4 top-4 z-50 space-y-2 w-[min(92vw,22rem)]">
                <div v-for="(t, i) in toasts" :key="i" class="rounded-xl shadow-lg border p-3 pr-10 relative" :class="{
                    'bg-white border-gray-200 text-gray-800': t.type === 'info',
                    'bg-emerald-50 border-emerald-200 text-emerald-800': t.type === 'success',
                    'bg-red-50 border-red-200 text-red-800': t.type === 'error'
                }">
                    <span class="text-lg font-medium">{{ t.message }}</span>
                    <button class="absolute right-2 top-2 text-lg text-gray-500 hover:text-gray-700"
                        @click="closeToast(i)">✕</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue'

const BASE_URL = import.meta.env.VITE_API_URL
const ENDPOINT = `${BASE_URL}/api/course/get`

const loading = ref(false)
const rows = ref([])               
const q = ref('')                   
const page = ref(1)                 
const pageSize = ref(10)          
const detail = ref(null)            
const toasts = ref([])

const sortState = reactive({
    field: 'course_code',
    dir: 'asc'
})

async function fetchCourses() {
    loading.value = true
    try {
        const res = await fetch(ENDPOINT)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()

        rows.value = Array.isArray(data) ? data.map(it => ({
            ...it,
            competencies: Array.isArray(it.competencies) ? it.competencies : undefined
        })) : []

    } catch (e) {
        console.error(e)
        addToast('ไม่สามารถดึงข้อมูลได้', 'error')
    } finally {
        loading.value = false
    }
}

onMounted(fetchCourses)

const filteredRows = computed(() => {
    const term = q.value.trim().toLowerCase()
    if (!term) return [...rows.value]

    return rows.value.filter(r => {
        return [
            r.course_code,
            r.name_th,
            r.name_en
        ].some(v => String(v || '').toLowerCase().includes(term))
    })
})

const sortedRows = computed(() => {
    const list = [...filteredRows.value]
    const f = sortState.field
    const d = sortState.dir === 'asc' ? 1 : -1
    list.sort((a, b) => {
        const va = a?.[f]
        const vb = b?.[f]
        if (va == null && vb == null) return 0
        if (va == null) return -1 * d
        if (vb == null) return 1 * d
        if (typeof va === 'number' && typeof vb === 'number') {
            return (va - vb) * d
        }
        return String(va).localeCompare(String(vb)) * d
    })
    return list
})

const totalPages = computed(() => Math.ceil(sortedRows.value.length / pageSize.value) || 0)
const startIndex = computed(() => (page.value - 1) * pageSize.value)
const endIndex = computed(() => Math.min(startIndex.value + pageSize.value, sortedRows.value.length))
const pagedRows = computed(() => sortedRows.value.slice(startIndex.value, endIndex.value))

function toggleSort(field) {
    if (sortState.field === field) {
        sortState.dir = sortState.dir === 'asc' ? 'desc' : 'asc'
    } else {
        sortState.field = field
        sortState.dir = 'asc'
    }
}

function resetSearch() {
    q.value = ''
    page.value = 1
}

function openDetail(row) {
    detail.value = row
}

function addToast(message, type = 'info', ms = 2200) {
    const t = { message, type }
    toasts.value.push(t)
    setTimeout(() => {
        const idx = toasts.value.indexOf(t)
        if (idx !== -1) toasts.value.splice(idx, 1)
    }, ms)
}
function closeToast(i) {
    toasts.value.splice(i, 1)
}
</script>

<script>
export default {
    components: {
        SortIcon: {
            props: { field: String, state: Object },
            template: `
        <span class="inline-flex w-3 h-3 relative">
          <span v-if="state.field === field && state.dir === 'asc'" class="absolute inset-0 border-t-8 border-t-current border-x-8 border-x-transparent top-1"></span>
          <span v-else-if="state.field === field && state.dir === 'desc'" class="absolute inset-0 border-b-8 border-b-current border-x-8 border-x-transparent bottom-1"></span>
          <span v-else class="absolute inset-0 opacity-30 border-t-8 border-t-current border-x-8 border-x-transparent top-1"></span>
        </span>
      `
        },
        InfoStat: {
            props: { label: String, value: [String, Number] },
            template: `
        <div class="rounded-xl border border-gray-200 p-3">
          <div class="text-lg text-gray-500">{{ label }}</div>
          <div class="text-lg font-semibold text-gray-900">{{ value ?? '-' }}</div>
        </div>
      `
        }
    }
}
</script>

<style scoped>
::-webkit-scrollbar {
    width: 10px;
}

::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, #991b1b, #7f1d1d);
    border-radius: 999px;
}
</style>
