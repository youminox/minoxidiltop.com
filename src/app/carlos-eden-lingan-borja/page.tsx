import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE_NAME, SITE_URL } from "@/data/brands";

const PAGE_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title:
    "Carlos Eden Lingan Borja (Charlie Lingan) — Titular y Fundador | MinoxidilTop.com",
  description:
    "Declaración oficial de titularidad y transparencia editorial de MinoxidilTop.com, propiedad de Carlos Eden Lingan Borja (Charlie Lingan). Misión del portal comparativo de Minoxidil en Perú y Estados Unidos, trayectoria empresarial y contacto oficial.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title:
      "Carlos Eden Lingan Borja (Charlie Lingan) — Titular Oficial | MinoxidilTop.com",
    description:
      "Conoce al titular legal y director editorial de MinoxidilTop.com, nuestro propósito comparativo en marcas de Minoxidil para Perú y EE. UU., y el canal oficial de contacto.",
    url: PAGE_URL,
    siteName: SITE_NAME,
    locale: "es_PE",
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Carlos Eden Lingan Borja (Charlie Lingan) | Titular de MinoxidilTop.com",
    description:
      "Página oficial de titularidad, transparencia E-E-A-T y contacto directo del fundador de MinoxidilTop.com.",
  },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  name: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de MinoxidilTop.com",
  url: PAGE_URL,
  inLanguage: "es",
  dateModified: "2026-12-23",
  isPartOf: {
    "@type": "WebSite",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
  },
  mainEntity: {
    "@type": "Person",
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    jobTitle: "Fundador, Titular Legal y Director Editorial",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    knowsAbout: [
      "Comparativas de marcas de Minoxidil en Perú y Estados Unidos",
      "Comercio electrónico y marcas propias",
      "Transparencia editorial y publicación digital",
    ],
  },
};

const BRAND_CREDENTIALS = [
  {
    name: "You Minox",
    role: "Cuidado capilar y dermocosmética",
    summary:
      "Experiencia directa en desarrollo de producto, cumplimiento sanitario y atención a miles de usuarios que buscan soluciones capilares confiables.",
  },
  {
    name: "Venzzio",
    role: "Construcción de marca y comercio digital",
    summary:
      "Operación enfocada en diseño, posicionamiento comercial y estándares de calidad consistentes para consumidores exigentes.",
  },
  {
    name: "Proflimsa",
    role: "Operación empresarial y abastecimiento",
    summary:
      "Trayectoria en gestión comercial, logística y relaciones de largo plazo que respaldan un enfoque riguroso en la evaluación de productos.",
  },
];

