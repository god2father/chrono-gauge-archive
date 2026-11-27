import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/theme.css';
import ExhibitionApp from './exhibition/ExhibitionApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ExhibitionApp />
  </StrictMode>
);
