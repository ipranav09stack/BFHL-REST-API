export interface BfhlRequestData {
  data: any[];
}

export interface BfhlResponseSummary {
  total_elements_received: number;
  valid_elements_processed: number;
  invalid_elements_ignored: number;
}

export interface BfhlProcessingResult {
  is_success: boolean;
  request_id?: string;
  odd_numbers: string[];
  even_numbers: string[];
  alphabets: string[];
  special_characters: string[];
  sum: string;
  largest_number: string;
  smallest_number: string;
  alphabet_count: number;
  number_count: number;
  special_character_count: number;
  alphabet_frequency: Record<string, number>;
  unique_element_count: number;
  sorted_numbers: string[];
  vowel_count: number;
  contains_duplicates: boolean;
  longest_alphabetic_value: string;
  shortest_alphabetic_value: string;
  processing_time_ms: number;
  summary: BfhlResponseSummary;
}

export interface AsyncAcceptedResponse {
  accepted: true;
  correlation_id: string;
}
