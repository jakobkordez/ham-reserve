<script lang="ts">
	import '@fontsource-variable/ibm-plex-sans';
	import '@fontsource/ibm-plex-mono/400.css';
	import '@fontsource/ibm-plex-mono/500.css';
	import '@fontsource/ibm-plex-mono/600.css';
	import Header from '$lib/components/header.svelte';
	import { createAuthContext } from '$lib/stores/auth-state.svelte';
	import '../app.css';

	createAuthContext();

	let { children } = $props();
</script>

<svelte:head>
	<title>Ham Reserve</title>
</svelte:head>

<div class="flex min-h-screen flex-col">
	<Header />

	<main class="flex-1">
		{@render children()}
	</main>

	<footer class="border-t border-base-300">
		<div
			class="container flex flex-col gap-1 py-6 text-xs text-base-content/55 sm:flex-row sm:justify-between"
		>
			<span>Ham Reserve · rezervacije posebnih klicnih znakov</span>
			<span>Vsi časi so v UTC.</span>
		</div>
	</footer>
</div>
