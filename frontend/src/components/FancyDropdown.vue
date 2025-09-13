<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';

const props = defineProps({
  modelValue: { type: [String, Number, Array, null], default: null },
  options: { type: Array, default: () => [] }, // [{ value, label, icon? }]
  placeholder: { type: String, default: 'เลือกตัวเลือก…' },
  multiple: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  maxHeight: { type: Number, default: 220 },
  filterable: { type: Boolean, default: true },
  loading: { type: Boolean, default: false },
  error: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
  clearable: { type: Boolean, default: true },

  // ธีม & สไตล์
  color: { type: String, default: 'red' }, // red | emerald | sky ... (tailwind สี)
  useDaisyUI: { type: Boolean, default: false },

  // Remote search (ให้พาเรนต์ไปดึงข้อมูลเอง)
  remote: { type: Boolean, default: false },
  searchDebounce: { type: Number, default: 250 },

  // copy text
  emptyText: { type: String, default: 'ไม่พบตัวเลือก' },
  loadingText: { type: String, default: 'กำลังโหลด…' },
});

const emit = defineEmits([
  'update:modelValue',
  'change',
  'search',     // (query: string) → ใช้คู่ remote
  'open',
  'close',
  'clear'
]);

const open = ref(false);
const search = ref('');
const triggerEl = ref(null);
const listEl = ref(null);

const optionsSafe = computed(() => Array.isArray(props.options) ? props.options : []);

const internal = ref(props.multiple ? [] : null);
watch(() => props.modelValue, (v) => {
  if (props.multiple) internal.value = Array.isArray(v) ? [...v] : [];
  else internal.value = v ?? null;
}, { immediate: true });

// debounce สำหรับ remote search
let timer = null;
watch(search, (q) => {
  if (!props.filterable) return;
  if (!props.remote) return;
  clearTimeout(timer);
  timer = setTimeout(() => emit('search', q.trim()), props.searchDebounce);
});

const filtered = computed(() => {
  if (props.remote) return optionsSafe.value; // คัดกรองฝั่งเซิร์ฟ/พาเรนต์
  if (!props.filterable || !search.value.trim()) return optionsSafe.value;
  const q = search.value.toLowerCase();
  return optionsSafe.value.filter(o => String(o.label ?? '').toLowerCase().includes(q));
});

const displayText = computed(() => {
  const opts = optionsSafe.value;
  if (props.multiple) {
    const vals = Array.isArray(internal.value) ? internal.value : [];
    if (!vals.length) return '';
    if (vals.length <= 3) return vals.map(v => (opts.find(o => o.value === v)?.label ?? v)).join(', ');
    return `${vals.length} เลือกแล้ว`;
  } else {
    const v = internal.value;
    return opts.find(o => o.value === v)?.label ?? '';
  }
});

function toggle() {
  if (props.disabled) return;
  open.value = !open.value;
  if (open.value) {
    emit('open');
    if (props.filterable) nextTick(() => listEl.value?.querySelector('input')?.focus());
  } else {
    emit('close');
  }
}

function close() { 
  if (open.value) emit('close');
  open.value = false; 
}

function selectOption(o) {
  if (props.multiple) {
    const set = new Set(Array.isArray(internal.value) ? internal.value : []);
    set.has(o.value) ? set.delete(o.value) : set.add(o.value);
    const val = Array.from(set);
    internal.value = val;
    emit('update:modelValue', val);
    emit('change', val);
  } else {
    internal.value = o.value;
    emit('update:modelValue', o.value);
    emit('change', o.value);
    close();
    triggerEl.value?.focus();
  }
}

function isSelected(v) {
  return props.multiple
    ? (Array.isArray(internal.value) ? internal.value : []).includes(v)
    : internal.value === v;
}

function onKeyDown(e) {
  if (props.disabled) return;
  if (!open.value && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) {
    e.preventDefault(); toggle(); return;
  }
  if (!open.value) return;

  const items = Array.from(listEl.value?.querySelectorAll('[role="option"]') || []);
  const idx = items.findIndex(el => el === document.activeElement);

  if (e.key === 'Escape')      { e.preventDefault(); close(); triggerEl.value?.focus(); }
  else if (e.key === 'ArrowDown'){ e.preventDefault(); (items[Math.min(idx + 1, items.length - 1)] || items[0])?.focus(); }
  else if (e.key === 'ArrowUp'){ e.preventDefault(); (items[Math.max(idx - 1, 0)] || items[items.length - 1])?.focus(); }
  else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault(); (document.activeElement)?.click?.();
  }
}

function handleClickOutside(ev) {
  const t = ev.target;
  if (!triggerEl.value?.contains(t) && !listEl.value?.contains(t)) close();
}

onMounted(() => document.addEventListener('mousedown', handleClickOutside));
onBeforeUnmount(() => document.removeEventListener('mousedown', handleClickOutside));

function removeTag(v) {
  if (!props.multiple) return;
  const val = (Array.isArray(internal.value) ? internal.value : []).filter(x => x !== v);
  internal.value = val;
  emit('update:modelValue', val);
  emit('change', val);
}

