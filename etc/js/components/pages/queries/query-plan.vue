<template>
  <div id="query-plan">
    <terminal-color-pre v-if="result.query_plan" :text="result.query_plan"></terminal-color-pre>
    <pre v-else>Plan not available</pre>
  </div>
</template>

<script>
export default { name: "query-plan" };
</script>

<script setup>
import { defineProps } from 'vue';

defineProps({
  result: {type: Object, required: true}
});
</script>

<style>
#query-plan pre {
  padding-left: 1rem;
  margin: 1em 0 2rem 0;
}
</style>