export default function CarlosEdenLinganBorjaPage() {
  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />

      <main className="flex-1 bg-white">
        {/* Hero Band (Variant 2: Editorial Dark Header) */}
        <section className="relative overflow-hidden bg-slate-950 text-white border-b border-slate-800">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(5,150,105,0.22),transparent_55%)] pointer-events-none" />
          <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
            <nav
              aria-label="Ruta de navegación"
              className="mb-6 flex items-center gap-2 text-xs font-medium text-slate-400"
            >
              <Link href="/" className="hover:text-emerald-400 transition-colors">
                Inicio
              </Link>
              <span>/</span>
              <span className="text-emerald-400">Titularidad y Dirección</span>
            </nav>

            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <span>Transparencia Editorial · MinoxidilTop.com</span>
            </div>

            <h1 className="mt-5 max-w-4xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Carlos Eden Lingan Borja{" "}
              <span className="text-emerald-400">(Charlie Lingan)</span>
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
              <strong>minoxidiltop.com</strong> es propiedad de{" "}
              <strong className="text-white">
                CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
              </strong>
              , fundador, titular legal y director editorial responsable de los
              cuadros comparativos, criterios de evaluación y mantenimiento
              continuo de esta publicación, en línea con los lineamientos de{" "}
              <strong className="text-white">Google AdSense</strong>, el{" "}
              <strong className="text-white">
                Acuerdo Operativo de Amazon Afiliados
              </strong>{" "}
              y los principios de calidad{" "}
              <strong className="text-white">E-E-A-T</strong> de Google.
            </p>
          </div>
        </section>

        {/* Main Content Grid (Variant 2: Asymmetric Editorial Split) */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Primary Niche Purpose Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
                <span className="inline-block rounded-lg bg-emerald-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-800 border border-emerald-200">
                  Propósito del Proyecto
                </span>
                <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
                  Por qué nació MinoxidilTop.com para evaluar marcas de Minoxidil en Perú y EE. UU.
                </h2>
                <div className="mt-4 space-y-4 text-slate-700 leading-relaxed">
                  <p>
                    Al investigar tratamientos con Minoxidil para barba, entradas
                    o cejas, muchos compradores en Perú y Estados Unidos se
                    enfrentan a fichas incompletas, diferencias poco claras entre
                    formatos en crema, espuma o loción líquida, y un mercado
                    saturado de reventas sin respaldo sanitario. MinoxidilTop.com
                    surgió para ordenar toda esa información técnica en un solo
                    lugar comprensible y verificable.
                  </p>
                  <p>
                    En nuestras guías y tablas comparativas contrastamos
                    vehículos dermocosméticos, tolerancia cutánea, disponibilidad
                    en Amazon y tiendas oficiales, estatus sanitario y relación
                    costo-rendimiento. El objetivo práctico es ahorrar tiempo y
                    dinero al lector, ofreciéndole criterios transparentes para
                    evitar falsificaciones y elegir la alternativa adecuada según
                    su rutina y sensibilidad de piel.
                  </p>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                      Datos Claros
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Cuadros 1 vs 1 sobre concentración, base y tolerancia en
                      piel sensible.
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                      Compra Segura
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Verificación de canales oficiales y advertencias frente a
                      lotes adulterados.
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                      Divulgación
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Identificación abierta de afiliación y criterios de
                      puntuación editorial.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Ownership & Governance Sidebar */}
            <aside className="lg:col-span-5">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 sm:p-8 shadow-sm h-full flex flex-col justify-between">
                <div>
                  <span className="inline-block rounded-lg bg-slate-900 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                    Ficha Institucional
                  </span>
                  <h2 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">
                    Titularidad verificada y cumplimiento editorial en MinoxidilTop.com
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    Esta página identifica formalmente a la persona natural
                    responsable del dominio, sus políticas de monetización y la
                    revisión continua de los contenidos publicados en el portal.
                  </p>

                  <dl className="mt-6 divide-y divide-emerald-200/70 text-sm">
                    <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="font-semibold text-slate-600">
                        Titular legal
                      </dt>
                      <dd className="font-extrabold text-slate-900">
                        CARLOS EDEN LINGAN BORJA
                      </dd>
                    </div>
                    <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="font-semibold text-slate-600">
                        Nombre público
                      </dt>
                      <dd className="font-bold text-slate-900">
                        Charlie Lingan
                      </dd>
                    </div>
                    <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="font-semibold text-slate-600">
                        Sitio administrado
                      </dt>
                      <dd className="font-bold text-slate-900">
                        minoxidiltop.com
                      </dd>
                    </div>
                    <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="font-semibold text-slate-600">
                        Marco operativo
                      </dt>
                      <dd className="font-medium text-slate-800 sm:text-right">
                        Google AdSense · Amazon Afiliados · E-E-A-T
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 pt-5 border-t border-emerald-200/80 flex flex-wrap gap-3">
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 transition-colors"
                  >
                    Ver ranking principal
                  </Link>
                  <Link
                    href="/blog/"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-800 hover:border-emerald-600 hover:text-emerald-700 transition-colors"
                  >
                    Explorar guías de Minoxidil
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* Business Trajectory Showcase Card */}
          <div className="mt-10 rounded-2xl bg-slate-950 text-white p-6 sm:p-10 border border-slate-800 shadow-md">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
              <div>
                <span className="inline-flex items-center rounded-full bg-amber-400/15 border border-amber-400/30 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  Credenciales Empresariales
                </span>
                <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Recorrido empresarial de Charlie Lingan detrás de MinoxidilTop.com
                </h2>
              </div>
              <p className="max-w-md text-sm text-slate-400">
                Emprendedor digital y constructor de marcas consolidadas con
                experiencia práctica en comercio electrónico, posicionamiento de
                producto y operación comercial real.
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {BRAND_CREDENTIALS.map((brand) => (
                <div
                  key={brand.name}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-lg font-extrabold text-emerald-400">
                      {brand.name}
                    </span>
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                      Marca de referencia
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wide text-amber-300">
                    {brand.role}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {brand.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Split: Official Founder Website + Direct Contact */}
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {/* Founder Hub Card (SINGLE external dofollow link) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <span className="inline-block rounded-lg bg-slate-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Sitio Personal del Fundador
              </span>
              <h2 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">
                Perfil personal y archivo de proyectos de Charlie Lingan vinculado a MinoxidilTop.com
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-700">
                Si deseas revisar la biografía completa del fundador, sus notas
                sobre comercio electrónico y el portafolio de medios digitales
                que dirige además de este ranking de Minoxidil, puedes consultar
                directamente{" "}
                <a
                  href="https://charlielingan.com"
                  target="_blank"
                  rel="noopener"
                  className="font-extrabold text-emerald-700 underline decoration-emerald-500/70 underline-offset-4 hover:text-emerald-900"
                >
                  charlielingan.com
                </a>
                , donde centraliza su actividad pública y proyectos
                empresariales.
              </p>
            </div>

            {/* Direct Official Contact Card */}
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50/40 p-6 sm:p-8 shadow-sm">
              <span className="inline-block rounded-lg bg-emerald-600 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                Contacto Oficial
              </span>
              <h2 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">
                Canal de contacto editorial y comercial para lectores de MinoxidilTop.com
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-700">
                ¿Encontraste un dato que conviene actualizar en nuestras
                comparativas de marcas de Minoxidil, tienes una consulta técnica
                sobre las guías o deseas plantear una propuesta comercial o de
                colaboración? Escribe directamente al correo oficial de
                titularidad:
              </p>
              <div className="mt-5">
                <a
                  href="mailto:info@charlielingan.com"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                >
                  <span>info@charlielingan.com</span>
                </a>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Atención directa para correcciones editoriales, consultas de
                lectores, derechos de autor y asuntos comerciales de
                MinoxidilTop.com.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
