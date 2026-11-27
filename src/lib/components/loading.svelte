<script lang="ts">
	let { class: className = 'py-12' }: { class?: string } = $props();
</script>

<div class="flex justify-center {className}" role="status">
	<span class="loading loading-spinner loading-md text-primary"></span>
	<span class="sr-only">Nalaganje …</span>
</div>
