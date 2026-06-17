import { Request, Response } from 'express';
import { bfhlService } from '../services/bfhl.service';
import { taskStore, TaskStatus } from '../services/task.store';

export class BfhlController {
  public async processRequest(req: Request, res: Response): Promise<void> {
    try {
      const requestId = req.headers['x-request-id'] as string || 'REQ-UNKNOWN';
      const { data } = req.body;

      const result = await bfhlService.processData(data, requestId);

      if ('accepted' in result && result.accepted === true) {
        res.status(202).json(result);
        return;
      }

      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ is_success: false, message: error.message });
    }
  }

  public getTaskStatus(req: Request, res: Response): void {
    const { correlationId } = req.params;
    const task = taskStore.getTask(correlationId);

    if (!task) {
      res.status(404).json({ is_success: false, message: 'Task not found' });
      return;
    }

    if (task.status === TaskStatus.PROCESSING) {
      res.status(200).json({ status: TaskStatus.PROCESSING, message: 'Task is still processing' });
      return;
    }

    if (task.status === TaskStatus.FAILED) {
      res.status(500).json({ status: TaskStatus.FAILED, error: task.error });
      return;
    }

    // Task is COMPLETED
    res.status(200).json(task.result);
  }
}

export const bfhlController = new BfhlController();
