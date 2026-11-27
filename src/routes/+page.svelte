<script lang="ts">
	import CurrentEvents from '$lib/components/current-events.svelte';
	import ResetPasswordAlert from '$lib/components/reset-password-alert.svelte';

	const steps = [
		['Izberi dogodek', 'Poišči posebni klicni znak, ki ga želiš aktivirati.'],
		['Rezerviraj termin', 'Preveri zasedenost pasov in izberi prost termin.'],
		['Oddaj dnevnik', 'Po zaključku naloži dnevnik zvez v formatu ADIF.']
	];
</script>

<div class="container flex flex-col gap-10 py-8 sm:py-12">
	<ResetPasswordAlert />

	<section class="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
		<div class="max-w-2xl">
			<p class="eyebrow">Posebni klicni znaki</p>
			<h1 class="page-title mt-2">Rezerviraj svoj termin v etru</h1>
			<p class="muted mt-3 text-base leading-relaxed sm:text-lg">
				Operaterji si čas na posebnih klicnih znakih razdelijo po pasovih in načinih dela, da se
				aktivacije ne prekrivajo.
			</p>
		</div>

		<ol class="grid gap-3 sm:grid-cols-3 lg:w-[38rem]">
			{#each steps as [title, text], i}
				<li class="flex gap-3 rounded-box border border-base-300 bg-base-100/60 p-4">
					<span class="font-mono text-sm font-semibold text-primary">0{i + 1}</span>
					<div>
						<div class="text-sm font-semibold">{title}</div>
						<div class="mt-0.5 text-xs leading-relaxed text-base-content/60">{text}</div>
					</div>
				</li>
			{/each}
		</ol>
	</section>

	<CurrentEvents />
</div>
