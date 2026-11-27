import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import CompareStage from '../components/CompareStage';
import ManifestoFooter from '../components/ManifestoFooter';
import { GAUGES } from '../gauges/registry';
import { readUrlState } from '../lib/url';
import desktopGlass from './assets/chrono-windscreen-desktop.webp';
import mobileGlass from './assets/chrono-windscreen-mobile.webp';
import mirror from './assets/chrono-rearview-mirror.webp';
import { mountExhibition } from './controller';
import markup from './exhibition.html?raw';
import './exhibition.css';

export default function ExhibitionApp() {
  const host = useRef<HTMLDivElement>(null);
  const [locale, setLocale] = useState(() => readUrlState().lang);
  const [panel, setPanel] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const container = host.current!;
    container.innerHTML = markup;
    const root = container.querySelector<HTMLElement>('#chrono-motion')!;
    root.querySelector<HTMLImageElement>('[data-windscreen-desktop]')!.src = desktopGlass;
    root.querySelector<HTMLSourceElement>('[data-windscreen-mobile]')!.srcset = mobileGlass;
    root.querySelector<HTMLImageElement>('[data-mirror-image]')!.src = mirror;
    const unmount = mountExhibition(root, { onLocale: setLocale, onPanel: setPanel });
    return () => {
      unmount();
      container.replaceChildren();
    };
  }, []);

  return (
    <>
      <div ref={host} />
      {panel && createPortal(
        panel.dataset.panelContent === 'compare'
          ? <CompareStage gauges={GAUGES} locale={locale} />
          : <ManifestoFooter locale={locale} />,
        panel,
      )}
    </>
  );
}
