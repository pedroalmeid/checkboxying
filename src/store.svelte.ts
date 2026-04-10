import type { Goal, Tab } from './types';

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

  constructor() {
    this.load();
  }

  load() {
    if (typeof localStorage !== 'undefined') {
      const storedTabs = localStorage.getItem('tabs');
      this.tabs = storedTabs ? JSON.parse(storedTabs) : defaultTabs;

      const storedGoals = localStorage.getItem('goals');
      this.goals = storedGoals ? JSON.parse(storedGoals) : [];
    }
  }

  save() {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('tabs', JSON.stringify(this.tabs));
      localStorage.setItem('goals', JSON.stringify(this.goals));
    }
  }

  addTab(label: string) {
    const newTab: Tab = { id: crypto.randomUUID(), label, isCustom: true };
    this.tabs.push(newTab);
    this.activeTabId = newTab.id;
    this.save();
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

  updateGoalMeta(id: string, label: string, description: string) {
    const goal = this.goals.find(g => g.id === id);
    if (goal) {
      goal.label = label;
      goal.description = description;
      this.save();
    }
  }
}

export const appState = new AppState();