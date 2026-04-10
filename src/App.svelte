<script lang="ts">
  import { appState } from './store.svelte';
  import GoalCard from './components/GoalCard.svelte';
  import Modals from './components/Modals.svelte';

  let currentGoals = $derived(appState.goals.filter(g => g.tabId === appState.activeTabId));
  
  let isCreateOpen = $state(false);
  let isCreateTabOpen = $state(false);
  let updateGoalContext = $state<{ id: string, label: string, remaining: number, isAdd: boolean } | null>(null);
  let editGoalContext = $state<{ id: string, label: string, description: string } | null>(null);

  function openUpdateModal(goalId: string, isAdd: boolean) {
    const goal = appState.goals.find(g => g.id === goalId);
    if (goal && goal.type === 'continuous' && goal.totalValue) {
      updateGoalContext = { id: goalId, label: goal.label, remaining: goal.totalValue - (goal.currentValue || 0), isAdd };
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
        <button class="tab" class:active={appState.activeTabId === tab.id} onclick={() => appState.activeTabId = tab.id}>
          {tab.label}
        </button>
      {/each}
      <button class="tab add-tab" onclick={() => isCreateTabOpen = true}>+</button>
    </nav>
  </header>

  <div class="main-area">
    <aside class="sidebar">
      <h4 class="sidebar-title">METAS</h4>
      {#if currentGoals.length === 0}
        <p class="empty-text">Nenhuma meta ainda.</p>
      {:else}
        <ul class="goal-list">
          {#each currentGoals as goal}
            <li class="goal-item">
              <span class='goal-label'>{goal.label}</span>
              <div class="actions">
                <button class="action-icon edit-icon" onclick={() => editGoalContext = { id: goal.id, label: goal.label, description: goal.description || '' }} title="Editar">✎</button>
                <button class="action-icon delete-icon" onclick={() => appState.deleteGoal(goal.id)} title="Excluir">✕</button>
              </div>
            </li>
          {/each}
        </ul>
      {/if}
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
            <GoalCard {goal} onUpdateContinuous={openUpdateModal} />
          {/each}
          <div class="add-more-wrapper">
             <button class="btn-dashed" onclick={() => isCreateOpen = true}>+ Criar nova meta</button>
          </div>
        </div>
      {/if}
    </main>
  </div>
</div>

<Modals bind:isCreateOpen bind:updateGoalContext bind:isCreateTabOpen bind:editGoalContext />

<style>
  .layout { display: flex; flex-direction: column; height: 100vh; background: var(--bg-main); }
  
  header { background: var(--surface); }
  .top-row { padding: 24px 32px; display: flex; justify-content: space-between; align-items: center; }
  .logo { display: flex; align-items: center; gap: 12px; }
  .logo-icon { background: var(--primary); color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; justify-content: center; align-items: center; font-weight: bold; }
  .logo h1 { font-size: 1.4rem; font-weight: 700; color: var(--text-dark); }
  
  .tabs { display: flex; padding: 0 32px; border-bottom: 1px solid var(--border); overflow-x: auto;}
  .tab { padding: 16px 32px; font-weight: 500; color: var(--text-muted); border-bottom: 3px solid transparent; transition: 0.2s; white-space: nowrap; }
  .tab.active { color: var(--primary); border-bottom-color: var(--primary); }
  .tab:hover:not(.active) { color: var(--text-dark); }
  .add-tab { font-size: 1.2rem; padding: 16px 24px; }

  .main-area { display: flex; flex: 1; overflow: hidden; }
  
  .sidebar { width: 280px; background: var(--surface); padding: 32px; border-right: 1px solid var(--border); overflow-y: auto; }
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