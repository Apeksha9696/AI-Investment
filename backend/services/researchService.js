import { StateGraph, Annotation, START, END } from "@langchain/langgraph";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { financeService } from "./financeService.js";
import { getEnvKey } from "./externalApiService.js";
import logger from "../utils/logger.js";

// ==========================================
// TIMEOUT WRAPPER FOR GEMINI CALLS (CRITICAL FIX #1)
// ==========================================
/**
 * Invoke model with hard timeout protection (15 seconds).
 * This prevents hung requests from stalling the entire research pipeline.
 * Mirrors the timeout pattern already used in externalApiService.requestJson().
 */
const GEMINI_TIMEOUT_MS = 15000; // 15 seconds

export async function invokeModelWithTimeout(model, prompt, timeoutMs = GEMINI_TIMEOUT_MS) {
  // Try LangChain wrapper first
  if (model) {
    try {
      const invokePromise = model.invoke(prompt);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`Gemini timeout after ${timeoutMs}ms`)), timeoutMs)
      );
      const response = await Promise.race([invokePromise, timeoutPromise]);
      return response;
    } catch (error) {
      logger.warn(`[Gemini/LangChain] failed: ${error.message}. Trying native SDK...`);
    }
  }

  // Fall back to native @google/generative-ai SDK
  const nativeText = await invokeNativeGemini(prompt);
  if (nativeText) {
    return { content: nativeText };
  }

  throw new Error("Both LangChain and native Gemini SDK failed");
}

// ==========================================
// DATA SUMMARIZATION HELPERS (CRITICAL FIX #3)
// ==========================================
/**
 * Create a lean profile summary to reduce input tokens in prompts.
 * Instead of stringifying the entire profile object (which can be large),
 * extract only the most relevant fields for AI analysis.
 */
function summarizeProfile(profile) {
  if (!profile || typeof profile !== 'object') return {};
  return {
    companyName: profile.companyName,
    sector: profile.sector,
    industry: profile.industry,
    beta: profile.beta,
    profitMargin: profile.profitMargin,
    debtToEquity: profile.debtToEquity,
    revenueGrowth: profile.revenueGrowth,
    totalCash: profile.totalCash,
    totalDebt: profile.totalDebt,
  };
}

/**
 * Create a lean financials summary for AI prompts.
 * Includes only key metrics instead of full 3-year history.
 */
function summarizeFinancials(financials) {
  if (!financials || typeof financials !== 'object') return {};
  const latest = financials.annualData?.[0] || {};
  return {
    latestRevenue: latest.totalRevenue,
    latestNetIncome: latest.netIncome,
    latestOperatingCashFlow: latest.operatingCashFlow,
    pe: financials.quote?.pe,
    dividendYield: financials.quote?.dividendYield,
    marketCap: financials.quote?.marketCap,
  };
}

/**
 * Trim news articles to headline + publisher only.
 */
function summarizeNews(news) {
  if (!Array.isArray(news)) return [];
  return news.slice(0, 5).map(n => ({ // Take only top 5
    title: n.title,
    publisher: n.publisher,
  }));
}

// 1. Define the Global LangGraph State
export const ResearchState = Annotation.Root({
  symbol: Annotation({
    reducer: (x, y) => y ?? x,
    default: () => "",
  }),
  companyName: Annotation({
    reducer: (x, y) => y ?? x,
    default: () => "",
  }),
  profile: Annotation({
    reducer: (x, y) => y ?? x,
    default: () => ({}),
  }),
  financials: Annotation({
    reducer: (x, y) => y ?? x,
    default: () => ({}),
  }),
  news: Annotation({
    reducer: (x, y) => y ?? x,
    default: () => [],
  }),
  sentiment: Annotation({
    reducer: (x, y) => y ?? x,
    default: () => "",
  }),
  risks: Annotation({
    reducer: (x, y) => y ?? x,
    default: () => [],
  }),
  opportunities: Annotation({
    reducer: (x, y) => y ?? x,
    default: () => [],
  }),
  investmentScore: Annotation({
    reducer: (x, y) => y ?? x,
    default: () => 0,
  }),
  recommendation: Annotation({
    reducer: (x, y) => y ?? x,
    default: () => "",
  }),
  summary: Annotation({
    reducer: (x, y) => y ?? x,
    default: () => "",
  }),
  logs: Annotation({
    reducer: (x, y) => [...x, ...y],
    default: () => [],
  }),
});

