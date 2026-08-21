<script lang="ts">
  import { appState } from '../store.svelte';
  import type { Goal, Tab, PeriodResetContext } from '../types';

  let {
    isCreateOpen = $bindable(false),
    updateGoalContext = $bindable(null),
    isCreateTabOpen = $bindable(false),
    editGoalContext = $bindable(null),
    deleteTabContext = $bindable(null),
    periodResetContext = $bindable(null)
  }: {
    isCreateOpen: boolean;
    updateGoalContext: { id: string, label: string, remaining: number, isAdd: boolean } | null;
    isCreateTabOpen: boolean;
    editGoalContext: Goal | null;
    deleteTabContext: Tab | null;
    periodResetContext: PeriodResetContext | null;
  } = $props();


  // Create form state
  let label = $state('');
  let description = $state('');
  let type = $state<'discrete' | 'continuous'>('discrete');
  let steps = $state(5);
  let totalValue = $state(100);
  let numberOfBoxes = $state(10);
  let amountToAdd = $state(1);
  let newTabLabel = $state('');

  // Edit form state
  let editLabel = $state('');
  let editDescription = $state('');
  let editTabId = $state('');
  let editType = $state<'discrete' | 'continuous'>('discrete');
  let editSteps = $state(5);
  let editTotalValue = $state(100);
  let editNumberOfBoxes = $state(10);
  let editCurrentValue = $state(0);

  $effect(() => {
    if (editGoalContext) {
      editLabel = editGoalContext.label;
      editDescription = editGoalContext.description || '';
      editTabId = editGoalContext.tabId;
      editType = editGoalContext.type;
      editSteps = editGoalContext.totalBoxes ?? (editGoalContext.completedBoxes?.length || 5);
      editTotalValue = editGoalContext.totalValue ?? 100;
      editNumberOfBoxes = editGoalContext.numberOfBoxes ?? 10;
      editCurrentValue = editGoalContext.currentValue ?? (
        editGoalContext.completedBoxes ? editGoalContext.completedBoxes.filter(Boolean).length : 0
      );
    }
  });

  function resetCreateForm() {
    label = ''; description = ''; type = 'discrete'; steps = 5; totalValue = 100; numberOfBoxes = 10;
  }

  function handleCreate() {
    if (!label.trim()) return;
    appState.addGoal({
      tabId: appState.activeTabId,
      label: label.trim(),
      description: description.trim(),
      type,
      ...(type === 'discrete'
        ? { totalBoxes: steps, completedBoxes: Array(steps).fill(false) }
        : { totalValue, numberOfBoxes, currentValue: 0 })
    });
    isCreateOpen = false;
    resetCreateForm();
  }

  function handleSaveEdit() {
    if (!editGoalContext || !editLabel.trim()) return;
    appState.updateGoal({
      id: editGoalContext.id,
      label: editLabel.trim(),
      description: editDescription.trim(),
      tabId: editTabId || appState.activeTabId,
      type: editType,
      ...(editType === 'discrete'
        ? { totalBoxes: editSteps }
        : { totalValue: editTotalValue, numberOfBoxes: editNumberOfBoxes, currentValue: editCurrentValue })
    });
    editGoalContext = null;
  }

  function handleUpdate() {
    if (updateGoalContext) {
      appState.updateContinuous(updateGoalContext.id, updateGoalContext.isAdd ? amountToAdd : -amountToAdd);
      updateGoalContext = null;
      amountToAdd = 1;
    }
  }

  function handleCreateTab() {
    if (!newTabLabel.trim()) return;
    appState.addTab(newTabLabel.trim());
    isCreateTabOpen = false;
    newTabLabel = '';
  }

  function handleDeleteTab() {
    if (deleteTabContext) {
      appState.deleteTab(deleteTabContext.id);
      deleteTabContext = null;
    }
  }

  function handlePeriodReset(confirm: boolean) {
    if (periodResetContext) {
      if (confirm) {
        appState.resetAllGoalsInTab(periodResetContext.tabId);
      }
      appState.updateLastTabAccess(periodResetContext.tabId, periodResetContext.newKey);
      periodResetContext = null;
    }
  }

  // --- Acessibilidade ---
  function handleGlobalKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      if (periodResetContext) {
        handlePeriodReset(false);
      }
      isCreateOpen = false;
      updateGoalContext = null;
      isCreateTabOpen = false;
      editGoalContext = null;
      deleteTabContext = null;
    }
  }

</script>

<svelte:window onkeydown={handleGlobalKeydown} />

