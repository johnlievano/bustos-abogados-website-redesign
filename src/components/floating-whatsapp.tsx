'use client';
import { useTranslation } from '@/components/language-provider';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { BrandIcon } from '@/components/brand-icon';
import { contact } from '@/lib/content';

const message = 'Hola, vi su página web y quisiera consultar con Bustos Abogados.';

export function FloatingWhatsApp() {
  const { t } = useTranslation();

  const [visible, setVisible] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const showBackToTop = visible && !footerVisible;
  const number = contact.tel.slice(1);

  useEffect(() => {
    function update() {
      setVisible(window.scrollY > 260);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const footer = document.querySelector('.footer-editorial');
    if (!footer) return;

    const observer = new IntersectionObserver(([entry]) => {
      setFooterVisible(entry.isIntersecting);
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (<>
    {/* código nuevo edizon */}
    <a
      className="back-to-top-float"
      href="#inicio-pagina"
      data-visible={showBackToTop}
      tabIndex={showBackToTop ? undefined : -1}
      aria-hidden={!showBackToTop}
      aria-label={t("Volver arriba")}
      onClick={(event) => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    >
      <ArrowUp size={23} aria-hidden="true" />
    </a>
    <a className="whatsapp-float" data-visible={visible} href={`https://wa.me/${number}?text=${encodeURIComponent(t(message))}`}
      target="_blank" rel="noopener noreferrer" tabIndex={visible ? undefined : -1}
      aria-hidden={!visible} aria-label={t("Escribir por WhatsApp al ${contact.phone}").replace("${contact.phone}", String(contact.phone))}>
      <span className="whatsapp-tooltip" aria-hidden="true">{t("Habla con un asesor")}</span>
      <BrandIcon name="WhatsApp" size={28} />
    </a>
  </>);
}
