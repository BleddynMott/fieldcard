import '@fontsource/bowlby-one/400.css';
import '@fontsource/outfit/400.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/800.css';
import '@fontsource/bungee/400.css';
import '@fontsource/doto/900.css';
import '../design/tokens.css';
import './app.css';
import './stage.css';
import { mount } from 'svelte';
import App from './App.svelte';
import Bench from './screens/Bench.svelte';

// ?bench=a..d shows the shared pieces (preview and dev builds only; G-05)
const q = new URLSearchParams(location.search);
const bench = (import.meta.env.DEV || import.meta.env.VITE_PREVIEW === '1') && q.has('bench');
if (bench) mount(Bench, { target: document.getElementById('app')!, props: { board: q.get('bench') || 'a' } });
else mount(App, { target: document.getElementById('app')! });
