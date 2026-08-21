<script lang="ts">
  import { appState } from './store.svelte';
  import GoalCard from './components/GoalCard.svelte';
  import Modals from './components/Modals.svelte';
  import { PERIOD_TAB_MAP, getDateInfo } from './dateUtils';
  import type { Goal, Tab, PeriodResetContext } from './types';

  let currentGoals = $derived(appState.goals.filter(g => g.tabId === appState.activeTabId));
  
  let isCreateOpen = $state(false);
  let isCreateTabOpen = $state(false);
  let updateGoalContext = $state<{ id: string, label: string, remaining: number, isAdd: boolean } | null>(null);
  let editGoalContext = $state<Goal | null>(null);
  let deleteTabContext = $state<Tab | null>(null);
  let periodResetContext = $state<PeriodResetContext | null>(null);

  let dateInfo = $state(getDateInfo());

  $effect(() => {
    const tabId = appState.activeTabId;
    const info = PERIOD_TAB_MAP[tabId];
    if (info) {
      const currentKey = info.getKey();
      const lastKey = appState.lastTabAccess[tabId];
      if (lastKey === undefined) {
        appState.updateLastTabAccess(tabId, currentKey);
      } else if (lastKey !== currentKey) {
        periodResetContext = {
          tabId,
          periodType: info.periodType,
          newKey: currentKey
        };
      }
    }
  });

  $effect(() => {
    const interval = setInterval(() => {
      dateInfo = getDateInfo();
    }, 60000);
    return () => clearInterval(interval);
  });

  let editingTabId = $state<string | null>(null);
  let editingTabLabel = $state('');


  function openUpdateModal(goalId: string, isAdd: boolean) {
    const goal = appState.goals.find(g => g.id === goalId);
    if (goal && goal.type === 'continuous' && goal.totalValue) {
      updateGoalContext = { id: goalId, label: goal.label, remaining: goal.totalValue - (goal.currentValue || 0), isAdd };
    }
  }

  function openEditGoalModal(goal: Goal) {
    editGoalContext = { ...goal };
  }

  function startEditTab(tab: Tab) {
    if (tab.isCustom) {
      editingTabId = tab.id;
      editingTabLabel = tab.label;
    }
  }

  function saveEditTab(tabId: string) {
    if (editingTabId === tabId) {
      if (editingTabLabel.trim()) {
        appState.updateTabLabel(tabId, editingTabLabel.trim());
      }
      editingTabId = null;
    }
  }

  function handleTabKeydown(e: KeyboardEvent, tabId: string) {
    if (e.key === 'Enter') {
      saveEditTab(tabId);
    } else if (e.key === 'Escape') {
      editingTabId = null;
    }
  }
</script>