// Helper to initialize Gemini model — tries LangChain wrapper first,
// falls back to the native @google/generative-ai SDK.
export const getModel = () => {
  const apiKey = getEnvKey("GEMINI_API_KEY");
  if (!apiKey) {
    logger.warn("GEMINI_API_KEY is not set. AI nodes will use rule-based fallbacks.");
    return null;
  }
  try {
    const model = new ChatGoogleGenerativeAI({
      apiKey,
      modelName: "gemini-2.5-flash",
      temperature: 0.2,
    });
    logger.info("[Gemini] Initialized via @langchain/google-genai (Google AI Studio)");
    return model;
  } catch (error) {
    logger.error(`[Gemini] LangChain init failed: ${error.message}`);
    return null;
  }
};

// Native Google AI Studio SDK invocation — used as a direct fallback
// when the LangChain wrapper fails or times out.
export const invokeNativeGemini = async (prompt) => {
  const apiKey = getEnvKey("GEMINI_API_KEY");
  if (!apiKey) return null;
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    logger.error(`[Gemini/Native] invocation failed: ${error.message}`);
    return null;
  }
};

// ==========================================
// NODE 1: Fetch Company Profile
// ==========================================
export async function fetchProfileNode(state) {
  const symbol = state.symbol;
  logger.info(`[LangGraph] Node 1 - fetchProfileNode: Fetching profile for "${symbol}"`);

  try {
    const details = await financeService.getCompanyDetails(symbol);
    const companyName = details.companyName || `${symbol} Corp`;

    return {
      companyName,
      profile: details,
      logs: [`[fetchProfileNode] Fetched company details for ${symbol} successfully.`],
    };
  } catch (error) {
    logger.error(`[LangGraph] Node 1 - fetchProfileNode error: ${error.message}`);
    return {
      profile: { error: "Failed to fetch company profile" },
      logs: [`[fetchProfileNode] Error fetching profile: ${error.message}`],
    };
  }
}

// ==========================================
// NODE 2: Fetch Financial Data
// ==========================================
export async function fetchFinancialsNode(state) {
  const symbol = state.symbol;
  logger.info(`[LangGraph] Node 2 - fetchFinancialsNode: Fetching financials for "${symbol}"`);

  try {
    const [financials, quote] = await Promise.all([
      financeService.getFinancials(symbol),
      financeService.getQuote(symbol),
    ]);

    return {
      financials: {
        ...financials,
        quote,
      },
      logs: [`[fetchFinancialsNode] Successfully retrieved multi-year financials and quote for ${symbol}.`],
    };
  } catch (error) {
    logger.error(`[LangGraph] Node 2 - fetchFinancialsNode error: ${error.message}`);
    return {
      financials: { error: "Failed to fetch financial data" },
      logs: [`[fetchFinancialsNode] Error fetching financials: ${error.message}`],
    };
  }
}

// ==========================================
// NODE 3: Fetch Latest News
// ==========================================
export async function fetchNewsNode(state) {
  const symbol = state.symbol;
  logger.info(`[LangGraph] Node 3 - fetchNewsNode: Fetching news for "${symbol}"`);

  try {
    const news = await financeService.getNews(symbol);
    return {
      news,
      logs: [`[fetchNewsNode] Successfully retrieved ${news.length} news articles for ${symbol}.`],
    };
  } catch (error) {
    logger.error(`[LangGraph] Node 3 - fetchNewsNode error: ${error.message}`);
    return {
      news: [],
      logs: [`[fetchNewsNode] Error fetching news: ${error.message}`],
    };
  }
}

