// Machine-readable records for Cloud Logging. Exclude attachments, URLs from
// the browser, console output and error payloads.
import { basename } from 'node:path';

export default class BrowserTimings {
  rows = [];
  onTestEnd(test, result) {
    const row = {
      project: test.parent.project().name, file: basename(test.location.file),
      line: test.location.line, title: test.title, worker: result.workerIndex,
      retry: result.retry, status: result.status, ms: result.duration,
    };
    this.rows.push(row);
    console.log(JSON.stringify({ event: 'browser_case', ...row }));
  }
  onEnd(result) {
    const slowest = this.rows.sort((a, b) => b.ms - a.ms).slice(0, 12);
    console.log(JSON.stringify({ event: 'browser_summary', status: result.status,
      attempts: this.rows.length, elapsedMs: result.duration, slowest }));
  }
}
