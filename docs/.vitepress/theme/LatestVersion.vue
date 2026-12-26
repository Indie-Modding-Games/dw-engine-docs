<script setup>
import { onMounted, ref } from "vue";
import { latestRelease, releasePage } from "./latest-release.mjs";

const props = defineProps({ repository: { type: String, required: true } });
const version = ref("");

onMounted(async () => {
  version.value = (await latestRelease(props.repository))?.tag_name ?? "";
});
</script>

<template>
  <a :href="releasePage(repository)"><slot />{{ version && ` (${version})` }}</a>
</template>
