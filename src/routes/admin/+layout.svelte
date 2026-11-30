<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { Role } from '$lib/enums/role.enum';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';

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

<div class="container flex flex-col gap-6 py-8">
	<nav class="flex gap-1 self-start rounded-btn bg-base-300/60 p-1" aria-label="Administracija">
		{#each subPages as { name, href }}
			{@const active = pathname.startsWith(href)}
			<a
				{href}
				class="rounded-[0.375rem] px-3 py-1 text-sm {active
					? 'bg-base-100 font-medium shadow-sm'
					: 'text-base-content/60 hover:text-base-content'}"
				aria-current={active ? 'page' : undefined}
			>
				{name}
			</a>
		{/each}
	</nav>

	{@render children()}
</div>
