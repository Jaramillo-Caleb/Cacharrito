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

describe('Prueba de Cypress - UI-002: Consultar y buscar automóvil', function () {

    it('UI-002 (1): Búsqueda con campo vacío', function () {
        irAGestionAutomoviles().then(() => {
            cy.get('.search-input').clear();
            cy.get('.btn-buscar').click();
            cy.get('.auto-table tbody tr').then(($rows) => {
                const resultado = $rows.length > 0 && !$rows.text().includes('No se encontraron automóviles');
                expect(resultado).to.be.true;
            });
        });
    });

    it('UI-002 (2): Búsqueda con espacios (   )', function () {
        irAGestionAutomoviles().then(() => {
            cy.get('.search-input').clear().type('   ');
            cy.get('.btn-buscar').click();
            cy.get('.auto-table tbody tr').then(($rows) => {
                const resultado = $rows.length > 0 && !$rows.text().includes('No se encontraron automóviles');
                expect(resultado).to.be.true;
            });
        });
    });

    it('UI-002 (3): Rechazo de búsqueda con letras (abc)', function () {
        irAGestionAutomoviles().then(() => {
            let alerta = '';
            cy.window().then((win) => cy.stub(win, 'alert').callsFake((msg) => { alerta = msg; }));

            cy.get('.search-input').clear().type('abc');
            cy.get('.btn-buscar').click();

            cy.get('body').then(($body) => {
                const mostroAdvertencia = alerta.length > 0;
                const sinAdvertencia = $body.find('.td-empty').length > 0 && !mostroAdvertencia;
                const resultado = sinAdvertencia;
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-002 (4): Rechazo de búsqueda con símbolo (@)', function () {
        irAGestionAutomoviles().then(() => {
            let alerta = '';
            cy.window().then((win) => cy.stub(win, 'alert').callsFake((msg) => { alerta = msg; }));

            cy.get('.search-input').clear().type('@');
            cy.get('.btn-buscar').click();

            cy.get('body').then(($body) => {
                const mostroAdvertencia = alerta.length > 0;
                const sinAdvertencia = $body.find('.td-empty').length > 0 && !mostroAdvertencia;
                const resultado = sinAdvertencia;
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-002 (5): Rechazo de búsqueda con número negativo (-5)', function () {
        irAGestionAutomoviles().then(() => {
            let alerta = '';
            cy.window().then((win) => cy.stub(win, 'alert').callsFake((msg) => { alerta = msg; }));

            cy.get('.search-input').clear().type('-5');
            cy.get('.btn-buscar').click();

            cy.get('body').then(($body) => {
                const mostroAdvertencia = alerta.length > 0;
                const sinAdvertencia = $body.find('.td-empty').length > 0 && !mostroAdvertencia;
                const resultado = sinAdvertencia;
                expect(resultado).to.be.false;
            });
        });
    });

    it('UI-002 (6): Búsqueda de automóvil inexistente (#99999)', function () {
        irAGestionAutomoviles().then(() => {
            cy.get('.search-input').clear().type('99999');
            cy.get('.btn-buscar').click();
            cy.get('.auto-table tbody').then(($tbody) => {
                const resultado = $tbody.text().includes('No se encontraron automóviles');
                expect(resultado).to.be.true;
            });
        });
    });

    it('UI-002 (7): Búsqueda de automóvil existente (#4227)', function () {
        irAGestionAutomoviles().then(() => {
            cy.get('.search-input').clear().type('4227');
            cy.get('.btn-buscar').click();
            cy.get('.auto-table tbody').then(($tbody) => {
                const resultado = $tbody.text().includes('#4227');
                expect(resultado).to.be.true;
            });
        });
    });

});