<template>
  <section id="faq" class="landing-section landing-faq-section">
    <div class="landing-container">
      <header class="landing-section-heading landing-reveal">
        <span class="landing-eyebrow">Good questions</span>
        <h2>Before you get started.</h2>
      </header>
      <div class="landing-faq-list">
        <article
          v-for="(item, index) in questions"
          :key="item.question"
          class="landing-faq-item landing-reveal"
        >
          <h3>
            <button
              type="button"
              :aria-expanded="openIndex === index"
              :aria-controls="`landing-faq-answer-${index}`"
              @click="openIndex = openIndex === index ? -1 : index"
            >
              {{ item.question }}
              <ChevronDown
                :size="18"
                :class="{ 'is-open': openIndex === index }"
                aria-hidden="true"
              />
            </button>
          </h3>
          <div
            v-show="openIndex === index"
            :id="`landing-faq-answer-${index}`"
            class="landing-faq-answer"
          >
            <p>{{ item.answer }}</p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown } from '@lucide/vue'

const openIndex = ref(0)
const questions = [
  {
    question: 'Is HMNS free?',
    answer:
      'The current app has no subscription or paid plan wired in. Its features are available in this project as they are today.',
  },
  {
    question: 'Where is my data stored?',
    answer:
      'Your courses, notes, tasks, and other workspace data are stored in this browser’s local storage on this device. They are not uploaded to a server.',
  },
  {
    question: 'Can I use it on my phone?',
    answer:
      'Yes. The app layout adapts to phone screens, with compact navigation and responsive page layouts.',
  },
  {
    question: 'Can I upload PDFs, and how much fits?',
    answer:
      'The resource library accepts PDFs and stores them locally. Browser local storage is commonly around 5 MB per site, and Base64 encoding uses extra space, so the exact room varies.',
  },
  {
    question: 'Does it sync across devices?',
    answer:
      'Not currently. Sync across devices is planned, but the current local-first app keeps data in this browser only.',
  },
  {
    question: 'Can I export my data?',
    answer:
      'There is no export feature in the current app. Keep a separate backup of important material until an export option is available.',
  },
]
</script>
