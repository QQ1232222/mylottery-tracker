import { X } from "lucide-react";
import { useState } from "react";
import { useLedger } from "@/components/ledger-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addCategory, deleteCategory } from "@/lib/ledger-repository";
import { cn } from "@/lib/merge-class-names";
import { validateCategoryName } from "@/lib/validate-category-name";

interface EventPickerProps {
  selected: string[];
  onChange: (selected: string[]) => void;
}

/** 賽事多選，並可新增賽事或刪除沒有注單使用的賽事。 */
export function EventPicker({ selected, onChange }: EventPickerProps) {
  const { uid, records, categories, save } = useLedger();
  const [newName, setNewName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [managing, setManaging] = useState(false);
  const usedNames = new Set(records.flatMap((record) => record.events_array));

  function toggle(name: string) {
    onChange(selected.includes(name) ? selected.filter((item) => item !== name) : [...selected, name]);
  }

  function add() {
    const problem = validateCategoryName(newName, categories.map((category) => category.name));
    setError(problem);
    if (problem) return;
    save(addCategory(uid, newName));
    onChange([...selected, newName.trim()]);
    setNewName("");
  }

  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 flex w-full items-center justify-between text-sm font-medium">
        賽事（可多選）
        {categories.length > 0 && (
          <Button type="button" variant="ghost" className="h-9" onClick={() => setManaging(!managing)}>
            {managing ? "完成" : "整理賽事"}
          </Button>
        )}
      </legend>
      {managing && <p className="text-sm text-muted-foreground">只能刪除沒有注單使用的賽事。</p>}
      <div className="flex flex-wrap gap-2">
        {categories.map(({ id, name }) =>
          managing ? (
            <Button
              key={id}
              type="button"
              variant="outline"
              className="h-11"
              disabled={usedNames.has(name)}
              aria-label={`刪除賽事 ${name}`}
              onClick={() => {
                save(deleteCategory(uid, id));
                onChange(selected.filter((item) => item !== name));
              }}
            >
              {name}
              {!usedNames.has(name) && <X aria-hidden />}
            </Button>
          ) : (
            <label
              key={id}
              className={cn(
                "flex h-11 cursor-pointer items-center rounded-lg border px-3 text-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                selected.includes(name) && "border-primary bg-primary text-primary-foreground",
              )}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={selected.includes(name)}
                onChange={() => toggle(name)}
              />
              {name}
            </label>
          ),
        )}
      </div>
      <div className="flex gap-2">
        <Input
          className="h-11"
          aria-label="新賽事名稱"
          placeholder="新賽事，例如 NBA"
          value={newName}
          onChange={(event) => {
            setNewName(event.target.value);
            setError(null);
          }}
          onKeyDown={(event) => {
            // 中文輸入法選字時的 Enter 不算送出
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            add();
          }}
        />
        <Button type="button" variant="outline" className="h-11" onClick={add}>
          新增賽事
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}
