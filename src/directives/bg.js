import theme from '@/config/theme'
const bg = {
  beforeMount (el, binding) {
    render(el, binding)
  },
  updated (el, binding) {
    render(el, binding)
  }
}

// The background is colored based in a palette color:
// we use the value to get one of the colors in the theme object
const render = (el, binding) => {
  el.style.backgroundColor = theme[binding.value]
  // if the background is dark, so we need to convert the content/text content color to white
  if (binding.value === 'dark') {
    el.style.color = '#fff'
  }
}

export default bg
