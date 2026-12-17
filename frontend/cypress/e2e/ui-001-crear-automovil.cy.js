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

describe('Prueba de Cypress - UI-001: Agregar nuevo automóvil', function () {

    it('UI-001 (1): Apertura del modal Agregar Nuevo Automóvil', function () {
        irAGestionAutomoviles().then(() => {
            cy.get('.btn-agregar').click();
            cy.get('.modal-box').then(($modal) => {
                const resultado = $modal.is(':visible') && $modal.find('.modal-header h5').text().includes('Agregar Nuevo Automóvil');
                expect(resultado).to.be.true;
            });
        });
    });

    it('UI-001 (2): Rechazo de Número de automóvil con letras (abc)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('abc');
            cy.get('.modal-body input').eq(1).clear().type('6');
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-001 (3): Rechazo de Número de automóvil con símbolo (@)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('@');
            cy.get('.modal-body input').eq(1).clear().type('6');
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-001 (4): Rechazo de Número de automóvil negativo (-4)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('-4');
            cy.get('.modal-body input').eq(1).clear().type('6');
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-001 (5): Rechazo de Número de automóvil vacío', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear();
            cy.get('.modal-body input').eq(1).clear().type('6');
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-001 (6): Rechazo de Número de automóvil con espacios (   )', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('   ');
            cy.get('.modal-body input').eq(1).clear().type('6');
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-001 (7): Rechazo de Cantidad de puestos decimal (2.5)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('5010');
            cy.get('.modal-body input').eq(1).clear().type('2.5');
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-001 (8): Rechazo de Cantidad de puestos con símbolo (@)', function () {
        irAGestionAutomoviles().then(() => {
            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('5010');
            cy.get('.modal-body input').eq(1).clear().type('@');
            cy.get('.modal-body input').eq(1).then(($input) => {
                const resultado = $input.val() === '@';
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-001 (9): Rechazo de Cantidad de puestos negativa (-4)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('5010');
            cy.get('.modal-body input').eq(1).clear().type('-4');
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-001 (10): Rechazo de Cantidad de puestos superior a 50 (51)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('5010');
            cy.get('.modal-body input').eq(1).clear().type('51');
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-001 (11): Rechazo de Cantidad de puestos vacía', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('5010');
            cy.get('.modal-body input').eq(1).clear();
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-001 (12): Rechazo de automóvil con número duplicado (#4227)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('4227');
            cy.get('.modal-body input').eq(1).clear().type('8');
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-001 (13): Cancelación de la creación de automóvil', function () {
        irAGestionAutomoviles().then(() => {
            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('9999');
            cy.get('.modal-body input').eq(1).clear().type('5');
            cy.get('.btn-cancelar').click();

            cy.get('.modal-box').should('not.exist');
            cy.get('.auto-table tbody').then(($tbody) => {
                const resultado = !$tbody.text().includes('#9999');
                expect(resultado).to.be.true;
            });
        });
    });

    it('UI-001 (14): Registro exitoso con datos válidos (5010, 6 puestos)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('5010');
            cy.get('.modal-body input').eq(1).clear().type('6');
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                cy.get('.auto-table tbody').then(($tbody) => {
                    const resultado = alerta.includes('exitosamente') && $tbody.text().includes('#5010');
                    expect(resultado).to.be.true;
                });
            });
        });
    });

    it('UI-001 (15): Rechazo con cantidad de puestos igual a cero (0)', function () {
        irAGestionAutomoviles().then(() => {
            cy.intercept('POST', '**/automoviles/crearAutomovil').as('crearAuto');
            cy.window().then((win) => cy.stub(win, 'alert').as('alerta'));

            cy.get('.btn-agregar').click();
            cy.get('.modal-body input').eq(0).clear().type('5010');
            cy.get('.modal-body input').eq(1).clear().type('0');
            cy.get('.btn-guardar').click();

            cy.wait('@crearAuto');
            cy.get('@alerta').should('have.been.called').then((stub) => {
                const alerta = stub.lastCall.args[0];
                const resultado = alerta.includes('exitosamente');
                expect(resultado).to.be.false;
            });
        });
    });

});