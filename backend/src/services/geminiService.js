const axios = require('axios');

class GeminiService {
  constructor() {
    this.timeout = 45000; // 45 segundos timeout
  }

  async corrigirComGemini(redacao, tema, apiKey, config) {
    const startTime = Date.now();
    
    try {
      const prompt = this.criarPromptCorrecaoCompleto(redacao, tema);
      
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.modelo}:generateContent?key=${apiKey}`;
      
      const requestData = {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: config.temperatura || 0.2,
          maxOutputTokens: config.maxTokens || 2000,
          topP: config.topP || 0.8,
          topK: config.topK || 40,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH", 
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      };

      console.log(`🔗 Conectando com Gemini: ${config.modelo}`);

      const response = await axios.post(url, requestData, {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'EstudosPrePT-Correction-API/1.0.0'
        },
        timeout: this.timeout
      });

      const processingTime = Date.now() - startTime;
      const resultado = await this.processarRespostaGemini(response.data, redacao, processingTime);
      
      console.log(`✅ Gemini respondeu em ${processingTime}ms - Nota: ${resultado.pontuacao.total}`);
      return resultado;

    } catch (error) {
      const errorMessage = this.tratarErroGemini(error);
      console.error(`❌ Erro Gemini: ${errorMessage}`);
      throw new Error(errorMessage);
    }
  }

  async analiseRapidaGemini(redacao, tema, apiKey) {
    const prompt = this.criarPromptAnaliseRapida(redacao, tema);
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const requestData = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 800,
        topP: 0.9
      }
    };

    try {
      const response = await axios.post(url, requestData, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000
      });

      const textoResposta = response.data.candidates[0].content.parts[0].text;
      return this.processarRespostaAnaliseRapida(textoResposta);

    } catch (error) {
      console.warn('⚠️ Gemini indisponível para análise rápida, usando fallback');
      return this.gerarAnaliseRapidaFallback(redacao);
    }
  }

  async analisarCompetencias(redacao, tema, apiKey, competencias) {
    const prompt = this.criarPromptCompetenciasEspecificas(redacao, tema, competencias);
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const requestData = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 1500
      }
    };

    try {
      const response = await axios.post(url, requestData, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000
      });

      return this.processarRespostaCompetencias(response.data);

    } catch (error) {
      throw new Error(`Falha na análise por competências: ${error.message}`);
    }
  }

  criarPromptCorrecaoCompleto(redacao, tema) {
    return `
Você é um corretor especializado em redações do ENEM. Analise a redação abaixo seguindo rigorosamente os critérios oficiais.

CRITÉRIOS DE CORREÇÃO - ENEM:

COMPETÊNCIA 1 (0-200 pontos): Domínio da norma culta da língua portuguesa
- Grafia correta das palavras
- Acordo verbal e nominal
- Pontuação adequada
- Regência verbal e nominal
- Emprego de maiúsculas e minúsculas
- Divisão de palavras

COMPETÊNCIA 2 (0-200 pontos): Compreensão da proposta de redação
- Desenvolvimento do tema dentro dos limites do assunto
- Não fuga ao tema nem tangenciamento
- Respeito à estrutura dissertativo-argumentativa
- Tese bem definida na introdução

COMPETÊNCIA 3 (0-200 pontos): Seleção e organização das informações
- Argumentação consistente
- Desenvolvimento de ideias
- Progressão textual adequada
- Repertório sociocultural produtivo

COMPETÊNCIA 4 (0-200 pontos): Domínio dos mecanismos linguísticos
- Coesão textual (conectivos, referências)
- Estruturação sintática dos períodos
- Organização em parágrafos
- Articulação entre as partes do texto

COMPETÊNCIA 5 (0-200 pontos): Proposta de intervenção
- Respeito aos direitos humanos
- Detalhamento da proposta
- Agentes envolvidos
- Ações específicas e viáveis

TEMA DA REDAÇÃO: "${tema || 'Tema não especificado'}"

TEXTO DA REDAÇÃO PARA CORREÇÃO:
"""
${redacao}
"""

INSTRUÇÕES:
1. Avalie cada competência individualmente atribuindo nota de 0 a 200
2. Seja rigoroso mas justo na avaliação
3. Forneça comentários específicos para cada competência
4. Liste pontos fortes e sugestões de melhoria
5. Forneça um resumo geral da correção

RETORNE APENAS UM OBJETO JSON VÁLIDO NO SEGUINTE FORMATO (SEM TEXTOS ADICIONAIS):

{
  "pontuacao": {
    "total": 0-1000,
    "competencia1": 0-200,
    "competencia2": 0-200,
    "competencia3": 0-200,
    "competencia4": 0-200,
    "competencia5": 0-200
  },
  "feedback": {
    "competencia1": ["comentário 1", "comentário 2"],
    "competencia2": ["comentário 1", "comentário 2"],
    "competencia3": ["comentário 1", "comentário 2"],
    "competencia4": ["comentário 1", "comentário 2"],
    "competencia5": ["comentário 1", "comentário 2"]
  },
  "sugestoes": {
    "pontosFortes": ["ponto forte 1", "ponto forte 2"],
    "areasMelhoria": ["sugestão 1", "sugestão 2"],
    "comentarioGeral": "Resumo geral da avaliação..."
  }
}
`;
  }

  criarPromptAnaliseRapida(redacao, tema) {
    return `
Faça uma análise rápida da redação abaixo. Foque nos aspectos mais críticos.

TEMA: "${tema || 'Não especificado'}"
REDAÇÃO:
"""
${redacao}
"""

Forneça um feedback breve (máximo 200 palavras) com:
- Um aspecto positivo principal
- Um ponto que precisa de melhoria urgente
- Uma sugestão prática

Seja direto e objetivo. Não use markdown.
`;
  }

  criarPromptCompetenciasEspecificas(redacao, tema, competencias) {
    const compText = competencias.map(c => `Competência ${c}`).join(', ');
    return `
Analise APENAS as competências ${compText} da redação abaixo.

TEMA: "${tema}"
REDAÇÃO:
"""
${redacao}
"""

Forneça análise detalhada apenas para as competências solicitadas.
Retorne JSON com { "competencias": { "competenciaX": { "nota": 0-200, "comentarios": [] } } }
`;
  }

  async processarRespostaGemini(respostaGemini, redacaoOriginal, tempoProcessamento) {
    try {
      const textoResposta = respostaGemini.candidates[0].content.parts[0].text;
      
      console.log(`📄 Resposta bruta do Gemini: ${textoResposta.substring(0, 200)}...`);

      // Extrai JSON da resposta
      const jsonMatch = textoResposta.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Resposta da IA não contém JSON válido');
      }

      const correcao = JSON.parse(jsonMatch[0]);
      
      // Validação da estrutura
      this.validarEstruturaCorrecao(correcao);

      // Adaptar para o formato esperado pelo controller
      return {
        pontuacao: {
          total: correcao.pontuacao?.total || this.calcularTotal(correcao),
          competencia1: correcao.pontuacao?.competencia1 || correcao.competencia1?.nota || 0,
          competencia2: correcao.pontuacao?.competencia2 || correcao.competencia2?.nota || 0,
          competencia3: correcao.pontuacao?.competencia3 || correcao.competencia3?.nota || 0,
          competencia4: correcao.pontuacao?.competencia4 || correcao.competencia4?.nota || 0,
          competencia5: correcao.pontuacao?.competencia5 || correcao.competencia5?.nota || 0,
        },
        feedback: correcao.feedback || {
          competencia1: correcao.competencia1?.comentarios || [],
          competencia2: correcao.competencia2?.comentarios || [],
          competencia3: correcao.competencia3?.comentarios || [],
          competencia4: correcao.competencia4?.comentarios || [],
          competencia5: correcao.competencia5?.comentarios || [],
        },
        sugestoes: correcao.sugestoes || {
          pontosFortes: correcao.pontosFortes || [],
          areasMelhoria: correcao.sugestoesMelhoria || [],
          comentarioGeral: correcao.resumoCorrecao || "Correção realizada com sucesso."
        },
        tempoProcessamento: tempoProcessamento
      };

    } catch (error) {
      console.error('❌ Erro ao processar resposta Gemini:', error);
      console.error('Resposta recebida:', respostaGemini);
      throw new Error(`Falha ao processar correção: ${error.message}`);
    }
  }

  processarRespostaAnaliseRapida(textoResposta) {
    return {
      comentario: textoResposta.trim(),
      tipo: "analise_rapida",
      timestamp: new Date().toISOString()
    };
  }

  processarRespostaCompetencias(respostaGemini) {
    try {
      const textoResposta = respostaGemini.candidates[0].content.parts[0].text;
      const jsonMatch = textoResposta.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) throw new Error('Resposta em formato inválido');
      
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      throw new Error(`Falha ao processar análise por competências: ${error.message}`);
    }
  }

  validarEstruturaCorrecao(correcao) {
    const required = ['pontuacao', 'feedback', 'sugestoes'];
    const missing = required.filter(field => !correcao[field]);
    
    if (missing.length > 0) {
      throw new Error(`Estrutura de correção incompleta. Faltando: ${missing.join(', ')}`);
    }

    // Valida notas
    const notas = correcao.pontuacao;
    if (notas.total < 0 || notas.total > 1000) {
      throw new Error('Nota total fora do intervalo válido (0-1000)');
    }
  }

  calcularTotal(correcao) {
    const competencias = [1, 2, 3, 4, 5];
    return competencias.reduce((total, comp) => {
      const nota = correcao[`competencia${comp}`]?.nota || correcao.pontuacao?.[`competencia${comp}`] || 0;
      return total + Math.max(0, Math.min(200, nota));
    }, 0);
  }

  tratarErroGemini(error) {
    if (error.response) {
      const status = error.response.status;
      const errorMsg = error.response.data?.error?.message || 'Erro desconhecido';

      switch (status) {
        case 400:
          return `Requisição inválida: ${errorMsg}`;
        case 401:
          return `API key inválida ou expirada: ${errorMsg}`;
        case 403:
          return `Acesso negado: ${errorMsg}`;
        case 429:
          return `Limite de requisições excedido: ${errorMsg}`;
        case 500:
          return `Erro interno do servidor Gemini: ${errorMsg}`;
        case 503:
          return `Serviço Gemini indisponível: ${errorMsg}`;
        default:
          return `Erro HTTP ${status}: ${errorMsg}`;
      }
    }

    if (error.code === 'ECONNABORTED') {
      return 'Timeout: A requisição para o Gemini demorou muito';
    }

    if (error.code === 'ENOTFOUND') {
      return 'Erro de conexão: Não foi possível alcançar o servidor Gemini';
    }

    return `Erro de conexão: ${error.message}`;
  }

  gerarAnaliseRapidaFallback(redacao) {
    return {
      comentario: "Sistema de análise rápida temporariamente indisponível. Use a correção completa para feedback detalhado.",
      tipo: "fallback",
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = new GeminiService();