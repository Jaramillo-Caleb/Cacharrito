function irAGestionAutomoviles() {
    cy.intercept('GET', '**/automoviles/listarAutomoviles').as('listarAutos');
    cy.visit('http://localhost:4200/login');
    cy.get('input[placeholder="Nombre de usuario"]').clear().type('caleb');
    cy.get('input[type="password"]').clear().type('123');
    cy.contains('button', 'Acceso Administrativo').click();
    cy.url().should('include', '/dashboard');
    cy.contains('Acceder').first().click();
    return cy.wait('@listarAutos');
}

describe('Prueba de Cypress - UI-004: Eliminar automóvil', function () {

    it('UI-004 (1): Cancelación de la eliminación de automóvil (#5010)', function () {
        irAGestionAutomoviles().then(() => {
            cy.window().then((win) => cy.stub(win, 'confirm').returns(false));

            cy.contains('.auto-table tbody tr', '#5010').find('.btn-action.delete').click();

            cy.get('.auto-table tbody').then(($tbody) => {
                const resultado = $tbody.text().includes('#5010');
                expect(resultado).to.be.true;
            });
        });
    });

    it('UI-004 (2): Eliminación exitosa de automóvil sin reservas activas (#5010)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('DELETE', '**/automoviles/eliminarAutomovil*').as('eliminarAuto');
            cy.window().then((win) => {
                cy.stub(win, 'confirm').returns(true);
                cy.stub(win, 'alert').as('alerta');
            });

            cy.contains('.auto-table tbody tr', '#5010').find('.btn-action.delete').click();

            cy.wait('@eliminarAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                cy.get('.auto-table tbody').then(($tbody) => {
                    const resultado = alerta.includes('eliminado correctamente') && !$tbody.text().includes('#5010');
                    expect(resultado).to.be.true;
                });
            });
        });
    });

});