// ==========================================
// NODE 4: Perform Sentiment Analysis
// ==========================================
export async function analyzeSentimentNode(state) {
  const { symbol, companyName, news } = state;
  logger.info(`[LangGraph] Node 4 - analyzeSentimentNode: Analyzing sentiment for "${symbol}"`);

  const model = getModel();
  if (model) {
    try {
      const newsContent = news.map(n => `- ${n.title} (Publisher: ${n.publisher})`).join("\n");
      const prompt = `Analyze the sentiment of the following news articles for ${companyName} (${symbol}).
Determine if the overall sentiment is "Bullish", "Bearish", or "Neutral".
Provide a concise, 1-2 sentence executive explanation of the rating.
Format the output exactly as:
Rating: [Bullish/Bearish/Neutral]
Explanation: [Your summary explanation]

News Articles:
${newsContent}`;

      const response = await invokeModelWithTimeout(model, prompt);
      const text = response.content;
      return {
        sentiment: text,
        logs: [`[analyzeSentimentNode] Successfully analyzed sentiment using Gemini AI.`],
      };
    } catch (e) {
      logger.error(`[LangGraph] Node 4 - Gemini AI sentiment analysis error: ${e.message}. Using fallback.`);
    }
  }

  // Rule-based high-fidelity fallback
  const keywords = news.map(n => n.title.toLowerCase()).join(" ");
  let sentimentType = "Neutral";
  let explanation = "Market narratives reflect balanced performance with general industry trends acting as a neutral anchor.";

  if (keywords.includes("strong") || keywords.includes("beat") || keywords.includes("growth") || keywords.includes("rise") || keywords.includes("breakout")) {
    sentimentType = "Bullish";
    explanation = "Strong quarterly earnings reports, rating upgrades, and expansion milestones indicate high buyer confidence and a bullish outlook.";
  } else if (keywords.includes("pressure") || keywords.includes("decline") || keywords.includes("fall") || keywords.includes("risk") || keywords.includes("struggle")) {
    sentimentType = "Bearish";
    explanation = "Cost inflation pressures, macro headwinds, and competitive margins tension contribute to a cautious, bearish sentiment profile.";
  }

  return {
    sentiment: `Rating: ${sentimentType}\nExplanation: ${explanation}`,
    logs: [`[analyzeSentimentNode] Analyzed news sentiment via expert rules-based analyzer (simulated fallback).`],
  };
}

