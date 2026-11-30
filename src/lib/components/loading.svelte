<script lang="ts">
	let { class: className = 'py-12' }: { class?: string } = $props();
</script>

<div class="flex justify-center {className}" role="status" aria-label="Nalaganje">
	<span class="loading loading-spinner loading-sm text-base-content/40"></span>
</div>
