/* Prepara le pagine del sito pubblicato: stessa app, scritta in HTML per i motori di ricerca. */
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App from './App';
import { primePage, withTourCards } from '@/pages/content';

export function render(route: string, data?: Parameters<typeof primePage>[1]) {
  if (data) primePage(route, withTourCards(data, renderToStaticMarkup));
  return renderToString(<App />);
}
