/*
Por qué te di este código: aplica los estilos, tipografías y diseño reales de la landing de Bustos Abogados dentro de la vista previa privada del editor.
Qué lógica usé: crea un layout específico para la ruta /preview que carga las hojas de estilo globales, interiores y editoriales junto con la fuente Montserrat local, sin depender de los parámetros de idioma de las rutas públicas.
Por qué este enfoque: evita que la vista previa se vea sin estilos o como texto plano y garantiza que el editor muestre exactamente la web real del repositorio.
Qué hace paso a paso: carga la fuente local Montserrat, importa los archivos CSS del sitio y envuelve el contenido de la vista previa en la estructura HTML raíz con la variable tipográfica aplicada.
*/
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import '../globals.css';
import '../interior.css';
import '../editorial.css';

const montserrat = localFont({
  src: '../fonts/montserrat.woff2',
  weight: '400 800',
  variable: '--font-montserrat',
  display: 'swap',
});

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body id="inicio-pagina" className={montserrat.variable}>
        {children}
      </body>
    </html>
  );
}
