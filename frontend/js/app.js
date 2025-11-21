class EstudosPrePTApp {
    constructor() {
        this.apiUrl = 'https://estudosprept-production.up.railway.app'; // Substitua pela URL do Railway
        this.config = this.carregarConfiguracoes();
        this.inicializarApp();
    }

    inicializarApp() {
        this.vincularEventos();
        this.carregarConfigSalva();
        this.atualizarContador();
    }

    vincularEventos() {
        // Eventos dos botões
        document.getElementById('btnCorrigir').addEventListener('click', () => this.corrigirRedacao());
        document.getElementById('btnAnaliseRapida').addEventListener('click', () => this.analiseRapida());
        document.getElementById('btnLimpar').addEventListener('click', () => this.limparCampos());
        document.getElementById('btnSalvarConfig').addEventListener('click', () => this.salvarConfiguracoes());

        // Eventos de input
        document.getElementById('textoRedacao').addEventListener('input', () => this.atualizarContador());
        
        // Eventos modais
        document.getElementById('btnSobre').addEventListener('click', (e) => {
            e.preventDefault();
            this.mostrarModal('modalSobre');
        });

        // Fechar modais
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        // Fechar modal clicando fora
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    carregarConfigSalva() {
        if (this.config.apiKey) {
            document.getElementById('apiKey').value = this.config.apiKey;
        }
        if (this.config.modelo) {
            document.getElementById('modelo').value = this.config.modelo;
        }
    }

    carregarConfiguracoes() {
        const configSalva = localStorage.getItem('estudosprept_config');
        return configSalva ? JSON.parse(configSalva) : {
            apiKey: '',
            modelo: 'gemini-1.5-flash'
        };
    }

    salvarConfiguracoes() {
        const apiKey = document.getElementById('apiKey').value.trim();
        const modelo = document.getElementById('modelo').value;

        if (!apiKey) {
            this.mostrarErro('Por favor, insira sua API Key do Google AI Studio');
            return;
        }

        this.config = { apiKey, modelo };
        localStorage.setItem('estudosprept_config', JSON.stringify(this.config));
        
        this.mostrarSucesso('Configurações salvas com sucesso!');
    }

    async corrigirRedacao() {
        if (!this.validarDadosEntrada()) return;

        const redacao = document.getElementById('textoRedacao').value;
        const tema = document.getElementById('temaRedacao').value;

        this.mostrarLoading(true);

        try {
            const resposta = await fetch(`${this.apiUrl}/api/corrigir`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    redacao: redacao,
                    tema: tema,
                    apiKey: this.config.apiKey,
                    modelo: this.config.modelo,
                    configs: {
                        maxTokens: 1500,
                        temperatura: 0.3
                    }
                })
            });

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(resultado.message || 'Erro na correção');
            }

            this.exibirResultados(resultado);

        } catch (error) {
            this.mostrarErro(error.message);
        } finally {
            this.mostrarLoading(false);
        }
    }

    async analiseRapida() {
        const redacao = document.getElementById('textoRedacao').value;
        
        if (!redacao || redacao.length < 50) {
            this.mostrarErro('Digite pelo menos 50 caracteres para análise rápida');
            return;
        }

        this.mostrarLoading(true);

        try {
            const resposta = await fetch(`${this.apiUrl}/api/analise-rapida`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    redacao: redacao,
                    tema: document.getElementById('temaRedacao').value || 'Geral'
                })
            });

            const analise = await resposta.json();

            if (!resposta.ok) {
                throw new Error(analise.message || 'Erro na análise');
            }

            this.exibirAnaliseRapida(analise);

        } catch (error) {
            this.mostrarErro(error.message);
        } finally {
            this.mostrarLoading(false);
        }
    }

    exibirResultados(resultado) {
        // Atualiza nota geral
        document.getElementById('notaTotal').textContent = resultado.notaGeral;
        
        // Atualiza competências
        this.exibirCompetencias(resultado);
        
        // Atualiza pontos fortes e sugestões
        this.exibirLista('listaPontosFortes', resultado.pontosFortes);
        this.exibirLista('listaSugestoes', resultado.sugestoesMelhoria);
        
        // Atualiza resumo
        document.getElementById('textoResumo').textContent = resultado.resumoCorrecao || 
            'Correção realizada com base nos critérios do ENEM.';
        
        // Mostra seção de resultados
        document.getElementById('resultsSection').style.display = 'block';
        document.getElementById('resultsSection').classList.add('fade-in');
        
        // Scroll para resultados
        document.getElementById('resultsSection').scrollIntoView({ 
            behavior: 'smooth' 
        });
    }

    exibirCompetencias(resultado) {
        const grid = document.querySelector('.competencias-grid');
        grid.innerHTML = '';

        const competencias = [
            { key: 'competencia1', nome: 'Domínio da Norma Culta' },
            { key: 'competencia2', nome: 'Compreensão do Tema' },
            { key: 'competencia3', nome: 'Argumentação' },
            { key: 'competencia4', nome: 'Coesão e Coerência' },
            { key: 'competencia5', nome: 'Proposta de Intervenção' }
        ];

        competencias.forEach(comp => {
            const dados = resultado[comp.key];
            if (!dados) return;

            const card = document.createElement('div');
            card.className = 'competencia-card';
            card.innerHTML = `
                <div class="competencia-nome">${comp.nome}</div>
                <div class="competencia-nota">${dados.nota}/200</div>
                <div class="competencia-comentarios">
                    <ul>
                        ${dados.comentarios.map(comentario => 
                            `<li>${this.escapeHtml(comentario)}</li>`
                        ).join('')}
                    </ul>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    exibirAnaliseRapida(analise) {
        alert(`📊 Análise Rápida:\n\n` +
              `Estrutura: ${analise.estrutura}\n` +
              `Parágrafos: ${analise.qtdParagrafos}\n` +
              `Palavras: ${analise.qtdPalavras}\n` +
              `Adequação ao tema: ${analise.adequacaoTema}\n\n` +
              `Alertas:\n${analise.alertas.join('\n• ') || 'Nenhum alerta crítico'}`);
    }

    exibirLista(elementId, itens) {
        const lista = document.getElementById(elementId);
        lista.innerHTML = '';

        if (!itens || itens.length === 0) {
            lista.innerHTML = '<li>Nenhum item identificado</li>';
            return;
        }

        itens.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            lista.appendChild(li);
        });
    }

    validarDadosEntrada() {
        const apiKey = document.getElementById('apiKey').value.trim();
        const tema = document.getElementById('temaRedacao').value.trim();
        const redacao = document.getElementById('textoRedacao').value.trim();

        if (!apiKey) {
            this.mostrarErro('Por favor, configure sua API Key primeiro');
            document.getElementById('apiKey').focus();
            return false;
        }

        if (!tema) {
            this.mostrarErro('Por favor, informe o tema da redação');
            document.getElementById('temaRedacao').focus();
            return false;
        }

        if (!redacao || redacao.length < 100) {
            this.mostrarErro('A redação deve ter pelo menos 100 caracteres');
            document.getElementById('textoRedacao').focus();
            return false;
        }

        return true;
    }

    atualizarContador() {
        const texto = document.getElementById('textoRedacao').value;
        document.getElementById('contadorCaracteres').textContent = texto.length;
    }

    limparCampos() {
        if (confirm('Tem certeza que deseja limpar todos os campos?')) {
            document.getElementById('textoRedacao').value = '';
            document.getElementById('temaRedacao').value = '';
            document.getElementById('resultsSection').style.display = 'none';
            this.atualizarContador();
        }
    }

    mostrarLoading(mostrar) {
        document.getElementById('loading').style.display = mostrar ? 'flex' : 'none';
    }

    mostrarModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }

    mostrarErro(mensagem) {
        alert(`❌ Erro: ${mensagem}`);
    }

    mostrarSucesso(mensagem) {
        alert(`✅ ${mensagem}`);
    }

    escapeHtml(texto) {
        const div = document.createElement('div');
        div.textContent = texto;
        return div.innerHTML;
    }
}

// Inicializar a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    new EstudosPrePTApp();
});
        document.getElementById('btnSalvarConfig').addEventListener('click', () => this.salvarConfiguracoes());

        // Eventos de input
        document.getElementById('textoRedacao').addEventListener('input', () => this.atualizarContador());
        
        // Eventos modais
        document.getElementById('btnSobre').addEventListener('click', (e) => {
            e.preventDefault();
            this.mostrarModal('modalSobre');
        });

        // Fechar modais
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        // Fechar modal clicando fora
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    carregarConfigSalva() {
        if (this.config.apiKey) {
            document.getElementById('apiKey').value = this.config.apiKey;
        }
        if (this.config.modelo) {
            document.getElementById('modelo').value = this.config.modelo;
        }
    }

    carregarConfiguracoes() {
        const configSalva = localStorage.getItem('estudosprept_config');
        return configSalva ? JSON.parse(configSalva) : {
            apiKey: '',
            modelo: 'gemini-1.5-flash'
        };
    }

    salvarConfiguracoes() {
        const apiKey = document.getElementById('apiKey').value.trim();
        const modelo = document.getElementById('modelo').value;

        if (!apiKey) {
            this.mostrarErro('Por favor, insira sua API Key do Google AI Studio');
            return;
        }

        this.config = { apiKey, modelo };
        localStorage.setItem('estudosprept_config', JSON.stringify(this.config));
        
        this.mostrarSucesso('Configurações salvas com sucesso!');
    }

    async corrigirRedacao() {
        if (!this.validarDadosEntrada()) return;

        const redacao = document.getElementById('textoRedacao').value;
        const tema = document.getElementById('temaRedacao').value;

        this.mostrarLoading(true);

        try {
            const resposta = await fetch(`${this.apiUrl}/api/corrigir`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    redacao: redacao,
                    tema: tema,
                    apiKey: this.config.apiKey,
                    modelo: this.config.modelo,
                    configs: {
                        maxTokens: 1500,
                        temperatura: 0.3
                    }
                })
            });

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(resultado.message || 'Erro na correção');
            }

            this.exibirResultados(resultado);

        } catch (error) {
            this.mostrarErro(error.message);
        } finally {
            this.mostrarLoading(false);
        }
    }

    async analiseRapida() {
        const redacao = document.getElementById('textoRedacao').value;
        
        if (!redacao || redacao.length < 50) {
            this.mostrarErro('Digite pelo menos 50 caracteres para análise rápida');
            return;
        }

        this.mostrarLoading(true);

        try {
            const resposta = await fetch(`${this.apiUrl}/api/analise-rapida`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    redacao: redacao,
                    tema: document.getElementById('temaRedacao').value || 'Geral'
                })
            });

            const analise = await resposta.json();

            if (!resposta.ok) {
                throw new Error(analise.message || 'Erro na análise');
            }

            this.exibirAnaliseRapida(analise);

        } catch (error) {
            this.mostrarErro(error.message);
        } finally {
            this.mostrarLoading(false);
        }
    }

    exibirResultados(resultado) {
        // Atualiza nota geral
        document.getElementById('notaTotal').textContent = resultado.notaGeral;
        
        // Atualiza competências
        this.exibirCompetencias(resultado);
        
        // Atualiza pontos fortes e sugestões
        this.exibirLista('listaPontosFortes', resultado.pontosFortes);
        this.exibirLista('listaSugestoes', resultado.sugestoesMelhoria);
        
        // Atualiza resumo
        document.getElementById('textoResumo').textContent = resultado.resumoCorrecao || 
            'Correção realizada com base nos critérios do ENEM.';
        
        // Mostra seção de resultados
        document.getElementById('resultsSection').style.display = 'block';
        document.getElementById('resultsSection').classList.add('fade-in');
        
        // Scroll para resultados
        document.getElementById('resultsSection').scrollIntoView({ 
            behavior: 'smooth' 
        });
    }

    exibirCompetencias(resultado) {
        const grid = document.querySelector('.competencias-grid');
        grid.innerHTML = '';

        const competencias = [
            { key: 'competencia1', nome: 'Domínio da Norma Culta' },
            { key: 'competencia2', nome: 'Compreensão do Tema' },
            { key: 'competencia3', nome: 'Argumentação' },
            { key: 'competencia4', nome: 'Coesão e Coerência' },
            { key: 'competencia5', nome: 'Proposta de Intervenção' }
        ];

        competencias.forEach(comp => {
            const dados = resultado[comp.key];
            if (!dados) return;

            const card = document.createElement('div');
            card.className = 'competencia-card';
            card.innerHTML = `
                <div class="competencia-nome">${comp.nome}</div>
                <div class="competencia-nota">${dados.nota}/200</div>
                <div class="competencia-comentarios">
                    <ul>
                        ${dados.comentarios.map(comentario => 
                            `<li>${this.escapeHtml(comentario)}</li>`
                        ).join('')}
                    </ul>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    exibirAnaliseRapida(analise) {
        alert(`📊 Análise Rápida:\n\n` +
              `Estrutura: ${analise.estrutura}\n` +
              `Parágrafos: ${analise.qtdParagrafos}\n` +
              `Palavras: ${analise.qtdPalavras}\n` +
              `Adequação ao tema: ${analise.adequacaoTema}\n\n` +
              `Alertas:\n${analise.alertas.join('\n• ') || 'Nenhum alerta crítico'}`);
    }

    exibirLista(elementId, itens) {
        const lista = document.getElementById(elementId);
        lista.innerHTML = '';

        if (!itens || itens.length === 0) {
            lista.innerHTML = '<li>Nenhum item identificado</li>';
            return;
        }

        itens.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            lista.appendChild(li);
        });
    }

    validarDadosEntrada() {
        const apiKey = document.getElementById('apiKey').value.trim();
        const tema = document.getElementById('temaRedacao').value.trim();
        const redacao = document.getElementById('textoRedacao').value.trim();

        if (!apiKey) {
            this.mostrarErro('Por favor, configure sua API Key primeiro');
            document.getElementById('apiKey').focus();
            return false;
        }

        if (!tema) {
            this.mostrarErro('Por favor, informe o tema da redação');
            document.getElementById('temaRedacao').focus();
            return false;
        }

        if (!redacao || redacao.length < 100) {
            this.mostrarErro('A redação deve ter pelo menos 100 caracteres');
            document.getElementById('textoRedacao').focus();
            return false;
        }

        return true;
    }

    atualizarContador() {
        const texto = document.getElementById('textoRedacao').value;
        document.getElementById('contadorCaracteres').textContent = texto.length;
    }

    limparCampos() {
        if (confirm('Tem certeza que deseja limpar todos os campos?')) {
            document.getElementById('textoRedacao').value = '';
            document.getElementById('temaRedacao').value = '';
            document.getElementById('resultsSection').style.display = 'none';
            this.atualizarContador();
        }
    }

    mostrarLoading(mostrar) {
        document.getElementById('loading').style.display = mostrar ? 'flex' : 'none';
    }

    mostrarModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }

    mostrarErro(mensagem) {
        alert(`❌ Erro: ${mensagem}`);
    }

    mostrarSucesso(mensagem) {
        alert(`✅ ${mensagem}`);
    }

    escapeHtml(texto) {
        const div = document.createElement('div');
        div.textContent = texto;
        return div.innerHTML;
    }
}

// Inicializar a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    new EstudosPrePTApp();
});