function clearValue(e) {
  e?.stopPropagation?.();
  const val = props.multiple ? [] : null;
  internal.value = val;
  emit('update:modelValue', val);
  emit('change', val);
  emit('clear');
}

// computed class helper (tailwind + daisyUI)
const color = computed(() => props.color); // 'red' by default

const triggerBase = computed(() =>
  props.useDaisyUI
    ? `w-full btn justify-between ${open.value ? 'border-'+color.value+'-400' : 'border-base-300'}`
    : `w-full group flex items-center justify-between gap-2 rounded-2xl border bg-white/90 backdrop-blur-sm px-4 py-3 text-left shadow-sm ring-1 ring-black/5 hover:shadow-md transition ${
        open.value ? 'border-'+color.value+'-300' : 'border-gray-200'
      } ${props.error ? 'border-red-500 ring-red-100' : ''}`
);

const optionHover = computed(() =>
  props.useDaisyUI ? 'hover:bg-base-200' : `hover:bg-${color.value}-50 focus:bg-${color.value}-50`
);

const chipClass = computed(() =>
  props.useDaisyUI
    ? 'badge badge-outline'
    : `inline-flex items-center gap-2 rounded-xl bg-${color.value}-50 border border-${color.value}-200 px-2.5 py-1 text-${color.value}-700 text-xs font-semibold`
);

const checkClass = computed(() =>
  props.useDaisyUI ? 'text-primary' : `text-${color.value}-600`
);

defineExpose({ focus: () => triggerEl.value?.focus(), close, open });
</script>

<template>
  <div class="w-full">
    <!-- Trigger -->
    <button
      ref="triggerEl"
      type="button"
      :class="triggerBase"
      :aria-expanded="open"
      aria-haspopup="listbox"
      :disabled="disabled"
      @click="toggle"
      @keydown="onKeyDown"
    >
      <div class="min-h-6 flex-1">
        <!-- Multiple: chips -->
        <div v-if="multiple && Array.isArray(internal) && internal.length" class="flex flex-wrap gap-2">
          <span v-for="v in internal" :key="v" :class="chipClass">
            {{ (options?.find(o => o.value === v)?.label) ?? v }}
            <button class="hover:opacity-70" @click.stop="removeTag(v)" aria-label="ลบ">✕</button>
          </span>
        </div>
        <!-- Single: text -->
        <span v-else class="block truncate text-gray-900" :class="displayText ? 'font-medium' : 'text-gray-400'">
          {{ displayText || placeholder }}
        </span>
      </div>

      <div class="flex items-center gap-2">
        <button v-if="clearable && (multiple ? (internal?.length) : internal !== null)"
                class="text-gray-400 hover:text-gray-700" @click.stop="clearValue" aria-label="ล้างค่า">✕</button>
        <svg class="size-5 shrink-0 transition-transform" :class="open ? 'rotate-180' : ''"
             xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m6 9 6 6 6-6"/>
        </svg>
      </div>
    </button>

    <p v-if="error && errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>

    <transition
      enter-active-class="transition ease-out duration-150"
      enter-from-class="opacity-0 -translate-y-1 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition ease-in duration-100"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 -translate-y-1 scale-95"
    >
      <div v-show="open" class="relative z-50">
        <div
          ref="listEl"
          class="absolute mt-2 w-full overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl ring-1 ring-black/5"
          role="listbox"
          @keydown="onKeyDown"
        >
          <!-- Search -->
          <div v-if="filterable" class="p-2 border-b border-gray-100">
            <input
              type="text"
              v-model="search"
              class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none"
              :class="useDaisyUI ? 'focus:border-primary' : 'focus:ring-2 focus:ring-'+color+'-300'"
              placeholder="พิมพ์เพื่อค้นหา…"
            />
          </div>

          <!-- Loading state -->
          <div v-if="loading" class="px-3 py-4 text-sm text-gray-500 flex items-center gap-2">
            <svg class="animate-spin size-4" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none"/>
              <path class="opacity-75" d="M4 12a8 8 0 018-8" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>
            </svg>
            {{ loadingText }}
          </div>

          <div v-else :style="{ maxHeight: `${maxHeight}px` }" class="overflow-y-auto py-1">
            <template v-if="filtered.length">
              <button
                v-for="o in filtered"
                :key="o.value"
                role="option"
                :aria-selected="isSelected(o.value)"
                class="group flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm outline-none"
                :class="optionHover"
                @click="selectOption(o)"
              >
                <span v-if="o.icon" class="size-5" aria-hidden="true">{{ o.icon }}</span>
                <span class="flex-1 truncate">{{ o.label }}</span>
                <span v-if="isSelected(o.value)" :class="checkClass">✔</span>
              </button>
            </template>

            <div v-else class="px-3 py-6 text-center text-sm text-gray-500">{{ emptyText }}</div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
/* สกอลล์บาร์แดงละมุน */
:deep(.overflow-y-auto)::-webkit-scrollbar{ width:10px }
:deep(.overflow-y-auto)::-webkit-scrollbar-thumb{
  background: linear-gradient(to bottom, #fecaca, #fca5a5);
  border-radius: 9999px;
}
:deep(.overflow-y-auto)::-webkit-scrollbar-thumb:hover{ background:#f87171 }
</style>
