<script lang="ts">
	import { getAuthContext } from '$lib/stores/auth-state.svelte';

	const { class: className = '' }: { class?: string } = $props();

	const auth = getAuthContext();
</script>

{#if auth.user?.passwordResetRequired === true}
	<div
		class="flex flex-wrap items-center justify-between gap-3 rounded-box bg-warning/25 px-4 py-3 text-sm {className}"
		role="alert"
	>
		Geslo je začasno. Zamenjaj ga.
		<a href="/profile/edit" class="btn btn-surface btn-sm">Zamenjaj geslo</a>
	</div>
{/if}
