'use client';

import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';

import api from '@/lib/api-client';

import {
  CreditCard,
  Download,
  Receipt,
  ShieldCheck,
  Clock,
  ArrowRight,
} from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import { PurchaseRequestModal } from '@/modules/student/components/purchase-request-modal';
import { MatrixPagination } from '@/components/shared/matrix-pagination';

export default function StudentPaymentsPage() {
  const [page, setPage] = useState(1);
  const [contactInfo, setContactInfo] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBatchForBalance, setSelectedBatchForBalance] =
    useState<any>(null);

  /* ============================================================
     INSTITUTIONAL CONTACT
  ============================================================ */

  useEffect(() => {
    const syncContact = async () => {
      try {
        const { data } = await api.get(
          '/auth/institutional-contact',
        );

        setContactInfo(data);
      } catch (error) {
        console.error(
          'Contact Sync Failure:',
          error,
        );
      }
    };

    syncContact();
  }, []);

  /* ============================================================
     PAYMENT QUERY
  ============================================================ */

  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['my-payments', page],
    queryFn: async () => {
      const { data } = await api.get(
        '/payment/my',
        {
          params: {
            page,
            limit: 10,
          },
        },
      );

      return data;
    },
  });

  const payments = response?.data || [];

  /* ============================================================
     BALANCE SETTLEMENT
  ============================================================ */

  const handleSettleBalance = (
    payment: any,
  ) => {
    setSelectedBatchForBalance({
      _id: payment.item?._id,
      course: {
        title:
          payment.item?.title ||
          payment.item?.name ||
          'Academic Unit',
        price:
          payment.enrollment?.balanceAmount ||
          0,
      },
      enrollmentId:
        payment.enrollment?._id,
    });

    setIsModalOpen(true);
  };

  /* ============================================================
     INVOICE DOWNLOAD
  ============================================================ */

  const handleInvoiceDownload = async (
    payment: any,
  ) => {
    try {
      const invoiceResponse =
        await api.get(
          `/payment/${payment._id}/invoice`,
          {
            responseType: 'blob',
          },
        );

      const blob = new Blob([
        invoiceResponse.data,
      ]);

      const url =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement('a');

      link.href = url;

      link.setAttribute(
        'download',
        `invoice-${payment.invoiceId}.pdf`,
      );

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(
        'Invoice Download Failure:',
        error,
      );
    }
  };

  /* ============================================================
     WHATSAPP CONTACT
  ============================================================ */

  const handleContactAccountant = () => {
    if (!contactInfo?.whatsapp) {
      return;
    }

    const whatsappNumber =
      contactInfo.whatsapp.replace(
        /\D/g,
        '',
      );

    if (!whatsappNumber) {
      return;
    }

    window.open(
      `https://wa.me/${whatsappNumber}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  return (
    <div
      className="
        mx-auto
        w-full
        max-w-[1400px]
        overflow-x-hidden
        space-y-6
        pb-10
        animate-in
        fade-in
        slide-in-from-bottom-4
        duration-700
        sm:space-y-8
        sm:pb-14
        lg:space-y-10
        lg:pb-20
      "
    >
      {/* ==========================================================
          HEADER HUD
      ========================================================== */}

      <header
        className="
          flex
          flex-col
          gap-5
          border-b
          border-border dark:border-border/50
          pb-6
          sm:gap-6
          sm:pb-8
          md:flex-row
          md:items-end
          md:justify-between
          lg:pb-10
        "
      >
        {/* Left */}

        <div className="min-w-0 space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2 text-brand-700 dark:text-brand-500">
            <ShieldCheck className="h-4 w-4 shrink-0" />

            <span
              className="
                truncate
                text-[8px]
                font-black
                uppercase
                tracking-[0.2em]
                sm:text-[9px]
                sm:tracking-[0.25em]
                md:text-[10px]
                md:tracking-[0.3em]
              "
            >
              Financial Ledger: Student Access
            </span>
          </div>

          <h1
            className="
              break-words
              text-3xl
              font-black
              uppercase
              italic
              leading-[0.9]
              tracking-tighter
              sm:text-4xl
              md:text-5xl
              lg:text-6xl
            "
          >
            Billing{' '}
            <span className="not-italic text-brand-700 dark:text-brand-500">
              & Archives
            </span>
          </h1>

          <p
            className="
              max-w-xl
              text-[8px]
              font-bold
              uppercase
              leading-[1.8]
              tracking-[0.08em]
              text-muted-foreground dark:text-muted-foreground/60
              sm:text-[9px]
              sm:tracking-wider
              md:text-xs
              md:tracking-widest
            "
          >
            Verify your institutional contributions and
            download official tax receipts for your
            academic archives.
          </p>
        </div>

        {/* Ledger status */}

        <div
          className="
            flex
            w-full
            items-center
            gap-3
            rounded-2xl
            border
            border-border
            bg-muted/50
            px-4
            py-3
            sm:w-auto
            sm:gap-4
            sm:rounded-3xl
            sm:px-6
            sm:py-4
          "
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 sm:h-10 sm:w-10">
            <Receipt className="h-4 w-4 text-brand-700 dark:text-brand-500 sm:h-5 sm:w-5" />
          </div>

          <div className="min-w-0">
            <span
              className="
                block
                text-[8px]
                font-black
                uppercase
                tracking-widest
                text-muted-foreground
                sm:text-[9px]
                md:text-[10px]
              "
            >
              Active Ledger
            </span>

            <span
              className="
                block
                truncate
                text-sm
                font-black
                italic
                text-foreground
                sm:text-base
                md:text-xl
              "
            >
              SYNCHRONIZED
            </span>
          </div>
        </div>
      </header>

      {/* ==========================================================
          TRANSACTION FEED
      ========================================================== */}

      <section className="space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between gap-3 px-1 sm:px-2">
          <h3
            className="
              min-w-0
              truncate
              text-[8px]
              font-black
              uppercase
              tracking-[0.25em]
              text-muted-foreground dark:text-muted-foreground/40
              sm:text-[9px]
              sm:tracking-[0.35em]
              md:text-[10px]
              md:tracking-[0.4em]
            "
          >
            Tactical Transaction History
          </h3>

          {payments.length > 0 && (
            <span
              className="
                shrink-0
                text-[7px]
                font-black
                uppercase
                tracking-widest
                text-brand-700 dark:text-brand-500
                sm:text-[8px]
              "
            >
              {payments.length} RECORD
              {payments.length !== 1
                ? 'S'
                : ''}
            </span>
          )}
        </div>

        {/* Payment list */}

        <div className="grid gap-3 sm:gap-4">
          {/* Loading */}

          {isLoading ? (
            [1, 2, 3].map(
              (item) => (
                <Skeleton
                  key={item}
                  className="
                    h-52
                    w-full
                    rounded-[1.5rem]
                    bg-muted/50
                    sm:h-40
                    sm:rounded-[2rem]
                    md:h-32
                  "
                />
              ),
            )
          ) : isError ? (
            <div role="alert" className="rounded-2xl border border-border bg-card p-6 space-y-3">
              <p>Could not load your payments. Your balance has not changed.</p>
              <Button variant="outline" onClick={() => refetch()}>Try again</Button>
            </div>
          ) : payments.length === 0 ? (
            /* Empty */

            <div
              className="
                flex
                min-h-[240px]
                flex-col
                items-center
                justify-center
                rounded-[1.5rem]
                border-2
                border-dashed
                border-border dark:border-border/50
                bg-muted/30
                px-5
                text-center
                sm:min-h-[280px]
                sm:rounded-[2.5rem]
              "
            >
              <div
                className="
                  mb-5
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-border dark:border-border/50
                  bg-muted/50
                  sm:h-16
                  sm:w-16
                  sm:rounded-2xl
                "
              >
                <CreditCard className="h-7 w-7 text-muted-foreground dark:text-muted-foreground/20 sm:h-8 sm:w-8" />
              </div>

              <p
                className="
                  max-w-md
                  text-[8px]
                  font-bold
                  uppercase
                  leading-relaxed
                  tracking-[0.12em]
                  text-muted-foreground dark:text-muted-foreground/40
                  sm:text-[9px]
                  sm:tracking-widest
                "
              >
                No transaction signals detected
                in the ledger.
              </p>
            </div>
          ) : (
            payments.map(
              (payment: any) => {
                const hasBalance =
                  Number(
                    payment.enrollment
                      ?.balanceAmount || 0,
                  ) > 0;

                const isCompleted =
                  payment.status ===
                  'completed';

                return (
                  <Card
                    key={payment._id}
                    className="
                      group
                      relative
                      overflow-hidden
                      rounded-[1.5rem]
                      border
                      border-border dark:border-border/50
                      bg-muted/50
                      p-4
                      shadow-xl
                      transition-all
                      hover:border-brand-500/20
                      sm:rounded-[2rem]
                      sm:p-5
                      md:p-6
                      lg:p-8
                    "
                  >
                    {/* Left hover indicator */}

                    <div
                      className="
                        absolute
                        bottom-0
                        left-0
                        top-0
                        hidden
                        w-1
                        origin-top
                        scale-y-0
                        bg-brand-500
                        transition-transform
                        duration-300
                        group-hover:scale-y-100
                        sm:block
                      "
                    />

                    {/* ==================================================
                        PAYMENT CONTENT
                    ================================================== */}

                    <div
                      className="
                        flex
                        flex-col
                        gap-5
                        md:flex-row
                        md:items-center
                        md:justify-between
                        md:gap-6
                      "
                    >
                      {/* =================================================
                          LEFT PAYMENT INFO
                      ================================================= */}

                      <div
                        className="
                          flex
                          min-w-0
                          w-full
                          items-start
                          gap-3
                          sm:gap-5
                          md:w-auto
                          md:items-center
                          md:gap-6
                        "
                      >
                        {/* Icon */}

                        <div
                          className="
                            flex
                            h-12
                            w-12
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            border
                            border-border
                            bg-muted/50
                            sm:h-14
                            sm:w-14
                            sm:rounded-2xl
                            md:h-16
                            md:w-16
                          "
                        >
                          <CreditCard
                            className="
                              h-6
                              w-6
                              text-brand-700 dark:text-brand-500
                              sm:h-7
                              sm:w-7
                              md:h-8
                              md:w-8
                            "
                          />
                        </div>

                        {/* Details */}

                        <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
                          <div
                            className="
                              flex
                              min-w-0
                              flex-wrap
                              items-center
                              gap-2
                              sm:gap-3
                            "
                          >
                            <h4
                              className="
                                max-w-full
                                truncate
                                text-base
                                font-black
                                italic
                                tracking-tighter
                                text-foreground
                                sm:text-lg
                                md:text-xl
                              "
                            >
                              {payment.invoiceId ||
                                'INVOICE'}
                            </h4>

                            <Badge
                              className={
                                isCompleted
                                  ? `
                                    border
                                    border-brand-500/20
                                    bg-brand-500/10
                                    text-[7px]
                                    text-brand-700 dark:text-brand-500
                                    sm:text-[8px]
                                  `
                                  : `
                                    border
                                    border-amber-500/20
                                    bg-amber-500/10
                                    text-[7px]
                                    text-amber-700 dark:text-amber-500
                                    sm:text-[8px]
                                  `
                              }
                            >
                              {(
                                payment.status ||
                                'pending'
                              ).toUpperCase()}
                            </Badge>
                          </div>

                          <div
                            className="
                              flex
                              flex-wrap
                              items-center
                              gap-x-2
                              gap-y-1
                              text-[7px]
                              font-bold
                              uppercase
                              tracking-wider
                              text-muted-foreground
                              sm:gap-x-3
                              sm:text-[8px]
                              md:text-[10px]
                              md:tracking-widest
                            "
                          >
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />

                              {payment.createdAt
                                ? new Date(
                                    payment.createdAt,
                                  ).toLocaleDateString()
                                : 'N/A'}
                            </span>

                            <span className="hidden h-1 w-1 rounded-full bg-muted sm:block" />

                            <span>
                              {payment.method
                                ? String(
                                    payment.method,
                                  ).toUpperCase()
                                : 'N/A'}
                            </span>
                          </div>

                          <p
                            className="
                              line-clamp-2
                              break-words
                              text-[7px]
                              font-bold
                              uppercase
                              leading-relaxed
                              tracking-wider
                              text-brand-700 dark:text-brand-500/60
                              sm:text-[8px]
                              md:text-[9px]
                            "
                          >
                            Target:{' '}
                            {payment.item
                              ?.title ||
                              payment.item
                                ?.name ||
                              'Academic Unit'}
                          </p>
                        </div>
                      </div>

                      {/* =================================================
                          RIGHT PAYMENT INFO
                      ================================================= */}

                      <div
                        className="
                          flex
                          w-full
                          flex-col
                          gap-4
                          border-t
                          border-border dark:border-border/50
                          pt-4
                          md:w-auto
                          md:min-w-[430px]
                          md:flex-row
                          md:items-center
                          md:justify-end
                          md:border-t-0
                          md:pt-0
                          lg:min-w-[500px]
                        "
                      >
                        {/* Amount */}

                        <div
                          className="
                            flex
                            min-w-0
                            flex-1
                            flex-col
                            items-start
                            md:items-end
                          "
                        >
                          <span
                            className="
                              mb-1
                              text-[7px]
                              font-black
                              uppercase
                              tracking-widest
                              text-muted-foreground dark:text-muted-foreground/60
                              sm:text-[8px]
                              md:text-[10px]
                            "
                          >
                            Amount Settled
                          </span>

                          <h3
                            className="
                              text-2xl
                              font-black
                              italic
                              tracking-tighter
                              text-brand-700 dark:text-brand-400
                              sm:text-3xl
                            "
                          >
                            ৳
                            {Number(
                              payment.finalAmount ||
                                0,
                            ).toLocaleString()}
                          </h3>

                          {hasBalance && (
                            <Badge
                              variant="outline"
                              className="
                                mt-1.5
                                border-amber-500/20
                                px-2
                                py-1
                                text-[7px]
                                font-black
                                uppercase
                                tracking-widest
                                text-amber-700 dark:text-amber-500
                                sm:mt-2
                                sm:text-[8px]
                              "
                            >
                              Remaining: ৳
                              {Number(
                                payment
                                  .enrollment
                                  .balanceAmount ||
                                  0,
                              ).toLocaleString()}
                            </Badge>
                          )}
                        </div>

                        {/* Desktop separator */}

                        <div className="hidden h-12 w-px bg-muted/50 md:block" />

                        {/* Actions */}

                        <div
                          className="
                            grid
                            w-full
                            grid-cols-1
                            gap-2
                            sm:grid-cols-2
                            md:w-auto
                            md:flex
                            md:shrink-0
                          "
                        >
                          {hasBalance &&
                            isCompleted && (
                              <Button
                                type="button"
                                onClick={() =>
                                  handleSettleBalance(
                                    payment,
                                  )
                                }
                                className="
                                  h-11
                                  w-full
                                  rounded-xl
                                  bg-amber-500
                                  px-4
                                  text-[8px]
                                  font-black
                                  uppercase
                                  tracking-[0.15em]
                                  text-black
                                  transition-all
                                  hover:bg-amber-600
                                  sm:h-12
                                  sm:px-5
                                  sm:text-[9px]
                                  md:h-14
                                  md:w-auto
                                  md:rounded-2xl
                                  md:px-6
                                  md:text-[10px]
                                  md:tracking-widest
                                "
                              >
                                Settle Balance
                              </Button>
                            )}

                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() =>
                              handleInvoiceDownload(
                                payment,
                              )
                            }
                            className="
                              h-11
                              w-full
                              rounded-xl
                              border
                              border-border dark:border-border/50
                              bg-muted/50
                              px-4
                              text-[8px]
                              font-black
                              uppercase
                              tracking-[0.15em]
                              text-foreground
                              transition-all
                              hover:bg-brand-500
                              hover:text-black
                              sm:h-12
                              sm:px-5
                              sm:text-[9px]
                              md:h-14
                              md:w-auto
                              md:rounded-2xl
                              md:px-6
                              md:text-[10px]
                              md:tracking-widest
                            "
                          >
                            <Download className="mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4" />

                            <span>
                              Archive Receipt
                            </span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              },
            )
          )}
        </div>

        {/* ==========================================================
            PAGINATION
        ========================================================== */}

        <div className="pt-4 sm:pt-6 md:pt-8 lg:pt-10">
          <MatrixPagination
            page={response?.page || 1}
            totalPages={
              response?.totalPages || 1
            }
            total={response?.total || 0}
            onPageChange={setPage}
            label="Transactions"
          />
        </div>
      </section>

      {/* ==========================================================
          FINANCIAL TRANSPARENCY
      ========================================================== */}

      <section
        className="
          group
          relative
          overflow-hidden
          rounded-[1.5rem]
          bg-brand-500
          p-5
          text-black
          shadow-2xl
          sm:rounded-[2rem]
          sm:p-7
          md:p-8
          lg:rounded-[3rem]
          lg:p-10
        "
      >
        {/* Background */}

        <div
          className="
            pointer-events-none
            absolute
            right-0
            top-0
            h-40
            w-40
            -translate-y-1/4
            translate-x-1/4
            rounded-full
            bg-muted
            opacity-20
            blur-2xl
            transition-transform
            duration-700
            group-hover:scale-110
            sm:h-56
            sm:w-56
            md:h-64
            md:w-64
          "
        />

        <div
          className="
            relative
            z-10
            flex
            flex-col
            gap-6
            md:flex-row
            md:items-center
            md:justify-between
          "
        >
          {/* Text */}

          <div className="max-w-2xl space-y-3 sm:space-y-4">
            <h3
              className="
                text-2xl
                font-black
                uppercase
                italic
                leading-tight
                tracking-tighter
                sm:text-3xl
              "
            >
              Financial Transparency
            </h3>

            <p
              className="
                text-[8px]
                font-bold
                uppercase
                leading-[1.8]
                tracking-[0.1em]
                opacity-70
                sm:text-[9px]
                sm:tracking-[0.15em]
                md:text-[10px]
                md:tracking-widest
              "
            >
              Your payments support the institutional
              evolution. All transactions are recorded
              in the central academic ledger for
              maximum security and accountability.
            </p>
          </div>

          {/* Support */}

          <div
            className="
              flex
              w-full
              flex-col
              items-stretch
              md:w-auto
              md:items-end
            "
          >
            <span
              className="
                mb-2
                text-[8px]
                font-black
                uppercase
                tracking-widest
                opacity-60
                sm:text-[9px]
                md:text-[10px]
              "
            >
              Support Assistance
            </span>

            <Button
              type="button"
              onClick={
                handleContactAccountant
              }
              disabled={
                !contactInfo?.whatsapp
              }
              className="
                h-11
                w-full
                rounded-xl
                bg-background
                px-5
                text-[8px]
                font-black
                uppercase
                tracking-[0.15em]
                text-foreground
                transition-all
                hover:bg-white
                hover:text-black
                disabled:cursor-not-allowed
                disabled:opacity-50
                sm:h-12
                sm:w-auto
                sm:rounded-2xl
                sm:px-6
                sm:text-[9px]
                md:h-14
                md:text-[10px]
                md:tracking-widest
              "
            >
              Contact Accountant

              <ArrowRight className="ml-2 h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ==========================================================
          BALANCE REQUEST MODAL
      ========================================================== */}

      <PurchaseRequestModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        batch={selectedBatchForBalance}
      />
    </div>
  );
}