// ==========================================
// NODE 5: Identify Risks
// ==========================================
export async function identifyRisksNode(state) {
  const { symbol, companyName, profile, financials, news } = state;
  logger.info(`[LangGraph] Node 5 - identifyRisksNode: Identifying risks for "${symbol}"`);

  const model = getModel();
  if (model) {
    try {
      // CRITICAL FIX #3: Trim bloated prompts to reduce token count and latency
      const profileSummary = summarizeProfile(profile);
      const financialsSummary = summarizeFinancials(financials);
      const newsSummary = summarizeNews(news);

      const prompt = `Based on the company profile, financials, and recent news for ${companyName} (${symbol}), identify the top 3 risk factors.
Format the output as a valid JSON array of objects, where each object has "title" and "description" fields:
[
  { "title": "Risk Title", "description": "Risk details..." }
]

Company Profile:
${JSON.stringify(profileSummary)}

Financials & Quote:
${JSON.stringify(financialsSummary)}

News Articles:
${JSON.stringify(newsSummary)}`;

      const response = await invokeModelWithTimeout(model, prompt);
      const text = response.content;

      try {
        // CRITICAL FIX #4: Improve JSON parsing robustness to handle markdown fences and truncation
        let cleanJsonStr = text;
        // Remove markdown code fences if present
        cleanJsonStr = cleanJsonStr.replace(/```json\s*/g, '').replace(/```\s*/g, '');
        // Extract JSON array
        const startIdx = cleanJsonStr.indexOf("[");
        const endIdx = cleanJsonStr.lastIndexOf("]");
        if (startIdx === -1 || endIdx === -1) {
          throw new Error("No valid JSON array found in response");
        }
        cleanJsonStr = cleanJsonStr.substring(startIdx, endIdx + 1);
        const risks = JSON.parse(cleanJsonStr);
        if (Array.isArray(risks)) {
          return {
            risks,
            logs: [`[identifyRisksNode] Successfully identified risk factors using Gemini AI.`],
          };
        }
      } catch (jsonErr) {
        logger.error(`[LangGraph] Node 5 - Failed to parse AI JSON response: ${jsonErr.message}`);
      }
    } catch (e) {
      logger.error(`[LangGraph] Node 5 - Gemini AI risk identification error: ${e.message}`);
    }
  }

  // Rule-based high-fidelity fallback logic
  const risks = [
    {
      title: "Market Volatility Sensitivity",
      description: `With a beta rating of ${profile.beta || 1.2}, ${companyName} is highly sensitive to macroeconomic shifts and broader equity market corrections.`
    }
  ];

  if (profile.debtToEquity && profile.debtToEquity > 80) {
    risks.push({
      title: "Leverage and Capital Cost Risk",
      description: `With a debt-to-equity ratio of ${profile.debtToEquity}%, elevated debt service obligations could put pressure on net margins in a sustained high interest rate environment.`
    });
  } else {
    risks.push({
      title: "R&D and Innovation Attrition",
      description: `Operating in the ${profile.sector || 'general'} sector, ${companyName} faces intense competitive pressure requiring high levels of capital reinvestment into research and development to maintain market share.`
    });
  }

  const newsKeywords = news.map(n => n.title.toLowerCase()).join(" ");
  if (newsKeywords.includes("competitor") || newsKeywords.includes("margins") || newsKeywords.includes("pressure")) {
    risks.push({
      title: "Competitive Margin Compression",
      description: `Latest news items suggest intensifying competition in the ${profile.industry || 'primary'} industry, posing threats of price wars and compressed operational margins.`
    });
  } else {
    risks.push({
      title: "Supply Chain & Input Inflation",
      description: "Potential supply chain bottlenecks and rising raw material costs could constrain inventory throughput and growth velocities."
    });
  }

  return {
    risks,
    logs: [`[identifyRisksNode] Identified risk factors via expert rules engine (simulated fallback).`],
  };
}

