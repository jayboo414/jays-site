import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { evaluate, format } from 'mathjs';
import functionPlot from 'function-plot';

@Component({
  selector: 'app-calculator',
  standalone: true,
  imports: [],
  templateUrl: './calculator.component.html',
  styleUrl: './calculator.component.scss'
})
export class CalculatorComponent implements AfterViewInit {
  @ViewChild('graphTarget') graphTarget?: ElementRef<HTMLDivElement>;

  expression = '';
  result = '0';
  history: { expr: string; res: string }[] = [];

  graphEquation = 'x^2';
  graphError = '';

  readonly sciButtons = [
    'sin(', 'cos(', 'tan(', 'log(',
    'sqrt(', '(', ')', '^',
    'pi', 'e', '!', '%',
    'deg', 'rad', '⌫', 'C'
  ];

  readonly numButtons = [
    '7', '8', '9', '/',
    '4', '5', '6', '*',
    '1', '2', '3', '-',
    '0', '.', '=', '+'
  ];

  ngAfterViewInit(): void {
    this.plotGraph();
  }

  onInput(event: Event): void {
    this.expression = (event.target as HTMLInputElement).value;
  }

  onGraphInput(event: Event): void {
    this.graphEquation = (event.target as HTMLInputElement).value;
  }

  press(btn: string): void {
    if (btn === 'C') {
      this.expression = '';
      this.result = '0';
      return;
    }
    if (btn === '⌫') {
      this.expression = this.expression.slice(0, -1);
      return;
    }
    if (btn === '=') {
      this.calculate();
      return;
    }
    if (btn === 'deg' || btn === 'rad') {
      this.expression += ' ' + btn;
      return;
    }
    this.expression += btn;
  }

  calculate(): void {
    const expr = this.expression.trim();
    if (!expr) return;
    try {
      const value = evaluate(expr);
      const formatted = format(value, { precision: 12 });
      this.result = formatted;
      this.history = [{ expr, res: formatted }, ...this.history].slice(0, 6);
    } catch {
      this.result = 'Error';
    }
  }

  plotGraph(): void {
    const target = this.graphTarget?.nativeElement;
    const fn = this.graphEquation.trim().replace(/^y\s*=\s*/i, '');
    if (!target || !fn) return;
    try {
      this.graphError = '';
      functionPlot({
        target,
        width: target.clientWidth || 480,
        height: target.clientHeight || 500,
        grid: true,
        data: [{ fn }]
      });
    } catch {
      this.graphError = 'Invalid equation';
    }
  }

  useHistory(expr: string): void {
    this.expression = expr;
  }
}
