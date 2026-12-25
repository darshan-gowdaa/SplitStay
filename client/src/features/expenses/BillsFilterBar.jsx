import { Button, Icon } from "../../design-system/components/Button.jsx";
import { M3eSelect } from "../../design-system/components/Controls.jsx";
import { monthLabel } from "../../lib/format.js";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "highest", label: "Highest ₹" },
  { value: "lowest", label: "Lowest ₹" },
  { value: "title", label: "Title A–Z" },
];

const FILTER_CHIPS = [
  ["all", "All"],
  ["mine", "You paid"],
  ["disputed", "Disputed"],
  ["monthly", "Monthly"],
];

export function BillsFilterBar({
  bill,
  month,
  search,
  filter,
  sort,
  result,
  hasFilters,
  visibleCount,
  amount,
  onSearch,
  onFilter,
  onSort,
  onClear,
}) {
  if (bill) {
    return (
      <Button variant="text" icon="arrow_back" onClick={onClear}>
        All bills
      </Button>
    );
  }
  return (
    <div className="filter-bar bills-filter-panel">
      {month && (
        <div className="line">
          <h2>{monthLabel(month)}</h2>
        </div>
      )}
      <div className="bills-search-row">
        <m3e-search-bar clearable clear-label="Clear search" onclear={() => onSearch("")}>
          <Icon name="search" slot="leading" />
          <input
            slot="input"
            type="search"
            maxLength={180}
            aria-label="Search expenses"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search expenses"
            data-search-input="true"
          />
        </m3e-search-bar>
        <div className="sort-select">
          <M3eSelect label="Sort" value={sort} options={SORT_OPTIONS} onChange={onSort} />
        </div>
      </div>
      <div className="filter-toolbar">
        <div className="chip-rail">
          {FILTER_CHIPS.map(([key, label]) => (
            <m3e-filter-chip
              key={key}
              selected={filter === key}
              aria-pressed={filter === key}
              onClick={() => onFilter(key)}
            >
              {label}
              {result ? " (" + result.counts[key] + ")" : ""}
            </m3e-filter-chip>
          ))}
        </div>
        {hasFilters && (
          <Button variant="text" icon="filter_alt_off" onClick={onClear}>
            Clear filters
          </Button>
        )}
      </div>
      {result && visibleCount > 0 && (
        <div className="chart-summary" role="status">
          <small className="num">
            {result.counts[filter]} {hasFilters && "matching "}{result.counts[filter] === 1 ? "bill" : "bills"}
          </small>
          <b className="num">{amount(result.total)}</b>
        </div>
      )}
    </div>
  );
}
