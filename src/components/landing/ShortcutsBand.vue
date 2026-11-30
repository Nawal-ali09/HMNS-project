<template>
  <section class="landing-section landing-shortcuts-section">
    <div class="landing-container landing-shortcuts landing-reveal">
      <div>
        <span class="landing-eyebrow">Less reaching for the mouse</span>
        <h2>A few keys can keep the flow going.</h2>
        <p>Shortcuts help you move around once you're in your workspace.</p>
      </div>
      <div class="landing-shortcuts__keys" aria-label="Example keyboard shortcuts">
        <span><kbd>N</kbd><small>New task</small></span>
        <span><kbd>/</kbd><small>Search</small></span>
        <span><kbd>T</kbd><small>Timer</small></span>
        <span><kbd>Alt</kbd><b>+</b><kbd>←</kbd><small>Move assignment</small></span>
      </div>
      <div
        class="landing-command-demo"
        aria-label="Example command: pressing N focuses the task input"
      >
        <span class="landing-command-demo__prompt"><kbd>N</kbd></span>
        <span class="landing-command-demo__field"
          >Read chapter six<span aria-hidden="true">|</span></span
        >
        <span class="landing-command-demo__badge">Task ready</span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts"></script>
