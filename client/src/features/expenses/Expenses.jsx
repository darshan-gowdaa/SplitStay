import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import "@m3e/web/expansion-panel";
import { api } from "../../lib/http.js";
import {
  Action,
  Button,
  ConfirmDialog,
  Empty,
  ListSkeleton,
  M3eSegmentedChoices,
} from "../../design-system/components/Button.jsx";
import { today } from "../../lib/format.js";
import { BillsFilterBar } from "./BillsFilterBar.jsx";
import { ExpenseEditor } from "./ExpenseEditor.jsx";
import { ExpenseCard } from "./ExpenseCard.jsx";
import { ShoppingList } from "./ShoppingList.jsx";

export function Expenses(props) {
  const { flat, name, user, admin, save, busy, amount, close } = props;
  const [item, setItem] = useState(null);
  const [subView, setSubView] = useState("bills");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteShop, setDeleteShop] = useState(null);
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState("");
  const activeItem = item || (props.add ? {} : null);

  useEffect(() => {
    if (search === query) return;
    const timer = setTimeout(() => { setQuery(search); setPage(0); }, 200);
    return () => clearTimeout(timer);
  }, [search, query]);

  const params = new URLSearchParams({ q: query.trim(), filter, sort, page: String(page) });
  if (props.month) params.set("month", props.month);
  if (props.bill) params.set("bill", props.bill);
  const url = props.path + "/expenses?" + params;

  const bills = useQuery({
    queryKey: ["household", user.id, props.path, "bills", url],
    queryFn: ({ signal }) => api(url, undefined, "GET", signal),
    enabled: !activeItem && subView === "bills",
    refetchInterval: 30000,
    retry: false,
  });

  const handleDuplicate = useCallback((e) => setItem({ ...e, _id: undefined, date: today() }), []);
  const handleFilter = useCallback((key) => { setPage(0); setFilter(key); }, []);
  const handleSort = useCallback((value) => { setPage(0); setSort(value); }, []);
  const result = bills.data;
  const visible = result?.rows || [];
  const hasFilters = Boolean(search || filter !== "all" || sort !== "newest" || props.month);

  function movePage(index) {
    setPage(index);
    document.querySelector(".view-switch-bar")?.scrollIntoView({ block: "start" });
  }

  function clearFilters() {
    if (props.month || props.bill) close();
    setPage(0);
    setQuery("");
    setSearch("");
    setFilter("all");
    setSort("newest");
  }

  if (activeItem) {
    return <ExpenseEditor {...props} item={activeItem} cancel={() => { setItem(null); close(); }} />;
  }

  return (
    <div className="flows-bottom-pad">
      <div className="line view-switch-bar">
        <M3eSegmentedChoices
          label="Expenses view"
          value={subView}
          options={[
            { value: "bills", label: "Bills (" + flat.expenseCount + ")", icon: "receipt_long" },
            { value: "shopping", label: "Shopping (" + flat.shopping.length + ")", icon: "shopping_cart" },
          ]}
          onChange={setSubView}
        />
        {subView === "bills" && (
          <Button className="desktop-only" icon="add" onClick={() => setItem({})}>Add expense</Button>
        )}
      </div>

      {subView === "shopping" ? (
        <ShoppingList items={flat.shopping} busy={busy} save={save} onDelete={setDeleteShop} />
      ) : (
        <>
          <BillsFilterBar
            bill={props.bill}
            month={props.month}
            search={search}
            filter={filter}
            sort={sort}
            result={result}
            hasFilters={hasFilters}
            visibleCount={visible.length}
            amount={amount}
            onSearch={setSearch}
            onFilter={handleFilter}
            onSort={handleSort}
            onClear={clearFilters}
          />
          {bills.isPending && <ListSkeleton rows={4} />}
          {bills.error && (
            <div role="alert" className="inline-error">
              {bills.error.message}
              <Button variant="text" onClick={() => bills.refetch()}>Retry</Button>
            </div>
          )}
          {result && !visible.length && (
            <Empty icon="receipt_long" action={hasFilters && <Button variant="tonal" onClick={clearFilters}>Clear filters</Button>}>
              {props.bill ? "This bill is no longer available" : hasFilters ? "No expenses match your filter" : "Add your first bill to start splitting"}
            </Empty>
          )}
          {visible.map((e) => (
            <ExpenseCard
              key={e._id}
              expense={e}
              flatName={flat.name}
              name={name}
              userId={user.id}
              admin={admin}
              busy={busy}
              amount={amount}
              open={Boolean(props.bill)}
              save={save}
              onEdit={setItem}
              onDuplicate={handleDuplicate}
              onDelete={setDeleteTarget}
            />
          ))}
          {result?.pages > 1 && (
            <div className="pager">
              <Action label="Previous bills" icon="chevron_left" disabled={!result.page} onClick={() => movePage(result.page - 1)} />
              <span>Page {result.page + 1} of {result.pages}</span>
              <Action label="Next bills" icon="chevron_right" disabled={result.page + 1 === result.pages} onClick={() => movePage(result.page + 1)} />
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={'Delete "' + (deleteTarget?.title || "expense") + '"?'}
        body="Balances recalculate immediately for every flatmate."
        confirmLabel="Delete expense"
        destructive
        busy={busy}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => { if (deleteTarget) save("expenses", undefined, deleteTarget._id); }}
      />
      <ConfirmDialog
        open={Boolean(deleteShop)}
        title={'Remove "' + (deleteShop?.title || "item") + '"?'}
        body="Removes the item from the shared shopping list without adding an expense."
        confirmLabel="Remove item"
        destructive
        busy={busy}
        onClose={() => setDeleteShop(null)}
        onConfirm={() => { if (deleteShop) save("shopping", undefined, deleteShop._id, undefined, "DELETE"); }}
      />
    </div>
  );
}
