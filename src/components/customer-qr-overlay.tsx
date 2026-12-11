"use client";

import { useEffect, useMemo, useState } from "react";
import { QrCode, X } from "lucide-react";
import { supabase } from "@/lib/supabase-browser";
import { formatCurrencyINR } from "@/lib/formatters";

interface UnpaidInvoiceRow {
  id: string;
  invoiceNumber: string;
  customerName: string;
  subtotal: number;
  discount: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  total: number;
  businessRef?: number;
}

interface BillingUpiSettings {
  businessName: string;
  address?: string;
  phone?: string;
  gstin?: string;
  upiId: string;
  upiPayeeName: string;
  defaultGstRate: number;
  sacCode: string;
  footerNote?: string;
}

export function CustomerQrOverlay() {
  const [unpaidInvoice, setUnpaidInvoice] = useState<UnpaidInvoiceRow | null>(null);
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const [upiSettings, setUpiSettings] = useState<BillingUpiSettings>({
    businessName: "Ira Luxury Spa",
    upiId: "7022865999@upi",
    upiPayeeName: "Ira Luxury Spa",
    defaultGstRate: 18,
    sacCode: "999722",
    footerNote: "Thank you for visiting. We look forward to seeing you again!",
  });

  useEffect(() => {
    let cancelled = false;

    async function pollUnpaidInvoice() {
      try {
        
const fifteenMinsAgo = new Date(Date.now() - 120 * 60 * 1000).toISOString();
        const { data: invData } = await supabase
          .from("spa_invoices")
          .select(
            "id, invoice_number, customer_name, subtotal, discount, gst_rate, cgst, sgst, total, business_ref"
          )
          .eq("payment_status", "unpaid")
          .eq("payment_method", "UPI")
          .eq("notes", "QR_ACTIVE")
          .gte("created_at", fifteenMinsAgo)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (cancelled) return;

        if (!invData) {
          setUnpaidInvoice(null);
          return;
        }

        const nextInvoice: UnpaidInvoiceRow = {
          id: String(invData.id),
          invoiceNumber: String(invData.invoice_number || ""),
          customerName: String(invData.customer_name || "Guest"),
          subtotal: Number(invData.subtotal) || 0,
          discount: Number(invData.discount) || 0,
          gstRate: Number(invData.gst_rate) || 0,
          cgst: Number(invData.cgst) || 0,
          sgst: Number(invData.sgst) || 0,
          total: Number(invData.total) || 0,
          businessRef: invData.business_ref ? Number(invData.business_ref) : undefined,
        };

        setUnpaidInvoice(nextInvoice);

        // Fetch billing details from public.spa_billing_settings
        let settingsQuery = supabase
          .from("spa_billing_settings")
          .select(
            "business_name, address, phone, email, gstin, upi_id, upi_payee_name, default_gst_rate, sac_code, footer_note"
          )
          .limit(1);

        if (nextInvoice.businessRef) {
          settingsQuery = settingsQuery.eq("business_ref", nextInvoice.businessRef);
        }

        const { data: settingsData } = await settingsQuery.maybeSingle();
        if (!cancelled && settingsData) {
          const bName = settingsData.business_name || "Ira Luxury Spa";
          setUpiSettings({
            businessName: bName,
            address: settingsData.address || undefined,
            phone: settingsData.phone || undefined,
            gstin: settingsData.gstin || undefined,
            upiId: settingsData.upi_id || "7022865999@upi",
            upiPayeeName: settingsData.upi_payee_name || bName,
            defaultGstRate: Number(settingsData.default_gst_rate ?? 18),
            sacCode: settingsData.sac_code || "999722",
            footerNote:
              settingsData.footer_note ||
              "Thank you for visiting. We look forward to seeing you again!",
          });
        }
      } catch {
        // Ignore transient polling errors
      }
    }

    pollUnpaidInvoice();
    const timer = setInterval(pollUnpaidInvoice, 2500);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const dynamicUpiUri = useMemo(() => {
    if (!unpaidInvoice || !upiSettings.upiId.includes("@")) return "";
    const params = new URLSearchParams({
      pa: upiSettings.upiId,
      pn: upiSettings.upiPayeeName,
      am: String(unpaidInvoice.total || 0),
      cu: "INR",
      tr: unpaidInvoice.invoiceNumber,
      tn: `Payment for ${unpaidInvoice.invoiceNumber} - ${upiSettings.businessName}`,
    });
    return `upi://pay?${params.toString()}`;
  }, [unpaidInvoice, upiSettings]);

  const invoiceKey = unpaidInvoice
    ? `${unpaidInvoice.id}:${unpaidInvoice.total}:${unpaidInvoice.gstRate}`
    : null;

  if (!unpaidInvoice || invoiceKey === dismissedKey || !dynamicUpiUri) {
    return null;
  }

  const hasGst = unpaidInvoice.gstRate > 0 || unpaidInvoice.cgst > 0 || unpaidInvoice.sgst > 0;
  const gstTotal = unpaidInvoice.cgst + unpaidInvoice.sgst;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-3xl border border-[#d4af37]/40 bg-[#140e08] p-7 text-center text-[#f2ecd6] shadow-2xl space-y-4">
        <button
          type="button"
          onClick={() => setDismissedKey(invoiceKey)}
          aria-label="Close QR"
          className="absolute top-4 right-4 rounded-full p-1.5 text-[#dcd7c0] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-3 py-1 text-xs font-semibold text-[#e5cf7b]">
            <QrCode className="h-3.5 w-3.5" />
            Scan & Pay
          </div>
          <p className="text-xs uppercase tracking-widest text-[#dcd7c0]/80 pt-2">
            {upiSettings.businessName}
          </p>
          {upiSettings.address && (
            <p className="text-[11px] text-[#dcd7c0]/70">{upiSettings.address}</p>
          )}
          {hasGst && upiSettings.gstin && (
            <p className="text-[11px] font-mono text-[#dcd7c0]/70">
              GSTIN: {upiSettings.gstin}
            </p>
          )}
          <p className="text-4xl font-extrabold text-[#e5cf7b] tabular-nums pt-1">
            {formatCurrencyINR(unpaidInvoice.total)}
          </p>
          <p className="text-xs font-mono text-[#dcd7c0]">
            {unpaidInvoice.invoiceNumber} · {unpaidInvoice.customerName}
          </p>
        </div>

        {/* Amount Breakdown (Subtotal / Discount / GST / Total to be Paid) */}
        <div className="rounded-xl border border-[#d4af37]/25 bg-black/30 px-4 py-3 text-xs space-y-1.5 text-left">
          <div className="flex justify-between text-[#dcd7c0]/85">
            <span>Subtotal</span>
            <span className="tabular-nums">
              {formatCurrencyINR(unpaidInvoice.subtotal || unpaidInvoice.total)}
            </span>
          </div>
          {unpaidInvoice.discount > 0 && (
            <div className="flex justify-between text-[#dcd7c0]/85">
              <span>Discount</span>
              <span className="tabular-nums">
                -{formatCurrencyINR(unpaidInvoice.discount)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-[#dcd7c0]/85">
            <span>{hasGst ? `GST (${unpaidInvoice.gstRate}%)` : "GST"}</span>
            <span className="tabular-nums">
              {hasGst ? formatCurrencyINR(gstTotal) : "Not Applied"}
            </span>
          </div>
          <div className="flex justify-between border-t border-[#d4af37]/20 pt-1.5 font-bold text-[#e5cf7b]">
            <span>Total to be Paid</span>
            <span className="tabular-nums">
              {formatCurrencyINR(unpaidInvoice.total)}
            </span>
          </div>
        </div>

        <div className="inline-block rounded-2xl bg-white p-4 shadow-lg">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=4&data=${encodeURIComponent(
              dynamicUpiUri
            )}`}
            alt="Customer UPI QR"
            className="h-52 w-52 object-contain"
          />
        </div>

        <div className="space-y-1">
          <p className="text-sm font-semibold text-white">
            Pay to {upiSettings.upiPayeeName}
          </p>
          <p className="text-xs font-mono text-[#dcd7c0]">{upiSettings.upiId}</p>
          <p className="text-xs text-[#dcd7c0]/75">
            GPay · PhonePe · Paytm · BHIM · any UPI app
          </p>
          {upiSettings.footerNote && (
            <p className="text-[11px] text-[#dcd7c0]/60 pt-1">
              {upiSettings.footerNote}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
