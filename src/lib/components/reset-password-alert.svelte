<script lang="ts">
	import { Fa } from 'svelte-fa';
	import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';

	const { class: className = '' }: { class?: string } = $props();

	const auth = getAuthContext();
</script>

{#if auth.user?.passwordResetRequired === true}
	<div
		class="flex flex-col gap-3 rounded-box border border-warning/50 bg-warning/10 px-4 py-3 sm:flex-row sm:items-center {className}"
		role="alert"
	>
		<div class="flex flex-1 items-center gap-3">
			<Fa icon={faTriangleExclamation} class="shrink-0 text-warning" />
			<span class="text-sm">
				<span class="font-semibold">Zamenjaj geslo.</span>
				Tvoje geslo je nastavil administrator, zato ga čim prej spremeni.
			</span>
		</div>
		<a href="/profile/edit" class="btn btn-sm self-start sm:self-auto">Zamenjaj zdaj</a>
	</div>
{/if}
