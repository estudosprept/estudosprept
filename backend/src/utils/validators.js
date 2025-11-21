class Validators {
  static validarRedacao(redacao) {
    if (typeof redacao !== 'string') {
      return { 
        valido: false, 
        erro: 'Redação deve ser um texto',
        codigo: 'TIPO_INVALIDO'
      };
    }

    const textoLimpo = redacao.trim();
    
    if (textoLimpo.length === 0) {
      return { 
        valido: false, 
        erro: 'Redação não pode estar vazia',
        codigo: 'TEXTO_VAZIO'
      };
    }

    if (textoLimpo.length < 100) {
      return { 
        valido: false, 
        erro: 'Redação muito curta (mínimo 100 caracteres)',
        codigo: 'TEXTO_MUITO_CURTO',
        detalhes: {
          atual: textoLimpo.length,
          minimo: 100,
          faltam: 100 - textoLimpo.length
        }
      };
    }

    if (textoLimpo.length > 10000) {
      return { 
        valido: false, 
        erro: 'Redação muito longa (máximo 10.000 caracteres)',
        codigo: 'TEXTO_MUITO_LONGO',
        detalhes: {
          atual: textoLimpo.length,
          maximo: 10000,
          excedente: textoLimpo.length - 10000
        }
      };
    }

    // Verificar se tem conteúdo além de espaços/caracteres especiais
    const textoSignificativo = textoLimpo.replace(/[^\w\s]/g, '').trim();
    if (textoSignificativo.length < 50) {
      return { 
        valido: false, 
        erro: 'Texto com conteúdo insuficiente',
        codigo: 'CONTEUDO_INSUFICIENTE'
      };
    }

    return { 
      valido: true,
      detalhes: {
        tamanho: textoLimpo.length,
        tamanhoSignificativo: textoSignificativo.length
      }
    };
  }

  static validarTema(tema) {
    // Tema é opcional, mas se fornecido deve ser válido
    if (tema === undefined || tema === null) {
      return { valido: true, opcional: true };
    }

    if (typeof tema !== 'string') {
      return { 
        valido: false, 
        erro: 'Tema deve ser um texto',
        codigo: 'TEMA_TIPO_INVALIDO'
      };
    }

    const temaLimpo = tema.trim();
    
    if (temaLimpo.length === 0) {
      return { 
        valido: false, 
        erro: 'Tema não pode estar vazio',
        codigo: 'TEMA_VAZIO'
      };
    }

    if (temaLimpo.length < 5) {
      return { 
        valido: false, 
        erro: 'Tema muito curto (mínimo 5 caracteres)',
        codigo: 'TEMA_MUITO_CURTO'
      };
    }

    if (temaLimpo.length > 500) {
      return { 
        valido: false, 
        erro: 'Tema muito longo (máximo 500 caracteres)',
        codigo: 'TEMA_MUITO_LONGO'
      };
    }

    return { 
      valido: true,
      detalhes: {
        tamanho: temaLimpo.length,
        temaSanitizado: this.sanitizarTexto(temaLimpo)
      }
    };
  }

  static validarApiKey(apiKey) {
    if (typeof apiKey !== 'string') {
      return { 
        valido: false, 
        erro: 'API key deve ser um texto',
        codigo: 'APIKEY_TIPO_INVALIDO'
      };
    }

    const apiKeyLimpa = apiKey.trim();
    
    if (apiKeyLimpa.length === 0) {
      return { 
        valido: false, 
        erro: 'API key não pode estar vazia',
        codigo: 'APIKEY_VAZIA'
      };
    }

    if (apiKeyLimpa.length < 10) {
      return { 
        valido: false, 
        erro: 'API key muito curta',
        codigo: 'APIKEY_MUITO_CURTA'
      };
    }

    if (apiKeyLimpa.length > 200) {
      return { 
        valido: false, 
        erro: 'API key muito longa',
        codigo: 'APIKEY_MUITO_LONGA'
      };
    }

    // Padrão básico de API key do Google AI Studio
    if (!apiKeyLimpa.startsWith('AIza')) {
      return { 
        valido: false, 
        erro: 'Formato de API key inválido. Deve começar com "AIza"',
        codigo: 'APIKEY_FORMATO_INVALIDO'
      };
    }

    return { 
      valido: true,
      detalhes: {
        tipo: 'GOOGLE_AI_STUDIO',
        tamanho: apiKeyLimpa.length
      }
    };
  }

  static validarConfiguracoes(configs) {
    if (!configs) {
      return { valido: true, opcional: true };
    }

    if (typeof configs !== 'object') {
      return { 
        valido: false, 
        erro: 'Configurações devem ser um objeto',
        codigo: 'CONFIGS_TIPO_INVALIDO'
      };
    }

    const erros = [];

    // Validar modelo
    if (configs.modelo && typeof configs.modelo !== 'string') {
      erros.push('Modelo deve ser um texto');
    }

    // Validar maxTokens
    if (configs.maxTokens !== undefined) {
      if (typeof configs.maxTokens !== 'number' || configs.maxTokens < 100 || configs.maxTokens > 8000) {
        erros.push('maxTokens deve ser um número entre 100 e 8000');
      }
    }

    // Validar temperatura
    if (configs.temperatura !== undefined) {
      if (typeof configs.temperatura !== 'number' || configs.temperatura < 0 || configs.temperatura > 1) {
        erros.push('temperatura deve ser um número entre 0 e 1');
      }
    }

    // Validar topP
    if (configs.topP !== undefined) {
      if (typeof configs.topP !== 'number' || configs.topP < 0 || configs.topP > 1) {
        erros.push('topP deve ser um número entre 0 e 1');
      }
    }

    // Validar topK
    if (configs.topK !== undefined) {
      if (typeof configs.topK !== 'number' || configs.topK < 1 || configs.topK > 100) {
        erros.push('topK deve ser um número entre 1 e 100');
      }
    }

    if (erros.length > 0) {
      return {
        valido: false,
        erro: 'Configurações inválidas',
        codigo: 'CONFIGS_INVALIDAS',
        detalhes: erros
      };
    }

    return { valido: true };
  }

  static validarRequisicaoCorrecao(dados) {
    const erros = [];
    const sanitizedData = {};

    // Validar redação (obrigatória)
    const validacaoRedacao = this.validarRedacao(dados.redacao);
    if (!validacaoRedacao.valido) {
      erros.push(`Redação: ${validacaoRedacao.erro}`);
    } else {
      sanitizedData.redacao = this.sanitizarTexto(dados.redacao);
    }

    // Validar API key (obrigatória)
    const validacaoApiKey = this.validarApiKey(dados.apiKey);
    if (!validacaoApiKey.valido) {
      erros.push(`API Key: ${validacaoApiKey.erro}`);
    } else {
      sanitizedData.apiKey = dados.apiKey.trim();
    }

    // Validar tema (opcional)
    const validacaoTema = this.validarTema(dados.tema);
    if (!validacaoTema.valido) {
      erros.push(`Tema: ${validacaoTema.erro}`);
    } else if (dados.tema) {
      sanitizedData.tema = this.sanitizarTexto(dados.tema);
    }

    // Validar modelo (opcional)
    if (dados.modelo) {
      if (typeof dados.modelo !== 'string') {
        erros.push('Modelo deve ser um texto');
      } else {
        sanitizedData.modelo = dados.modelo.trim();
      }
    }

    // Validar configurações (opcional)
    const validacaoConfigs = this.validarConfiguracoes(dados.configs);
    if (!validacaoConfigs.valido) {
      erros.push(`Configurações: ${validacaoConfigs.erro}`);
    } else if (dados.configs) {
      sanitizedData.configs = dados.configs;
    }

    if (erros.length > 0) {
      return {
        valido: false,
        erro: 'Dados de entrada inválidos',
        codigo: 'REQUISICAO_INVALIDA',
        detalhes: erros
      };
    }

    return {
      valido: true,
      dadosSanitizados: sanitizedData
    };
  }

  static sanitizarTexto(texto) {
    if (typeof texto !== 'string') {
      return '';
    }

    return texto
      // Remove scripts e tags HTML
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<[^>]*>/g, '')
      // Remove caracteres de controle (exceto quebras de linha e tabs)
      .replace(/[\x00-\x09\x0B-\x0C\x0E-\x1F\x7F]/g, '')
      // Limita o tamanho
      .substring(0, 10000)
      .trim();
  }

  static sanitizarObjetoRequisicao(dados) {
    const sanitized = {};
    
    if (typeof dados !== 'object' || dados === null) {
      return sanitized;
    }

    // Campos permitidos
    const camposPermitidos = ['redacao', 'tema', 'apiKey', 'modelo', 'configs'];
    
    for (const campo of camposPermitidos) {
      if (dados[campo] !== undefined) {
        if (campo === 'redacao' || campo === 'tema') {
          sanitized[campo] = this.sanitizarTexto(dados[campo]);
        } else if (campo === 'apiKey' || campo === 'modelo') {
          sanitized[campo] = typeof dados[campo] === 'string' ? dados[campo].trim() : dados[campo];
        } else {
          sanitized[campo] = dados[campo];
        }
      }
    }

    return sanitized;
  }

  // Middleware para validação de requisições
  static middlewareValidacaoCorrecao(req, res, next) {
    const validacao = this.validarRequisicaoCorrecao(req.body);
    
    if (!validacao.valido) {
      return res.status(400).json({
        sucesso: false,
        error: validacao.erro,
        codigo: validacao.codigo,
        detalhes: validacao.detalhes,
        timestamp: new Date().toISOString()
      });
    }

    // Adiciona dados sanitizados à requisição
    req.dadosSanitizados = validacao.dadosSanitizados;
    next();
  }

  static middlewareValidacaoAnaliseRapida(req, res, next) {
    const validacao = this.validarRequisicaoCorrecao(req.body);
    
    if (!validacao.valido) {
      return res.status(400).json({
        sucesso: false,
        error: validacao.erro,
        codigo: validacao.codigo,
        detalhes: validacao.detalhes
      });
    }

    req.dadosSanitizados = validacao.dadosSanitizados;
    next();
  }
}

module.exports = Validators;