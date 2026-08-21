export type GoalType = 'discrete' | 'continuous';

export interface Goal {
    id: string;
    tabId: string;
    label: string;
    description?: string;
    type: GoalType;
    totalBoxes?: number;
    completedBoxes?: boolean[];
    totalValue?: number;
    currentValue?: number;
    numberOfBoxes?: number;
}

export interface Tab {
    id: string;
    label: string;
    isCustom: boolean;
}

export interface UpdateGoalParams {
    id: string;
    label: string;
    description?: string;
    tabId?: string;
    type: GoalType;
    totalBoxes?: number;
    totalValue?: number;
    numberOfBoxes?: number;
    currentValue?: number;
}

export interface PeriodResetContext {
    tabId: string;
    periodType: 'dia' | 'semana' | 'mês' | 'ano';
    newKey: string;
}

