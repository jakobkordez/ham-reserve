import type { Config } from 'tailwindcss';
import defaultTheme from 'tailwindcss/defaultTheme';

import daisyui from 'daisyui';

const shape = {
	'--rounded-box': '0.75rem',
	'--rounded-btn': '0.5rem',
	'--rounded-badge': '9999px',
	'--animation-btn': '0.15s',
	'--animation-input': '0.15s',
	'--btn-focus-scale': '0.98'
};

export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],

	theme: {
		container: {
			center: true,
			padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' },
			screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1120px' }
		},
		extend: {
			fontFamily: {
				sans: ['"Atkinson Hyperlegible Next Variable"', ...defaultTheme.fontFamily.sans],
				mono: ['"Atkinson Hyperlegible Mono Variable"', ...defaultTheme.fontFamily.mono]
			}
		}
	},

	daisyui: {
		themes: [
			{
				// The site's original colours.
				hamlight: {
					'color-scheme': 'light',
					primary: '#06b6d4',
					'primary-content': '#ffffff',
					secondary: '#eab308',
					'secondary-content': '#130c00',
					accent: '#fb923c',
					'accent-content': '#150801',
					neutral: '#22272f',
					'neutral-content': '#d3d6da',
					'base-100': '#ffffff',
					'base-200': '#f0f0f0',
					'base-300': '#e6e6e6',
					'base-content': '#161616',
					info: '#06b6d4',
					'info-content': '#000c10',
					success: '#22c55e',
					'success-content': '#000e03',
					warning: '#facc15',
					'warning-content': '#150f00',
					error: '#ef4444',
					'error-content': '#140202',
					...shape
				}
			},
			{
				// Same hues on the original slate.
				hamdark: {
					'color-scheme': 'dark',
					primary: '#06b6d4',
					'primary-content': '#000c10',
					secondary: '#eab308',
					'secondary-content': '#130c00',
					accent: '#fb923c',
					'accent-content': '#150801',
					neutral: '#15181d',
					'neutral-content': '#d3d6da',
					'base-100': '#22272f',
					'base-200': '#1a1e24',
					'base-300': '#363c46',
					'base-content': '#d3d6da',
					info: '#06b6d4',
					'info-content': '#000c10',
					success: '#22c55e',
					'success-content': '#000e03',
					warning: '#facc15',
					'warning-content': '#150f00',
					error: '#f87171',
					'error-content': '#140202',
					...shape
				}
			}
		],
		darkTheme: 'hamdark',
		logs: false
	},

	plugins: [daisyui]
} as Config;
