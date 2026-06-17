import { parseDataArray } from '../src/utils/parser';

describe('Parser Utility', () => {
  it('should parse basic input correctly', () => {
    const result = parseDataArray(['A', '1', '22', '$', 'B', '7']);

    expect(result.alphabets).toEqual(['A', 'B']);
    expect(result.odd_numbers).toEqual(['1', '7']);
    expect(result.even_numbers).toEqual(['22']);
    expect(result.special_characters).toEqual(['$']);
    expect(result.sum).toBe('30');
    expect(result.largest_number).toBe('22');
    expect(result.smallest_number).toBe('1');
    expect(result.contains_duplicates).toBe(false);
  });

  it('should handle decimals and negatives', () => {
    const result = parseDataArray(['-10', '25.5', '-100.75']);

    expect(result.even_numbers).toEqual(['-10']);
    expect(result.odd_numbers).toEqual([]); // Decimals are not odd/even
    expect(result.sum).toBe('-85.25');
    expect(result.largest_number).toBe('25.5');
    expect(result.smallest_number).toBe('-100.75');
    expect(result.sorted_numbers).toEqual(['-100.75', '-10', '25.5']);
  });

  it('should handle alphanumeric extraction', () => {
    const result = parseDataArray(['A1B2', 'Test123']);

    expect(result.alphabets).toEqual(['A', 'B', 'T', 'E', 'S', 'T']);
    expect(result.odd_numbers).toEqual(['1', '123']); // 123 is odd
    expect(result.even_numbers).toEqual(['2']);
    expect(result.longest_alphabetic_value).toBe('Test');
    expect(result.shortest_alphabetic_value).toBe('A'); // Or 'B'
  });

  it('should detect duplicates and ignore invalid values', () => {
    const result = parseDataArray(['A', 'A', null, '', '   ', 'B']);

    expect(result.contains_duplicates).toBe(true);
    expect(result.alphabets).toEqual(['A', 'B']);
    expect(result.summary.total_elements_received).toBe(6);
    expect(result.summary.valid_elements_processed).toBe(3);
    expect(result.summary.invalid_elements_ignored).toBe(3);
  });

  it('should count vowels and frequencies', () => {
    const result = parseDataArray(['Apple', 'Banana']);

    expect(result.vowel_count).toBe(5); // A, e, a, a, a -> 5 vowels actually. Wait, Apple=A,e Banana=a,a,a. Total 5.
    // Let's re-verify: Apple -> A(1) P(2) L(1) E(1) -> vowels A, E = 2. Banana -> B(1) A(3) N(2) -> vowels A(3) = 3. Total 5.
    expect(result.vowel_count).toBe(5);
    expect(result.alphabet_frequency['A']).toBe(4); // Apple(A), Banana(a,a,a)
  });
});
