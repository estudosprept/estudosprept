const geminiService = require('../services/geminiService');
const analiseService = require('../services/analiseService');

class CorrecaoController {
  async corrigirRedacao(req, res) {
    try {
      const { redacao, tema, apiKey, modelo, configs } = req.body;

      // Validações básicas
      if (!redacao || !apiKey) {
        return res.status(400).json({
          sucesso: false,
          error: 'Dados incompletos',
          message: 'redacao e apiKey são obrigatórios',
          camposFaltantes: {
            redacao: !redacao,
            apiKey: !apiKey
          }
        });
      }

      if (redacao.length < 100) {
        return res.status(400).json({
          sucesso: false,
          error: 'Redação muito curta',
          message: 'A redação deve ter pelo menos 100 caracteres',
          tamanhoAtual: redacao.length,
          minimoRequerido: 100
        });
      }

      if (redacao.length > 10000) {
        return res.status(400).json({
          sucesso: false,
          error: 'Redação muito longa',
          message: 'A redação deve ter no máximo 10.000 caracteres',
          tamanhoAtual: redacao.length,
          maximoPermitido: 10000
        });
      }

      // Configurações padrão
      const configuracao = {
        modelo: modelo || 'gemini-1.5-flash',
        maxTokens: configs?.maxTokens || 2000,
        temperatura: configs?.temperatura || 0.2,
        topP: configs?.topP || 0.8,
        topK: configs?.topK || 40,
        ...configs
      };

      console.log(`📝 Iniciando correção - Tema: "${tema || 'Não especificado'}" - Caracteres: ${redacao.length}`);

      // Análise técnica inicial (síncrona)
      const analiseTecnica = analiseService.analisarEstrutura(redacao, tema);

      // Correção com Gemini (assíncrona)
      const correcao = await geminiService.corrigirComGemini(
        redacao, 
        tema, 
        apiKey, 
        configuracao
      );

      // Consolida resultados
      const resultado = {
        sucesso: true,
        pontuacao: correcao.pontuacao,
        feedback: correcao.feedback,
        analiseTecnica: analiseTecnica,
        sugestoes: correcao.sugestoes,
        metadata: {
          timestamp: new Date().toISOString(),
          tempoProcessamento: correcao.tempoProcessamento,
          tamanhoRedacao: redacao.length,
          qtdParagrafos: analiseTecnica.qtdParagrafos,
          modeloUtilizado: configuracao.modelo,
          tema: tema || 'Não especificado',
          idCorrecao: this.gerarIdCorrecao()
        }
      };

      console.log(`✅ Correção concluída - Nota: ${resultado.pontuacao.total}/1000`);

      res.json(resultado);

    } catch (error) {
      console.error('❌ Erro na correção:', error);
      
      // Tratamento específico de erros do Gemini
      if (error.message.includes('API_KEY') || error.message.includes('API key') || error.message.includes('quota')) {
        return res.status(401).json({
          sucesso: false,
          error: 'Erro de autenticação na API',
          message: 'Verifique sua API key do Google AI Studio. Certifique-se de que é válida e possui créditos.',
          solucao: 'Obtenha uma chave em: https://aistudio.google.com/'
        });
      }

      if (error.message.includes('network') || error.message.includes('timeout')) {
        return res.status(408).json({
          sucesso: false,
          error: 'Timeout na conexão',
          message: 'A requisição para o serviço de IA demorou muito. Tente novamente.',
          solucao: 'Reduza o tamanho da redação ou tente mais tarde'
        });
      }

      if (error.message.includes('rate limit') || error.message.includes('too many requests')) {
        return res.status(429).json({
          sucesso: false,
          error: 'Limite de requisições excedido',
          message: 'Muitas requisições para a API do Gemini. Tente novamente em alguns instantes.',
          solucao: 'Aguarde 1-2 minutos antes de tentar novamente'
        });
      }

      // Erro genérico
      res.status(500).json({
        sucesso: false,
        error: 'Erro interno na correção',
        message: 'Não foi possível processar a redação. Tente novamente em alguns instantes.',
        detalhes: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  async analiseRapida(req, res) {
    try {
      const { redacao, tema, apiKey } = req.body;

      if (!redacao || !apiKey) {
        return res.status(400).json({
          sucesso: false,
          error: 'Dados incompletos',
          message: 'redacao e apiKey são obrigatórios para análise rápida'
        });
      }

      console.log(`⚡ Análise rápida solicitada - Caracteres: ${redacao.length}`);

      // Análise técnica rápida
      const analise = analiseService.analiseRapidaEstrutura(redacao, tema);
      
      // Feedback rápido com Gemini (configuração simplificada)
      const feedbackRapido = await geminiService.analiseRapidaGemini(
        redacao,
        tema,
        apiKey
      );

      const resultado = {
        sucesso: true,
        ...analise,
        feedbackRapido: feedbackRapido,
        metadata: {
          timestamp: new Date().toISOString(),
          tipo: 'analise_rapida',
          tamanhoRedacao: redacao.length
        }
      };

      res.json(resultado);

    } catch (error) {
      console.error('❌ Erro na análise rápida:', error);
      
      // Fallback para análise apenas técnica se o Gemini falhar
      const analiseTecnica = analiseService.analiseRapidaEstrutura(req.body.redacao, req.body.tema);
      
      res.json({
        sucesso: true,
        ...analiseTecnica,
        feedbackRapido: {
          comentario: "Análise técnica disponível, mas o feedback da IA não pôde ser obtido.",
          sugestao: "Tente a correção completa para feedback detalhado."
        },
        observacao: "Feedback da IA temporariamente indisponível"
      });
    }
  }

  async analisePorCompetencia(req, res) {
    try {
      const { redacao, tema, apiKey, competencias } = req.body;

      if (!redacao || !apiKey) {
        return res.status(400).json({
          sucesso: false,
          error: 'Dados incompletos',
          message: 'redacao e apiKey são obrigatórios'
        });
      }

      console.log(`🎯 Análise por competência solicitada`);

      const competenciasAnalise = competencias || [1, 2, 3, 4, 5];
      const resultado = await geminiService.analisarCompetencias(
        redacao,
        tema,
        apiKey,
        competenciasAnalise
      );

      res.json({
        sucesso: true,
        ...resultado,
        metadata: {
          timestamp: new Date().toISOString(),
          competenciasAnalisadas: competenciasAnalise,
          tamanhoRedacao: redacao.length
        }
      });

    } catch (error) {
      console.error('❌ Erro na análise por competência:', error);
      res.status(500).json({
        sucesso: false,
        error: 'Erro na análise por competência',
        message: 'Não foi possível analisar as competências específicas'
      });
    }
  }

  async simulacaoNota(req, res) {
    try {
      const { redacao, tema } = req.body;

      if (!redacao) {
        return res.status(400).json({
          sucesso: false,
          error: 'Redação é obrigatória'
        });
      }

      console.log(`📊 Simulação de nota solicitada`);

      // Apenas análise técnica para simulação rápida
      const analise = analiseService.analisarEstrutura(redacao, tema);
      const notaEstimada = this.calcularNotaEstimada(analise);

      res.json({
        sucesso: true,
        notaEstimada: notaEstimada,
        faixa: this.classificarFaixa(notaEstimada),
        analise: analise,
        metadata: {
          timestamp: new Date().toISOString(),
          tipo: 'simulacao_nota',
          observacao: 'Nota baseada apenas em análise técnica. Use correção completa para avaliação com IA.'
        }
      });

    } catch (error) {
      console.error('❌ Erro na simulação de nota:', error);
      res.status(500).json({
        sucesso: false,
        error: 'Erro na simulação',
        message: 'Não foi possível calcular a nota estimada'
      });
    }
  }

  // Métodos auxiliares
  gerarIdCorrecao() {
    return `corr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  calcularNotaEstimada(analise) {
    // Algoritmo básico de estimativa baseado na análise técnica
    let nota = 600; // Nota base
    
    // Ajustes baseados na análise
    if (analise.qtdParagrafos >= 4) nota += 100;
    if (analise.possuiIntrodução) nota += 50;
    if (analise.possuiConclusao) nota += 50;
    if (analise.possuiProposta) nota += 100;
    if (analise.coesao > 0.7) nota += 100;
    
    return Math.min(1000, Math.max(0, nota));
  }

  classificarFaixa(nota) {
    if (nota >= 900) return 'Excelente';
    if (nota >= 800) return 'Muito Bom';
    if (nota >= 700) return 'Bom';
    if (nota >= 600) return 'Regular';
    if (nota >= 500) return 'Insuficiente';
    return 'Abaixo do Esperado';
  }
}

module.exports = new CorrecaoController();