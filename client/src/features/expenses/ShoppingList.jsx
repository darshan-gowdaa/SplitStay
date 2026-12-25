import { memo } from "react";
import { Action, Button, Empty, Field } from "../../design-system/components/Button.jsx";
import { tryPaise } from "../../lib/format.js";

const SHOPPING_QUICK_ADD = [
  "Milk",
  "Bread",
  "Eggs",
  "Onions",
  "Tomatoes",
  "Atta",
  "Dal",
  "Oil",
  "Water can",
  "Dish soap",
  "Garbage bags",
  "Tissue",
];

export const ShoppingList = memo(function ShoppingList({
  items,
  busy,
  save,
  onDelete,
}) {
  return (
    <div className="card-block bills-shopping-card">
      <div className="pad shop-card">
        <div>
          <h2>Shared shopping list</h2>
          <small>Log items here, then tap “I paid · split” after buying</small>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const val = form.elements.item.value.trim();
            if (!val) return;
            save("shopping", { title: val }, null, () => form.reset());
          }}
        >
          <div className="inline-form">
            <Field>
              Add item
              <input name="item" required maxLength="80" placeholder="e.g. Milk" />
            </Field>
            <Button disabled={busy} icon="add">
              Add
            </Button>
          </div>
        </form>
        <div className="setting-group">
          <small>Quick-add staples</small>
          <div className="chip-rail">
            {SHOPPING_QUICK_ADD.map((staple) => {
              const already = items.some(
                (s) => s.title.toLowerCase() === staple.toLowerCase(),
              );
              return (
                <m3e-filter-chip
                  key={staple}
                  disabled={busy || already}
                  selected={already}
                  onClick={() => save("shopping", { title: staple })}
                >
                  {staple}
                </m3e-filter-chip>
              );
            })}
          </div>
        </div>
        {!items.length && <Empty icon="shopping_cart">Nothing on the list yet</Empty>}
        {items.length > 0 && (
          <div className="ledger-list">
            {items.map((shopItem) => (
              <form
                className="ledger-row-stack"
                key={shopItem._id}
                data-optimistic={shopItem.isOptimistic ? "true" : undefined}
                onSubmit={(event) => {
                  event.preventDefault();
                  const input = event.currentTarget.elements.cost;
                  const cost = tryPaise(input.value);
                  if (!cost || cost > 10000000000) {
                    input.setCustomValidity(
                      "Enter an amount from ₹0.01 to ₹10,00,00,000.",
                    );
                    input.reportValidity();
                    return;
                  }
                  save("shopping", { total: cost }, shopItem._id);
                }}
              >
                <div className="line">
                  <b>{shopItem.title}</b>
                  <Action
                    type="button"
                    label={"Remove " + shopItem.title}
                    icon="delete"
                    disabled={busy}
                    onClick={() => onDelete(shopItem)}
                  />
                </div>
                <div className="inline-form">
                  <Field>
                    Amount paid (₹)
                    <input
                      required
                      name="cost"
                      onInput={(event) => event.currentTarget.setCustomValidity("")}
                      inputMode="decimal"
                      pattern="[0-9]+([.][0-9]{1,2})?"
                      placeholder="0.00"
                    />
                  </Field>
                  <Button disabled={busy}>I paid · split</Button>
                </div>
              </form>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});
