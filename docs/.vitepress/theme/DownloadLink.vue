<script setup>
// A link to the file of the newest release whose name ends in `file`. Until GitHub answers, or if it does not, it
// opens the page of that release.
import { onMounted, ref } from "vue";
import { latestRelease, releasePage } from "./latest-release.mjs";

const props = defineProps({
  repository: { type: String, required: true },
  file: { type: String, required: true },
});
const address = ref(releasePage(props.repository));

onMounted(async () => {
  const release = await latestRelease(props.repository);
  const asset = release?.assets.find(({ name }) => name.endsWith(props.file));
  if (asset) {
    address.value = asset.browser_download_url;
  }
});
</script>

<template>
  <a :href="address"><slot /></a>
</template>