// ==========================================
// NODE 6: Identify Opportunities
// ==========================================
export async function identifyOpportunitiesNode(state) {
  const { symbol, companyName, profile, financials, news } = state;
  logger.info(`[LangGraph] Node 6 - identifyOpportunitiesNode: Identifying opportunities for "${symbol}"`);

  const model = getModel();
  if (model) {
    try {
      // CRITICAL FIX #3: Trim bloated prompts to reduce token count and latency
      const profileSummary = summarizeProfile(profile);
      const financialsSummary = summarizeFinancials(financials);
      const newsSummary = summarizeNews(news);

      const prompt = `Based on the company profile, financials, and recent news for ${companyName} (${symbol}), identify the top 3 growth opportunities or positive catalysts.
Format the output as a valid JSON array of objects, where each object has "title" and "description" fields:
[
  { "title": "Opportunity Title", "description": "Opportunity details..." }
]

Company Profile:
${JSON.stringify(profileSummary)}

Financials & Quote:
${JSON.stringify(financialsSummary)}

News Articles:
${JSON.stringify(newsSummary)}`;

      const response = await invokeModelWithTimeout(model, prompt);
      const text = response.content;

      try {
        // CRITICAL FIX #4: Improve JSON parsing robustness to handle markdown fences and truncation
        let cleanJsonStr = text;
        // Remove markdown code fences if present
        cleanJsonStr = cleanJsonStr.replace(/```json\s*/g, '').replace(/```\s*/g, '');
        // Extract JSON array
        const startIdx = cleanJsonStr.indexOf("[");
        const endIdx = cleanJsonStr.lastIndexOf("]");
        if (startIdx === -1 || endIdx === -1) {
          throw new Error("No valid JSON array found in response");
        }
        cleanJsonStr = cleanJsonStr.substring(startIdx, endIdx + 1);
        const opportunities = JSON.parse(cleanJsonStr);
        if (Array.isArray(opportunities)) {
          return {
            opportunities,
            logs: [`[identifyOpportunitiesNode] Successfully identified growth opportunities using Gemini AI.`],
          };
        }
      } catch (jsonErr) {
        logger.error(`[LangGraph] Node 6 - Failed to parse AI JSON response: ${jsonErr.message}`);
      }
    } catch (e) {
      logger.error(`[LangGraph] Node 6 - Gemini AI opportunity identification error: ${e.message}`);
    }
  }

  // Fallback heuristic logic
  const opportunities = [];

  if (profile.sector === "Technology") {
    opportunities.push({
      title: "Generative AI Integration and Chip Dominance",
      description: `As a major player in ${profile.industry || 'technology'}, ${companyName} is poised to capture massive enterprise spend on AI infrastructure scaling and custom silicon.`
    });
  } else {
    opportunities.push({
      title: "Strategic Product Line Expansion",
      description: `Entering adjacent markets and refreshing product cycles in the ${profile.industry || 'primary'} industry could unlock new high-margin revenue streams.`
    });
  }

  if (profile.totalCash && profile.totalCash > 10000000000) {
    opportunities.push({
      title: "Liquidity and Cash Flow Resiliency",
      description: `Boasting a solid cash cushion of $${(profile.totalCash / 1e9).toFixed(1)}B, the company is highly capable of driving inorganic growth via M&A or returning capital to shareholders.`
    });
  } else {
    opportunities.push({
      title: "Operational Efficiency Optimization",
      description: "Implementing lean operational practices and automation tools to expand operating profit margins over the next fiscal cycle."
    });
  }

  const newsKeywords = news.map(n => n.title.toLowerCase()).join(" ");
  if (newsKeywords.includes("beat") || newsKeywords.includes("strong") || newsKeywords.includes("growth")) {
    opportunities.push({
      title: "Earnings Execution Momentum",
      description: "Latest financial disclosures beat consensus estimates, establishing high guidance momentum and potential target price upgrades."
    });
  } else {
    opportunities.push({
      title: "Global Supply Distribution Diversification",
      description: "Diversifying assembly networks and international sales offices will widen global market penetration and mitigate concentration risks."
    });
  }

  return {
    opportunities,
    logs: [`[identifyOpportunitiesNode] Identified growth opportunities via expert rules engine (simulated fallback).`],
  };
}