{#if isCreateOpen}
  <div class="backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) isCreateOpen = false; }}>
    <div class="modal create-modal" role="dialog" aria-modal="true">
      <button class="close" onclick={() => isCreateOpen = false}>×</button>
      <h2>Nova meta</h2>
      
      <div class="field">
        <label for="input-label">Label *</label>
        <input id="input-label" type="text" placeholder="Ex: Beber água" bind:value={label} />
      </div>
      
      <div class="field">
        <label for="input-desc">Descrição (opcional)</label>
        <input id="input-desc" type="text" placeholder="Ex: 8 copos por dia" bind:value={description} />
      </div>
      
      <div class="field">
        <span class="pseudo-label">Tipo</span>
        <div class="toggle-group">
          <button class:active={type === 'discrete'} onclick={() => type = 'discrete'}>Discreto</button>
          <button class:active={type === 'continuous'} onclick={() => type = 'continuous'}>Contínuo</button>
        </div>
      </div>

      {#if type === 'discrete'}
        <div class="field">
          <label for="input-steps">Passos / Caixas (1-20)</label>
          <input id="input-steps" type="number" min="1" max="20" bind:value={steps} />
        </div>
      {:else}
        <div class="field">
          <label for="input-total">Meta total (unidades)</label>
          <input id="input-total" type="number" min="1" bind:value={totalValue} />
        </div>
        <div class="field">
          <label for="input-boxes">Número de boxes (1-20)</label>
          <input id="input-boxes" type="number" min="1" max="20" bind:value={numberOfBoxes} />
          <small class="hint">Cada box = {(totalValue / (numberOfBoxes || 1)).toFixed(1)} unidades</small>
        </div>
      {/if}

      <div class="actions">
        <button class="btn-secondary" onclick={() => isCreateOpen = false}>Cancelar</button>
        <button class="btn-primary" disabled={!label.trim()} onclick={handleCreate}>Criar</button>
      </div>
    </div>
  </div>
{/if}

{#if updateGoalContext}
  <div class="backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) updateGoalContext = null; }}>
    <div class="modal mini-modal" role="dialog" aria-modal="true">
      <button class="close" onclick={() => updateGoalContext = null}>×</button>
      <h2>{updateGoalContext.isAdd ? 'Adicionar' : 'Remover'} quantidade</h2>
      <p class="subtitle">{updateGoalContext.label} — restam {updateGoalContext.remaining}</p>
      
      <div class="field">
        <input aria-label="Quantidade a atualizar" type="number" min="1" bind:value={amountToAdd} />
      </div>
      
      <div class="actions">
        <button class="btn-secondary" onclick={() => updateGoalContext = null}>Cancelar</button>
        <button class="btn-dark" onclick={handleUpdate}>{updateGoalContext.isAdd ? 'Adicionar' : 'Remover'}</button>
      </div>
    </div>
  </div>
{/if}

{#if isCreateTabOpen}
  <div class="backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) isCreateTabOpen = false; }}>
    <div class="modal mini-modal" role="dialog" aria-modal="true">
      <button class="close" onclick={() => isCreateTabOpen = false}>×</button>
      <h2>Nova aba</h2>
      
      <div class="field">
        <label for="input-tabname">Nome da aba *</label>
        <input id="input-tabname" type="text" placeholder="Ex: Trabalho, Estudos..." bind:value={newTabLabel} />
      </div>
      
      <div class="actions">
        <button class="btn-secondary" onclick={() => isCreateTabOpen = false}>Cancelar</button>
        <button class="btn-primary" disabled={!newTabLabel.trim()} onclick={handleCreateTab}>Criar</button>
      </div>
    </div>
  </div>
{/if}

{#if deleteTabContext}
  {@const goalCount = appState.goals.filter(g => g.tabId === deleteTabContext?.id).length}
  <div class="backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) deleteTabContext = null; }}>
    <div class="modal mini-modal" role="dialog" aria-modal="true">
      <button class="close" onclick={() => deleteTabContext = null}>×</button>
      <h2>Excluir aba</h2>
      <p class="warning-text">
        Tem certeza que deseja excluir a aba <strong>"{deleteTabContext.label}"</strong>?
      </p>
      {#if goalCount > 0}
        <p class="danger-hint">
          ⚠️ Todas as <strong>{goalCount}</strong> meta{goalCount > 1 ? 's' : ''} vinculada{goalCount > 1 ? 's' : ''} a esta aba também {goalCount > 1 ? 'serão apagadas' : 'será apagada'}.
        </p>
      {/if}
      
      <div class="actions">
        <button class="btn-secondary" onclick={() => deleteTabContext = null}>Cancelar</button>
        <button class="btn-danger" onclick={handleDeleteTab}>Excluir aba</button>
      </div>
    </div>
  </div>
{/if}

{#if editGoalContext}
  <div class="backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) editGoalContext = null; }}>
    <div class="modal create-modal" role="dialog" aria-modal="true">
      <button class="close" onclick={() => editGoalContext = null}>×</button>
      <h2>Editar meta</h2>
      
      <div class="field">
        <label for="edit-label">Label *</label>
        <input id="edit-label" type="text" bind:value={editLabel} />
      </div>
      
      <div class="field">
        <label for="edit-desc">Descrição (opcional)</label>
        <input id="edit-desc" type="text" bind:value={editDescription} />
      </div>

      <div class="field">
        <label for="edit-tab">Aba</label>
        <select id="edit-tab" bind:value={editTabId} class="select-input">
          {#each appState.tabs as tab}
            <option value={tab.id}>{tab.label}</option>
          {/each}
        </select>
      </div>
      
      <div class="field">
        <span class="pseudo-label">Tipo</span>
        <div class="toggle-group">
          <button class:active={editType === 'discrete'} onclick={() => editType = 'discrete'}>Discreto</button>
          <button class:active={editType === 'continuous'} onclick={() => editType = 'continuous'}>Contínuo</button>
        </div>
      </div>

      {#if editType === 'discrete'}
        <div class="field">
          <label for="edit-steps">Passos / Caixas (1-20)</label>
          <input id="edit-steps" type="number" min="1" max="20" bind:value={editSteps} />
        </div>
      {:else}
        <div class="field">
          <label for="edit-total">Meta total (unidades)</label>
          <input id="edit-total" type="number" min="1" bind:value={editTotalValue} />
        </div>
        <div class="field">
          <label for="edit-boxes">Número de boxes (1-20)</label>
          <input id="edit-boxes" type="number" min="1" max="20" bind:value={editNumberOfBoxes} />
          <small class="hint">Cada box = {(editTotalValue / (editNumberOfBoxes || 1)).toFixed(1)} unidades</small>
        </div>
        <div class="field">
          <label for="edit-current">Progresso atual (unidades)</label>
          <input id="edit-current" type="number" min="0" max={editTotalValue} bind:value={editCurrentValue} />
        </div>
      {/if}

      <div class="actions">
        <button class="btn-secondary" onclick={() => editGoalContext = null}>Cancelar</button>
        <button class="btn-primary" disabled={!editLabel.trim()} onclick={handleSaveEdit}>Salvar alterações</button>
      </div>
    </div>
  </div>
{/if}

{#if periodResetContext}
  {@const periodText = periodResetContext.periodType === 'semana' ? 'uma nova semana' : `um novo ${periodResetContext.periodType}`}
  <div class="backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) handlePeriodReset(false); }}>
    <div class="modal mini-modal" role="dialog" aria-modal="true">
      <button class="close" onclick={() => handlePeriodReset(false)}>×</button>
      <h2>Novo {periodResetContext.periodType} identificado</h2>
      <p class="warning-text">
        Identificamos que você iniciou {periodText}. Deseja resetar todo o progresso?
      </p>
      
      <div class="actions">
        <button class="btn-secondary" onclick={() => handlePeriodReset(false)}>Não</button>
        <button class="btn-primary" onclick={() => handlePeriodReset(true)}>Sim</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 100; }
  .modal { background: var(--surface); padding: 32px; border-radius: 24px; position: relative; width: 100%; }
  .create-modal { max-width: 480px; }
  .mini-modal { max-width: 400px; }
  .close { position: absolute; top: 24px; right: 24px; font-size: 1.5rem; color: var(--text-muted); }
  h2 { font-size: 1.4rem; margin-bottom: 24px; color: var(--text-dark); }
  .subtitle { font-size: 0.9rem; color: var(--text-muted); margin-bottom: 24px; margin-top: -16px; }
  .warning-text { font-size: 1rem; color: var(--text-dark); margin-bottom: 12px; }
  .danger-hint { font-size: 0.85rem; color: #E53E3E; background: #FFF5F5; border: 1px solid #FED7D7; padding: 10px 14px; border-radius: 10px; margin-bottom: 8px; }
  
  .field { margin-bottom: 20px; display: flex; flex-direction: column; gap: 8px; }
  .field label, .field .pseudo-label { font-size: 0.9rem; color: var(--text-dark); font-weight: 500; }
  .field input, .select-input { padding: 14px; border: 1px solid var(--border); border-radius: 12px; font-size: 1rem; outline: none; transition: border 0.2s; background: #FAFAFA; }
  .field input:focus, .select-input:focus { border-color: var(--primary); }
  .hint { color: var(--text-muted); font-size: 0.8rem; margin-top: 4px; }
  
  .toggle-group { display: flex; background: #F1F5F9; border-radius: 12px; overflow: hidden; padding: 4px; }
  .toggle-group button { flex: 1; padding: 12px; border-radius: 8px; font-weight: 500; color: var(--text-muted); transition: 0.2s; }
  .toggle-group button.active { background: var(--primary); color: white; box-shadow: 0 2px 4px rgba(255, 107, 0, 0.2); }
  
  .actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 32px; }
  .btn-danger { background: #E53E3E; color: white; border-radius: 12px; padding: 12px 20px; font-weight: 600; font-size: 0.95rem; }
  .btn-danger:hover { background: #C53030; }
</style>
