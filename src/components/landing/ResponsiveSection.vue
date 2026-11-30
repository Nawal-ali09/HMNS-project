<template>
  <section class="landing-section landing-responsive-section">
    <div class="landing-container">
      <header class="landing-section-heading landing-reveal">
        <span class="landing-eyebrow">Take your plans with you</span>
        <h2>Comfortable on the big screen and the small one.</h2>
        <p>
          A responsive layout keeps the essentials close, whether you're at your desk or on the
          move.
        </p>
      </header>
      <div class="landing-devices landing-reveal">
        <div class="landing-device landing-device--desktop">
          <div class="landing-device__frame">
            <div class="landing-desktop-mock">
              <aside>
                <b>H</b><span class="is-active"><LayoutDashboard :size="13" /> Dashboard</span
                ><span><ClipboardList :size="13" /> Assignments</span
                ><span><CalendarDays :size="13" /> Schedule</span
                ><span><BookOpen :size="13" /> Courses</span
                ><span><FileText :size="13" /> Notes</span>
              </aside>
              <div class="landing-desktop-mock__main">
                <div class="landing-device-title">
                  <strong>Good morning, Alex</strong><span>Quick add　＋</span>
                </div>
                <div class="landing-device-metrics">
                  <span><small>UP NEXT</small><b>Research essay</b><i>Due tomorrow</i></span
                  ><span><small>COURSES</small><b>5 active</b><i>Keep your momentum</i></span>
                </div>
                <div class="landing-device-lines"><i /><i /><i /><i /></div>
              </div>
            </div>
          </div>
          <p><Monitor :size="17" /> Desktop sidebar navigation</p>
        </div>
        <div class="landing-device landing-device--phone">
          <div class="landing-phone-frame">
            <div class="landing-phone-screen">
              <div class="landing-phone-notch" />
              <div class="landing-phone-head">
                <small>WED, NOV 12</small><strong>Your dashboard</strong>
              </div>
              <div class="landing-phone-card">
                <small>UP NEXT</small><b>Research essay</b><span>Biology · Due tomorrow</span>
              </div>
              <div class="landing-phone-task"><i /><span>Read chapter 06</span></div>
              <div class="landing-phone-task"><i class="is-done" /><span>Review notes</span></div>
              <div class="landing-phone-nav">
                <span class="is-active"><LayoutDashboard :size="14" />Home</span
                ><span><ClipboardList :size="14" />Tasks</span
                ><span><CalendarDays :size="14" />Schedule</span
                ><span><Menu :size="14" />More</span>
              </div>
            </div>
          </div>
          <p><Smartphone :size="17" /> Mobile bottom navigation</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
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
</script>