// ==========================================
// NODE 7: Calculate Investment Score
// ==========================================
export async function calculateScoreNode(state) {
  const { symbol, companyName, profile, financials, sentiment } = state;
  logger.info(`[LangGraph] Node 7 - calculateScoreNode: Calculating investment score for "${symbol}"`);

  let score = 50; // Starting baseline

  // 1. Profitability Adjustments
  if (profile.profitMargin !== undefined && profile.profitMargin !== null) {
    const margin = profile.profitMargin;
    if (margin > 0.20) score += 15;
    else if (margin > 0.10) score += 8;
    else if (margin < 0) score -= 10;
  }

  // 2. Debt Leverage Adjustments
  if (profile.debtToEquity !== undefined && profile.debtToEquity !== null) {
    const de = profile.debtToEquity;
    if (de < 20) score += 10;
    else if (de > 120) score -= 15;
    else if (de > 75) score -= 5;
  }

  // 3. Top-Line Growth Adjustments
  if (profile.revenueGrowth !== undefined && profile.revenueGrowth !== null) {
    const growth = profile.revenueGrowth;
    if (growth > 0.25) score += 15;
    else if (growth > 0.08) score += 8;
    else if (growth < 0) score -= 10;
  }

  // 4. Sentiment Adjustment
  if (sentiment) {
    if (sentiment.includes("Bullish")) score += 15;
    else if (sentiment.includes("Bearish")) score -= 15;
  }

  // 5. Liquidity Adjustment
  if (profile.totalCash !== undefined && profile.totalDebt !== undefined) {
    if (profile.totalCash > profile.totalDebt) score += 10;
    else score -= 5;
  }

  // Bound the score
  score = Math.max(10, Math.min(98, score));

  // CRITICAL FIX #2: Remove the unnecessary Gemini call that only adjusts score by ±5 points
  // This extra LLM call adds one more full sequential round trip for minimal analytical value.
  // The algorithmic score is already sophisticated and doesn't need refinement.
  // This removes ~1-2 seconds of latency from every report generation.

  return {
    investmentScore: score,
    logs: [`[calculateScoreNode] Calculated algorithmic investment score: ${score}/100.`],
  };
}


// NODE 8: Generate Recommendation

export async function generateRecommendationNode(state) {
  const { symbol, companyName, investmentScore, risks, opportunities } = state;
  logger.info(`[LangGraph] Node 8 - generateRecommendationNode: Generating recommendation for "${symbol}"`);

  let rating = "HOLD";
  let targetAction = "Maintain Neutral Positions";
  if (investmentScore >= 75) {
    rating = "BUY";
    targetAction = "Accumulate Shares on Weakness";
  } else if (investmentScore < 45) {
    rating = "SELL";
    targetAction = "Reduce Capital Exposure";
  }

  const model = getModel();
  if (model) {
    try {
      const prompt = `You are the Lead Equity Strategist at an AI Investment Research Lab.
Generate a formal research recommendation for ${companyName} (${symbol}).
Current Algorithmic Investment Score: ${investmentScore}/100 (Rating: ${rating}, Action: ${targetAction}).
Top Risks:
${risks.map(r => `- ${r.title}: ${r.description}`).join("\n")}
Top Opportunities:
${opportunities.map(o => `- ${o.title}: ${o.description}`).join("\n")}

Write a professional research memo explaining this recommendation. Detail why this rating is justified, pointing out how the opportunities outweigh the risks (or vice versa).
Format the output as clean text starting exactly with:
Rating: [BUY/HOLD/SELL]
Action Plan: [1-sentence strategy]
Research Memo:
[2-3 paragraphs of expert financial analysis]`;

      const response = await invokeModelWithTimeout(model, prompt);
      return {
        recommendation: response.content,
        logs: [`[generateRecommendationNode] Generated professional recommendation narrative using Gemini AI.`],
      };
    } catch (e) {
      logger.error(`[LangGraph] Node 8 - Gemini AI recommendation error: ${e.message}. Using fallback.`);
    }
  }

  // Fallback high-fidelity narrative generator
  const risksSummary = risks.map(r => r.title).join(", ");
  const oppsSummary = opportunities.map(o => o.title).join(", ");
  const analysisMemo = `We issue a ${rating} rating for ${companyName} (${symbol}) backed by an investment score of ${investmentScore}/100. This tactical position reflects a balance between positive triggers (specifically ${oppsSummary}) and prevailing risk vectors (${risksSummary}). In light of these counterbalancing dynamics, our strategic recommendation advises portfolio managers to ${targetAction.toLowerCase()} and rebalance weights in alignment with volatility tolerances.`;

  const recommendationText = `Rating: ${rating}
Action Plan: ${targetAction}
Research Memo:
${analysisMemo}`;

  return {
    recommendation: recommendationText,
    logs: [`[generateRecommendationNode] Generated recommendation narrative via expert heuristics (simulated fallback).`],
  };
}


