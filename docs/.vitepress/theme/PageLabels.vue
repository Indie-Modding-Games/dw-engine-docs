<!-- Over a page's title: the part of the project it talks about, the way of playing and whether it is built. -->
<script setup>
import { useData } from "vitepress";
import { computed } from "vue";

const { page } = useData();
const labels = computed(() => page.value.labels);
</script>

<template>
  <p v-if="labels" class="page-labels">
    <span class="part" :data-part="labels.part">{{ labels.partText }}</span>
    <span v-if="labels.decision">{{ labels.decision }}</span>
    <span v-if="labels.modeText">{{ labels.modeText }}</span>
    <span v-if="labels.stateText" class="state" :data-state="labels.state">{{ labels.stateText }}</span>
  </p>
</template>

<style scoped>
.page-labels {
  --hue: 230;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0 0 16px;
}
.page-labels span {
  padding: 2px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--vp-c-text-2);
}
.page-labels .part {
  border-color: transparent;
  color: hsl(var(--hue) 65% 32%);
  background: hsl(var(--hue) 70% 92%);
}
.dark .page-labels .part {
  color: hsl(var(--hue) 75% 80%);
  background: hsl(var(--hue) 40% 22%);
}
.part[data-part="player"] { --hue: 145; }
.part[data-part="general"] { --hue: 220; }
.part[data-part="engine"] { --hue: 265; }
.part[data-part="game"] { --hue: 15; }
.part[data-part="interface"] { --hue: 325; }
.part[data-part="launcher"] { --hue: 190; }
.part[data-part="android"] { --hue: 100; }
.part[data-part="content"] { --hue: 40; }
.part[data-part="modding"] { --hue: 290; }
.part[data-part="testing"] { --hue: 205; }
.part[data-part="original"] { --hue: 0; }
.page-labels .state[data-state="proposal"],
.page-labels .state[data-state="partial"] {
  border-color: var(--vp-c-warning-2);
  color: var(--vp-c-warning-1);
}
</style>
