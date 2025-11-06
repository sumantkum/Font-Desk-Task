import HelpRequest from '../models/HelpRequest.js';

class TimeoutService {
  constructor() {
    this.checkInterval = 30 * 60 * 1000; // 30 minutes
    this.timeoutMessage = 'We were unable to get an answer for your question in time. Please call back or try again later.';
    this.isRunning = false;
  }

  start() {
    if (this.isRunning) {
      console.log(' Timeout service is already running');
      return;
    }

    this.isRunning = true;
    this.checkTimeouts(); // Initial check
    this.intervalId = setInterval(() => this.checkTimeouts(), this.checkInterval);
    
    console.log('Timeout service started');
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.isRunning = false;
      console.log('Timeout service stopped');
    }
  }

  async checkTimeouts() {
    try {
      const result = await HelpRequest.updateMany(
        {
          status: 'pending',
          timeoutAt: { $lte: new Date() }
        },
        {
          status: 'timed_out',
          supervisorResponse: this.timeoutMessage,
          resolvedAt: new Date()
        }
      );

      if (result.modifiedCount > 0) {
        console.log(`Marked ${result.modifiedCount} requests as timed out`);
      }
    } catch (error) {
      console.error('Error checking timeouts:', error);
    }
  }

  async getNextTimeoutCheck() {
    const nextCheck = new Date(Date.now() + this.checkInterval);
    return nextCheck.toISOString();
  }
}

// Create singleton instance
const timeoutService = new TimeoutService();

export default timeoutService;