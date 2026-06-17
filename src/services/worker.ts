import { isMainThread, parentPort, workerData } from 'worker_threads';
import { parseDataArray } from '../utils/parser';

if (!isMainThread) {
  try {
    const { data } = workerData;
    const result = parseDataArray(data);
    if (parentPort) {
      parentPort.postMessage({ success: true, result });
    }
  } catch (error: any) {
    if (parentPort) {
      parentPort.postMessage({ success: false, error: error.message });
    }
  }
}
