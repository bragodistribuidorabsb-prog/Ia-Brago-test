
import { GoogleGenAI, Type } from "@google/genai";
import { BRAGO_SYSTEM_INSTRUCTION, BRAGO_LOGO_URL, BRAGO_HYGIENE_PLAN_INSTRUCTION } from '../constants';
import { SalesEngineerTool } from "../types";
import type { Client, Product, Segment, DetailedSegment, OperationSize, MarketingSegment, MarketingChannel, MarketingTone, CrossSellStrategy, CatalogFocus, CatalogObjection, ProductLine } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = "gemini-2.5-flash";

const generateContentWithBragoContext = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
            systemInstruction: BRAGO_SYSTEM_INSTRUCTION,
            temperature: 0.4, // Temperature slightly lower for more formal/technical output
        }
    });
    return response.text || "Erro ao gerar resposta.";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Ocorreu um erro ao contatar a IA. Por favor, tente novamente.";
  }
};

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
};

export const getVisualStrategySuggestion = async (
    image: File,
    context: string,
    category: Segment,
    products: Product[]
): Promise<string> => {
    const base64Image = await fileToBase64(image);

    // Filter products by category to keep context relevant and optimize token usage.
    const relevantProducts = products.filter(p => {
        if (category === 'Hotelaria & Hospitalidade') {
             return p.segment === 'Limpeza Profissional' || p.segment === 'Panificação & Confeitaria' || p.segment === 'Hotelaria & Hospitalidade';
        }
        return p.segment === category || category === 'Limpeza Profissional';
    });
    
    // Simplificando o contexto para caber no token limit e focar em JSON
    const productContext = relevantProducts.map(p => ({
        sku: p.sku,
        name: p.name,
        desc: p.description ? p.description.substring(0, 200) : ""
    }));

    const imagePart = {
        inlineData: {
          mimeType: image.type,
          data: base64Image,
        },
      };

    const textPart = {
        text: `[CMD_MODULO_1_VISUAL_CATALOG]
ATENÇÃO: Use EXCLUSIVAMENTE a "BASE DE DADOS BRAGO" fornecida abaixo.
        
Contexto do Cliente: ${context}
Categoria Foco: ${category}

BASE DE DADOS (JSON Simplificado):
${JSON.stringify(productContext)}

TAREFA:
1. Atue como Auditor Técnico da Brago.
2. Analise visualmente a imagem enviada. Identifique problemas de limpeza, organização, falta de equipamentos ou oportunidades de melhoria.
3. Selecione produtos da base que RESOLVAM esses problemas.
4. Gere a resposta ESTRITAMENTE em formato JSON para criar um catálogo visual.

ESTRUTURA DO JSON OBRIGATÓRIA:
{
  "titulo_catalogo": "Diagnóstico Visual & Soluções",
  "foco": "Resumo do que foi identificado na imagem (ex: 'Melhoria em Higiene de Pisos' ou 'Padronização de Utensílios')",
  "categorias": [
    {
      "nome_categoria": "Nome da Área/Problema (ex: Área de Manipulação)",
      "produtos": [
        {
          "sku": "SKU exato da base",
          "nome": "Nome do produto",
          "argumento": "Curto e direto (max 15 palavras). Ex: 'Remove a gordura carbonizada vista na chapa'."
        }
      ]
    }
  ]
}

REGRAS:
- Selecione entre 4 a 8 produtos que façam sentido visualmente.
- O campo 'argumento' deve conectar o produto ao problema visual da foto.
- NÃO ADICIONE NENHUM TEXTO ANTES OU DEPOIS DO JSON.
`,
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [imagePart, textPart] },
            config: {
                systemInstruction: BRAGO_SYSTEM_INSTRUCTION,
                temperature: 0.4,
                responseMimeType: "application/json",
            }
        });
        
        let text = response.text || "{}";
        // Clean markdown if present (Common source of JSON errors)
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return text;

    } catch (error) {
        console.error("Error calling Gemini API for visual strategy:", error);
        return JSON.stringify({ error: "Ocorreu um erro ao contatar a IA. Tente novamente." });
    }
};

