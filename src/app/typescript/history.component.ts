import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HistoryItem, MeasurementService } from './measurement.service';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: '../templates/history.component.html',
  styleUrls: ['../styles/history.component.css'],
  providers: [MeasurementService]
})
export class HistoryComponent implements OnInit {
  history: HistoryItem[] = [];
  message = '';

  constructor(private service: MeasurementService) {}

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    this.service.getHistory().subscribe({
      next: (res) => {
        this.history = res;
        this.message = `Loaded ${this.history.length} operations.`;
      },
      error: (err) => {
        this.message = err?.error?.message || 'Unable to fetch history';
      }
    });
  }

  clear() {
    this.service.clearHistory().subscribe({
      next: () => {
        this.message = 'History cleared.';
        this.history = [];
      },
      error: (err) => {
        this.message = err?.error?.message || 'Unable to clear history';
      }
    });
  }
}
