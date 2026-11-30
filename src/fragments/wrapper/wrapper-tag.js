import { h } from 'vue'

const wrapperTag = {
  render () {
    return h(
      this.tag, // tag name
      this.$slots.default ? this.$slots.default() : [] // children
    )
  },
  props: {
    tag: {
      type: String,
      required: true
    }
  }
}
export default wrapperTag
