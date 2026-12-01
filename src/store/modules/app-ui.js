const state = {
  leftSideBarOpen: false,
  leftSideBarPinned: false,
  pickPlaceIndex: null,
  pickPlaceId: null,
  footerHeight: 89,
  sidebarFullWidth: 400,
  sidebarShrunkWidth: 290,
  sidebarHeaderHeight: 75,
  pointerTriggeredAction: false
}

const getters = {
  leftSideBarOpen: state => {
    return state.leftSideBarOpen
  },
  leftSideBarPinned: state => {
    return state.leftSideBarPinned
  },
  footerHeight: state => {
    return state.footerHeight
  },
  sidebarHeaderHeight: state => {
    return state.sidebarHeaderHeight
  },
  sidebarFullWidth: state => {
    return state.sidebarFullWidth
  },
  sidebarShrunkWidth: state => {
    return state.sidebarShrunkWidth
  },
  isSidebarVisible: state => {
    return state.leftSideBarOpen || state.leftSideBarPinned
  },
  pickPlaceIndex: state => {
    return state.pickPlaceIndex
  },
  pickPlaceId: state => {
    return state.pickPlaceId
  },
  pointerTriggeredAction: state => {
    return state.pointerTriggeredAction
  }
}

const mutations = {
  setLeftSideBarIsOpen: (state, isOpen) => {
    state.leftSideBarOpen = isOpen
  },
  setLeftSideBarIsPinned: (state, isPined) => {
    state.leftSideBarPinned = isPined
    // When the sidebar is pinned, we also
    // set is as open
    if (isPined) {
      state.leftSideBarOpen = true
    }
  },
  pickPlaceIndex: (state, index) => {
    state.pickPlaceIndex = index
  },
  pickPlaceId: (state, id) => {
    state.pickPlaceId = id
  },
  pointerTriggeredAction: (state, value) => {
    return state.pointerTriggeredAction = value
  }
}

export default {
  state,
  getters,
  mutations
}
