import { useEffect, useState } from "react";
import { useUndoableDelete } from "@/components/motion/use-undoable-delete";
import { toast } from "sonner";
import { Check, Loader2, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";

type Biz = Tables<"businesses">;
type Tag = Tables<"tags">;

export function WordsPanel({
  biz,
  tags,
  onChange,
  onSaved,
  compact = false,
  readOnly = false,
}: {
  biz: Biz;
  tags: Tag[];
  onChange: () => void;
  onSaved: () => void;
  compact?: boolean;
  readOnly?: boolean;
}) {
  const defaults = tags.filter((tag) => !tag.business_id);
  const custom = tags.filter((tag) => tag.business_id);

  const [hidden, setHidden] = useState<string[]>(biz.hidden_tag_ids);
  const [en, setEn] = useState("");
  const [hi, setHi] = useState("");
  const [mr, setMr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setHidden(biz.hidden_tag_ids);
  }, [biz.id, biz.hidden_tag_ids]);

  async function saveWords() {
    setBusy(true);

    const { error } = await supabase
      .from("businesses")
      .update({ hidden_tag_ids: hidden })
      .eq("id", biz.id);

    setBusy(false);

    if (error) {
      toast.error("Couldn't save words.");
      return;
    }

    toast.success("Words saved");
    onSaved();
    onChange();
  }

  async function addWord(event: React.FormEvent) {
    event.preventDefault();

    if (!en.trim()) {
      toast.error("English word is required.");
      return;
    }

    const { error } = await supabase.from("tags").insert({
      business_id: biz.id,
      label_en: en.trim(),
      label_hi: hi.trim() || null,
      label_mr: mr.trim() || null,
      sort_order: 100 + custom.length,
    });

    if (error) {
      toast.error("Couldn't add word.");
      return;
    }

    setEn("");
    setHi("");
    setMr("");

    toast.success("Word added");
    onSaved();
    onChange();
  }

  const { pending, remove: removeWithUndo } = useUndoableDelete(async (id) => {
    const { error } = await supabase.from("tags").delete().eq("id", id);
    if (!error) onChange();
    return !error;
  });

  return (
    <section id="words" className="animate-fade-up border-t border-border pt-6">
      <h2 className="text-xl text-navy">Choose words</h2>
      <p className="text-sm text-muted-foreground">
        {readOnly
          ? "Only the Review Spark admin can change these words."
          : "Tap to show or hide words on your page."}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {defaults.map((tag, index) => {
          const visible = !hidden.includes(tag.id);

          return (
            <Button
              variant="ghost"
              key={tag.id}
              aria-pressed={visible}
              disabled={readOnly}
              data-selected={visible}
              className="chip animate-chip"
              style={{ animationDelay: `${index * 30}ms` }}
              onClick={() =>
                setHidden(
                  visible ? [...hidden, tag.id] : hidden.filter((hiddenId) => hiddenId !== tag.id),
                )
              }
            >
              {visible && <Check className="h-3.5 w-3.5" />}
              {tag.label_en}
            </Button>
          );
        })}
      </div>

      {!readOnly && (
        <Button
          variant="ghost"
          className="btn-gold mt-4"
          onClick={() => void saveWords()}
          disabled={busy}
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          Save words
        </Button>
      )}

      <h3 className="mt-8 text-lg text-navy">Your own words</h3>

      {custom.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">
          No custom words yet — add something special about your shop.
        </p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {custom.map((tag) => (
            <li
              key={tag.id}
              className="chip-slot"
              data-removing={pending.has(tag.id)}
              inert={pending.has(tag.id)}
            >
              <div className="chip-slot-inner">
                <span className="chip" data-selected="true">
                  {tag.label_en}
                  {tag.label_hi && (
                    <span lang="hi" className="opacity-70">
                      · {tag.label_hi}
                    </span>
                  )}
                  {tag.label_mr && (
                    <span lang="mr" className="opacity-70">
                      · {tag.label_mr}
                    </span>
                  )}

                  {!readOnly && (
                    <Button
                      variant="ghost"
                      onClick={() => removeWithUndo(tag.id, tag.label_en)}
                      aria-label={`Remove ${tag.label_en}`}
                      className="ml-1 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!readOnly && (
        <form
          onSubmit={addWord}
          className={
            compact ? "mt-4 grid gap-2" : "mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]"
          }
        >
          <input
            className="input-ivory"
            aria-label="English custom word"
            placeholder="English (required)"
            value={en}
            onChange={(event) => setEn(event.target.value)}
          />

          <input
            className="input-ivory"
            lang="hi"
            aria-label="Hindi custom word"
            placeholder="हिंदी (optional)"
            value={hi}
            onChange={(event) => setHi(event.target.value)}
          />

          <input
            className="input-ivory"
            lang="mr"
            aria-label="Marathi custom word"
            placeholder="मराठी (optional)"
            value={mr}
            onChange={(event) => setMr(event.target.value)}
          />

          <Button variant="ghost" type="submit" className="btn-outline">
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </form>
      )}
    </section>
  );
}
