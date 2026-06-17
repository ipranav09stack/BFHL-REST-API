import { BfhlProcessingResult } from '../interfaces/bfhl.interface';

// Helper to determine if a string is purely alphabetic, numeric, special, or mixed
export function parseDataArray(rawData: any[]): Omit<BfhlProcessingResult, 'is_success' | 'request_id' | 'processing_time_ms'> {
  const total_elements_received = rawData.length;
  let invalid_elements_ignored = 0;

  // Filter out null, empty strings, whitespace-only strings
  const validData: string[] = [];
  for (let i = 0; i < rawData.length; i++) {
    const val = rawData[i];
    if (val === null || val === undefined) {
      invalid_elements_ignored++;
      continue;
    }
    const strVal = String(val).trim();
    if (strVal === '') {
      invalid_elements_ignored++;
      continue;
    }
    validData.push(strVal);
  }

  const valid_elements_processed = validData.length;

  // Detect and remove duplicates
  const uniqueSet = new Set(validData);
  const contains_duplicates = uniqueSet.size < validData.length;
  const uniqueData = Array.from(uniqueSet);
  const unique_element_count = uniqueData.length;

  const odd_numbers: string[] = [];
  const even_numbers: string[] = [];
  const alphabets: string[] = [];
  const special_characters: string[] = [];
  
  let sum = 0;
  let hasNumbers = false;
  let largest_number = -Infinity;
  let smallest_number = Infinity;
  
  let alphabet_count = 0;
  let number_count = 0;
  let special_character_count = 0;
  
  const alphabet_frequency: Record<string, number> = {};
  const all_numbers: number[] = [];
  let vowel_count = 0;
  
  let longest_alphabetic_value = "";
  let shortest_alphabetic_value = "";
  let hasAlphabets = false;

  const vowelSet = new Set(['A', 'E', 'I', 'O', 'U']);

  // Extract from a string
  const processStr = (str: string) => {
    // Check if entire string is a number (including negative/decimal)
    if (!isNaN(Number(str)) && str.trim() !== '') {
      const num = Number(str);
      processNumber(num, str);
      return;
    }

    // Check if entire string is alphabetic
    if (/^[A-Za-z]+$/.test(str)) {
      processAlphabeticString(str);
      return;
    }

    // Check if entire string is special characters
    if (/^[^a-zA-Z0-9]+$/.test(str)) {
      special_characters.push(str);
      special_character_count += str.length;
      return;
    }

    // Mixed alphanumeric or mixed with special characters
    // E.g., "A1B2", "Test123", "a!2"
    let currentAlpha = "";
    let currentNum = "";

    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      if (/[A-Za-z]/.test(char)) {
        if (currentNum !== "") {
          processNumber(Number(currentNum), currentNum);
          currentNum = "";
        }
        currentAlpha += char;
      } else if (/[0-9]/.test(char) || (char === '.' && currentNum.includes('.') === false) || (char === '-' && currentNum === "")) {
        // Very basic number extraction, this could be tricky with multiple decimals.
        // For simplicity, we just extract contiguous digits/decimals/minus as a number
        if (currentAlpha !== "") {
          processAlphabeticString(currentAlpha);
          currentAlpha = "";
        }
        currentNum += char;
      } else {
        // Special character
        if (currentAlpha !== "") {
          processAlphabeticString(currentAlpha);
          currentAlpha = "";
        }
        if (currentNum !== "") {
          if (!isNaN(Number(currentNum))) {
            processNumber(Number(currentNum), currentNum);
          }
          currentNum = "";
        }
        special_characters.push(char);
        special_character_count++;
      }
    }
    
    // Flush remaining
    if (currentAlpha !== "") {
      processAlphabeticString(currentAlpha);
    }
    if (currentNum !== "") {
      if (!isNaN(Number(currentNum)) && currentNum !== "-" && currentNum !== ".") {
        processNumber(Number(currentNum), currentNum);
      }
    }
  };

  const processNumber = (num: number, originalStr: string) => {
    hasNumbers = true;
    number_count++;
    all_numbers.push(num);
    sum += num;
    if (num > largest_number) largest_number = num;
    if (num < smallest_number) smallest_number = num;

    // Odd / Even integer logic
    if (Number.isInteger(num)) {
      if (num % 2 === 0) {
        even_numbers.push(originalStr);
      } else {
        odd_numbers.push(originalStr);
      }
    }
  };

  const processAlphabeticString = (alphaStr: string) => {
    hasAlphabets = true;
    
    // Track longest/shortest using the chunk as alphabetical string
    if (longest_alphabetic_value === "" || alphaStr.length > longest_alphabetic_value.length) {
      longest_alphabetic_value = alphaStr;
    }
    if (shortest_alphabetic_value === "" || alphaStr.length < shortest_alphabetic_value.length) {
      shortest_alphabetic_value = alphaStr;
    }

    for (let i = 0; i < alphaStr.length; i++) {
      const char = alphaStr[i].toUpperCase();
      alphabets.push(char);
      alphabet_count++;
      
      if (vowelSet.has(char)) {
        vowel_count++;
      }
      
      alphabet_frequency[char] = (alphabet_frequency[char] || 0) + 1;
    }
  };

  // Traverse O(n)
  for (let i = 0; i < uniqueData.length; i++) {
    processStr(uniqueData[i]);
  }

  all_numbers.sort((a, b) => a - b);
  const sorted_numbers = all_numbers.map(String);

  return {
    odd_numbers,
    even_numbers,
    alphabets,
    special_characters,
    sum: hasNumbers ? sum.toString() : "",
    largest_number: hasNumbers ? largest_number.toString() : "",
    smallest_number: hasNumbers ? smallest_number.toString() : "",
    alphabet_count,
    number_count,
    special_character_count,
    alphabet_frequency,
    unique_element_count,
    sorted_numbers,
    vowel_count,
    contains_duplicates,
    longest_alphabetic_value,
    shortest_alphabetic_value,
    summary: {
      total_elements_received,
      valid_elements_processed,
      invalid_elements_ignored
    }
  };
}
