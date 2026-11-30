describe('About page', () => {
  it('renders correctly', () => {
    cy.visit('/#/about')
    cy.get('.v-dialog .v-overlay__content').should('be.visible')
    cy.get('.about-modal').should('be.visible')
  })
})
