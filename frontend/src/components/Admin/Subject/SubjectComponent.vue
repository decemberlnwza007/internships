<template>
    <div class="min-h-screen ">
        <div class="max-h-[85vh] overflow-y-auto pr-6 scroll-style pb-6">
            <h1
                class="text-4xl font-extrabold text-center mb-8 bg-gradient-to-r from-red-600 via-rose-700 to-red-900 bg-clip-text text-transparent drop-shadow">
                เพิ่มรายวิชา
            </h1>

            <div class="max-w-12xl mx-auto">
                <div class="rounded-2xl bg-white/80 backdrop-blur shadow-xl border border-gray-200">
                    <div class="p-6 md:p-8">
                        <form @submit.prevent="onSubmit" class="space-y-8">
                            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label class="block teƒxt-sm font-semibold text-gray-700 mb-1">รหัสวิชา *</label>
                                    <input v-model.trim="formData.course_code" type="text"
                                        placeholder="เช่น 19-40901-3001" class="input-style" />
                                    <p v-if="errors.course_code" class="text-sm mt-1 text-red-600">{{ errors.course_code
                                    }}</p>
                                </div>

                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-1">ชื่อวิชาภาษาไทย
                                        *</label>
                                    <input v-model.trim="formData.name_th" type="text"
                                        placeholder="เช่น ฟิสิกส์อุตสาหกรรม" class="input-style" />
                                    <p v-if="errors.name_th" class="text-sm mt-1 text-red-600">{{ errors.name_th }}</p>
                                </div>

                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-1">ชื่อวิชาภาษาอังกฤษ
                                        *</label>
                                    <input v-model.trim="formData.name_en" type="text" placeholder="Industrial Physics"
                                        class="input-style" />
                                    <p v-if="errors.name_en" class="text-sm mt-1 text-red-600">{{ errors.name_en }}</p>
                                </div>
                            </div>

                            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-1">หน่วยกิต *</label>
                                    <input v-model.number="formData.credits" type="number" min="0" step="0.5"
                                        placeholder="เช่น 3" class="input-style" />
                                    <p v-if="errors.credits" class="text-sm mt-1 text-red-600">{{ errors.credits }}</p>
                                </div>

                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-1">ทฤษฎี
                                        (ชั่วโมง/สัปดาห์) *</label>
                                    <input v-model.number="formData.theory" type="number" min="0" step="0.5"
                                        placeholder="เช่น 2" class="input-style" />
                                    <p v-if="errors.theory" class="text-sm mt-1 text-red-600">{{ errors.theory }}</p>
                                </div>

                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-1">ปฏิบัติ
                                        (ชั่วโมง/สัปดาห์) *</label>
                                    <input v-model.number="formData.practice" type="number" min="0" step="0.5"
                                        placeholder="เช่น 2" class="input-style" />
                                    <p v-if="errors.practice" class="text-sm mt-1 text-red-600">{{ errors.practice }}
                                    </p>
                                </div>

                                <div>
                                    <label class="block text-sm font-semibold text-gray-700 mb-1">ศึกษาด้วยตัวเอง
                                        (ชั่วโมง/สัปดาห์) *</label>
                                    <input v-model.number="formData.selfLearning" type="number" min="0" step="0.5"
                                        placeholder="เช่น 2" class="input-style" />
                                    <p v-if="errors.selfLearning" class="text-sm mt-1 text-red-600">{{
                                        errors.selfLearning }}
                                    </p>
                                </div>
                            </div>

                            <div class="rounded-2xl border border-gray-200 p-4 bg-white">
                                <div class="flex items-center justify-between mb-3">
                                    <div class="flex items-center gap-2">
                                        <h2 class="text-lg font-bold text-gray-900">สมรรถนะ</h2>
                                        <span
                                            class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-200 text-gray-700">
                                            {{ formData.competencies.length }}/15
                                        </span>
                                    </div>
                                    <button type="button" :disabled="formData.competencies.length >= maxCompetencies"
                                        @click="addCompetency"
                                        class="inline-flex items-center justify-center rounded-xl px-3 py-2 text-sm font-semibold text-white shadow-sm
                           disabled:opacity-50 bg-red-600 hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-200">
                                        + เพิ่มสมรรถนะ
                                    </button>
                                </div>

                                <div class="space-y-3">
                                    <div v-for="(c, idx) in formData.competencies" :key="idx"
                                        class="flex gap-2 items-start">
                                        <input v-model.trim="formData.competencies[idx]" type="text"
                                            :placeholder="`สมรรถนะที่ ${idx + 1}`" class="input-style" />
                                        <button type="button" aria-label="ลบ" @click="removeCompetency(idx)"
                                            class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-gray-200">
                                            ✕
                                        </button>
                                    </div>
                                </div>
                                <p v-if="errors.competencies" class="text-sm mt-2 text-red-600">{{ errors.competencies
                                }}</p>
                            </div>

                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-1">คำอธิบายรายวิชา *</label>
                                <textarea v-model.trim="formData.description" rows="5"
                                    placeholder="สรุปเนื้อหา วัตถุประสงค์ และผลลัพธ์การเรียนรู้โดยย่อ"
                                    class="input-style"></textarea>
                                <div class="flex justify-between mt-1 text-xs text-gray-500">
                                    <span>{{ formData.description.length }}/1000</span>
                                </div>
                                <p v-if="errors.description" class="text-sm mt-1 text-red-600">{{ errors.description }}
                                </p>
                            </div>

                            <div class="flex flex-wrap gap-3 justify-end">
                                <button type="button" @click="resetForm"
                                    class="inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-300 hover:bg-gray-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-gray-200">
                                    ล้างฟอร์ม
                                </button>
                                <button type="submit"
                                    class="inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm bg-red-600 hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-200">
                                    บันทึกรายวิชา
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div v-if="showPreview" class="mt-6">
                    <pre class="rounded-xl bg-gray-900 text-gray-100 p-4 text-sm overflow-x-auto shadow-lg">
{{ prettyJSON }}
          </pre>
                </div>
            </div>
        </div>

        <div class="fixed right-4 top-4 z-50 space-y-2 w-[min(92vw,22rem)]">
            <div v-for="(t, i) in toasts" :key="i" class="rounded-xl shadow-lg border p-3 pr-10 relative" :class="{
                'bg-white border-gray-200 text-gray-800': t.type === 'info',
                'bg-emerald-50 border-emerald-200 text-emerald-800': t.type === 'success',
                'bg-red-50 border-red-200 text-red-800': t.type === 'error'
            }">
                <span class="text-sm font-medium">{{ t.message }}</span>
                <button class="absolute right-2 top-2 text-xs text-gray-500 hover:text-gray-700"
                    @click="closeToast(i)">✕</button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'

