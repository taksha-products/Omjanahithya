import { Metadata } from 'next';
import PageHero from '@/components/shared/PageHero';
import PageCTA from '@/components/shared/PageCTA';
import SchemaOrg from '@/components/shared/SchemaOrg';
import { pageMetadata } from '@/lib/metadata';
import { breadcrumbSchema } from '@/lib/schema';
import { SCHOOL } from '@/lib/constants';
import { Wallet, CreditCard, Smartphone, Phone, MessageCircle } from 'lucide-react';

export const metadata: Metadata = pageMetadata.feeStructure;

export default function FeeStructurePage() {
  const breadcrumbSchemaData = breadcrumbSchema([
    { name: 'Home', url: SCHOOL.siteUrl },
    { name: 'Fees', url: `${SCHOOL.siteUrl}/fee-structure` },
  ]);

  return (
    <>
      <SchemaOrg schema={breadcrumbSchemaData} />
      <PageHero
        title="Fee Structure"
        subtitle="Transparent school fees in Bantwal — affordable English medium education"
        breadcrumbs={[{ label: 'Fee Structure' }]}
      />

      <div className="container-custom section-padding">
        {/* No fee table on the site: fees are shared directly by the school office */}
        <div className="mx-auto max-w-3xl rounded-2xl bg-primary p-8 text-center text-white md:p-10">
          <h2 className="font-heading text-2xl font-bold text-white md:text-3xl">Fee details from the school office</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/80">
            Fees vary by class. Call or WhatsApp the school office for the fee structure for{' '}
            {SCHOOL.admissionYear}, or visit us in Arala, Bantwal.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={`tel:${SCHOOL.phone}`} className="btn-primary">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {SCHOOL.phone}
            </a>
            <a
              href={`https://wa.me/${SCHOOL.whatsapp}?text=Hello,%20I%20would%20like%20to%20know%20the%20fee%20structure%20at%20Om%20Janahithaya%20School`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-white px-8 py-3 font-semibold text-white transition hover:bg-white hover:text-primary"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp Us
            </a>
          </div>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl bg-surface p-8">
            <Wallet className="h-8 w-8 text-primary" />
            <h3 className="mt-4">Scholarships</h3>
            <ul className="mt-4 space-y-2 text-sm text-text-muted">
              <li><strong className="text-text-main">Merit-based:</strong> For students with outstanding academic performance</li>
              <li><strong className="text-text-main">Need-based:</strong> Support for deserving families — enquire at school office</li>
            </ul>
          </div>
          <div className="rounded-2xl bg-surface p-8">
            <CreditCard className="h-8 w-8 text-primary" />
            <h3 className="mt-4">Payment Modes</h3>
            <ul className="mt-4 space-y-3 text-sm text-text-muted">
              <li className="flex items-center gap-2"><Wallet className="h-4 w-4 text-accent" /> Cash at school office</li>
              <li className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-accent" /> Bank transfer</li>
              <li className="flex items-center gap-2"><Smartphone className="h-4 w-4 text-accent" /> UPI payment</li>
            </ul>
          </div>
        </div>

        <p className="mt-12 text-center text-sm text-text-muted">
          Transport, uniform, books, and examination fees are charged separately.
          Om Janahithaya English Medium School reserves the right to revise fees with prior notice.
        </p>
      </div>

      <PageCTA />
    </>
  );
}
