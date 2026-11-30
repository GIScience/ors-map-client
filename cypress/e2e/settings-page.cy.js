describe('landing page', () => {
  it('renders correctly', () => {
    cy.visit('/#/settings')
    cy.get('.v-dialog .v-overlay__content')
    cy.get('.settings-modal')
  })
})
