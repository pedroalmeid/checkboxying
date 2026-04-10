<script lang="ts">
  import { appState } from '../store.svelte';

  interface Props {
    isCreateOpen: boolean;
    updateGoalContext: { id: string, label: string, remaining: number, isAdd: boolean } | null;
    isCreateTabOpen: boolean;
    editGoalContext: { id: string, label: string, description: string } | null;
  }
  
  let { 
    isCreateOpen = $bindable(), 
    updateGoalContext = $bindable(),
    isCreateTabOpen = $bindable(),
    editGoalContext = $bindable() 
  }: {
    isCreateOpen: boolean;
    updateGoalContext: { id: string, label: string, remaining: number, isAdd: boolean } | null;
    isCreateTabOpen: boolean;
    editGoalContext: { id: string, label: string, description: string } | null;
  } = $props();

  let label = $state('');
  let description = $state('');
  let type = $state<'discrete' | 'continuous'>('discrete');
  let steps = $state(5);
  let totalValue = $state(100);
  let numberOfBoxes = $state(10);
  let amountToAdd = $state(1);
  let newTabLabel = $state('');

  function resetCreateForm() {
    label = ''; description = ''; type = 'discrete'; steps = 5; totalValue = 100; numberOfBoxes = 10;
  }

  function handleCreate() {
    if (!label) return;
    appState.addGoal({
      tabId: appState.activeTabId, label, description, type,
      ...(type === 'discrete' ? { totalBoxes: steps, completedBoxes: Array(steps).fill(false) } : { totalValue, numberOfBoxes, currentValue: 0 })
    });
    isCreateOpen = false;
    resetCreateForm();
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

  // --- Acessibilidade ---
  function handleGlobalKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      isCreateOpen = false;
      updateGoalContext = null;
      isCreateTabOpen = false;
      editGoalContext = null;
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
          <label for="input-steps">Passos (1-10)</label>
          <input id="input-steps" type="number" min="1" max="10" bind:value={steps} />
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
        <button class="btn-primary" disabled={!label} onclick={handleCreate}>Criar</button>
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

{#if editGoalContext}
  <div class="backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) editGoalContext = null; }}>
    <div class="modal create-modal" role="dialog" aria-modal="true">
      <button class="close" onclick={() => editGoalContext = null}>×</button>
      <h2>Editar meta</h2>
      
      <div class="field">
        <label for="edit-label">Label *</label>
        <input id="edit-label" type="text" bind:value={editGoalContext.label} />
      </div>
      
      <div class="field">
        <label for="edit-desc">Descrição (opcional)</label>
        <input id="edit-desc" type="text" bind:value={editGoalContext.description} />
      </div>
      
      <div class="actions">
        <button class="btn-secondary" onclick={() => editGoalContext = null}>Cancelar</button>
        <button class="btn-primary" disabled={!editGoalContext.label.trim()} onclick={() => {
          appState.updateGoalMeta(editGoalContext!.id, editGoalContext!.label, editGoalContext!.description);
          editGoalContext = null;
        }}>Salvar</button>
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
  
  .field { margin-bottom: 20px; display: flex; flex-direction: column; gap: 8px; }
  .field label, .field .pseudo-label { font-size: 0.9rem; color: var(--text-dark); font-weight: 500; }
  .field input { padding: 14px; border: 1px solid var(--border); border-radius: 12px; font-size: 1rem; outline: none; transition: border 0.2s; background: #FAFAFA; }
  .field input:focus { border-color: var(--primary); }
  .hint { color: var(--text-muted); font-size: 0.8rem; margin-top: 4px; }
  
  .toggle-group { display: flex; background: #F1F5F9; border-radius: 12px; overflow: hidden; padding: 4px; }
  .toggle-group button { flex: 1; padding: 12px; border-radius: 8px; font-weight: 500; color: var(--text-muted); transition: 0.2s; }
  .toggle-group button.active { background: var(--primary); color: white; box-shadow: 0 2px 4px rgba(255, 107, 0, 0.2); }
  
  .actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 32px; }
</style>