export const getSegmentInsights = async (segment: Segment, clients: Client[], products: Product[]): Promise<string> => {
    const prompt = `
    Analisar o segmento de "${segment}".
    Clientes: ${JSON.stringify(clients.filter(c => c.segment === segment), null, 2)}
    Produtos: ${JSON.stringify(products.filter(p => p.segment === segment).slice(0, 50), null, 2)}
    
    Gere insights acionáveis.
    REGRA: Apresente os Top Produtos em formato de Tabela Markdown.
    | SKU | Produto | Motivo da Indicação |
    |---|---|---|
    `;
    return generateContentWithBragoContext(prompt);
};

export const getCrossSellSuggestion = async (client: Client, products: Product[]): Promise<string> => {
    const prompt = `
    Analisar cliente ${client.name} (${client.segment}).
    Histórico: ${JSON.stringify(client.purchaseHistory, null, 2)}
    
    Sugira Cross-Sell em formato de TABELA.
    | Produto Já Comprado | Sugestão de Complemento (SKU + Nome) | Argumento de Venda |
    |---|---|---|
    `;
    return generateContentWithBragoContext(prompt);
};

export const getReactivationScript = async (client: Client | null, products: Product[], clientData?: string): Promise<string> => {
    let clientContext = "";
    
    if (clientData) {
        clientContext = `DADOS DO CLIENTE (IMPORTADO VIA ARQUIVO):\n${clientData}`;
    } else if (client) {
        clientContext = `Cliente inativo (Cadastro): ${JSON.stringify(client, null, 2)}`;
    } else {
        return "Erro: Nenhum dado de cliente fornecido.";
    }

    const prompt = `
    [CMD_REACTIVATION_V3]
    ${clientContext}
    
    TAREFA:
    Analise o histórico de compras (se houver) ou o perfil do cliente acima.
    O cliente está inativo.
    
    Crie:
    1. Uma análise rápida do motivo provável da inatividade (baseado no que ele parou de comprar).
    2. Um SCRIPT DE WHATSAPP persuasivo e direto para o vendedor usar.
    3. Uma Tabela de "Oferta de Retorno" com produtos que façam sentido para o perfil dele.
    
    Tabela:
    | Opção | Produto (SKU) | Preço/Condição (Simbólico) |
    |---|---|---|
    | 1 | ... | ... |
    | 2 | ... | ... |
    `;
    return generateContentWithBragoContext(prompt);
};

export const getGapAnalysis = async (
    segment: DetailedSegment,
    size: OperationSize,
    currentProducts: string,
    products: Product[],
    clientData?: string // New parameter for file upload content
): Promise<string> => {
    const productContext = products.map(p => 
        `- SKU: ${p.sku} | Produto: ${p.name} | Seg: ${p.segment}`
    ).join('\n');

    let clientContext = `Produtos Atuais (Informado Manualmente): ${currentProducts || 'Nenhum informado.'}`;
    
    if (clientData) {
        clientContext += `\n\n📄 DADOS REAIS DA PLANILHA DO CLIENTE (Prioridade Máxima):\n${clientData}`;
    }

    const prompt = `
    [CMD_MODULO_2_V6_TABLES]
    Atue como Especialista de Produto da Brago (HFIU).
    
    PERFIL: ${segment} / Porte: ${size}
    ${clientContext}

    CATÁLOGO BRAGO:
    ${productContext}

    TAREFA:
    Analise os dados do cliente (especialmente a planilha, se houver) e compare com o Mix Ideal Brago.
    Identifique GAPS CRÍTICOS e apresente em formato de PLANILHA.

    FORMATO DE RESPOSTA:
    
    ## 📊 Análise de Gaps de Mix (Baseado nos dados enviados)
    
    | Categoria Ausente | Sugestão Principal (SKU + Nome) | Alternativa (SKU + Nome) | Impacto na Operação |
    | :--- | :--- | :--- | :--- |
    | (Ex: Higiene de Mãos) | [SKU] Sabonete Espuma | [SKU] Sabonete Líquido | Evita contaminação cruzada |
    | ... | ... | ... | ... |

    ## 💬 Script Rápido
    (Script curto para enviar junto com a tabela, citando que analisou a planilha dele).
    `;
    return generateContentWithBragoContext(prompt);
};