// NODE 9: Generate Executive Summary

export async function generateSummaryNode(state) {
  const { symbol, companyName, profile, investmentScore, recommendation } = state;
  logger.info(`[LangGraph] Node 9 - generateSummaryNode: Generating executive summary for "${symbol}"`);

  const model = getModel();
  if (model) {
    try {
      const prompt = `You are a Principal Analyst at an institutional investment committee.
Synthesize the research and write a highly polished, 3-4 sentence Executive Summary for ${companyName} (${symbol}).
Company Profile: ${JSON.stringify(profile)}
Investment Score: ${investmentScore}/100
Recommendation: ${recommendation}

Highlight the primary growth opportunities, the critical operational risks, and the bottom-line action threshold. Keep it concise, executive, and analytical.`;

      const response = await invokeModelWithTimeout(model, prompt);
      return {
        summary: response.content,
        logs: [`[generateSummaryNode] Successfully generated Executive Summary using Gemini AI.`],
      };
    } catch (e) {
      logger.error(`[LangGraph] Node 9 - Gemini AI summary error: ${e.message}. Using fallback.`);
    }
  }

  // Fallback high-fidelity summary template
  const summaryText = `${companyName} (${symbol}), a key player in the ${profile.sector || 'industrial'} sector, is currently rated with a composite Investment Score of ${investmentScore}/100. Our multi-layered analysis reveals that while the company possesses notable catalysts (primarily in technological cycles and liquidity strength), it remains constrained by market volatility sensitivity and sector margin pressures. We suggest that portfolio managers review current exposures and execute rebalancing actions aligned with their respective risk tolerance thresholds.`;

  return {
    summary: summaryText,
    logs: [`[generateSummaryNode] Generated Executive Summary narrative via expert heuristics (simulated fallback).`],
  };
}

// ==========================================
// LANGGRAPH WORKFLOW ASSEMBLY
// ==========================================

const workflow = new StateGraph(ResearchState)
  .addNode("fetchProfile", fetchProfileNode)
  .addNode("fetchFinancials", fetchFinancialsNode)
  .addNode("fetchNews", fetchNewsNode)
  .addNode("analyzeSentiment", analyzeSentimentNode)
  .addNode("identifyRisks", identifyRisksNode)
  .addNode("identifyOpportunities", identifyOpportunitiesNode)
  .addNode("calculateScore", calculateScoreNode)
  .addNode("generateRecommendation", generateRecommendationNode)
  .addNode("generateSummary", generateSummaryNode);

// Phase 1: fetch data in parallel
workflow.addEdge(START, "fetchProfile");
workflow.addEdge(START, "fetchFinancials");
workflow.addEdge(START, "fetchNews");

// Phase 2: analyze in parallel once all data is ready
workflow.addEdge("fetchProfile", "analyzeSentiment");
workflow.addEdge("fetchFinancials", "analyzeSentiment");
workflow.addEdge("fetchNews", "analyzeSentiment");

workflow.addEdge("fetchProfile", "identifyRisks");
workflow.addEdge("fetchFinancials", "identifyRisks");
workflow.addEdge("fetchNews", "identifyRisks");

workflow.addEdge("fetchProfile", "identifyOpportunities");
workflow.addEdge("fetchFinancials", "identifyOpportunities");
workflow.addEdge("fetchNews", "identifyOpportunities");

// Phase 3: score depends on sentiment + profile/financials
workflow.addEdge("analyzeSentiment", "calculateScore");
workflow.addEdge("identifyRisks", "calculateScore");
workflow.addEdge("identifyOpportunities", "calculateScore");

// Phase 4: recommendation and summary sequentially
workflow.addEdge("calculateScore", "generateRecommendation");
workflow.addEdge("generateRecommendation", "generateSummary");
workflow.addEdge("generateSummary", END);

