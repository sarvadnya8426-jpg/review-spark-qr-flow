import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { normalizeWhatsAppNumber } from "@/lib/whatsapp";

/** Separate from the business mobile number. Saves on its own. */
export function WhatsAppNumberField({ businessId }: { businessId: string }) {
  const [value, setValue] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void supabase
      .from("businesses")
      .select("whatsapp_number")
      .eq("id", businessId)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        setValue(data?.whatsapp_number ?? "");
        setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [businessId]);

  async function save() {
    const typed = value.trim();
    const saved = normalizeWhatsAppNumber(typed);
    if (typed && !saved) {
      toast.error("Enter a valid number with country code, like +91 98765 43210.");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase
      .from("businesses")
      .update({ whatsapp_number: saved })
      .eq("id", businessId)
      .select("id");
    setBusy(false);
    if (error || !data?.length) {
      toast.error("Couldn't save the WhatsApp number.");
      return;
    }
    setValue(saved ?? "");
    toast.success(saved ? "WhatsApp number saved" : "WhatsApp button turned off");
  }

  return (
    <section className="card-premium space-y-2 p-6">
      <h2 className="text-2xl text-navy">WhatsApp number</h2>
      <p className="text-sm text-muted-foreground">
        Customers tap the WhatsApp button on your review page to message this number. Leave it empty
        to hide the button.
      </p>
      <label className="block text-sm font-medium">
        WhatsApp number
        <input
          className="input-ivory mt-1"
          type="tel"
          disabled={!loaded}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="e.g. +91 98765 43210"
        />
      </label>
      <button
        type="button"
        className="btn-gold !py-2"
        disabled={!loaded || busy}
        onClick={() => void save()}
      >
        Save WhatsApp number
      </button>
    </section>
  );
}
