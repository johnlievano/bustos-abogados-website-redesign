import Image from 'next/image';
import { LocalizedLink as Link } from '@/components/language-provider';
import { MaskTitle } from '@/components/mask-title';
import { getTranslation } from '@/lib/i18n-server';

const copy = {
  es: {
    subtitle: 'Guía práctica por abogados de propiedad intelectual',
    intro: 'Las marcas, los lemas comerciales y otros signos distintivos permiten identificar productos o servicios. En Colombia, la Decisión 486 de la Comunidad Andina establece el marco aplicable a las marcas que se pueden solicitar ante la Superintendencia de Industria y Comercio (SIC).',
    team: 'Nuestros abogados',
    support: 'le acompañan en Colombia y Estados Unidos con la búsqueda de antecedentes, una opinión sobre registrabilidad y la presentación de la solicitud ante la autoridad correspondiente.',
    search: '¿Qué es una búsqueda de antecedentes marcarios?',
    alt: 'Lupa sobre los símbolos de marca registrada y marca comercial',
    report: 'Antes de solicitar el registro, revisamos el signo y los productos o servicios que identificará. Preparamos un informe escrito sobre marcas similares y una opinión sobre la posibilidad de registro y los riesgos de confusión.',
    scope: 'El alcance del informe depende del mercado de interés.',
    markets: [
      ['Estados Unidos', 'La búsqueda puede cubrir registros y solicitudes federales, registros estatales como los de Florida o Arizona y marcas utilizadas en el comercio sin registro federal (common law).'],
      ['Colombia', 'Revisamos las solicitudes y los registros que figuran en la base de datos de la SIC.'],
      ['Búsqueda internacional', 'Preparamos informes especializados para los mercados que la empresa quiera evaluar en distintas regiones.'],
    ],
    questions: [
      ['¿Conviene pedir una opinión jurídica después de la búsqueda?', 'Depende del caso. Si todavía está definiendo el nombre, la identidad visual o la estrategia de lanzamiento, una opinión jurídica puede ayudarle a decidir cuánto invertir. El análisis considera la similitud de los signos y los productos o servicios que distinguen.'],
      ['¿Qué pasa si alguien ya registró una marca similar?', 'Si existe riesgo de confusión, el titular puede enviar una carta de cese y desistimiento y pedir que se suspenda el uso de la marca. En Colombia, una controversia de infracción puede llegar a los jueces o a la SIC en ejercicio de funciones jurisdiccionales, con pretensiones como la indemnización de perjuicios, según el caso. Revisar antecedentes antes del lanzamiento ayuda a identificar esos riesgos.'],
      ['¿Debo registrar mi marca en todos los países?', 'Priorice los países donde comercializa sus productos o servicios y aquellos a los que planea expandirse. La protección es territorial, así que la estrategia depende de sus mercados y planes de crecimiento.'],
      ['¿Está pensando exportar a Estados Unidos?', 'Conviene evaluar la protección de marca en Estados Unidos antes de exportar. Si todavía no usa la marca en el comercio estadounidense y tiene una intención de buena fe de hacerlo, puede evaluar una solicitud por intención de uso (Intent to Use). Para completar el registro bajo esa base deberá acreditar el uso. Para ciertas marcas ya registradas en Estados Unidos, la inscripción ante Aduanas (CBP) es un trámite separado que puede ayudar a combatir mercancías infractoras.'],
    ],
  },
  en: {
    subtitle: 'A practical guide from intellectual property lawyers',
    intro: 'Trademarks, commercial slogans, and other distinctive signs identify goods or services. In Colombia, Andean Community Decision 486 sets the framework for trademarks that may be filed with the Superintendence of Industry and Commerce (SIC).',
    team: 'Our lawyers',
    support: 'assist with clearance searches, registrability opinions, and filing applications with the relevant authorities in Colombia and the United States.',
    search: 'What is a trademark clearance search?',
    alt: 'Magnifying glass over registered trademark and trademark symbols',
    report: 'Before filing, we review the mark and the goods or services it will identify. We prepare a written report on similar marks and an opinion on the prospects for registration and the risk of confusion.',
    scope: 'The scope of the report depends on the market you want to assess.',
    markets: [
      ['United States', 'The search may cover federal applications and registrations, state registrations in places such as Florida or Arizona, and marks used in commerce without federal registration (common law).'],
      ['Colombia', 'We review applications and registrations in the SIC database.'],
      ['International searches', 'We prepare specialized reports for the markets a business wants to assess across different regions.'],
    ],
    questions: [
      ['Is a legal opinion useful after a clearance search?', 'It depends on the case. If you are still choosing a name, visual identity, or launch strategy, a legal opinion can help you decide how much to invest. The analysis considers similarities between the marks and the goods or services they distinguish.'],
      ['What if someone has already registered a similar mark?', 'If there is a likelihood of confusion, the owner may send a cease-and-desist letter asking you to stop using the mark. In Colombia, an infringement dispute may reach the courts or the SIC acting in its judicial capacity, with claims such as damages depending on the case. A pre-launch clearance search can help identify those risks.'],
      ['Should I register my trademark in every country?', 'Prioritize countries where you sell your goods or services and those where you plan to expand. Protection is territorial, so your strategy depends on your markets and growth plans.'],
      ['Planning to export to the United States?', 'Consider U.S. trademark protection before exporting. If you have a bona fide intention to use the mark in U.S. commerce, an Intent to Use application may be an option. To complete registration on that basis, you will need to demonstrate use. For certain marks already registered in the United States, recordation with U.S. Customs and Border Protection (CBP) is a separate procedure that can help address infringing goods.'],
    ],
  },
};

export async function TrademarkGuide() {
  const { language } = await getTranslation();
  const guide = copy[language];

  return (
    <article className="trademark-guide">
      <MaskTitle>{guide.subtitle}</MaskTitle>
      <p className="service-lead">{guide.intro}</p>
      <p><Link href="/firma#equipo">{guide.team}</Link> {guide.support}</p>
      <section className="service-block">
        <MaskTitle as="h3">{guide.search}</MaskTitle>
        <div className="trademark-search-overview">
          <Image src="/images/busqueda-antecedentes-marcarios.webp" alt={guide.alt} width={179} height={179} />
          <p>{guide.report}</p>
        </div>
        <p>{guide.scope}</p>
        <dl className="trademark-market-list">
          {guide.markets.map(([title, detail]) => (
            <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>
          ))}
        </dl>
      </section>
      {guide.questions.map(([question, answer]) => (
        <section className="service-block" key={question}>
          <MaskTitle as="h3">{question}</MaskTitle>
          <p>{answer}</p>
        </section>
      ))}
    </article>
  );
}