export const getMarketingCampaign = async (
    productFocus: string,
    targetSegment: MarketingSegment,
    channel: MarketingChannel,
    tone: MarketingTone,
    sellerName: string,
    sellerPhone: string
): Promise<string> => {
    const prompt = `
    [CMD_MODULO_3]
    Produto em Foco: ${productFocus}
    Segmento Alvo: ${targetSegment}
    Canal: ${channel}
    Tom de Voz: ${tone}
    Vendedor: ${sellerName}
    Contato: ${sellerPhone}
    Brago Logo URL: ${BRAGO_LOGO_URL}

    Gere a campanha.
    REGRA: Se o produto tiver apelo de segurança sanitária, cite isso no texto como diferencial.
    
    IMPORTANTE:
    No final, inclua sugestão de PROMPT DE IMAGEM em Inglês para IA geradora.
    Use estritamente este formato:
    \`[PROMPT EM INGLÊS: <prompt>]\`
    `;
    return generateContentWithBragoContext(prompt);
};

export const generateImageFromPrompt = async (
    prompt: string, 
    aspectRatio: string = "1:1",
    referenceImageBase64?: string,
    referenceImageMimeType: string = "image/jpeg"
): Promise<{ imageUrl: string | null; error: string | null; }> => {
    try {
        const parts: any[] = [{ text: prompt }];

        if (referenceImageBase64) {
            parts.push({
                inlineData: {
                    mimeType: referenceImageMimeType,
                    data: referenceImageBase64
                }
            });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: parts },
            config: {
                imageConfig: {
                    aspectRatio: aspectRatio,
                }
            }
        });
        
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
              const base64EncodeString: string = part.inlineData.data;
              const imageUrl = `data:${part.inlineData.mimeType};base64,${base64EncodeString}`;
              return { imageUrl, error: null };
            }
        }
        return { imageUrl: null, error: 'A IA não retornou uma imagem. Tente refinar o prompt.' };

    } catch (error) {
        console.error("Error generating image:", error);
        return { imageUrl: null, error: "Ocorreu um erro ao gerar a imagem. Verifique o console." };
    }
};

export const getCrossSellMatrix = async (
    anchorProduct: string,
    segment: DetailedSegment,
    size: OperationSize,
    strategy: CrossSellStrategy,
    products: Product[],
    clientData?: string // New parameter
): Promise<string> => {
    const productContext = products.map(p => 
        `- SKU: ${p.sku} | ${p.name}`
    ).join('\n');

    let extraContext = "";
    if (clientData) {
        extraContext = `\n📄 CONTEXTO ADICIONAL (Planilha do Cliente): O cliente já possui o seguinte histórico/inventário:\n${clientData}\nUse isso para evitar sugerir o que ele já tem, ou para complementar melhor.`;
    }

    const prompt = `
    [CMD_MODULO_4_V6_TABLES]
    Atue como Consultor Sênior da Brago (HFIU).
    
    CENÁRIO:
    - Produto Âncora: ${anchorProduct}
    - Segmento: ${segment}
    - Porte: ${size}
    - Estratégia: ${strategy}
    ${extraContext}
    
    BASE DE DADOS BRAGO:
    ${productContext}

    TAREFA:
    Gere a Matriz de Cross-Sell OBRIGATORIAMENTE COMO TABELA.

    ## 📊 Matriz de Recomendação Brago

    | Categoria | Opção | Produto (SKU + Nome) | Argumento & ANVISA |
    | :--- | :--- | :--- | :--- |
    | [Categoria] | 1️⃣ Opção 1 | [SKU] [Nome] | [Argumento + ⚠️ Regra se houver] |
    | | 2️⃣ Opção 2 | [SKU] [Nome] | [Argumento] |
    | | 3️⃣ Opção 3 | [SKU] [Nome] | [Argumento] |
    
    ## 💬 Script de Abordagem
    > (Script curto).
    `;
    return generateContentWithBragoContext(prompt);
};

