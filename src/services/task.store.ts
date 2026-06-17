import { BfhlProcessingResult } from '../interfaces/bfhl.interface';

export enum TaskStatus {
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

interface TaskInfo {
  status: TaskStatus;
  result?: BfhlProcessingResult;
  error?: string;
  createdAt: number;
}

class TaskStore {
  private store: Map<string, TaskInfo> = new Map();

  createTask(correlationId: string) {
    this.store.set(correlationId, {
      status: TaskStatus.PROCESSING,
      createdAt: Date.now(),
    });
  }

  completeTask(correlationId: string, result: BfhlProcessingResult) {
    const task = this.store.get(correlationId);
    if (task) {
      task.status = TaskStatus.COMPLETED;
      task.result = result;
      this.store.set(correlationId, task);
    }
  }

  failTask(correlationId: string, error: string) {
    const task = this.store.get(correlationId);
    if (task) {
      task.status = TaskStatus.FAILED;
      task.error = error;
      this.store.set(correlationId, task);
    }
  }

  getTask(correlationId: string) {
    return this.store.get(correlationId);
  }
}

export const taskStore = new TaskStore();
