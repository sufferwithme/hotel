<script setup lang="ts">
import { computed, ref } from 'vue'
import type { BusyPeriod } from '@/types/api'
import { todayString } from '@/utils/dates'

const props = defineProps<{
  // Занятые периоды номера: [заезд; выезд)
  busy: BusyPeriod[]
}>()

// Выбранные даты: v-model:check-in и v-model:check-out
const checkIn = defineModel<string>('checkIn', { required: true })
const checkOut = defineModel<string>('checkOut', { required: true })

const MONTHS_AHEAD = 11
const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const today = todayString()

// Смещение первого показанного месяца от текущего (показываются два месяца)
const offset = ref(0)

interface Day {
  date: string
  number: number
}

interface Month {
  title: string
  // Пустые ячейки перед первым числом (неделя начинается с понедельника)
  blanks: number
  days: Day[]
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

// Месяц, отстоящий от текущего на shift
function buildMonth(shift: number): Month {
  const [year, month] = today.split('-').map(Number)
  const first = new Date(Date.UTC(year!, month! - 1 + shift, 1))
  const y = first.getUTCFullYear()
  const m = first.getUTCMonth()
  const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
  const title = new Intl.DateTimeFormat('ru-RU', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
    .format(first)
    .replace(' г.', '')
  return {
    title,
    blanks: (first.getUTCDay() + 6) % 7,
    days: Array.from({ length: count }, (_, i) => ({
      date: `${y}-${pad(m + 1)}-${pad(i + 1)}`,
      number: i + 1,
    })),
  }
}

const months = computed(() => [buildMonth(offset.value), buildMonth(offset.value + 1)])

// Ночь с датой d занята, если d попадает в период [заезд; выезд)
function isBusy(date: string): boolean {
  return props.busy.some((p) => p.check_in <= date && date < p.check_out)
}

function isPast(date: string): boolean {
  return date < today
}

// Дата входит в выбранные ночи
function inRange(date: string): boolean {
  return Boolean(checkIn.value && checkOut.value && checkIn.value <= date && date < checkOut.value)
}

function isEdge(date: string): boolean {
  return date === checkIn.value || date === checkOut.value
}

// Первый щелчок задаёт заезд, второй (позже заезда) — выезд.
// Если выбранный период пересекается с бронью, форма бронирования покажет, с какой
function pick(date: string) {
  if (!checkIn.value || checkOut.value || date <= checkIn.value) {
    checkIn.value = date
    checkOut.value = ''
  } else {
    checkOut.value = date
  }
}

// Заезд нельзя выбрать на прошедшую или занятую ночь
function isDisabled(date: string): boolean {
  if (isPast(date)) return true
  const choosingEnd = Boolean(checkIn.value) && !checkOut.value && date > checkIn.value
  return !choosingEnd && isBusy(date)
}

function label(date: string): string {
  const [y, m, d] = date.split('-')
  const state = isPast(date) ? 'прошла' : isBusy(date) ? 'ночь занята' : 'свободно'
  return `${d}.${m}.${y}, ${state}`
}
</script>

<template>
  <section>
    <div class="cal-head">
      <h2>Свободные даты</h2>
      <div class="cal-nav">
        <button
          class="btn btn-sm"
          type="button"
          :disabled="offset <= 0"
          aria-label="Предыдущие месяцы"
          @click="offset -= 1"
        >
          Назад
        </button>
        <button
          class="btn btn-sm"
          type="button"
          :disabled="offset >= MONTHS_AHEAD - 1"
          aria-label="Следующие месяцы"
          @click="offset += 1"
        >
          Вперёд
        </button>
      </div>
    </div>

    <div class="cal-months">
      <div v-for="month in months" :key="month.title">
        <h3 class="cal-month-name">{{ month.title }}</h3>
        <div class="cal-grid">
          <span v-for="day in WEEKDAYS" :key="day" class="cal-dow">{{ day }}</span>
          <span v-for="n in month.blanks" :key="`blank-${n}`" class="cal-empty" />
          <button
            v-for="day in month.days"
            :key="day.date"
            type="button"
            class="cal-day"
            :class="{
              'is-past': isPast(day.date),
              'is-busy': !isPast(day.date) && isBusy(day.date),
              'is-range': inRange(day.date),
              'is-edge': isEdge(day.date),
              'is-today': day.date === today,
            }"
            :disabled="isDisabled(day.date)"
            :aria-label="label(day.date)"
            :aria-pressed="isEdge(day.date)"
            @click="pick(day.date)"
          >
            {{ day.number }}
          </button>
        </div>
      </div>
    </div>

    <ul class="cal-legend">
      <li><span class="cal-swatch is-free" /> свободно</li>
      <li><span class="cal-swatch is-busy" /> ночь занята</li>
      <li><span class="cal-swatch is-range" /> ваш выбор</li>
    </ul>
    <p class="muted">Выберите дату заезда, затем дату выезда. В день выезда номер свободен.</p>
  </section>
</template>
