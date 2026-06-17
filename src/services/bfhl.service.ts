import { Worker } from 'worker_threads';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { parseDataArray } from '../utils/parser';
import { BfhlProcessingResult, AsyncAcceptedResponse } from '../interfaces/bfhl.interface';
import { MAX_SYNC_PAYLOAD_SIZE } from '../utils/constants';
import { taskStore } from './task.store';
import { logger } from '../utils/logger';

export class BfhlService {
  public async processData(
    data: any[],
    requestId: string
  ): Promise<BfhlProcessingResult | AsyncAcceptedResponse> {
    const startTime = Date.now();

    if (data.length > MAX_SYNC_PAYLOAD_SIZE) {
      const correlationId = uuidv4();
      taskStore.createTask(correlationId);

      // Async processing via worker_threads
      this.processInWorker(data, correlationId, requestId, startTime);

      return {
        accepted: true,
        correlation_id: correlationId,
      };
    } else {
      // Sync processing
      const baseResult = parseDataArray(data);
      const processing_time_ms = Date.now() - startTime;
      
      return {
        is_success: true,
        request_id: requestId,
        ...baseResult,
        processing_time_ms,
      };
    }
  }

  private processInWorker(data: any[], correlationId: string, requestId: string, startTime: number) {
    // Resolve the worker path depending on if we are running ts-node or compiled js
    let workerPath = path.resolve(__dirname, 'worker.js');
    if (workerPath.includes('src')) {
      // In development with ts-node
      workerPath = path.resolve(__dirname, 'worker.ts');
    }

    const worker = new Worker(workerPath, {
      workerData: { data },
      // Important to allow ts-node to execute TS workers
      execArgv: workerPath.endsWith('.ts') ? ['-r', 'ts-node/register'] : [],
    });

    worker.on('message', (message) => {
      if (message.success) {
        const processing_time_ms = Date.now() - startTime;
        const result: BfhlProcessingResult = {
          is_success: true,
          request_id: requestId,
          ...message.result,
          processing_time_ms,
        };
        taskStore.completeTask(correlationId, result);
        logger.info(`Worker finished task ${correlationId} in ${processing_time_ms}ms`);
      } else {
        taskStore.failTask(correlationId, message.error);
        logger.error(`Worker failed task ${correlationId}: ${message.error}`);
      }
    });

    worker.on('error', (error) => {
      taskStore.failTask(correlationId, error.message);
      logger.error(`Worker error for task ${correlationId}: ${error.message}`);
    });

    worker.on('exit', (code) => {
      if (code !== 0) {
        logger.error(`Worker stopped with exit code ${code} for task ${correlationId}`);
      }
    });
  }
}

export const bfhlService = new BfhlService();
