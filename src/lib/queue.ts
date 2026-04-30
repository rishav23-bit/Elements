type JobStatus = 'queued' | 'processing' | 'completed' | 'failed';

type QueueJob = {
  id: string;
  attempts: number;
  run: () => Promise<void>;
  status: JobStatus;
};

const queue: QueueJob[] = [];
let isProcessing = false;

export function enqueue(job: Omit<QueueJob, 'attempts' | 'status'>) {
  queue.push({ ...job, attempts: 0, status: 'queued' });
  void processQueue();
}

async function processQueue() {
  if (isProcessing) return;
  isProcessing = true;

  while (queue.length > 0) {
    const job = queue.shift();
    if (!job) continue;
    job.status = 'processing';

    while (job.attempts < 3) {
      try {
        job.attempts += 1;
        await job.run();
        job.status = 'completed';
        break;
      } catch {
        if (job.attempts >= 3) {
          job.status = 'failed';
        }
      }
    }
  }

  isProcessing = false;
}
