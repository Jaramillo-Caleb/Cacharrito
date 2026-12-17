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

describe('Prueba de Cypress - UI-003: Editar automóvil', function () {

    it('UI-003 (1): Apertura del modal Editar Automóvil con número bloqueado', function () {
        irAGestionAutomoviles().then(() => {
            cy.contains('.auto-table tbody tr', '#4227').find('.btn-action.edit').click();
            cy.get('.modal-body input').eq(0).then(($inputNum) => {
                const resultado = $inputNum.is(':disabled') && $inputNum.val() === '4227';
                expect(resultado).to.be.true;
            });
        });
    });

    it('UI-003 (2): Rechazo de edición de puestos decimal (2.5)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('PUT', '**/automoviles/editarAutomovil*').as('editarAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.contains('.auto-table tbody tr', '#4227').find('.btn-action.edit').click();
            cy.get('.modal-body input').eq(1).clear().type('2.5');
            cy.get('.btn-guardar').click();

            cy.wait('@editarAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-003 (3): Rechazo de edición de puestos con símbolo (@)', function () {
        irAGestionAutomoviles().then(() => {
            cy.contains('.auto-table tbody tr', '#4227').find('.btn-action.edit').click();
            cy.get('.modal-body input').eq(1).clear().type('@');
            cy.get('.modal-body input').eq(1).then(($input) => {
                const resultado = $input.val() === '@';
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-003 (4): Rechazo de edición de puestos negativa (-3)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('PUT', '**/automoviles/editarAutomovil*').as('editarAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.contains('.auto-table tbody tr', '#4227').find('.btn-action.edit').click();
            cy.get('.modal-body input').eq(1).clear().type('-3');
            cy.get('.btn-guardar').click();

            cy.wait('@editarAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-003 (5): Rechazo de edición de puestos superior a 50 (51)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('PUT', '**/automoviles/editarAutomovil*').as('editarAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.contains('.auto-table tbody tr', '#4227').find('.btn-action.edit').click();
            cy.get('.modal-body input').eq(1).clear().type('51');
            cy.get('.btn-guardar').click();

            cy.wait('@editarAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-003 (6): Rechazo de edición dejando el campo vacío', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('PUT', '**/automoviles/editarAutomovil*').as('editarAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.contains('.auto-table tbody tr', '#4227').find('.btn-action.edit').click();
            cy.get('.modal-body input').eq(1).clear();
            cy.get('.btn-guardar').click();

            cy.wait('@editarAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-003 (7): Cancelación de la edición de automóvil', function () {
        irAGestionAutomoviles().then(() => {
            cy.contains('.auto-table tbody tr', '#4227').find('.btn-action.edit').click();
            cy.get('.modal-body input').eq(1).clear().type('10');
            cy.get('.btn-cancelar').click();

            cy.get('.modal-box').should('not.exist');
            cy.contains('.auto-table tbody tr', '#4227').then(($row) => {
                const resultado = !$row.text().includes('10 Puestos');
                expect(resultado).to.be.true;
            });
        });
    });

    it('UI-003 (8): Edición exitosa con dato válido (7 puestos)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('PUT', '**/automoviles/editarAutomovil*').as('editarAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.contains('.auto-table tbody tr', '#4227').find('.btn-action.edit').click();
            cy.get('.modal-body input').eq(1).clear().type('7');
            cy.get('.btn-guardar').click();

            cy.wait('@editarAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                cy.contains('.auto-table tbody tr', '#4227').then(($row) => {
                    const resultado = alerta.includes('exitosamente') && $row.text().includes('7 Puestos');
                    expect(resultado).to.be.true;
                });
            });
        });
    });

    it('UI-003 (9): Rechazo de edición con cantidad igual a cero (0)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('PUT', '**/automoviles/editarAutomovil*').as('editarAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.contains('.auto-table tbody tr', '#4227').find('.btn-action.edit').click();
            cy.get('.modal-body input').eq(1).clear().type('0');
            cy.get('.btn-guardar').click();

            cy.wait('@editarAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

});