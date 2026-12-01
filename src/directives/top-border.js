const topBorder = {
  beforeMount (el, binding) {
    render(el, binding)
  },
  updated (el, binding) {
    render(el, binding)
  }
}

const render = (el, binding) => {
  if (binding.value === false) {
    el.style.borderTop = 'none'
  } else if (typeof binding.value === 'object') {
    el.style.borderTop = `${binding.value.thickness} solid ${binding.value.color}`
  } else {
    el.style.borderTop = '5px solid ' + binding.value
  }
}

export default topBorder