const maxCompetencies = 15
const BASE_URL = import.meta.env.VITE_API_URL

const formData = reactive({
    course_code: '',
    name_th: '',
    name_en: '',
    credits: '',
    theory: '',
    practice: '',
    description: '',
    competencies: [''],
    selfLearning: '',
})

const errors = reactive({
    course_code: '',
    name_th: '',
    name_en: '',
    credits: '',
    theory: '',
    practice: '',
    competencies: '',
    description: '',
    selfLearning: '',
})

const toasts = ref([])
const showPreview = ref(false)

const prettyJSON = computed(() =>
    JSON.stringify(
        {
            ...formData,
            competencies: formData.competencies.filter(Boolean)
        },
        null,
        2
    )
)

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

function addCompetency() {
    if (formData.competencies.length < maxCompetencies) {
        formData.competencies.push('')
    }
}

function removeCompetency(idx) {
    if (formData.competencies.length === 1) {
        formData.competencies[0] = ''
        return
    }
    formData.competencies.splice(idx, 1)
}

function resetErrors() {
    for (const k of Object.keys(errors)) errors[k] = ''
}

function validate() {
    resetErrors()
    let ok = true

    if (!formData.course_code) { errors.course_code = 'กรุณากรอกรหัสวิชา'; ok = false }
    if (!formData.name_th) { errors.name_th = 'กรุณากรอกชื่อวิชาภาษาไทย'; ok = false }
    if (!formData.name_en) { errors.name_en = 'กรุณากรอกชื่อวิชาภาษาอังกฤษ'; ok = false }

    if (formData.credits == null || formData.credits < 0) { errors.credits = 'หน่วยกิตต้องมีค่าเป็น 0 หรือมากกว่า'; ok = false }
    if (formData.theory == null || formData.theory < 0) { errors.theory = 'ชั่วโมงทฤษฎีต้องมีค่าเป็น 0 หรือมากกว่า'; ok = false }

    if (formData.practice == null || formData.practice < 0) { errors.practice = 'ชั่วโมงปฏิบัติต้องมีค่าเป็น 0 หรือมากกว่า'; ok = false }

    if (formData.selfLearning == null || formData.selfLearning < 0) { errors.selfLearning = 'ชั่วโมงศึกษาด้วยตัวเองต้องมีค่าเป็น 0 หรือมากกว่า'; ok = false }
    return ok
}

function resetForm() {
    formData.course_code = ''
    formData.name_th = ''
    formData.name_en = ''
    formData.credits = null
    formData.theory = null
    formData.practice = null
    formData.description = ''
    formData.competencies = ['']
    formData.selfLearning = null
    showPreview.value = false
    resetErrors()
    addToast('ล้างข้อมูลฟอร์มเรียบร้อย', 'info')
}

function previewJSON() {
    if (!validate()) {
        addToast('กรุณากรอกข้อมูลให้ครบถ้วน', 'error')
        showPreview.value = false
        return
    }
    showPreview.value = true
    addToast('แสดงข้อมูล JSON', 'info')
}

async function onSubmit() {
    if (!validate()) {
        addToast('กรุณากรอกข้อมูลให้ครบถ้วน', 'error')
        return
    }

    const payload = {
        course_code: formData.course_code,
        name_th: formData.name_th,
        name_en: formData.name_en,
        credits: Number(formData.credits),
        theory: Number(formData.theory),
        practice: Number(formData.practice),
        description: formData.description.trim(),
        competencies: formData.competencies.filter(Boolean),
        selfLearning: Number(formData.selfLearning),
    }

    try {
        const res = await fetch(`${BASE_URL}/api/course/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })

        if (!res.ok) {
            const err = await res.json().catch(() => ({}))
            throw new Error(err?.error || `HTTP ${res.status}`)
        }

        const data = await res.json()
        console.log('CREATED =>', data)
        addToast('บันทึกรายวิชาเรียบร้อย', 'success')
    } catch (e) {
        console.error(e)
        addToast(`การบันทึกล้มเหลว: ${e.message}`, 'error')
    }
}
</script>


<style scoped>
.scroll-style::-webkit-scrollbar {
    width: 10px;
}

.scroll-style::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, #991b1b, #7f1d1d);
    border-radius: 999px;
}
</style>
