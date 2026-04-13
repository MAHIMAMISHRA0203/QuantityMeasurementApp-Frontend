import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MeasurementService } from './measurement.service';
import { AuthService } from './auth.service';
import { trigger, transition, style, animate } from '@angular/animations';

type UnitCategory = 'LENGTH' | 'WEIGHT' | 'VOLUME' | 'TEMPERATURE';
type OperationType = 'CONVERT' | 'COMPARE' | 'ADD' | 'SUBTRACT' | 'DIVIDE';

interface UnitDef {
  key: string;
  label: string;
}

const HOME_TEMPLATE = `
<section class="app-shell">
  <div class="header-section">
    <h2>{{ title }}</h2>
    <div class="header-controls">
      <button (click)="toggleDarkMode()" class="theme-toggle" [class.dark]="isDarkMode">
        {{ isDarkMode ? 'Light' : 'Dark' }}
      </button>
      <div class="stats">
        <span class="stat">{{ conversionCount }} operations</span>
      </div>
    </div>
  </div>

  <div class="tip-banner" *ngIf="currentTip">
    <span class="tip-text">{{ currentTip }}</span>
  </div>

  <div class="operations-grid">
    <button *ngFor="let op of operations" (click)="changeOperation(op.key)" class="operation-btn"
      [class.active]="selectedOperation === op.key">
      {{ op.label }}
    </button>
  </div>

  <div class="categories-grid">
    <button *ngFor="let cat of categories" (click)="changeCategory(cat.key)" class="category-btn"
      [class.active]="selectedCategory === cat.key">
      <span class="category-icon">{{ cat.icon }}</span>
      <span class="category-label">{{ cat.label }}</span>
    </button>
  </div>

  <div class="grid">
    <label>
      Value 1
      <input type="number" [(ngModel)]="value" [class.loading]="isLoading" />
    </label>

    <label>
      Unit 1
      <select [(ngModel)]="fromUnit" [disabled]="isLoading">
        <option *ngFor="let unit of activeUnits" [value]="unit.key">{{ unit.label }}</option>
      </select>
    </label>

    <label *ngIf="requiresSecondValue">
      Value 2
      <input type="number" [(ngModel)]="secondValue" [class.loading]="isLoading" />
    </label>

    <label>
      {{ selectedOperation === 'CONVERT' ? 'To Unit' : 'Unit 2' }}
      <select [(ngModel)]="toUnit" [disabled]="isLoading">
        <option *ngFor="let unit of activeUnits" [value]="unit.key">{{ unit.label }}</option>
      </select>
    </label>
  </div>

  <div class="button-row">
    <button (click)="executeOperation()" class="primary" [disabled]="isLoading">
      <span *ngIf="isLoading" class="spinner">Loading...</span>
      <span *ngIf="!isLoading">{{ operationButtonLabel() }}</span>
    </button>
    <button (click)="swapUnits()" type="button" [disabled]="isLoading">Swap Units</button>
  </div>

  <div class="result" *ngIf="resultText" [@resultAnimation]>
    <div class="result-header"><strong>Result</strong></div>
    <div class="result-content">
      <span class="output-value">{{ resultText }}</span>
    </div>
  </div>

  <div class="message" *ngIf="message" [class.error]="!resultText" [class.success]="!!resultText">
    {{ message }}
  </div>

  <div class="favorites" *ngIf="favoriteConversions.length > 0">
    <div class="favorites-header">
      <h3>Recent Favorites</h3>
      <button (click)="clearFavorites()" class="clear-favorites">Clear</button>
    </div>
    <ul class="favorites-list">
      <li *ngFor="let fav of favoriteConversions" class="favorite-item">{{ fav }}</li>
    </ul>
  </div>
</section>
`;

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: HOME_TEMPLATE,
  styleUrls: ['../styles/home.component.css'],
  animations: [
    trigger('resultAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-20px)' }),
        animate('0.5s ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class HomeComponent implements OnInit {
  title = 'Quantity Converter';
  username = '';

  operations: { key: OperationType; label: string }[] = [
    { key: 'CONVERT', label: 'Convert' },
    { key: 'COMPARE', label: 'Compare' },
    { key: 'ADD', label: 'Add' },
    { key: 'SUBTRACT', label: 'Subtract' },
    { key: 'DIVIDE', label: 'Divide' }
  ];

  selectedOperation: OperationType = 'CONVERT';

  categories: { key: UnitCategory; label: string; icon: string }[] = [
    { key: 'LENGTH', label: 'Length', icon: 'Length' },
    { key: 'WEIGHT', label: 'Weight', icon: 'Weight' },
    { key: 'VOLUME', label: 'Volume', icon: 'Volume' },
    { key: 'TEMPERATURE', label: 'Temperature', icon: 'Temp' }
  ];

  units: Record<UnitCategory, UnitDef[]> = {
    LENGTH: [
      { key: 'FEET', label: 'Feet (ft)' },
      { key: 'INCH', label: 'Inch (in)' },
      { key: 'YARDS', label: 'Yards (yd)' },
      { key: 'CENTIMETER', label: 'Centimeter (cm)' },
      { key: 'METER', label: 'Meter (m)' }
    ],
    WEIGHT: [
      { key: 'KILOGRAM', label: 'Kilogram (kg)' },
      { key: 'GRAM', label: 'Gram (g)' },
      { key: 'TONNE', label: 'Tonne (t)' },
      { key: 'POUND', label: 'Pound (lb)' }
    ],
    VOLUME: [
      { key: 'LITRE', label: 'Litre (L)' },
      { key: 'MILLILITRE', label: 'Millilitre (mL)' },
      { key: 'GALLON', label: 'Gallon (gal)' }
    ],
    TEMPERATURE: [
      { key: 'CELSIUS', label: 'Celsius (C)' },
      { key: 'FAHRENHEIT', label: 'Fahrenheit (F)' },
      { key: 'KELVIN', label: 'Kelvin (K)' }
    ]
  };

  selectedCategory: UnitCategory = 'LENGTH';
  fromUnit = 'FEET';
  toUnit = 'INCH';
  value = 1;
  secondValue = 1;
  resultText = '';
  message = '';
  isLoading = false;
  isDarkMode = false;
  conversionCount = 0;
  favoriteConversions: string[] = [];
  currentTip = '';

  constructor(
    private service: MeasurementService,
    private authService: AuthService,
    private router: Router
  ) {
    this.loadSettings();
    this.currentTip = this.getRandomTip();
  }

  ngOnInit() {
    this.username = this.authService.getCurrentUsername() || 'User';
  }

  get activeUnits() {
    return this.units[this.selectedCategory];
  }

  get requiresSecondValue(): boolean {
    return this.selectedOperation !== 'CONVERT';
  }

  goToHistory(): void {
    this.router.navigate(['/history']);
  }

  logout(): void {
    this.authService.logout();
  }

  changeCategory(category: UnitCategory) {
    this.selectedCategory = category;
    this.fromUnit = this.units[category][0].key;
    this.toUnit = this.units[category][1]?.key ?? this.fromUnit;
    this.clearResult();
    this.currentTip = this.getRandomTip();
  }

  changeOperation(operation: OperationType) {
    this.selectedOperation = operation;
    this.clearResult();
  }

  executeOperation() {
    if (this.isLoading) return;

    this.isLoading = true;
    this.message = '';
    this.resultText = '';

    if (this.selectedOperation === 'CONVERT') {
      this.runConvert();
      return;
    }

    const payload = {
      value1: Number(this.value),
      unit1: this.fromUnit,
      value2: Number(this.secondValue),
      unit2: this.toUnit,
      measurementType: this.selectedCategory
    };

    if (this.selectedOperation === 'COMPARE') {
      this.service.compare(payload).subscribe({
        next: (res) => {
          this.resultText = res.equal ? 'Equal' : 'Not Equal';
          this.message = res.message;
          this.markSuccess();
        },
        error: (err: any) => this.markError(err)
      });
      return;
    }

    const request = this.selectedOperation === 'ADD'
      ? this.service.add(payload)
      : this.selectedOperation === 'SUBTRACT'
      ? this.service.subtract(payload)
      : this.service.divide(payload);

    request.subscribe({
      next: (res) => {
        this.resultText = `${res.result}${res.resultUnit ? ' ' + res.resultUnit : ''}`;
        this.message = res.message;
        this.markSuccess();
      },
      error: (err: any) => this.markError(err)
    });
  }

  private runConvert() {
    this.service.convert({
      value: Number(this.value),
      sourceUnit: this.fromUnit,
      targetUnit: this.toUnit,
      measurementType: this.selectedCategory
    }).subscribe({
      next: (res) => {
        this.resultText = `${res.result}${res.resultUnit ? ' ' + res.resultUnit : ''}`;
        this.message = res.message;
        this.markSuccess();
      },
      error: (err: any) => this.markError(err)
    });
  }

  swapUnits() {
    const tmp = this.fromUnit;
    this.fromUnit = this.toUnit;
    this.toUnit = tmp;
    if (this.resultText) this.executeOperation();
  }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    document.body.classList.toggle('dark-mode', this.isDarkMode);
    this.saveSettings();
  }

  addToFavorites() {
    const expression = this.selectedOperation === 'CONVERT'
      ? `${this.value} ${this.unitLabel(this.selectedCategory, this.fromUnit)} -> ${this.resultText}`
      : `${this.value} ${this.unitLabel(this.selectedCategory, this.fromUnit)} ${this.operationSymbol()} ${this.secondValue} ${this.unitLabel(this.selectedCategory, this.toUnit)} = ${this.resultText}`;

    if (!this.favoriteConversions.includes(expression)) {
      this.favoriteConversions.unshift(expression);
      if (this.favoriteConversions.length > 5) this.favoriteConversions.pop();
      this.saveSettings();
    }
  }

  clearFavorites() {
    this.favoriteConversions = [];
    this.saveSettings();
  }

  saveSettings() {
    localStorage.setItem('quantity-app-settings', JSON.stringify({
      isDarkMode: this.isDarkMode,
      favoriteConversions: this.favoriteConversions,
      conversionCount: this.conversionCount
    }));
  }

  loadSettings() {
    const settings = localStorage.getItem('quantity-app-settings');
    if (settings) {
      const parsed = JSON.parse(settings);
      this.isDarkMode = parsed.isDarkMode || false;
      this.favoriteConversions = parsed.favoriteConversions || [];
      this.conversionCount = parsed.conversionCount || 0;
      document.body.classList.toggle('dark-mode', this.isDarkMode);
    }
  }

  unitLabel(category: UnitCategory, key: string) {
    return this.units[category].find(u => u.key === key)?.label ?? key;
  }

  operationSymbol() {
    return this.selectedOperation === 'ADD'
      ? '+'
      : this.selectedOperation === 'SUBTRACT'
      ? '-'
      : this.selectedOperation === 'DIVIDE'
      ? '/'
      : 'vs';
  }

  operationButtonLabel() {
    return this.selectedOperation === 'CONVERT' ? 'Convert' : this.operations.find(o => o.key === this.selectedOperation)?.label || 'Run';
  }

  private clearResult() {
    this.resultText = '';
    this.message = '';
  }

  private markSuccess() {
    this.conversionCount++;
    this.addToFavorites();
    this.isLoading = false;
    this.currentTip = this.getRandomTip();
  }

  private markError(err: any) {
    this.message = err?.error?.message || err?.error?.error || 'Operation failed. Please try again.';
    this.resultText = '';
    this.isLoading = false;
  }

  getRandomTip() {
    const tips = [
      'Tip: Use Compare to check equivalence across units.',
      'Tip: Add/Subtract/Divide now work on this page.',
      'Tip: Swap units to quickly reverse operations.',
      'Tip: History stores all operations from this page.'
    ];
    return tips[Math.floor(Math.random() * tips.length)];
  }
}