<div class="layout">
  <header>
    <div class="top-row">
      <div class="logo">
        <div class="logo-icon">✓</div>
        <h1>Checkboxying</h1>
      </div>
    </div>
    
    <nav class="tabs">
      {#each appState.tabs as tab}
        <div
          class="tab"
          class:active={appState.activeTabId === tab.id}
          onclick={() => appState.activeTabId = tab.id}
          ondblclick={() => startEditTab(tab)}
          title={tab.isCustom ? 'Clique para selecionar. Duplo clique para renomear.' : ''}
          role="tab"
          tabindex="0"
          onkeydown={(e) => { if (e.key === 'Enter' && editingTabId !== tab.id) appState.activeTabId = tab.id; }}
        >
          {#if editingTabId === tab.id}
            <!-- svelte-ignore a11y_autofocus -->
            <input
              class="tab-edit-input"
              type="text"
              bind:value={editingTabLabel}
              onblur={() => saveEditTab(tab.id)}
              onkeydown={(e) => handleTabKeydown(e, tab.id)}
              autofocus
              onclick={(e) => e.stopPropagation()}
            />
          {:else}
            <span class="tab-text">{tab.label}</span>
            {#if appState.tabs.length > 1}
              <button
                class="tab-delete-icon"
                onclick={(e) => { e.stopPropagation(); deleteTabContext = tab; }}
                title="Excluir aba"
              >×</button>
            {/if}
          {/if}
        </div>
      {/each}
      <button class="tab add-tab" onclick={() => isCreateTabOpen = true} title="Criar nova aba">+</button>
    </nav>
  </header>

  <div class="main-area">
    <aside class="sidebar">
      <div class="sidebar-content">
        <h4 class="sidebar-title">METAS</h4>
        {#if currentGoals.length === 0}
          <p class="empty-text">Nenhuma meta ainda.</p>
        {:else}
          <ul class="goal-list">
            {#each currentGoals as goal}
              <li class="goal-item">
                <span class="goal-label">{goal.label}</span>
                <div class="actions">
                  <button class="action-icon edit-icon" onclick={() => openEditGoalModal(goal)} title="Editar">✎</button>
                  <button class="action-icon delete-icon" onclick={() => appState.deleteGoal(goal.id)} title="Excluir">✕</button>
                </div>
              </li>
            {/each}
          </ul>
        {/if}
      </div>

      <div class="sidebar-footer">
        <div class="sidebar-date-header">
          <span class="date-badge">📅 {dateInfo.formattedDate}</span>
        </div>
        <div class="date-metrics">
          <div class="metric-row">
            <span class="metric-label">Dia da semana</span>
            <span class="metric-value">{dateInfo.dayOfWeekName} ({dateInfo.dayOfWeekStr})</span>
          </div>
          <div class="metric-row">
            <span class="metric-label">Dia do mês</span>
            <span class="metric-value">{dateInfo.dayOfMonthStr}</span>
          </div>
          <div class="metric-row">
            <span class="metric-label">Dia do ano</span>
            <span class="metric-value">{dateInfo.dayOfYearStr}</span>
          </div>
        </div>
      </div>
    </aside>

    <main class="content">
      {#if currentGoals.length === 0}
        <div class="empty-state">
          <p>Comece criando sua primeira meta</p>
          <button class="btn-primary" onclick={() => isCreateOpen = true}>+ Criar nova meta</button>
        </div>
      {:else}
        <div class="cards-container">
          {#each currentGoals as goal (goal.id)}
            <GoalCard {goal} onUpdateContinuous={openUpdateModal} onEditGoal={openEditGoalModal} />
          {/each}
          <div class="add-more-wrapper">
             <button class="btn-dashed" onclick={() => isCreateOpen = true}>+ Criar nova meta</button>
          </div>
        </div>
      {/if}
    </main>
  </div>
</div>

<Modals
  bind:isCreateOpen
  bind:updateGoalContext
  bind:isCreateTabOpen
  bind:editGoalContext
  bind:deleteTabContext
  bind:periodResetContext
/>

<style>
  .layout { display: flex; flex-direction: column; height: 100vh; background: var(--bg-main); }
  
  header { background: var(--surface); }
  .top-row { padding: 24px 32px; display: flex; justify-content: space-between; align-items: center; }
  .logo { display: flex; align-items: center; gap: 12px; }
  .logo-icon { background: var(--primary); color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; justify-content: center; align-items: center; font-weight: bold; }
  .logo h1 { font-size: 1.4rem; font-weight: 700; color: var(--text-dark); }
  
  .tabs { display: flex; padding: 0 32px; border-bottom: 1px solid var(--border); overflow-x: auto;}
  .tab { padding: 16px 24px; font-weight: 500; color: var(--text-muted); border-bottom: 3px solid transparent; transition: 0.2s; white-space: nowrap; display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; }
  .tab.active { color: var(--primary); border-bottom-color: var(--primary); }
  .tab:hover:not(.active) { color: var(--text-dark); }
  
  .tab-text { display: inline-block; }
  
  .tab-edit-input {
    font-family: inherit;
    font-size: inherit;
    font-weight: inherit;
    color: var(--text-dark);
    padding: 2px 6px;
    border: 1px solid var(--primary);
    border-radius: 6px;
    outline: none;
    background: #fff;
    width: 120px;
  }
  
  .tab-delete-icon {
    font-size: 1.1rem;
    color: #CBD5E0;
    background: none;
    line-height: 1;
    border-radius: 50%;
    padding: 2px 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.2s, color 0.2s;
  }
  .tab:hover .tab-delete-icon {
    opacity: 1;
  }
  .tab-delete-icon:hover {
    color: #FF4D4D;
  }

  .add-tab { font-size: 1.2rem; padding: 16px 24px; border: none; background: none; }

  .main-area { display: flex; flex: 1; overflow: hidden; }
  
  .sidebar { width: 280px; background: var(--surface); border-right: 1px solid var(--border); display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
  .sidebar-content { padding: 32px; overflow-y: auto; flex: 1; }
  .sidebar-footer { padding: 20px 24px; border-top: 1px solid var(--border); background: var(--surface); display: flex; flex-direction: column; gap: 12px; }
  .sidebar-date-header { display: flex; align-items: center; justify-content: space-between; }
  .date-badge { font-size: 0.85rem; font-weight: 700; color: var(--primary); background: rgba(255, 107, 0, 0.08); padding: 4px 10px; border-radius: 12px; }
  .date-metrics { display: flex; flex-direction: column; gap: 8px; }
  .metric-row { display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; }
  .metric-label { color: var(--text-muted); }
  .metric-value { color: var(--text-dark); font-weight: 600; }
  .sidebar-title { font-size: 0.8rem; letter-spacing: 1px; color: var(--text-muted); margin-bottom: 32px; font-weight: 700; }
  .empty-text { font-size: 0.95rem; color: var(--text-muted); }
  .goal-list { list-style: none; display: flex; flex-direction: column; gap: 24px; }
  .goal-item { font-size: 0.95rem; color: var(--text-dark); display: flex; justify-content: space-between; align-items: center; }
  .goal-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .actions { display: flex; gap: 8px; opacity: 0; transition: opacity 0.2s; }
  .goal-item:hover .actions { opacity: 1; }
  
  .action-icon { color: #CBD5E0; font-size: 1rem; transition: 0.2s; background: none; }
  .edit-icon:hover { color: var(--primary); }
  .delete-icon:hover { color: #FF4D4D; }

  .content { flex: 1; overflow-y: auto; padding: 48px; display: flex; justify-content: center; }
  
  .empty-state { margin: auto; text-align: center; color: var(--text-muted); font-size: 1.1rem; }
  .empty-state p { margin-bottom: 24px; }
  
  .cards-container { width: 100%; max-width: 800px; display: flex; flex-direction: column; }
  .add-more-wrapper { text-align: center; margin-top: 16px; padding-bottom: 64px; }
  .btn-dashed { border: 2px dashed #E2E8F0; padding: 16px 32px; border-radius: 24px; color: var(--text-muted); font-weight: 500; background: transparent; transition: 0.2s; width: fit-content; }
  .btn-dashed:hover { border-color: var(--text-muted); color: var(--text-dark); }
</style>
