"use client";

import { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  UserPlus,
  CheckCircle2,
  X,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { SelectedService } from "@/models/types";
import { formatCurrencyINR } from "@/lib/formatters";
import { bookingsService } from "@/data/booking";
import { paymentsService } from "@/lib/payments-service";
import { supabase } from "@/lib/supabase-browser";

interface BookSelectedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedServices: SelectedService[];
  onSuccess: () => void;
}

export function BookSelectedDialog({
  open,
  onOpenChange,
  selectedServices,
  onSuccess,
}: BookSelectedDialogProps) {
  // Basic Information States
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [loyaltyCardNo, setLoyaltyCardNo] = useState("");

  // Goals & Concerns States
  const [massageGoals, setMassageGoals] = useState<string[]>([]);
  const [bodyFocusAreas, setBodyFocusAreas] = useState<string[]>([]);

  // Health History States (Yes / No)
  const [skinAllergy, setSkinAllergy] = useState<string | null>(null);
  const [isPregnant, setIsPregnant] = useState<string | null>(null);
  const [cardiacProblems, setCardiacProblems] = useState<string | null>(null);
  const [recentSurgery, setRecentSurgery] = useState<string | null>(null);

  // Lifestyle States
  const [lifestyleType, setLifestyleType] = useState<string | null>(null);
  const [sessionFrequency, setSessionFrequency] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBooked, setIsBooked] = useState(false);

  // Auto-populate current date and formatted time on dialog open
  useEffect(() => {
    if (open) {
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, "0");
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      const yyyy = now.getFullYear();
      setDate(`${dd}/${mm}/${yyyy}`);

      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12;
      setTime(`${String(hours).padStart(2, "0")}:${minutes} ${ampm}`);
      setError(null);
      setIsBooked(false);
    }
  }, [open]);

  // Helpers for multi-select checkboxes
  const toggleGoal = (goal: string) => {
    setMassageGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const toggleFocusArea = (area: string) => {
    setBodyFocusAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const uniqueServiceNames = Array.from(
    new Set(selectedServices.map((s) => s.name))
  ).join(", ");
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date.trim() || !time.trim()) {
      setError("Please enter preferred date and time");
      return;
    }
    if (!customerName.trim()) {
      setError("Please enter customer name");
      return;
    }
    if (!email.trim()) {
      setError("Please enter email address");
      return;
    }
    if (!phone.trim()) {
      setError("Please enter phone number");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const billingSettings = await paymentsService.getBillingSettings();
      const resolvedBusinessRef = process.env.NEXT_PUBLIC_BUSINESS_REF
        ? Number(process.env.NEXT_PUBLIC_BUSINESS_REF)
        : 3;

      // 1. Insert into 'clients' table (as done in Ira Spa service.iraspa.in)
      try {
        const { error: clientError } = await supabase.from("clients").insert([
          {
            business_ref: resolvedBusinessRef,
            date,
            time: time.trim(),
            name: customerName.trim(),
            age: age.trim() || null,
            email: email.trim(),
            phone: phone.trim(),
            location: location.trim() || null,
            loyalty_card_no: loyaltyCardNo.trim() || "",
            massage_goal: massageGoals.join(", "),
            body_focus_area: bodyFocusAreas.join(", "),
            skin_allergy: skinAllergy,
            is_pregnant: isPregnant,
            cardiac_problems: cardiacProblems,
            recent_surgery: recentSurgery,
            lifestyle_type: lifestyleType || "",
            session_frequency: sessionFrequency || "",
            service_name: uniqueServiceNames || "Spa Treatment",
          },
        ]);
        if (clientError) {
          console.warn("Client intake sync note:", clientError.message);
        }
      } catch (clientErr) {
        console.warn("Client intake sync note:", clientErr);
      }

      // Build full intake details string to save in Booking.requirements_booking
      const detailParts: string[] = [];
      if (date.trim()) detailParts.push(`Date: ${date.trim()}`);
      if (time.trim()) detailParts.push(`Time: ${time.trim()}`);
      if (age.trim()) detailParts.push(`Age: ${age.trim()}`);
      if (email.trim()) detailParts.push(`Email: ${email.trim()}`);
      if (location.trim()) detailParts.push(`Location: ${location.trim()}`);
      if (loyaltyCardNo.trim()) detailParts.push(`Loyalty Card: ${loyaltyCardNo.trim()}`);
      if (massageGoals.length > 0) detailParts.push(`Goals: ${massageGoals.join(", ")}`);
      if (bodyFocusAreas.length > 0) detailParts.push(`Focus: ${bodyFocusAreas.join(", ")}`);
      if (skinAllergy) detailParts.push(`Skin Allergy: ${skinAllergy}`);
      if (isPregnant) detailParts.push(`Pregnant: ${isPregnant}`);
      if (cardiacProblems) detailParts.push(`Cardiac: ${cardiacProblems}`);
      if (recentSurgery) detailParts.push(`Recent Surgery: ${recentSurgery}`);
      if (lifestyleType) detailParts.push(`Lifestyle: ${lifestyleType}`);
      if (sessionFrequency) detailParts.push(`Frequency: ${sessionFrequency}`);
      const bookingDetailsText = detailParts.join(" | ");

      // 2. Also register booking in Booking & Customers tables with all details
      const createdBooking = await bookingsService.create({
        businessRef: resolvedBusinessRef,
        customerName: customerName.trim(),
        phone: phone.trim(),
        serviceId: selectedServices[0]?.serviceId,
        service: uniqueServiceNames || "Spa Treatment",
        paymentStatus: "Unpaid",
        date,
        time,
        status: "Confirmed",
        totalAmount: totalPrice,
        bookingDetails: bookingDetailsText,
      });

      // 3. Also save customer & booking details in 'spa_invoices' table
      const invoiceNumber = await paymentsService.getNextInvoiceNumber(
        resolvedBusinessRef,
        billingSettings.invoicePrefix,
        billingSettings.startingInvoiceNumber
      );

      const bookingIdNum =
        createdBooking.rawId && Number.isFinite(createdBooking.rawId)
          ? createdBooking.rawId
          : Number(createdBooking.id) || null;

      const itemsForInvoice =
        selectedServices.length > 0
          ? selectedServices.map((s) => ({
              description: `${s.name} (${s.duration} min)`,
              qty: 1,
              rate: s.price,
              amount: s.price,
            }))
          : [
              {
                description: uniqueServiceNames || "Spa Treatment",
                qty: 1,
                rate: totalPrice || 0,
                amount: totalPrice || 0,
              },
            ];

      const { error: invoiceError } = await supabase.from("spa_invoices").insert([
        {
          business_ref: resolvedBusinessRef,
          booking_id: bookingIdNum,
          invoice_number: invoiceNumber,
          customer_name: customerName.trim(),
          customer_phone: phone.trim() || null,
          therapist: createdBooking.therapist || null,
          service_date: new Date().toISOString(),
          items: itemsForInvoice,
          subtotal: totalPrice,
          discount: 0,
          taxable_amount: totalPrice,
          gst_rate: 0,
          cgst: 0,
          sgst: 0,
          round_off: 0,
          total: totalPrice,
          payment_status: "unpaid",
          notes: bookingDetailsText || null,
        },
      ]);

      if (invoiceError) {
        console.warn("Spa invoice sync note:", invoiceError.message);
      }

      setIsBooked(true);
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save client details");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="w-[95vw] max-w-[960px] sm:max-w-[960px] gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 shadow-2xl font-sans"
      >
        {/* Monochromatic Dark Header */}
        <div className="flex items-center justify-between bg-zinc-900 px-6 py-4 text-zinc-100">
          <div className="flex items-center gap-2.5">
            <UserPlus className="h-5 w-5 text-zinc-300" />
            <DialogTitle className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
              Client Details
            </DialogTitle>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        {isBooked ? (
          <div className="p-8 text-center space-y-4">
            <CheckCircle2 className="h-12 w-12 text-zinc-900 mx-auto" />
            <DialogTitle className="text-xl sm:text-2xl font-semibold text-foreground">
              Client Details Saved
            </DialogTitle>
            <p className="text-base text-muted-foreground">
              Thank you, {customerName}. Your booking details have been saved.
            </p>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="mt-2 px-7 py-3 rounded-xl bg-zinc-900 text-white font-semibold text-base hover:bg-zinc-800 cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="max-h-[82vh] overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* Selected Summary Pill */}
          {selectedServices.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm sm:text-base">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-foreground">Selected Treatments:</span>
                <span className="text-muted-foreground">{uniqueServiceNames}</span>
              </div>
              <span className="font-bold text-foreground">{formatCurrencyINR(totalPrice)}</span>
            </div>
          )}

          {/* 1. Client & Appointment Info (2-column layout) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Date */}
            <div className="space-y-1.5">
              <label htmlFor="clientDate" className="flex items-center gap-2 text-sm sm:text-base font-semibold text-foreground">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Date <span className="text-red-500">*</span>
              </label>
              <input
                id="clientDate"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="DD/MM/YYYY"
                required
                className="w-full h-12 px-4 rounded-xl border border-border bg-background text-base text-foreground focus:outline-none focus:ring-1 focus:ring-zinc-800"
              />
            </div>

            {/* Time */}
            <div className="space-y-1.5">
              <label htmlFor="clientTime" className="flex items-center gap-2 text-sm sm:text-base font-semibold text-foreground">
                <Clock className="h-4 w-4 text-muted-foreground" />
                Time <span className="text-red-500">*</span>
              </label>
              <input
                id="clientTime"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="10:48 AM"
                required
                className="w-full h-12 px-4 rounded-xl border border-border bg-background text-base text-foreground focus:outline-none focus:ring-1 focus:ring-zinc-800"
              />
            </div>

            {/* Customer Name */}
            <div className="space-y-1.5">
              <label htmlFor="clientName" className="flex items-center gap-2 text-sm sm:text-base font-semibold text-foreground">
                <User className="h-4 w-4 text-muted-foreground" />
                Customer Name <span className="text-red-500">*</span>
              </label>
              <input
                id="clientName"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter customer name"
                required
                className="w-full h-12 px-4 rounded-xl border border-border bg-background text-base text-foreground focus:outline-none focus:ring-1 focus:ring-zinc-800"
              />
            </div>

            {/* Age */}
            <div className="space-y-1.5">
              <label htmlFor="clientAge" className="flex items-center gap-2 text-sm sm:text-base font-semibold text-foreground">
                <User className="h-4 w-4 text-muted-foreground" />
                Age
              </label>
              <input
                id="clientAge"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Enter age"
                className="w-full h-12 px-4 rounded-xl border border-border bg-background text-base text-foreground focus:outline-none focus:ring-1 focus:ring-zinc-800"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="clientEmail" className="flex items-center gap-2 text-sm sm:text-base font-semibold text-foreground">
                <Mail className="h-4 w-4 text-muted-foreground" />
                Email <span className="text-red-500">*</span>
              </label>
              <input
                id="clientEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@email.com"
                required
                className="w-full h-12 px-4 rounded-xl border border-border bg-background text-base text-foreground focus:outline-none focus:ring-1 focus:ring-zinc-800"
              />
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label htmlFor="clientPhone" className="flex items-center gap-2 text-sm sm:text-base font-semibold text-foreground">
                <Phone className="h-4 w-4 text-muted-foreground" />
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                id="clientPhone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 234 567 8900"
                required
                className="w-full h-12 px-4 rounded-xl border border-border bg-background text-base text-foreground focus:outline-none focus:ring-1 focus:ring-zinc-800"
              />
            </div>

            {/* Location (Full width) */}
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="clientLocation" className="flex items-center gap-2 text-sm sm:text-base font-semibold text-foreground">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                Location
              </label>
              <input
                id="clientLocation"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter location address"
                className="w-full h-12 px-4 rounded-xl border border-border bg-background text-base text-foreground focus:outline-none focus:ring-1 focus:ring-zinc-800"
              />
            </div>

            {/* Loyalty Card No (Full width) */}
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="clientLoyalty" className="flex items-center gap-2 text-sm sm:text-base font-semibold text-foreground">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                Loyalty Card No
              </label>
              <input
                id="clientLoyalty"
                value={loyaltyCardNo}
                onChange={(e) => setLoyaltyCardNo(e.target.value)}
                placeholder="Enter card number"
                className="w-full h-12 px-4 rounded-xl border border-border bg-background text-base text-foreground focus:outline-none focus:ring-1 focus:ring-zinc-800"
              />
            </div>
          </div>

          <hr className="border-border" />

          {/* 2. Goals & Concerns */}
          <div className="space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-foreground">Goals & Concerns</h3>

            {/* Q1: Result wanted */}
            <div className="space-y-2.5">
              <p className="text-sm sm:text-base text-foreground font-medium">
                What result do you want from massage session(s)?
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {["Relaxation", "Aroma relax", "Stress relief", "Pain relief"].map((goal) => {
                  const checked = massageGoals.includes(goal);
                  return (
                    <label
                      key={goal}
                      className="flex items-center gap-2.5 text-sm sm:text-base text-foreground cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleGoal(goal)}
                        className="h-4 w-4 sm:h-5 sm:w-5 rounded border-border text-zinc-900 focus:ring-zinc-800 accent-zinc-900 cursor-pointer"
                      />
                      <span>{goal}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Q2: Specific body focus */}
            <div className="space-y-2.5 pt-1">
              <p className="text-sm sm:text-base text-foreground font-medium">
                Would you like us to focus more on any specific parts of the body?
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {["Head", "Neck", "Back", "Legs"].map((part) => {
                  const checked = bodyFocusAreas.includes(part);
                  return (
                    <label
                      key={part}
                      className="flex items-center gap-2.5 text-sm sm:text-base text-foreground cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFocusArea(part)}
                        className="h-4 w-4 sm:h-5 sm:w-5 rounded border-border text-zinc-900 focus:ring-zinc-800 accent-zinc-900 cursor-pointer"
                      />
                      <span>{part}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <hr className="border-border" />

          {/* 3. Health History */}
          <div className="space-y-3.5">
            <h3 className="text-base sm:text-lg font-bold text-foreground">Health History</h3>

            {[
              {
                id: "skinAllergy",
                label: "Are you allergic to any skin care products or oils?",
                value: skinAllergy,
                setter: setSkinAllergy,
              },
              {
                id: "isPregnant",
                label: "Are you pregnant?",
                value: isPregnant,
                setter: setIsPregnant,
              },
              {
                id: "cardiacProblems",
                label: "Do you have any cardiac / respiratory problems?",
                value: cardiacProblems,
                setter: setCardiacProblems,
              },
              {
                id: "recentSurgery",
                label: "Have you undergone surgery or recent accident?",
                value: recentSurgery,
                setter: setRecentSurgery,
              },
            ].map((q) => (
              <div
                key={q.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm sm:text-base py-1.5"
              >
                <span className="text-foreground font-medium">{q.label}</span>
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={q.value === "Yes"}
                      onChange={() => q.setter(q.value === "Yes" ? null : "Yes")}
                      className="h-4 w-4 sm:h-5 sm:w-5 rounded border-border text-zinc-900 focus:ring-zinc-800 accent-zinc-900 cursor-pointer"
                    />
                    <span>Yes</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={q.value === "No"}
                      onChange={() => q.setter(q.value === "No" ? null : "No")}
                      className="h-4 w-4 sm:h-5 sm:w-5 rounded border-border text-zinc-900 focus:ring-zinc-800 accent-zinc-900 cursor-pointer"
                    />
                    <span>No</span>
                  </label>
                </div>
              </div>
            ))}
          </div>

          <hr className="border-border" />

          {/* 4. Lifestyle */}
          <div className="space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-foreground">Lifestyle</h3>

            {/* Q1: Reflection */}
            <div className="space-y-2.5">
              <p className="text-sm sm:text-base text-foreground font-medium">
                Which of the following most reflects your own life style?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  "Lots of free time and enjoy spa services",
                  "Busy, but makes time for spa",
                ].map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-2.5 text-sm sm:text-base text-foreground cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={lifestyleType === opt}
                      onChange={() =>
                        setLifestyleType(lifestyleType === opt ? null : opt)
                      }
                      className="h-4 w-4 sm:h-5 sm:w-5 rounded border-border text-zinc-900 focus:ring-zinc-800 accent-zinc-900 cursor-pointer"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Q2: Frequency */}
            <div className="space-y-2.5 pt-1">
              <p className="text-sm sm:text-base text-foreground font-medium">
                How often do you want your spa session?
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {["Every week", "Every 2 weeks", "Once/Month"].map((freq) => (
                  <label
                    key={freq}
                    className="flex items-center gap-2.5 text-sm sm:text-base text-foreground cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={sessionFrequency === freq}
                      onChange={() =>
                        setSessionFrequency(sessionFrequency === freq ? null : freq)
                      }
                      className="h-4 w-4 sm:h-5 sm:w-5 rounded border-border text-zinc-900 focus:ring-zinc-800 accent-zinc-900 cursor-pointer"
                    />
                    <span>{freq}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <hr className="border-border" />

          {error && (
            <p className="text-sm text-destructive font-medium bg-destructive/10 p-3 rounded-lg">
              {error}
            </p>
          )}

          {/* 5. Save Button (Monochromatic Dark Full-Width) */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-13 rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 font-semibold text-base transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin text-white" />
                  <span>Saving Details...</span>
                </>
              ) : (
                "Save Details"
              )}
            </button>
          </div>
        </form>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
}
