import { createRoot } from 'react-dom/client';
import './styles/styles.css';
import { pages } from './pages/registry.js';

const root = document.getElementById('root');
const Page = pages[root.dataset.page];
createRoot(root).render(<Page />);