export const getFieldIntelligence = async (
    tool: SalesEngineerTool, 
    payload: any,
    products: Product[]
): Promise<string> => {
    const productContext = products.map(p => 
        `- SKU: ${p.sku} | ${p.name} | ${p.description || ''} | Img: ${p.image || 'N/A'}`
    ).join('\n');

    let prompt = `[CMD_MODULO_5]\nFerramenta: ${tool}\n`;
    
    prompt += `
    REGRAS DE OURO:
    1. Use EXCLUSIVAMENTE a "BASE DE DADOS BRAGO".
    2. Cite SEMPRE Nome e SKU.
    3. **ANVISA:** Se a pergunta/cenário envolver risco sanitário ou área regulada, você **DEVE** citar a RDC/Norma aplicável e usar o ícone ⚠️.
    
    BASE DE DADOS BRAGO:
    ${productContext}
    
    -----------------------------------
    `;

    if (tool === SalesEngineerTool.Visual && payload.image) {
        const base64Image = await fileToBase64(payload.image);
        const imagePart = { inlineData: { mimeType: payload.image.type, data: base64Image } };
        
        // MODIFIED PROMPT FOR JSON STRUCTURED OUTPUT IN VISUAL TOOL
        const visualPrompt = `
        ${prompt}
        Contexto da Imagem: ${payload.context}
        
        ATUE COMO AUDITOR TÉCNICO DE CAMPO.
        Analise a imagem enviada (Cenário do Cliente) e identifique problemas, riscos ou oportunidades de melhoria.
        
        GERE A RESPOSTA ESTRITAMENTE EM JSON SEGUINDO ESTA ESTRUTURA:
        {
            "titulo_relatorio": "Auditoria Técnica de Campo",
            "diagnostico_tecnico": "Texto detalhado descrevendo o que foi observado na imagem, focando em problemas de higiene, processos ou oportunidades de venda.",
            "solucoes_recomendadas": [
                {
                    "sku": "SKU do produto (Deve existir na base)",
                    "nome": "Nome do Produto",
                    "argumento_tecnico": "Explicação curta e técnica de por que este produto resolve o problema da imagem."
                }
            ],
            "script_abordagem": "Uma frase curta para o vendedor falar com o cliente sobre este problema."
        }
        
        Selecione de 3 a 5 produtos mais críticos para o cenário.
        `;

        const textPart = { text: visualPrompt };
        
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: { parts: [imagePart, textPart] },
                config: {
                    systemInstruction: BRAGO_SYSTEM_INSTRUCTION,
                    temperature: 0.3,
                    responseMimeType: "application/json" // Force JSON
                }
            });
            return response.text || "";
        } catch (error) {
            console.error("Error calling Gemini API:", error);
            return JSON.stringify({ error: "Ocorreu um erro ao contatar a IA." });
        }
    } else if (tool === SalesEngineerTool.Consultant) {
        // --- NEW: CONSULTANT TOOL RETURNS JSON ---
        const consultantPrompt = `
        ${prompt}
        PERGUNTA DO VENDEDOR: ${payload.question}
        
        ATUE COMO ENGENHEIRO TÉCNICO SÊNIOR DA BRAGO.
        Responda a dúvida técnica com autoridade, citando normas (ANVISA, RDC, NR) quando aplicável.
        
        GERE A RESPOSTA ESTRITAMENTE EM JSON SEGUINDO ESTA ESTRUTURA:
        {
            "titulo_parecer": "Título técnico resumindo o assunto (ex: 'Parecer Técnico sobre Diluição')",
            "resposta_tecnica": "Texto completo da resposta. Use Markdown para negrito e listas.",
            "produtos_citados": [
                {
                    "sku": "SKU do produto sugerido (Deve existir na base)",
                    "nome": "Nome do Produto",
                    "uso_recomendado": "Breve nota de como usar neste contexto específico"
                }
            ],
            "nivel_risco": "Baixo" | "Médio" | "Alto" (Se envolver química perigosa ou risco sanitário)
        }
        
        Se nenhum produto específico for necessário, deixe o array "produtos_citados" vazio.
        `;

        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: consultantPrompt,
                config: {
                    systemInstruction: BRAGO_SYSTEM_INSTRUCTION,
                    temperature: 0.3,
                    responseMimeType: "application/json"
                }
            });
            return response.text || "{}";
        } catch (error) {
            console.error("Error calling Gemini API for Consultant:", error);
            return JSON.stringify({ error: "Ocorreu um erro técnico." });
        }

    } else if (tool === SalesEngineerTool.Healthcare) {
        // ... (Healthcare Prompt logic stays same) ...
        const healthcarePrompt = `
        [SYSTEM: GERE UM LAUDO TÉCNICO DE HOMOLOGAÇÃO & PROTOCOLO INTEGRADO - PADRÃO CCIH]
        Atue como Especialista Sênior em Controle de Infecção Hospitalar (CCIH) e Consultor de Vendas Técnicas da Brago.
        
        INPUT DADOS CLIENTE:
        - Instituição: ${payload.clinicName}
        - Foco Principal: ${payload.productName} (Pode ser um produto específico ou um protocolo ex: "Limpeza Terminal")
        - Áreas de Interesse (Input): ${payload.applicationFocus.join(', ')}
        - Requisitos Críticos: ${payload.requirements.join(', ')}

        BASE DE DADOS TÉCNICA BRAGO:
        ${productContext}

        TAREFA ESTRATÉGICA (AUMENTO DE MIX POR SETOR):
        Você deve gerar um **PROTOCOL DE SEGURANÇA SECCIONADO**.
        Em vez de uma única tabela gigante, você deve criar seções separadas para cada **Área da Clínica** relevante (com base nos Inputs e no padrão hospitalar).

        ESTRUTURA DE RESPOSTA OBRIGATÓRIA (JSON):
        
        GERE A RESPOSTA ESTRITAMENTE EM JSON SEGUINDO ESTA ESTRUTURA:
        {
            "titulo_laudo": "Laudo Técnico de Homologação Integrada",
            "analise_foco": {
                "objeto": "Nome do produto ou processo analisado",
                "principio_ativo": "Princípio ativo principal (ex: Biguanida, Quaternário)",
                "parecer_eficacia": "Texto curto descrevendo a eficácia microbiológica e conformidade."
            },
            "protocolos_setor": [
                {
                    "nome_setor": "Nome do Setor (ex: Áreas Críticas / UTI)",
                    "produtos": [
                        {
                            "categoria": "Categoria (ex: Superfícies, Mãos)",
                            "sku": "SKU do produto da base",
                            "nome": "Nome do Produto",
                            "justificativa": "Justificativa técnica e citação de norma (RDC) se houver."
                        }
                    ]
                }
            ],
            "conformidade_regulatoria": [
                "Item de conformidade 1 (ex: Atende RDC 50)",
                "Item de conformidade 2 (ex: Produto registrado na Anvisa)"
            ],
            "conclusao": "Texto final de conclusão recomendando a homologação."
        }
        `;
        
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: healthcarePrompt,
                config: {
                    systemInstruction: BRAGO_SYSTEM_INSTRUCTION,
                    temperature: 0.3,
                    responseMimeType: "application/json"
                }
            });
            return response.text || "{}";
        } catch (error) {
            console.error("Error calling Gemini API for Healthcare:", error);
            return JSON.stringify({ error: "Ocorreu um erro técnico na geração do laudo." });
        }
    } else {
        prompt += `Payload da Solicitação: ${JSON.stringify(payload, null, 2)}`;
        return generateContentWithBragoContext(prompt);
    }
};

