import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { AchievementsService } from '../../../services/achievements.service';

export type Timeframe = 'daily' | 'weekly' | 'monthly';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface ScheduleTask {
  id: string;
  title: string;
  done: boolean;
  recurring: boolean;
  priority: TaskPriority;
  dueDate?: string;
}

interface ScheduleStorage {
  tasks: Record<Timeframe, ScheduleTask[]>;
  periodKeys: Record<Timeframe, string>;
}

const STORAGE_KEY = 'jays_site_schedule_v1';
const MAX_ITEMS_PER_TIMEFRAME = 30;

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './schedule.component.html',
  styleUrl: './schedule.component.scss'
})
export class ScheduleComponent implements OnInit, OnDestroy {
  readonly maxItems = MAX_ITEMS_PER_TIMEFRAME;
  activeTab: Timeframe = 'daily';

  tasks: Record<Timeframe, ScheduleTask[]> = {
    daily: [],
    weekly: [],
    monthly: []
  };

  private periodKeys: Record<Timeframe, string> = {
    daily: '',
    weekly: '',
    monthly: ''
  };

  showAddModal = false;
  newTitle = '';
  newRecurring = false;
  newDueDate = '';
  newPriority: TaskPriority = 'low';

  private readonly priorityOrder: Record<TaskPriority, number> = {
    high: 0,
    medium: 1,
    low: 2
  };

  confirmDeleteTask: ScheduleTask | null = null;

  private readonly isBrowser: boolean;
  private rolloverTimer?: ReturnType<typeof setInterval>;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private achievements: AchievementsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.load();
    this.checkPeriodRollovers();
    if (this.isBrowser) {
      this.rolloverTimer = setInterval(() => this.checkPeriodRollovers(), 60_000);
    }
  }

  ngOnDestroy(): void {
    if (this.rolloverTimer) {
      clearInterval(this.rolloverTimer);
    }
  }

  get currentTasks(): ScheduleTask[] {
    return this.tasks[this.activeTab];
  }

  get todoTasks(): ScheduleTask[] {
    return this.sortByPriority(this.currentTasks.filter((t) => !t.done));
  }

  get doneTasks(): ScheduleTask[] {
    return this.sortByPriority(this.currentTasks.filter((t) => t.done));
  }

  private sortByPriority(list: ScheduleTask[]): ScheduleTask[] {
    return [...list].sort(
      (a, b) => this.priorityOrder[a.priority] - this.priorityOrder[b.priority]
    );
  }

  get isAtLimit(): boolean {
    return this.currentTasks.length >= MAX_ITEMS_PER_TIMEFRAME;
  }

  setTab(tab: Timeframe): void {
    this.activeTab = tab;
    this.confirmDeleteTask = null;
  }

  openAddModal(): void {
    if (this.isAtLimit) return;
    this.newTitle = '';
    this.newRecurring = false;
    this.newDueDate = '';
    this.newPriority = 'low';
    this.showAddModal = true;
  }

  closeAddModal(): void {
    this.showAddModal = false;
  }

  onRecurringChange(): void {
    if (this.newRecurring) {
      this.newDueDate = '';
    }
  }

  onDueDateChange(): void {
    if (this.newDueDate) {
      this.newRecurring = false;
    }
  }

  addTask(): void {
    const title = this.newTitle.trim();
    if (!title || this.isAtLimit) return;

    this.tasks[this.activeTab].push({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      title,
      done: false,
      recurring: this.newRecurring,
      priority: this.newPriority,
      dueDate: !this.newRecurring && this.newDueDate ? this.newDueDate : undefined
    });

    this.showAddModal = false;
    this.achievements.trackEvent('planner');
    this.save();
  }

  toggleTaskDone(task: ScheduleTask): void {
    task.done = !task.done;
    this.save();
  }

  requestDelete(event: Event, task: ScheduleTask): void {
    event.stopPropagation();
    this.confirmDeleteTask = task;
  }

  cancelDelete(): void {
    this.confirmDeleteTask = null;
  }

  confirmDelete(): void {
    if (!this.confirmDeleteTask) return;
    const id = this.confirmDeleteTask.id;
    this.tasks[this.activeTab] = this.tasks[this.activeTab].filter((t) => t.id !== id);
    this.confirmDeleteTask = null;
    this.save();
  }

  clearDone(): void {
    const updated: ScheduleTask[] = [];
    for (const task of this.tasks[this.activeTab]) {
      if (!task.done) {
        updated.push(task);
      } else if (task.recurring) {
        updated.push({ ...task, done: false });
      }
      // Non-recurring tasks (including tasks with scheduled due dates) are deleted when cleared from DONE
    }
    this.tasks[this.activeTab] = updated;
    this.save();
  }

  private getCurrentPeriodKeys(now: Date = new Date()): Record<Timeframe, string> {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const daily = `${y}-${m}-${d}`;

    // Monday of the current week (local time)
    const dayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon, ...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(y, now.getMonth(), now.getDate() + diffToMonday);
    const wy = monday.getFullYear();
    const wm = String(monday.getMonth() + 1).padStart(2, '0');
    const wd = String(monday.getDate()).padStart(2, '0');
    const weekly = `${wy}-${wm}-${wd}`;

    const monthly = `${y}-${m}`;
    return { daily, weekly, monthly };
  }

  private checkPeriodRollovers(): void {
    const current = this.getCurrentPeriodKeys();
    let changed = false;

    (['daily', 'weekly', 'monthly'] as Timeframe[]).forEach((tf) => {
      if (this.periodKeys[tf] && this.periodKeys[tf] !== current[tf]) {
        for (const task of this.tasks[tf]) {
          if (task.recurring && task.done) {
            task.done = false;
            changed = true;
          }
        }
      }
      if (this.periodKeys[tf] !== current[tf]) {
        this.periodKeys[tf] = current[tf];
        changed = true;
      }
    });

    if (changed) {
      this.save();
    }
  }

  private load(): void {
    if (!this.isBrowser) return;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Partial<ScheduleStorage>;
      if (parsed.tasks) {
        const normalize = (list: ScheduleTask[] = []): ScheduleTask[] =>
          list.slice(0, MAX_ITEMS_PER_TIMEFRAME).map((t) => ({
            ...t,
            priority:
              t.priority === 'high' || t.priority === 'medium' || t.priority === 'low'
                ? t.priority
                : 'low'
          }));
        this.tasks = {
          daily: normalize(parsed.tasks.daily),
          weekly: normalize(parsed.tasks.weekly),
          monthly: normalize(parsed.tasks.monthly)
        };
      }
      if (parsed.periodKeys) {
        this.periodKeys = {
          daily: parsed.periodKeys.daily ?? '',
          weekly: parsed.periodKeys.weekly ?? '',
          monthly: parsed.periodKeys.monthly ?? ''
        };
      }
    } catch {
      // Ignore malformed storage
    }
  }

  private save(): void {
    if (!this.isBrowser) return;
    const payload: ScheduleStorage = {
      tasks: this.tasks,
      periodKeys: this.periodKeys
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }
}
