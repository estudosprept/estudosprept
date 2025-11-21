// Modelo para futura integração com banco de dados
class Redacao {
  constructor(dados) {
    this.conteudo = dados.conteudo;
    this.tema = dados.tema;
    this.autor = dados.autor || 'anonimo';
    this.dataCriacao = new Date();
    this.correcoes = [];
  }

  adicionarCorrecao(correcao) {
    this.correcoes.push({
      ...correcao,
      dataCorrecao: new Date()
    });
  }

  getUltimaCorrecao() {
    return this.correcoes[this.correcoes.length - 1];
  }
}

module.exports = Redacao;