export const getCatalogGenerator = async (
    segment: string,
    focus: CatalogFocus,
    selectedTypes: string[],
    count: number,
    availableProducts: Product[]
): Promise<string> => {
    // Optimization: Do NOT send the image URL or other heavy fields to the LLM to save tokens and avoid payload size limits.
    // Optimization: Filter availableProducts implicitly by passing a cleaner context.
    const productContext = availableProducts.map(p => ({
        sku: p.sku,
        name: p.name,
        // INCREASED LIMIT: Allow more text so the argument isn't cut off.
        description: p.description ? p.description.substring(0, 800) : "",
    }));

    // Safety: Limit the requested count to what is available to avoid hallucinations
    const safeCount = Math.min(count, productContext.length);

    const prompt = `
    [CMD_MODULO_6]
    Atue como Especialista.
    
    CONTEXTO: ${segment} / ${focus}
    TIPOS PRIORITÁRIOS: ${selectedTypes.join(', ')}
    QTD SOLICITADA: ${safeCount}

    CATÁLOGO DISPONÍVEL (Subset):
    ${JSON.stringify(productContext)}

    TAREFA:
    Gere JSON do catálogo.
    REGRAS: 
    1. Selecione os produtos mais aderentes ao contexto. 
    2. Se o produto for de limpeza/higiene/food service, mencione conformidade com ANVISA ou segurança alimentar nos argumentos.
    3. NÃO USE EMOJIS em nenhum campo de texto (título, nome, argumento). Mantenha um tom profissional e sóbrio.
    4. **CRÍTICO:** O campo "argumento" DEVE SER MUITO CURTO e RESUMIDO (Máximo 20 palavras ou ~130 caracteres). Foque apenas no benefício principal ou na dor que ele resolve. Deve caber em 4 linhas pequenas.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: BRAGO_SYSTEM_INSTRUCTION,
                temperature: 0.4,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        titulo_catalogo: { type: Type.STRING },
                        foco: { type: Type.STRING },
                        categorias: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    nome_categoria: { type: Type.STRING },
                                    produtos: {
                                        type: Type.ARRAY,
                                        items: {
                                            type: Type.OBJECT,
                                            properties: {
                                                sku: { type: Type.STRING },
                                                nome: { type: Type.STRING },
                                                argumento: { type: Type.STRING }
                                            },
                                            required: ["sku", "nome", "argumento"]
                                        }
                                    }
                                },
                                required: ["nome_categoria", "produtos"]
                            }
                        }
                    },
                    required: ["titulo_catalogo", "foco", "categorias"]
                }
            }
        });
        
        let text = response.text || "{}";
        
        // Sanitization: Remove Markdown code blocks if present (Gemini sometimes wraps JSON in ```json ... ```)
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        return text;
    } catch (error) {
        console.error("Error generating catalog:", error);
        throw error;
    }
};

export const getHygienePlan = async (segment: string, products: Product[], specificMix?: string): Promise<string> => {
    // IMPORTANT: Include full Description, Usage AND IMAGE URL to allow correct image linking
    // If no image is provided in the product object (e.g. from CSV upload), we construct a default assumption URL
    // so the LLM has something to work with. The onError fallback in HTML will handle extensions.
    const productContext = products.map(p => {
        const defaultImage = `https://storage.googleapis.com/brago-produtos-v1/produtos/${p.sku}.jpg`;
        return `- SKU: ${p.sku} | Produto: ${p.name} | Segmento: ${p.segment} | Desc: ${p.description || ''} | Uso: ${p.usage || 'N/A'} | ImgURL: ${p.image && p.image.length > 5 ? p.image : defaultImage}`;
    }).join('\n');

    let prompt = `
    DADOS: ${segment}
    DATA: ${new Date().toLocaleDateString('pt-BR')}
    
    BASE DE CONHECIMENTO TÉCNICO (BRAGO):
    ${productContext}
    `;

    if (specificMix) {
        prompt += `
        
        🚨 RESTRIÇÃO DE ESTOQUE (MIX CLIENTE):
        O usuário forneceu a seguinte lista de produtos que o cliente JÁ POSSUI/COMPRA:
        "${specificMix}"

        INSTRUÇÃO PRIORITÁRIA:
        1. Ao gerar o POP, você DEVE PRIORIZAR os produtos listados acima.
        2. Tente encaixá-los nas etapas de limpeza.
        3. Se (e somente se) o cliente não tiver um produto CRÍTICO exigido pela ANVISA para este segmento (ex: falta desinfetante hospitalar em hospital), você deve sugerir um novo da base de conhecimento e marcar com "SUGESTÃO DE COMPRA".
        `;
    }

    prompt += `
    INSTRUÇÃO FINAL:
    Gere POP. Siga a System Instruction. 
    ENFASE: Cite regras da ANVISA em cada etapa crítica.
    
    OBSERVAÇÃO CRÍTICA:
    A saída DEVE conter uma Tabela Markdown formatada corretamente para CADA SETOR.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: BRAGO_HYGIENE_PLAN_INSTRUCTION,
                temperature: 0.3,
            }
        });
        return response.text || "Erro ao gerar o plano de higiene.";
    } catch (error) {
        console.error("Error generating hygiene plan:", error);
        return "Ocorreu um erro ao gerar o plano. Verifique a conexão.";
    }
};
