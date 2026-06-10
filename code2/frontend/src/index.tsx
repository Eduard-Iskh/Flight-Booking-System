import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';

import './index.css';
import App from './App';


const theme = createTheme({
	palette: {
		primary: {
			main: '#0f5ea8',
			dark: '#0a3c6c',
			light: '#5c97d6',
		},
		secondary: {
			main: '#0f766e',
			light: '#2dd4bf',
			dark: '#115e59',
		},
		background: {
			default: '#eef4fb',
			paper: 'rgba(255, 255, 255, 0.92)',
		},
		text: {
			primary: '#14324a',
		},
	},
	shape: {
		borderRadius: 18,
	},
	typography: {
		fontFamily: '"Segoe UI", "Trebuchet MS", "Inter", sans-serif',
		h1: {
			fontWeight: 800,
		},
		h2: {
			fontWeight: 800,
		},
		h3: {
			fontWeight: 700,
		},
		button: {
			textTransform: 'none',
			fontWeight: 700,
		},
	},
	components: {
		MuiCssBaseline: {
			styleOverrides: {
				body: {
					background: 'radial-gradient(circle at top, #f9fcff 0%, #eef4fb 42%, #dfeaf6 100%)',
				},
			},
		},
		MuiPaper: {
			styleOverrides: {
				root: {
					backdropFilter: 'blur(18px)',
				},
			},
		},
		MuiTextField: {
			defaultProps: {
				variant: 'outlined',
			},
		},
	},
});

const root = ReactDOM.createRoot(
	document.getElementById('root') as HTMLElement
);

root.render(
	<ThemeProvider theme={ theme }>
		<CssBaseline />
		<BrowserRouter>
			<App />
		</BrowserRouter>
	</ThemeProvider>
);
