export interface ModelCreator {
  id: string;
  name: string;
  slug: string;
}

export interface Evaluations {
  artificial_analysis_intelligence_index?: number;
  artificial_analysis_coding_index?: number;
  artificial_analysis_math_index?: number;
  mmlu_pro?: number;
  gpqa?: number;
  hle?: number;
  livecodebench?: number;
  scicode?: number;
  math_500?: number;
  aime?: number;
}

export interface Pricing {
  price_1m_blended_3_to_1?: number;
  price_1m_input_tokens?: number;
  price_1m_output_tokens?: number;
}

export interface AnalysisLinks {
  model?: string;
  providers?: string;
}

export interface ModelData {
  id: string;
  name: string;
  slug: string;
  model_creator: ModelCreator;
  evaluations?: Evaluations;
  pricing?: Pricing;
  median_output_tokens_per_second?: number;
  median_time_to_first_token_seconds?: number;
  total_response_time_seconds?: number;
  context_window?: number;
  links?: AnalysisLinks;
}

export interface LeaderboardMeta {
  source: "website";
  message?: string;
  refreshed_at: string;
}

export interface LeaderboardResponse {
  data: ModelData[];
  meta: LeaderboardMeta;
}
