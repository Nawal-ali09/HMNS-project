<template>
  <section class="landing-section landing-responsive-section">
    <div class="landing-container">
      <header class="landing-section-heading landing-reveal">
        <span class="landing-eyebrow">Take your plans with you</span>
        <h2>Comfortable at your desk and on the move.</h2>
        <p>Switch the preview to see how the workspace adapts at different sizes.</p>
        <div class="landing-device-switch" role="group" aria-label="Highlight a device layout">
          <button
            type="button"
            :aria-pressed="activeDevice === 'desktop'"
            @click="activeDevice = 'desktop'"
          >
            <Monitor :size="15" aria-hidden="true" /> Desktop
          </button>
          <button
            type="button"
            :aria-pressed="activeDevice === 'phone'"
            @click="activeDevice = 'phone'"
          >
            <Smartphone :size="15" aria-hidden="true" /> Phone
          </button>
        </div>
      </header>
      <div class="landing-devices landing-reveal">
        <div
          :class="[
            'landing-device',
            'landing-device--desktop',
            { 'is-highlighted': activeDevice === 'desktop' },
          ]"
          role="img"
          aria-label="Desktop layout with sidebar navigation"
        >
          <div class="landing-device__frame" aria-hidden="true">
            <div class="landing-desktop-mock">
              <aside>
                <b>H</b>
                <span class="is-active"><LayoutDashboard :size="13" /> Dashboard</span>
                <span><ClipboardList :size="13" /> Assignments</span>
                <span><CalendarDays :size="13" /> Schedule</span>
                <span><BookOpen :size="13" /> Courses</span>
                <span><FileText :size="13" /> Notes</span>
              </aside>
              <div class="landing-desktop-mock__main">
                <div class="landing-device-title">
                  <strong>Good morning, Alex</strong><span>Quick add +</span>
                </div>
                <div class="landing-device-metrics">
                  <span><small>UP NEXT</small><b>Research essay</b><i>Due tomorrow</i></span>
                  <span><small>FOCUS TIMER</small><b>24:58</b><i>Study session running</i></span>
                </div>
                <div class="landing-device-lines"><i /><i /><i /><i /></div>
              </div>
            </div>
          </div>
          <p><Monitor :size="17" aria-hidden="true" /> Desktop sidebar navigation</p>
        </div>
        <div
          :class="[
            'landing-device',
            'landing-device--phone',
            { 'is-highlighted': activeDevice === 'phone' },
          ]"
          aria-label="Mobile layout with bottom navigation"
        >
          <PhoneFrame label="Phone preview of the HMNS dashboard">
            <div class="landing-phone-head">
              <small>MON, NOV 30</small><strong>Your dashboard</strong>
            </div>
            <div class="landing-phone-card">
              <small>UP NEXT</small><b>Research essay</b><span>Biology · Due tomorrow</span>
            </div>
            <div class="landing-phone-task"><i /><span>Read chapter 06</span></div>
            <div class="landing-phone-task"><i class="is-done" /><span>Review notes</span></div>
            <div class="landing-phone-nav">
              <span class="is-active"><LayoutDashboard :size="14" />Home</span>
              <span><ClipboardList :size="14" />Tasks</span>
              <span><CalendarDays :size="14" />Schedule</span>
              <span><Menu :size="14" />More</span>
            </div>
          </PhoneFrame>
          <p><Smartphone :size="17" aria-hidden="true" /> Mobile bottom navigation</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Menu,
  Monitor,
  Smartphone,
} from '@lucide/vue'
import PhoneFrame from '@/components/landing/PhoneFrame.vue'

const activeDevice = ref<'desktop' | 'phone'>('desktop')
</script>
