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