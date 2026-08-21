import type { Goal, Tab, UpdateGoalParams } from './types';

const defaultTabs: Tab[] = [
  { id: 'diario', label: 'Diário', isCustom: false },
  { id: 'semanal', label: 'Semanal', isCustom: false },
  { id: 'mensal', label: 'Mensal', isCustom: false },
  { id: 'anual', label: 'Anual', isCustom: false }
];

class AppState {
  tabs = $state<Tab[]>([]);
  goals = $state<Goal[]>([]);
  activeTabId = $state<string>('diario');
  lastTabAccess = $state<Record<string, string>>({});

  constructor() {
    this.load();
  }

  load() {
    if (typeof localStorage !== 'undefined') {
      const storedTabs = localStorage.getItem('tabs');
      this.tabs = storedTabs ? JSON.parse(storedTabs) : defaultTabs;

      const storedGoals = localStorage.getItem('goals');
      this.goals = storedGoals ? JSON.parse(storedGoals) : [];

      const storedAccess = localStorage.getItem('lastTabAccess');
      this.lastTabAccess = storedAccess ? JSON.parse(storedAccess) : {};

      if (this.tabs.length > 0 && !this.tabs.some(t => t.id === this.activeTabId)) {
        this.activeTabId = this.tabs[0].id;
      }
    }
  }

  save() {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('tabs', JSON.stringify(this.tabs));
      localStorage.setItem('goals', JSON.stringify(this.goals));
      localStorage.setItem('lastTabAccess', JSON.stringify(this.lastTabAccess));
    }
  }


  addTab(label: string) {
    const newTab: Tab = { id: crypto.randomUUID(), label, isCustom: true };
    this.tabs.push(newTab);
    this.activeTabId = newTab.id;
    this.save();
  }

  deleteTab(tabId: string) {
    this.tabs = this.tabs.filter(t => t.id !== tabId);
    if (this.tabs.length === 0) {
      this.tabs = [...defaultTabs];
    }
    this.goals = this.goals.filter(g => g.tabId !== tabId);
    if (this.activeTabId === tabId) {
      this.activeTabId = this.tabs[0].id;
    }
    this.save();
  }

  updateTabLabel(id: string, label: string) {
    const tab = this.tabs.find(t => t.id === id);
    if (tab && tab.isCustom && label.trim()) {
      tab.label = label.trim();
      this.save();
    }
  }

  addGoal(goal: Omit<Goal, 'id'>) {
    this.goals.push({ ...goal, id: crypto.randomUUID() });
    this.save();
  }

  deleteGoal(id: string) {
    this.goals = this.goals.filter(g => g.id !== id);
    this.save();
  }

  toggleDiscrete(goalId: string, index: number) {
    const goal = this.goals.find(g => g.id === goalId);
    if (goal && goal.type === 'discrete' && goal.completedBoxes) {
      goal.completedBoxes[index] = !goal.completedBoxes[index];
      this.save();
    }
  }

  updateContinuous(goalId: string, amount: number) {
    const goal = this.goals.find(g => g.id === goalId);
    if (goal && goal.type === 'continuous' && goal.currentValue !== undefined && goal.totalValue !== undefined) {
      goal.currentValue = Math.max(0, Math.min(goal.currentValue + amount, goal.totalValue));
      this.save();
    }
  }

  resetGoal(goalId: string) {
    const goal = this.goals.find(g => g.id === goalId);
    if (goal) {
      if (goal.type === 'discrete' && goal.completedBoxes) {
        goal.completedBoxes = goal.completedBoxes.map(() => false);
      } else if (goal.type === 'continuous') {
        goal.currentValue = 0;
      }
      this.save();
    }
  }

  resetAllGoalsInTab(tabId: string) {
    for (const goal of this.goals) {
      if (goal.tabId === tabId) {
        if (goal.type === 'discrete' && goal.completedBoxes) {
          goal.completedBoxes = goal.completedBoxes.map(() => false);
        } else if (goal.type === 'continuous') {
          goal.currentValue = 0;
        }
      }
    }
    this.save();
  }

  updateLastTabAccess(tabId: string, key: string) {
    this.lastTabAccess[tabId] = key;
    this.save();
  }


  updateGoal(params: UpdateGoalParams) {
    const goal = this.goals.find(g => g.id === params.id);
    if (!goal) return;

    goal.label = params.label;
    goal.description = params.description;
    if (params.tabId) {
      goal.tabId = params.tabId;
    }

    const previousType = goal.type;
    const newType = params.type;

    if (newType === 'discrete') {
      const newTotalBoxes = Math.max(1, Math.min(20, params.totalBoxes ?? 5));

      if (previousType === 'discrete') {
        const existingBoxes = goal.completedBoxes ?? [];
        const newCompletedBoxes = [];
        for (let i = 0; i < newTotalBoxes; i++) {
          newCompletedBoxes.push(i < existingBoxes.length ? !!existingBoxes[i] : false);
        }
        goal.totalBoxes = newTotalBoxes;
        goal.completedBoxes = newCompletedBoxes;
      } else {
        const prevRatio = (goal.totalValue && goal.totalValue > 0 && goal.currentValue !== undefined)
          ? Math.min(1, Math.max(0, goal.currentValue / goal.totalValue))
          : 0;
        const completedCount = Math.round(prevRatio * newTotalBoxes);
        goal.totalBoxes = newTotalBoxes;
        goal.completedBoxes = Array.from({ length: newTotalBoxes }, (_, i) => i < completedCount);
      }

      delete goal.totalValue;
      delete goal.numberOfBoxes;
      delete goal.currentValue;
      goal.type = 'discrete';
    } else {
      const newTotalValue = Math.max(1, params.totalValue ?? 100);
      const newNumberOfBoxes = Math.max(1, Math.min(20, params.numberOfBoxes ?? 10));

      let newCurrentValue = 0;
      if (previousType === 'continuous') {
        const targetValue = params.currentValue !== undefined ? params.currentValue : (goal.currentValue ?? 0);
        newCurrentValue = Math.max(0, Math.min(targetValue, newTotalValue));
      } else {
        const completedCount = goal.completedBoxes ? goal.completedBoxes.filter(Boolean).length : 0;
        const total = goal.totalBoxes || (goal.completedBoxes ? goal.completedBoxes.length : 1) || 1;
        const ratio = completedCount / total;
        if (params.currentValue !== undefined) {
          newCurrentValue = Math.max(0, Math.min(params.currentValue, newTotalValue));
        } else {
          newCurrentValue = Math.round(ratio * newTotalValue);
        }
      }

      goal.totalValue = newTotalValue;
      goal.numberOfBoxes = newNumberOfBoxes;
      goal.currentValue = newCurrentValue;

      delete goal.totalBoxes;
      delete goal.completedBoxes;
      goal.type = 'continuous';
    }

    this.save();
  }
}

export const appState = new AppState();
