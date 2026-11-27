import type { Config } from 'tailwindcss';
import defaultTheme from 'tailwindcss/defaultTheme';

import daisyui from 'daisyui';

const shape = {
	'--rounded-box': '0.75rem',
	'--rounded-btn': '0.5rem',
	'--rounded-badge': '9999px',
	'--animation-btn': '0.15s',
	'--animation-input': '0.15s',
	'--btn-focus-scale': '0.98',
	'--tab-radius': '0.5rem'
};

export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],

	theme: {
		container: {
			center: true,
			padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' },
			screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1200px' }
		},
		extend: {
			fontFamily: {
				sans: ['"IBM Plex Sans Variable"', '"IBM Plex Sans"', ...defaultTheme.fontFamily.sans],
				mono: ['"IBM Plex Mono"', ...defaultTheme.fontFamily.mono]
			}
		}
	},

	daisyui: {
		themes: [
			{
				hamlight: {
					'color-scheme': 'light',
					primary: '#2747d6',
					'primary-content': '#ffffff',
					secondary: '#0f766e',
					'secondary-content': '#ffffff',
					accent: '#f5a524',
					'accent-content': '#1f1300',
					neutral: '#151a21',
					'neutral-content': '#d8dde5',
					'base-100': '#ffffff',
					'base-200': '#f3f4f7',
					'base-300': '#e1e4ea',
					'base-content': '#151a21',
					info: '#2563eb',
					'info-content': '#ffffff',
					success: '#22a55b',
					'success-content': '#03170b',
					warning: '#f0a313',
					'warning-content': '#1f1300',
					error: '#dc2626',
					'error-content': '#ffffff',
					...shape
				}
			},
			{
				hamdark: {
					'color-scheme': 'dark',
					primary: '#8197ff',
					'primary-content': '#0a0f2a',
					secondary: '#2dd4bf',
					'secondary-content': '#04211d',
					accent: '#fbbf24',
					'accent-content': '#1f1300',
					neutral: '#0b0e12',
					'neutral-content': '#c9d0da',
					'base-100': '#161b22',
					'base-200': '#0f1318',
					'base-300': '#29303a',
					'base-content': '#e3e7ee',
					info: '#60a5fa',
					'info-content': '#04122a',
					success: '#3ecf7e',
					'success-content': '#03170b',
					warning: '#f5b83d',
					'warning-content': '#1f1300',
					error: '#f87171',
					'error-content': '#2a0505',
					...shape
				}
			}
		],
		darkTheme: 'hamdark',
		logs: false
	},

	plugins: [daisyui]
} as Config;
