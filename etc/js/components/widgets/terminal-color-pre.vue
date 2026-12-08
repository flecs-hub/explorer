<template>
  <div class="terminal-color">
    <render/>
  </div>
</template>

<script>
export default { name: "terminal-color-pre" };
</script>

<script setup>
import { h, defineProps } from 'vue';

const props = defineProps({
  text: {type: String, required: true}
});

const render = () => {
  const terminal = props.text;
  if (!terminal) {
    return h('pre');
  }

  const colorCode = /(?:\x1b|\[)\[\d+;(\d+)m/g;

  let elems = [ ];
  const lines = terminal.split("\n");
  let color;
  const pushText = (text) => {
    if (!text) {
      return;
    }
    if (color) {
      elems.push(h('span', {class: 'terminal-color-' + color}, [text]));
    } else {
      elems.push(h('span', [text]));
    }
  };

  for (const line of lines) {
    let pos = 0;
    let match;
    colorCode.lastIndex = 0;
    while ((match = colorCode.exec(line)) !== null) {
      pushText(line.slice(pos, match.index));
      color = match[1];
      pos = colorCode.lastIndex;
    }
    pushText(line.slice(pos));
    elems.push(h('br'));
  }

  elems.pop();

  return h('pre', elems);
};
</script>
  
<style>

div.terminal-color pre {
  padding-left: 1rem;
  margin: 0px;
}

span.terminal-color-49 {
  color: var(--primary-text);
}

span.terminal-color-37 {
  color: var(--secondary-text);
}

span.terminal-color-32 {
  color: var(--primary-color);
}

span.terminal-color-34 {
  color: var(--secondary-color);
}

span.terminal-color-33 {
  color: var(--tertiary-color);
}
</style>
