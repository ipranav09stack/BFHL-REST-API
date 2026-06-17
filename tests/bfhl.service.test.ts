import { bfhlService } from '../src/services/bfhl.service';
import { MAX_SYNC_PAYLOAD_SIZE } from '../src/utils/constants';

describe('BfhlService', () => {
  it('should process payload synchronously if <= MAX_SYNC_PAYLOAD_SIZE', async () => {
    const result = await bfhlService.processData(['1', '2'], 'REQ-TEST');
    
    expect('is_success' in result).toBe(true);
    if ('is_success' in result) {
      expect(result.is_success).toBe(true);
      expect(result.request_id).toBe('REQ-TEST');
      expect(result.sum).toBe('3');
    }
  });

  it('should return correlation ID for large payloads', async () => {
    const largeData = new Array(MAX_SYNC_PAYLOAD_SIZE + 1).fill('A');
    const result = await bfhlService.processData(largeData, 'REQ-TEST-LARGE');

    expect('accepted' in result).toBe(true);
    if ('accepted' in result) {
      expect(result.accepted).toBe(true);
      expect(result.correlation_id).toBeDefined();
    }
  });
});
