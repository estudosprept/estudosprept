const express = require('express');
const router = express.Router();
const correcaoController = require('../controllers/correcaoController');
const Validators = require('../utils/validators');

// Middleware de logging para rotas de API
router.use((req, res, next) => {
  console.log(`📝 [API] ${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// Rota principal de correção detalhada
router.post('/corrigir', 
  Validators.middlewareValidacaoCorrecao,
  correcaoController.corrigirRedacao
);

// Rota de análise rápida (feedback instantâneo)
router.post('/analise-rapida',
  Validators.middlewareValidacaoAnaliseRapida,
  correcaoController.analiseRapida
);

// Rota para análise por competências específicas
router.post('/analise-competencia',
  Validators.middlewareValidacaoCorrecao,
  correcaoController.analisePorCompetencia
);

// Rota de simulação de nota (cálculo rápido)
router.post('/simulacao-nota',
  (req, res, next) => {
    // Validação simplificada para simulação
    if (!req.body.redacao) {
      return res.status(400).json({
        sucesso: false,
        error: 'Redação é obrigatória para simulação'
      });
    }
    next();
  },
  correcaoController.simulacaoNota
);

// Rota para obter critérios de correção
router.get('/criterios', (req, res) => {
  res.json({
    competencias: {
      competencia1: {
        nome: "Domínio da norma culta",
        descricao: "Avalia o uso da gramática, ortografia e pontuação",
        peso: 2.0,
        criterios: [
          "Pontuação adequada",
          "Ortografia correta",
          "Concordância verbal e nominal",
          "Regência verbal e nominal",
          "Uso adequado dos porquês",
          "Colocação pronominal",
          "Flexão verbal e nominal"
        ],
        exemplos: {
          excelente: "Domínio completo da norma padrão, com poucos ou nenhum desvio",
          bom: "Bom domínio com desvios esporádicos que não comprometem a compreensão",
          regular: "Domínio regular com desvios frequentes que dificultam a compreensão",
          insuficiente: "Domínio precário com desvios graves que comprometem a compreensão"
        }
      },
      competencia2: {
        nome: "Compreensão do tema",
        descricao: "Avalia a abordagem do tema proposto e o desenvolvimento do texto",
        peso: 2.0,
        criterios: [
          "Desenvolvimento do tema dentro dos limites do assunto",
          "Não fuga ao tema nem tangenciamento",
          "Respeito à estrutura dissertativo-argumentativa",
          "Tese bem definida na introdução",
          "Abordagem completa do tema"
        ],
        niveis: {
          fuga: "Redação que ignora completamente o tema proposto",
          tangenciamento: "Redação que aborda tema relacionado, mas não o específico",
          adequado: "Redação que desenvolve o tema proposto adequadamente"
        }
      },
      competencia3: {
        nome: "Seleção e organização das informações",
        descricao: "Avalia a capacidade de argumentação e organização das ideias",
        peso: 2.0,
        criterios: [
          "Seleção de informações pertinentes ao tema",
          "Organização lógica das ideias",
          "Argumentação consistente e bem fundamentada",
          "Progressão textual adequada",
          "Repertório sociocultural produtivo"
        ],
        elementos: {
          tese: "Posicionamento claro sobre o tema",
          argumentos: "Ideias que sustentam a tese",
          exemplos: "Casos concretos que ilustram os argumentos",
          dados: "Informações estatísticas ou factuais"
        }
      },
      competencia4: {
        nome: "Domínio dos mecanismos linguísticos",
        descricao: "Avalia a coesão textual e articulação das partes do texto",
        peso: 2.0,
        criterios: [
          "Uso adequado de conectivos",
          "Referenciação correta",
          "Paralelismo sintático e semântico",
          "Organização em parágrafos bem estruturados",
          "Articulação entre as partes do texto"
        ],
        conectivos: {
          adição: "além disso, outrossim, ademais",
          conclusão: "portanto, assim, logo, pois",
          oposição: "entretanto, contudo, todavia, no entanto",
          explicação: "pois, porque, já que, uma vez que"
        }
      },
      competencia5: {
        nome: "Proposta de intervenção",
        descricao: "Avalia a solução proposta para o problema discutido",
        peso: 2.0,
        criterios: [
          "Respeito aos direitos humanos",
          "Detalhamento da proposta",
          "Agentes envolvidos explicitados",
          "Ações específicas e viáveis",
          "Meios para realização da proposta"
        ],
        elementos: {
          agente: "Quem vai executar a proposta (governo, sociedade, escolas, etc.)",
          ação: "O que será feito (criar, implementar, promover, etc.)",
          meio: "Como será feito (através de leis, campanhas, projetos, etc.)",
          detalhamento: "Especificidade da proposta",
          viabilidade: "Possibilidade real de execução"
        }
      }
    },
    faixasNota: {
      excelente: {
        range: "160-200 pontos",
        descricao: "Domínio excelente dos critérios avaliados"
      },
      bom: {
        range: "120-159 pontos",
        descricao: "Bom domínio com pequenas falhas"
      },
      regular: {
        range: "80-119 pontos",
        descricao: "Domínio regular com falhas significativas"
      },
      insuficiente: {
        range: "0-79 pontos",
        descricao: "Domínio insuficiente dos critérios"
      }
    },
    pesoCompetencias: "Cada competência vale 200 pontos, totalizando 1000 pontos",
    estruturaRecomendada: {
      introducao: "1 parágrafo - Apresentação do tema e tese",
      desenvolvimento: "2-3 parágrafos - Argumentação e fundamentação",
      conclusao: "1 parágrafo - Retomada da tese e proposta de intervenção"
    }
  });
});

// Rota de saúde da API
router.get('/status', (req, res) => {
  const usoMemoria = process.memoryUsage();
  const usoCPU = process.cpuUsage();
  
  res.json({ 
    status: 'operacional',
    versao: '1.0.0',
    timestamp: new Date().toISOString(),
    ambiente: process.env.NODE_ENV || 'development',
    uptime: `${Math.floor(process.uptime())} segundos`,
    memoria: {
      used: `${Math.round(usoMemoria.heapUsed / 1024 / 1024)} MB`,
      total: `${Math.round(usoMemoria.heapTotal / 1024 / 1024)} MB`,
      rss: `${Math.round(usoMemoria.rss / 1024 / 1024)} MB`
    },
    performance: {
      arquitetura: process.arch,
      plataforma: process.platform,
      versao_node: process.version
    },
    endpoints: {
      ativos: 6,
      ultimaAtualizacao: new Date().toISOString()
    }
  });
});

// Rota de documentação da API
router.get('/docs', (req, res) => {
  res.json({
    nome: "EstudosPrePT API - Correção de Redações",
    versao: "1.0.0",
    descricao: "API para correção automática de redações usando IA Gemini do Google",
    documentacao: "https://github.com/estudosprept/estudosprept",
    endpoints: {
      correcao: {
        metodo: "POST",
        path: "/api/corrigir",
        descricao: "Correção detalhada com análise completa por competências",
        body: {
          redacao: "string (obrigatório) - Texto da redação (100-10.000 caracteres)",
          tema: "string (opcional) - Tema da redação para contextualização",
          apiKey: "string (obrigatório) - Chave da API Google AI Studio",
          modelo: "string (opcional) - Modelo Gemini (padrão: gemini-1.5-flash)",
          configs: "object (opcional) - Configurações do modelo"
        },
        resposta: {
          sucesso: "boolean - Indicador de sucesso",
          pontuacao: "object - Notas por competência (0-1000 total)",
          feedback: "object - Comentários detalhados por competência",
          sugestoes: "object - Pontos fortes e áreas de melhoria",
          analiseTecnica: "object - Análise estrutural automática",
          metadata: "object - Metadados da correção"
        }
      },
      analiseRapida: {
        metodo: "POST", 
        path: "/api/analise-rapida",
        descricao: "Feedback rápido e objetivo sobre a redação",
        body: {
          redacao: "string (obrigatório) - Texto da redação",
          apiKey: "string (obrigatório) - Chave da API Google AI Studio"
        },
        resposta: {
          sucesso: "boolean - Indicador de sucesso",
          estrutura: "string - Avaliação da estrutura",
          qtdParagrafos: "number - Quantidade de parágrafos",
          qtdPalavras: "number - Quantidade de palavras",
          alertas: "array - Possíveis problemas identificados",
          feedbackRapido: "object - Análise rápida da IA"
        }
      },
      analiseCompetencia: {
        metodo: "POST",
        path: "/api/analise-competencia", 
        descricao: "Análise específica por competências selecionadas",
        body: {
          redacao: "string (obrigatório) - Texto da redação",
          apiKey: "string (obrigatório) - Chave da API",
          competencias: "array (opcional) - Competências a analisar [1,2,3,4,5]"
        }
      },
      simulacaoNota: {
        metodo: "POST",
        path: "/api/simulacao-nota",
        descricao: "Cálculo rápido de nota baseado em análise técnica",
        body: {
          redacao: "string (obrigatório) - Texto da redação",
          tema: "string (opcional) - Tema para contextualização"
        }
      },
      criterios: {
        metodo: "GET",
        path: "/api/criterios", 
        descricao: "Retorna os critérios de correção utilizados no ENEM"
      },
      status: {
        metodo: "GET",
        path: "/api/status",
        descricao: "Status de saúde e métricas da API"
      }
    },
    exemplos: {
      requisicaoCorrecao: {
        redacao: "A sociedade contemporânea enfrenta desafios complexos...",
        tema: "Desafios da sociedade contemporânea",
        apiKey: "AIzaSyB...",
        modelo: "gemini-1.5-flash",
        configs: {
          temperatura: 0.2,
          maxTokens: 2000
        }
      },
      respostaCorrecao: {
        sucesso: true,
        pontuacao: {
          total: 820,
          competencia1: 180,
          competencia2: 160,
          competencia3: 170,
          competencia4: 160,
          competencia5: 150
        },
        feedback: {
          competencia1: ["Bom domínio da norma culta", "Poucos desvios gramaticais"],
          competencia2: ["Tema abordado adequadamente", "Tese bem definida"],
          competencia3: ["Argumentação consistente", "Bom repertório sociocultural"],
          competencia4: ["Coesão adequada", "Uso correto de conectivos"],
          competencia5: ["Proposta detalhada", "Agentes bem definidos"]
        },
        sugestoes: {
          pontosFortes: ["Argumentação sólida", "Estrutura adequada"],
          areasMelhoria: ["Ampliar repertório", "Detalhar mais a proposta"],
          comentarioGeral: "Redação bem elaborada com boa fundamentação."
        },
        analiseTecnica: {
          qtdParagrafos: 4,
          qtdPalavras: 350,
          estrutura: "ADEQUADA",
          coesao: "8.2/10"
        },
        metadata: {
          timestamp: "2024-01-15T10:30:00.000Z",
          tempoProcessamento: "2.1s",
          modeloUtilizado: "gemini-1.5-flash"
        }
      }
    },
    autenticacao: {
      tipo: "API Key do Google AI Studio",
      obtencao: "https://aistudio.google.com/",
      uso: "Incluir no campo 'apiKey' do corpo da requisição"
    },
    limites: {
      tamanhoRedacao: "100-10.000 caracteres",
      rateLimit: "10 requisições por minuto por IP",
      timeout: "30 segundos por requisição"
    }
  });
});

// Rota 404 para endpoints de API não encontrados
router.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint da API não encontrado',
    path: req.originalUrl,
    metodo: req.method,
    timestamp: new Date().toISOString(),
    sugestao: 'Consulte /api/docs para ver os endpoints disponíveis',
    endpointsDisponiveis: [
      'POST /api/corrigir',
      'POST /api/analise-rapida', 
      'POST /api/analise-competencia',
      'POST /api/simulacao-nota',
      'GET /api/criterios',
      'GET /api/status',
      'GET /api/docs'
    ]
  });
});

module.exports = router;