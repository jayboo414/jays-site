import { Component } from '@angular/core';

@Component({
  selector: 'app-calculator',
  standalone: true,
  imports: [],
  templateUrl: './calculator.component.html',
  styleUrl: './calculator.component.scss'
})
export class CalculatorComponent {
  display = '0';
  private firstOperand: number | null = null;
  private operator: string | null = null;
  private waitingForSecond = false;

  readonly buttons = [
    '7', '8', '9', '÷',
    '4', '5', '6', '×',
    '1', '2', '3', '-',
    '0', '.', '=', '+'
  ];

  press(btn: string): void {
    if (['+', '-', '×', '÷'].includes(btn)) {
      this.handleOperator(btn);
    } else if (btn === '=') {
      this.calculate();
    } else if (btn === '.') {
      if (this.waitingForSecond) {
        this.display = '0.';
        this.waitingForSecond = false;
      } else if (!this.display.includes('.')) {
        this.display += '.';
      }
    } else {
      if (this.waitingForSecond || this.display === '0') {
        this.display = btn;
        this.waitingForSecond = false;
      } else {
        this.display += btn;
      }
    }
  }

  clear(): void {
    this.display = '0';
    this.firstOperand = null;
    this.operator = null;
    this.waitingForSecond = false;
  }

  private handleOperator(op: string): void {
    const val = parseFloat(this.display);
    if (this.firstOperand === null) {
      this.firstOperand = val;
    } else if (this.operator && !this.waitingForSecond) {
      this.calculate();
      this.firstOperand = parseFloat(this.display);
    }
    this.operator = op;
    this.waitingForSecond = true;
  }

  private calculate(): void {
    if (this.firstOperand === null || !this.operator) return;
    const second = parseFloat(this.display);
    let result = second;
    if (this.operator === '+') result = this.firstOperand + second;
    else if (this.operator === '-') result = this.firstOperand - second;
    else if (this.operator === '×') result = this.firstOperand * second;
    else if (this.operator === '÷') result = second === 0 ? NaN : this.firstOperand / second;

    this.display = Number.isNaN(result) ? 'Error' : String(Number(result.toFixed(10)));
    this.firstOperand = null;
    this.operator = null;
    this.waitingForSecond = true;
  }
}
