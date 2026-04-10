<script lang="ts">
  import Box from './Box.svelte';
  import { appState } from '../store.svelte';
  import type { Goal } from '../types';

  let { goal, onUpdateContinuous }: { goal: Goal, onUpdateContinuous: (goalId: string, isAdd: boolean) => void } = $props();

  let percentage = $derived(goal.totalValue && goal.currentValue !== undefined 
    ? Math.floor((goal.currentValue / goal.totalValue) * 100) 
    : 0);

  function getContinuousFill(index: number) {
    if (!goal.totalValue || !goal.numberOfBoxes || goal.currentValue === undefined) return 0;
    const valPerBox = goal.totalValue / goal.numberOfBoxes;
    const startVal = index * valPerBox;
    const endVal = startVal + valPerBox;
    
    if (goal.currentValue >= endVal) return 100;
    if (goal.currentValue <= startVal) return 0;
    return ((goal.currentValue - startVal) / valPerBox) * 100;
  }

  function handleContinuousBoxClick(index: number) {
    if (goal.type === 'continuous' && goal.totalValue && goal.numberOfBoxes && goal.currentValue !== undefined) {
      const valPerBox = goal.totalValue / goal.numberOfBoxes;
      
      const endVal = (index * valPerBox) + valPerBox;
      if (goal.currentValue >= endVal) {
        appState.updateContinuous(goal.id, -valPerBox);
      } else {
        appState.updateContinuous(goal.id, valPerBox);
      }
    }
  }
</script>

<div class="card">
  <div class="header">
    <h3>{goal.label}</h3>
    {#if goal.description}<p>{goal.description}</p>{/if}
  </div>

  <div class="body">
    {#if goal.type === 'discrete' && goal.completedBoxes}
      <div class="boxes">
        {#each goal.completedBoxes as isCompleted, i}
          <Box fillPercentage={isCompleted ? 100 : 0} onclick={() => appState.toggleDiscrete(goal.id, i)} />
        {/each}
        <button class="reset-btn" onclick={() => appState.resetGoal(goal.id)} title="Resetar meta">↻</button>
      </div>

    {:else if goal.type === 'continuous' && goal.numberOfBoxes}
      <div class="continuous-layout">
        <div class="boxes">
          {#each Array(goal.numberOfBoxes) as _, i}
            <Box 
              isBar={goal.numberOfBoxes === 1} 
              fillPercentage={getContinuousFill(i)} 
              onclick={() => handleContinuousBoxClick(i)} 
            />
          {/each}
          
          {#if goal.numberOfBoxes === 1}
             <span class="bar-percent">{percentage}%</span>
          {/if}
          
          <button class="reset-btn" onclick={() => appState.resetGoal(goal.id)} title="Resetar progresso">↻</button>
        </div>
        
        <div class="controls">
          <span class="progress-text">
            {goal.currentValue} / {goal.totalValue}
          </span>
          <button class="text-btn orange" onclick={() => onUpdateContinuous(goal.id, true)}>+ Adicionar</button>
          <button class="text-btn red" onclick={() => onUpdateContinuous(goal.id, false)}>— Remover</button>
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: 24px; padding: 32px; margin-bottom: 24px; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.02); }
  .header h3 { font-size: 1.25rem; color: var(--text-dark); margin-bottom: 4px; }
  .header p { font-size: 0.9rem; color: var(--text-muted); margin-bottom: 24px;}
  
  .boxes { display: flex; gap: 12px; justify-content: center; align-items: center; position: relative; flex-wrap: wrap; width: 100%; }
  
  .continuous-layout { display: flex; flex-direction: column; align-items: center; gap: 16px; width: 100%; }
  .continuous-layout .boxes:has(.bar) { width: 100%; max-width: 500px; }

  .reset-btn { color: var(--text-muted); font-size: 1.2rem; margin-left: 8px; transition: color 0.2s; background: none; }
  .reset-btn:hover { color: var(--text-dark); }
  
  .controls { display: flex; gap: 16px; align-items: center; font-size: 0.9rem; }
  .progress-text { color: var(--text-muted); margin-right: 8px; font-variant-numeric: tabular-nums; }
  
  .text-btn { font-weight: 500; font-size: 0.9rem; background: none; }
  .text-btn.orange { color: var(--primary); }
  .text-btn.red { color: #FF4D4D; }
  
  .bar-percent { position: absolute; font-size: 0.85rem; font-weight: bold; color: var(--text-dark); pointer-events: none; z-index: 1;}
</style>