// Compile the graph
const researchGraph = workflow.compile();

// Export the research service with structured JSON outputs
export const researchService = {
  /**
   * Execute the full LangGraph reasoning loop for a company stock ticker
   */
  async generateReport(symbol) {
    const sym = symbol.toUpperCase();
    logger.info(`[researchService] Starting AI Investment Research Graph for ticker: "${sym}"`);

    const initialState = {
      symbol: sym,
      logs: [`[START] Initialized research graph execution for ${sym}.`],
    };

    try {
      const finalState = await researchGraph.invoke(initialState);

      // Parse sentiment block into structured object
      let parsedSentiment = { rating: "Neutral", explanation: "" };
      if (finalState.sentiment) {
        const ratingMatch = finalState.sentiment.match(/Rating:\s*([^\n]+)/i);
        const explMatch = finalState.sentiment.match(/Explanation:\s*(.*)/is);
        parsedSentiment = {
          rating: ratingMatch ? ratingMatch[1].trim() : "Neutral",
          explanation: explMatch ? explMatch[1].trim() : finalState.sentiment,
        };
      }

      // Parse recommendation block into structured object
      let parsedRecommendation = { rating: "HOLD", action: "", memo: "" };
      if (finalState.recommendation) {
        const ratingMatch = finalState.recommendation.match(/Rating:\s*([^\n]+)/i);
        const actionMatch = finalState.recommendation.match(/Action Plan:\s*([^\n]+)/i);
        const memoMatch = finalState.recommendation.match(/Research Memo:\s*(.*)/is);
        parsedRecommendation = {
          rating: ratingMatch ? ratingMatch[1].trim() : "HOLD",
          action: actionMatch ? actionMatch[1].trim() : "Maintain Positions",
          memo: memoMatch ? memoMatch[1].trim() : finalState.recommendation,
        };
      }

      // Return clean structured JSON representing the completed research log
      return {
        symbol: finalState.symbol,
        companyName: finalState.companyName,
        profile: finalState.profile,
        financials: finalState.financials,
        news: finalState.news,
        sentiment: parsedSentiment,
        risks: finalState.risks,
        opportunities: finalState.opportunities,
        investmentScore: finalState.investmentScore,
        recommendation: parsedRecommendation,
        summary: finalState.summary,
        logs: finalState.logs,
      };
    } catch (error) {
      logger.error(`[researchService] LangGraph execution failed for ${sym}: ${error.message}`, error);
      throw error;
    }
  },

  /**
   * Process a chat message utilizing the context of the currently researched stock
   */
  async chatAboutStock(symbol, message, contextData) {
    const sym = symbol.toUpperCase();
    logger.info(`[researchService] Processing AI chat query for "${sym}"`);

    const model = getModel();
    if (model) {
      try {
        const prompt = `You are the Lead AI Investment Analyst inside the Research Laboratory.
The user is asking a question about the stock ${sym}.
User Question: "${message}"

We have compiled the following context data about the stock:
${JSON.stringify(contextData)}

Provide a concise, professional, data-backed answer based on this context. Do not use markdown headers, keep it in 1-2 smooth, clean paragraphs.`;

        const response = await invokeModelWithTimeout(model, prompt);
        return { response: response.content };
      } catch (error) {
        logger.error(`[researchService] Chat AI invocation failed: ${error.message}`);
      }
    }

    // Expert rule-based response fallback
    return {
      response: `[Simulated Analyst Response] Regarding ${sym}, our current calculations indicate a composite Investment Score of ${contextData?.investmentScore || 'N/A'}/100. This is backed by opportunities like ${contextData?.opportunities?.map(o => o.title).join(', ') || 'general efficiency gains'}, while balanced against risks like ${contextData?.risks?.map(r => r.title).join(', ') || 'macro volatility'}. Please let me know if you would like to examine the cash levels or specific debt metrics.`
    };
  }
};
