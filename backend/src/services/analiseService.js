class AnaliseService {
  analisarEstrutura(redacao, tema) {
    const paragrafos = redacao.split('\n').filter(p => p.trim().length > 0);
    
    return {
      qtdParagrafos: paragrafos.length,
      qtdPalavras: this.contarPalavras(redacao),
      qtdCaracteres: redacao.length,
      estrutura: this.avaliarEstrutura(paragrafos),
      possiveisProblemas: this.identificarProblemasEstruturais(paragrafos),
      adequacaoTema: this.verificarAdequacaoTema(redacao, tema)
    };
  }

  analiseRapidaEstrutura(redacao, tema) {
    const analise = this.analisarEstrutura(redacao, tema);
    
    return {
      estrutura: analise.estrutura,
      qtdParagrafos: analise.qtdParagrafos,
      qtdPalavras: analise.qtdPalavras,
      alertas: analise.possiveisProblemas.slice(0, 3),
      adequacaoTema: analise.adequacaoTema
    };
  }

  contarPalavras(texto) {
    return texto.split(/\s+/).filter(word => word.length > 0).length;
  }

  avaliarEstrutura(paragrafos) {
    const qtd = paragrafos.length;
    
    if (qtd < 3) return 'INSUFICIENTE';
    if (qtd === 3) return 'MINIMA';
    if (qtd === 4) return 'ADEQUADA';
    return 'COMPLETA';
  }

  identificarProblemasEstruturais(paragrafos) {
    const problemas = [];
    
    if (paragrafos.length < 4) {
      problemas.push('Número insuficiente de parágrafos para estrutura dissertativa');
    }
    
    if (paragrafos.length > 7) {
      problemas.push('Número excessivo de parágrafos pode indicar fragmentação');
    }
    
    // Verifica parágrafos muito curtos
    paragrafos.forEach((para, index) => {
      if (para.length < 50) {
        problemas.push(`Parágrafo ${index + 1} muito curto (menos de 50 caracteres)`);
      }
    });

    return problemas;
  }

  verificarAdequacaoTema(redacao, tema) {
    if (!tema) return 'NAO_AVALIADO';
    
    const palavrasTema = tema.toLowerCase().split(/\s+/).filter(p => p.length > 3);
    const textoRedacao = redacao.toLowerCase();
    
    const palavrasEncontradas = palavrasTema.filter(palavra => 
      textoRedacao.includes(palavra)
    );
    
    const percentual = (palavrasEncontradas.length / palavrasTema.length) * 100;
    
    if (percentual >= 70) return 'ALTA';
    if (percentual >= 40) return 'MEDIA';
    return 'BAIXA';
  }
}

module.exports = new AnaliseService();
    };

    return {
      estrutura: analise.estrutura,
      qtdParagrafos: analise.qtdParagrafos,
      qtdPalavras: analise.qtdPalavras,
      alertas: analise.possiveisProblemas.slice(0, 3),
      adequacaoTema: analise.adequacaoTema
    };
  }

  contarPalavras(texto) {
    return texto.split(/\s+/).filter(word => word.length > 0).length;
  }

  avaliarEstrutura(paragrafos) {
    const qtd = paragrafos.length;
    
    if (qtd < 3) return 'INSUFICIENTE';
    if (qtd === 3) return 'MINIMA';
    if (qtd === 4) return 'ADEQUADA';
    return 'COMPLETA';
  }

  identificarProblemasEstruturais(paragrafos) {
    const problemas = [];
    
    if (paragrafos.length < 4) {
      problemas.push('Número insuficiente de parágrafos para estrutura dissertativa');
    }
    
    if (paragrafos.length > 7) {
      problemas.push('Número excessivo de parágrafos pode indicar fragmentação');
    }
    
    // Verifica parágrafos muito curtos
    paragrafos.forEach((para, index) => {
      if (para.length < 50) {
        problemas.push(`Parágrafo ${index + 1} muito curto (menos de 50 caracteres)`);
      }
    });

    return problemas;
  }

  verificarAdequacaoTema(redacao, tema) {
    if (!tema) return 'NAO_AVALIADO';
    
    const palavrasTema = tema.toLowerCase().split(/\s+/).filter(p => p.length > 3);
    const textoRedacao = redacao.toLowerCase();
    
    const palavrasEncontradas = palavrasTema.filter(palavra => 
      textoRedacao.includes(palavra)
    );
    
    const percentual = (palavrasEncontradas.length / palavrasTema.length) * 100;
    
    if (percentual >= 70) return 'ALTA';
    if (percentual >= 40) return 'MEDIA';
    return 'BAIXA';
  }
}

module.exports = new AnaliseService();
