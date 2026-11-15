/**
 * Exam Access Manager Module
 * Handles exam access request flow, code redemption, and access granting.
 */

import type { LoggerService } from '../services/logger-service';
import type { ExamAccessState } from '../../shared/types';

export class ExamAccessManager {
  private state: ExamAccessState = { status: 'idle' };
  private stateListeners: Set<(state: ExamAccessState) => void> = new Set();
  private accessGrantedListeners: Set<(data: unknown) => void> = new Set();

  constructor(private logger: LoggerService) {}

  getState(): ExamAccessState {
    return this.state;
  }

  private setState(newState: ExamAccessState): void {
    this.state = newState;
    this.stateListeners.forEach((cb) => cb(newState));
  }

  onState(callback: (state: ExamAccessState) => void): () => void {
    this.stateListeners.add(callback);
    return () => this.stateListeners.delete(callback);
  }

  async cancel(): Promise<void> {
    this.logger.info('[ExamAccessManager] Access request cancelled');
    this.setState({ status: 'idle' });
  }

  async redeemCode(code: string): Promise<void> {
    this.logger.info('[ExamAccessManager] Redeeming code');
    // Implementation: validate code with backend API
    this.setState({ status: 'granted', code });
  }

  async newRequest(): Promise<void> {
    this.logger.info('[ExamAccessManager] New access request');
    this.setState({ status: 'requesting' });
    // Implementation: send request to backend
  }

  async retry(): Promise<void> {
    this.logger.info('[ExamAccessManager] Retrying access request');
    this.setState({ status: 'requesting' });
  }

  onAccessGranted(callback: (data: unknown) => void): () => void {
    this.accessGrantedListeners.add(callback);
    return () => this.accessGrantedListeners.delete(callback);
  }

  ackAccessGranted(): void {
    this.logger.info('[ExamAccessManager] Access granted acknowledged');
  }
}
