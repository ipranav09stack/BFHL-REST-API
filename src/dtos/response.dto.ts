import { BfhlProcessingResult } from '../interfaces/bfhl.interface';

export type BfhlResponseDto = BfhlProcessingResult | { is_success: boolean; message: string };
