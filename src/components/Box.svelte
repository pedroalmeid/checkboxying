<script lang="ts">
  let { fillPercentage = 0, isBar = false, onclick }: { fillPercentage?: number, isBar?: boolean, onclick?: () => void } = $props();
  let innerWidth = $derived(Math.max(0, Math.min(100, fillPercentage)));
</script>

<button class="box-container" class:bar={isBar} {onclick} aria-label="Meta box">
  <div class="box-fill" style="width: {innerWidth}%"></div>
</button>

<style>
  .box-container {
    width: 64px; height: 64px;
    border: 2px solid var(--border);
    border-radius: 16px;
    overflow: hidden;
    background: var(--surface);
    transition: border-color 0.2s;
    display: block; padding: 0;
  }
  .box-container:hover { border-color: var(--border-focus); }
  .box-container.bar { width: 100%; max-width: 500px; height: 32px; border-radius: 16px; border: none; background: #F1F5F9; cursor: pointer; position: relative; }
  .box-fill { height: 100%; background-color: var(--green); transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
</style>