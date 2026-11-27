<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { Role } from '$lib/enums/role.enum';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { faShieldHalved } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	const auth = getAuthContext();

	const pathname = $derived($page.url.pathname);

	const subPages = [
		{ name: 'Dogodki', href: '/admin/events' },
		{ name: 'Uporabniki', href: '/admin/users' }
	];

	$effect(() => {
		if (auth.user === undefined) return;
		if (!auth.user?.roles.includes(Role.Admin)) goto('/');
	});

	let { children } = $props();
</script>

<svelte:head>
	<title>Administracija · Ham Reserve</title>
</svelte:head>

<div class="container flex flex-col gap-8 py-8 sm:py-10">
	<div class="flex flex-col gap-4 border-b border-base-300">
		<div class="flex items-center gap-2 text-base-content/55">
			<Fa icon={faShieldHalved} class="text-xs" />
			<span class="eyebrow">Administracija</span>
		</div>
		<nav class="-mb-px flex gap-6" aria-label="Administracija">
			{#each subPages as { name, href }}
				{@const active = pathname.startsWith(href)}
				<a
					{href}
					class="border-b-2 pb-3 text-sm font-medium transition-colors {active
						? 'border-primary text-base-content'
						: 'border-transparent text-base-content/60 hover:text-base-content'}"
					aria-current={active ? 'page' : undefined}
				>
					{name}
				</a>
			{/each}
		</nav>
	</div>

	{@render children()}
</div>
