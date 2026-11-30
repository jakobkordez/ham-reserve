<script lang="ts">
	import '@fontsource-variable/atkinson-hyperlegible-next';
	import '@fontsource-variable/atkinson-hyperlegible-mono';
	import Header from '$lib/components/header.svelte';
	import { createAuthContext } from '$lib/stores/auth-state.svelte';
	import '../app.css';

	createAuthContext();

	let { children } = $props();
</script>

<svelte:head>
	<title>Ham Reserve</title>
</svelte:head>

<Header />

<main class="pb-16">
	{@render children()}
</main>
