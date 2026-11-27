<script lang="ts">
	import { page } from '$app/stores';
	import { Role } from '$lib/enums/role.enum';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import {
		faChevronDown,
		faRightFromBracket,
		faShieldHalved,
		faUser
	} from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
	import Clock from './clock.svelte';
	import Logo from './logo.svelte';
	import ThemeToggle from './theme-toggle.svelte';

	let menuOpen = $state(false);

	const auth = getAuthContext();

	const isAdmin = $derived(auth.user?.roles.includes(Role.Admin) ?? false);
	const path = $derived($page.url.pathname);

	const initials = $derived.by(() => {
		const user = auth.user;
		if (!user) return '';
		const parts = (user.name ?? '').trim().split(/\s+/).filter(Boolean);
		if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
		return user.username.slice(0, 2).toUpperCase();
	});

	const navClass = (active: boolean) =>
		`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
			active
				? 'bg-white/10 text-neutral-content'
				: 'text-neutral-content/65 hover:bg-white/5 hover:text-neutral-content'
		}`;
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (menuOpen = false)} />

<header class="sticky top-0 z-30 border-b border-white/[0.06] bg-neutral text-neutral-content">
	<div class="container grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3">
		<div class="flex min-w-0 items-center gap-6">
			<Logo />
			<nav class="hidden items-center gap-1 md:flex" aria-label="Glavna navigacija">
				<a
					href="/"
					class={navClass(!path.startsWith('/admin') && !path.startsWith('/profile'))}
					aria-current={path === '/' ? 'page' : undefined}
				>
					Dogodki
				</a>
				{#if isAdmin}
					<a href="/admin/events" class={navClass(path.startsWith('/admin'))}>Administracija</a>
				{/if}
			</nav>
		</div>

		<Clock />

		<div class="flex items-center justify-end gap-1.5">
			<ThemeToggle />

			{#if auth.user}
				<div class="relative">
					<button
						class="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 transition-colors hover:bg-white/10"
						onclick={() => (menuOpen = !menuOpen)}
						aria-expanded={menuOpen}
						aria-haspopup="menu"
					>
						<span
							class="grid size-8 place-items-center rounded-full bg-primary/90 text-xs font-semibold text-primary-content"
							aria-hidden="true"
						>
							{initials}
						</span>
						<span class="hidden font-mono text-sm font-medium sm:inline">{auth.user.username}</span>
						<Fa icon={faChevronDown} class="hidden text-[10px] opacity-60 sm:block" />
					</button>

					{#if menuOpen}
						<button
							class="fixed inset-0 z-40 cursor-default"
							tabindex="-1"
							aria-label="Zapri meni"
							onclick={() => (menuOpen = false)}
						></button>
						<div
							class="absolute right-0 top-full z-50 mt-2 w-64 rounded-box border border-base-300 bg-base-100 p-1.5 text-base-content shadow-xl"
							role="menu"
						>
							<div class="px-3 pb-2 pt-1.5">
								<div class="truncate text-sm font-semibold">{auth.user.name}</div>
								<div class="font-mono text-xs text-base-content/60">{auth.user.username}</div>
							</div>
							<div class="my-1 border-t border-base-300"></div>
							<a
								href="/profile"
								role="menuitem"
								class="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-base-200"
								onclick={() => (menuOpen = false)}
							>
								<Fa icon={faUser} class="w-4 text-base-content/50" />
								Profil in rezervacije
							</a>
							{#if isAdmin}
								<a
									href="/admin/events"
									role="menuitem"
									class="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-base-200"
									onclick={() => (menuOpen = false)}
								>
									<Fa icon={faShieldHalved} class="w-4 text-base-content/50" />
									Administracija
								</a>
							{/if}
							<div class="my-1 border-t border-base-300"></div>
							<button
								role="menuitem"
								class="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-error hover:bg-error/10"
								onclick={() => {
									auth.logout();
									menuOpen = false;
								}}
							>
								<Fa icon={faRightFromBracket} class="w-4" />
								Odjava
							</button>
						</div>
					{/if}
				</div>
			{:else if auth.user === null}
				<a href="/login" class="btn btn-primary btn-sm">Prijava</a>
			{/if}
		</div>
	</div>
</header>
