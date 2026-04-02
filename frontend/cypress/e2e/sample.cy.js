describe('Resqon basic flow', () => {
  it('loads the homepage', () => {
    cy.visit('/')
    cy.contains('ResQon')
  })
})
