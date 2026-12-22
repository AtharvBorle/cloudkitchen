/**
 * Canonical, formula-safe Rider Ledger CSV exporter shared across:
 *  - Seller Web Panel (Rider Management & Settlements)
 *  - Seller Mobile Panel (Responsive Cash Handover)
 *  - Rider Web Panel (Wallet Transaction Logs)
 *  - Admin / Superadmin Panel (Delivery Staff & Wallets)
 *
 * Guarantees identical headers, field order, data mapping, clean UTF-8 encoding
 * (without BOM prefix bytes that render as "ï»¿" in mobile spreadsheet apps),
 * Excel formula-injection protection (no #NAME? errors), and text-formatted
 * phone numbers (no scientific notation like 9.87654E+09).
 */

export interface RiderLedgerCsvRowInput {
  id?: string | null;
  orderId?: string | null;
  orderNumber?: string | null;
  createdAt?: string | Date | null;
  date?: string | null;
  dateTime?: string | null;
  type?: string | null;
  amount?: number | string | null;
  isPositive?: boolean;
  customerName?: string | null;
  paymentMethod?: string | null;
  description?: string | null;
  riderName?: string | null;
  riderPhone?: string | null;
  vehicleNumber?: string | null;
  status?: string | null;
  order?: {
    id?: string | null;
    orderNumber?: string | null;
    paymentMethod?: string | null;
    customerName?: string | null;
    user?: {
      name?: string | null;
      phone?: string | null;
    } | null;
  } | null;
}

export interface RiderLedgerCsvMeta {
  riderName?: string | null;
  riderPhone?: string | null;
  vehicleNumber?: string | null;
  filenamePrefix?: string;
}

export const RIDER_LEDGER_CSV_HEADERS = [
  "Entry ID",
  "Order ID / Reference",
  "Date",
  "Time",
  "Transaction Type",
  "Cash Flow",
  "Amount (INR)",
  "Customer Name",
  "Payment Method",
  "Description",
  "Rider Name",
  "Rider Phone",
  "Vehicle Number",
  "Status",
] as const;

const PAYMENT_METHOD_TOKENS = new Set([
  "COD",
  "CASH",
  "CASH ON DELIVERY",
  "UPI",
  "ONLINE",
  "CARD",
  "NETBANKING",
  "WALLET",
  "RAZORPAY",
  "PREPAID",
]);

function isPaymentMethodLabel(value: string): boolean {
  const normalized = value.trim().toUpperCase().replace(/\s+/g, " ");
  return PAYMENT_METHOD_TOKENS.has(normalized);
}

/**
 * Safely resolves the customer name from a transaction object.
 * Never returns payment method tokens (e.g. "COD", "UPI") or raw descriptions.
 */
export function extractCustomerNameFromTx(tx: RiderLedgerCsvRowInput): string {
  const candidates = [
    tx.customerName,
    tx.order?.user?.name,
    tx.order?.customerName,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "string") {
      const cleaned = candidate.trim();
      if (cleaned && !isPaymentMethodLabel(cleaned)) {
        return cleaned;
      }
    }
  }

  return "N/A";
}

/**
 * Safely resolves the payment method from a transaction object.
 */
export function extractPaymentMethodFromTx(tx: RiderLedgerCsvRowInput): string {
  if (typeof tx.paymentMethod === "string" && tx.paymentMethod.trim()) {
    return tx.paymentMethod.trim().toUpperCase();
  }
  if (typeof tx.order?.paymentMethod === "string" && tx.order.paymentMethod.trim()) {
    return tx.order.paymentMethod.trim().toUpperCase();
  }

  const desc = String(tx.description || "");
  const parenMatch = desc.match(/\(([^)]+)\)\s*$/);
  if (parenMatch && parenMatch[1]) {
    const token = parenMatch[1].trim();
    if (isPaymentMethodLabel(token)) {
      return token.toUpperCase();
    }
  }

  const normalizedType = normalizeTxTypeKey(tx.type, tx.isPositive);
  if (normalizedType === "COD_COLLECTION") return "COD";
  return "N/A";
}

/**
 * Normalizes transaction type keys across backend and frontend labels.
 */
export function normalizeTxTypeKey(
  rawType?: string | null,
  isPositive?: boolean
): "COD_COLLECTION" | "SETTLEMENT" | "ADJUSTMENT" | "OTHER" {
  const upper = String(rawType || "").trim().toUpperCase();
  if (
    upper === "COD_COLLECTION" ||
    upper === "COLLECTION" ||
    upper.includes("CASH COLLECTION")
  ) {
    return "COD_COLLECTION";
  }
  if (
    upper === "SETTLEMENT" ||
    upper.includes("HANDOVER") ||
    upper.includes("REMITTED")
  ) {
    return "SETTLEMENT";
  }
  if (upper === "ADJUSTMENT" || upper.includes("ADJUST")) {
    return "ADJUSTMENT";
  }
  if (isPositive === false) return "SETTLEMENT";
  if (isPositive === true) return "COD_COLLECTION";
  return "OTHER";
}

function getTxTypeLabel(key: ReturnType<typeof normalizeTxTypeKey>, rawType?: string | null): string {
  switch (key) {
    case "COD_COLLECTION":
      return "Cash Collection (COD)";
    case "SETTLEMENT":
      return "Cash Handover (Settlement)";
    case "ADJUSTMENT":
      return "Ledger Adjustment";
    default:
      return String(rawType || "Transaction").trim() || "Transaction";
  }
}

function getCashFlowLabel(key: ReturnType<typeof normalizeTxTypeKey>, isPositive: boolean): string {
  switch (key) {
    case "COD_COLLECTION":
      return "Inward (Collected from Customer)";
    case "SETTLEMENT":
      return "Outward (Remitted to Seller)";
    case "ADJUSTMENT":
      return isPositive ? "Adjustment (Credit)" : "Adjustment (Debit)";
    default:
      return isPositive ? "Inward (Collected from Customer)" : "Outward (Remitted to Seller)";
  }
}

/**
 * Neutralizes CSV formula injection characters (=, +, -, @, tab, CR)
 * while leaving clean prose intact so Excel never displays #NAME?.
 */
export function sanitizeCsvText(value: unknown): string {
  const raw = String(value ?? "").replace(/\r?\n/g, " ").trim();
  if (!raw) return "";
  if (/^[=+\-@\t\r]/.test(raw)) {
    const stripped = raw.replace(/^[+\-]+\s*/, "").trim();
    if (stripped && !/^[=+\-@\t\r]/.test(stripped)) {
      return stripped;
    }
    return `'${raw}`;
  }
  return raw;
}

/**
 * Wraps phone numbers using Excel's text-literal formula ="..."
 * so Excel never converts 10-digit numbers to scientific notation (9.87654E+09)
 * and never displays a leading apostrophe character.
 */
export function formatPhoneForCsv(phone?: string | null): string {
  const cleaned = String(phone ?? "").trim();
  if (!cleaned || cleaned.toUpperCase() === "N/A") return "N/A";
  const safeDigits = cleaned.replace(/"/g, '""');
  return `="${safeDigits}"`;
}

/**
 * Formats an entry ID or order reference as plain safe text.
 */
function formatOrderRef(tx: RiderLedgerCsvRowInput): string {
  if (tx.orderNumber && String(tx.orderNumber).trim()) {
    return `#${String(tx.orderNumber).trim().replace(/^#/, "")}`;
  }
  if (tx.order?.orderNumber && String(tx.order.orderNumber).trim()) {
    return `#${String(tx.order.orderNumber).trim().replace(/^#/, "")}`;
  }
  if (tx.orderId && String(tx.orderId).trim()) {
    return `#${String(tx.orderId).trim().replace(/^#/, "")}`;
  }
  if (tx.order?.id && String(tx.order.id).trim()) {
    return `#${String(tx.order.id).trim().replace(/^#/, "")}`;
  }
  const descMatch = String(tx.description || "").match(/#([A-Za-z0-9-]+)/);
  if (descMatch?.[1]) {
    return `#${descMatch[1]}`;
  }
  return "N/A";
}

function getDateParts(tx: RiderLedgerCsvRowInput): { dateStr: string; timeStr: string; ymd: string } {
  let d: Date | null = null;
  if (tx.createdAt) {
    const parsed = tx.createdAt instanceof Date ? tx.createdAt : new Date(tx.createdAt);
    if (!isNaN(parsed.getTime())) d = parsed;
  }
  if (!d && tx.date && /^\d{4}-\d{2}-\d{2}$/.test(tx.date)) {
    const [y, m, day] = tx.date.split("-").map(Number);
    const parsed = new Date(y, m - 1, day);
    if (!isNaN(parsed.getTime())) {
      const dd = String(day).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      let timeFallback = "";
      if (tx.dateTime && tx.dateTime.includes(",")) {
        timeFallback = tx.dateTime.split(",").slice(1).join(",").trim();
      }
      return {
        dateStr: `${dd}/${mm}/${y}`,
        timeStr: timeFallback || "N/A",
        ymd: tx.date,
      };
    }
  }
  if (!d && tx.dateTime) {
    const parsed = new Date(tx.dateTime);
    if (!isNaN(parsed.getTime())) d = parsed;
  }

  if (!d) {
    return { dateStr: "N/A", timeStr: "N/A", ymd: "" };
  }

  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const timeStr = d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  return {
    dateStr: `${dd}/${mm}/${yyyy}`,
    timeStr,
    ymd: `${yyyy}-${mm}-${dd}`,
  };
}

export function getLedgerEntryYMD(tx: RiderLedgerCsvRowInput): string {
  if (tx.date && /^\d{4}-\d{2}-\d{2}$/.test(tx.date)) return tx.date;
  if (tx.createdAt) {
    const d = tx.createdAt instanceof Date ? tx.createdAt : new Date(tx.createdAt);
    if (!isNaN(d.getTime())) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
  }
  if (tx.dateTime) {
    const parsed = new Date(tx.dateTime);
    if (!isNaN(parsed.getTime())) {
      return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
    }
  }
  return "";
}

export function filterRiderLedgerRows<T extends RiderLedgerCsvRowInput>(
  rows: T[],
  options: {
    fromDate?: string;
    toDate?: string;
    typeFilter?: string;
    searchQuery?: string;
  }
): T[] {
  const fromDate = (options.fromDate || "").trim();
  const toDate = (options.toDate || "").trim();
  const typeFilter = (options.typeFilter || "ALL").trim().toUpperCase();
  const q = (options.searchQuery || "").trim().toLowerCase();

  return rows.filter((tx) => {
    const ymd = getLedgerEntryYMD(tx);
    if (fromDate && (!ymd || ymd < fromDate)) return false;
    if (toDate && (!ymd || ymd > toDate)) return false;

    if (typeFilter && typeFilter !== "ALL") {
      const key = normalizeTxTypeKey(tx.type, tx.isPositive);
      if (typeFilter === "COLLECTION" && key !== "COD_COLLECTION") return false;
      if (typeFilter === "COD_COLLECTION" && key !== "COD_COLLECTION") return false;
      if (typeFilter === "SETTLEMENT" && key !== "SETTLEMENT") return false;
      if (typeFilter === "ADJUSTMENT" && key !== "ADJUSTMENT") return false;
    }

    if (q) {
      const haystack = [
        tx.id,
        tx.orderId,
        tx.orderNumber,
        tx.order?.orderNumber,
        extractCustomerNameFromTx(tx),
        extractPaymentMethodFromTx(tx),
        tx.description,
        tx.type,
        String(tx.amount ?? ""),
        tx.dateTime,
        tx.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

function escapeCsvCell(value: string, preserveFormulaLiteral = false): string {
  if (preserveFormulaLiteral && /^=".*"$/.test(value)) {
    return value;
  }
  return `"${value.replace(/"/g, '""')}"`;
}

function parseNumericAmount(raw: number | string | null | undefined): number {
  if (typeof raw === "number" && !isNaN(raw)) return Math.abs(raw);
  const str = String(raw ?? "0").replace(/[^0-9.]/g, "");
  const parsed = parseFloat(str);
  return isNaN(parsed) ? 0 : Math.abs(parsed);
}

/**
 * Generates the canonical UTF-8 CSV string (without BOM bytes so mobile
 * spreadsheet apps render the first header "Entry ID" cleanly with zero mojibake).
 */
export function buildRiderLedgerCsv(
  entries: RiderLedgerCsvRowInput[],
  meta: RiderLedgerCsvMeta = {}
): string {
  const headerLine = RIDER_LEDGER_CSV_HEADERS.map((h) => escapeCsvCell(h)).join(",");

  const dataLines = entries.map((tx, index) => {
    const rawNumeric = typeof tx.amount === "number" ? tx.amount : NaN;
    const isExplicitlyNegative = !isNaN(rawNumeric)
      ? rawNumeric < 0
      : String(tx.amount || "").trim().startsWith("-");

    const typeKey = normalizeTxTypeKey(tx.type, tx.isPositive);
    const isPositive =
      tx.isPositive !== undefined
        ? tx.isPositive
        : typeKey === "SETTLEMENT"
          ? false
          : typeKey === "COD_COLLECTION"
            ? true
            : !isExplicitlyNegative;

    const absAmount = parseNumericAmount(tx.amount);
    const signedAmount = isPositive ? absAmount : -absAmount;
    const formattedAmount = signedAmount.toFixed(2);

    const { dateStr, timeStr } = getDateParts(tx);
    const entryId = sanitizeCsvText(tx.id || `TX-${index + 1001}`);
    const orderRef = sanitizeCsvText(formatOrderRef(tx));
    const typeLabel = sanitizeCsvText(getTxTypeLabel(typeKey, tx.type));
    const cashFlow = sanitizeCsvText(getCashFlowLabel(typeKey, isPositive));
    const customerName = sanitizeCsvText(extractCustomerNameFromTx(tx));
    const paymentMethod = sanitizeCsvText(extractPaymentMethodFromTx(tx));
    const description = sanitizeCsvText(tx.description || "Cash Transaction");
    const riderName = sanitizeCsvText(tx.riderName || meta.riderName || "Rider");
    const riderPhoneCell = formatPhoneForCsv(tx.riderPhone || meta.riderPhone || "N/A");
    const vehicleNumber = sanitizeCsvText(tx.vehicleNumber || meta.vehicleNumber || "N/A");
    const status = sanitizeCsvText(String(tx.status || "COMPLETED").toUpperCase());

    return [
      escapeCsvCell(entryId),
      escapeCsvCell(orderRef),
      escapeCsvCell(dateStr),
      escapeCsvCell(timeStr),
      escapeCsvCell(typeLabel),
      escapeCsvCell(cashFlow),
      escapeCsvCell(formattedAmount),
      escapeCsvCell(customerName),
      escapeCsvCell(paymentMethod),
      escapeCsvCell(description),
      escapeCsvCell(riderName),
      escapeCsvCell(riderPhoneCell, true),
      escapeCsvCell(vehicleNumber),
      escapeCsvCell(status),
    ].join(",");
  });

  return [headerLine, ...dataLines].join("\r\n");
}

/**
 * Triggers browser download of the canonical Rider Ledger CSV.
 */
export function downloadRiderLedgerCsv(
  entries: RiderLedgerCsvRowInput[],
  meta: RiderLedgerCsvMeta = {}
): string {
  const csvContent = buildRiderLedgerCsv(entries, meta);
  const safeRiderName = (meta.riderName || "rider")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "") || "rider";
  const dateStr = new Date().toISOString().slice(0, 10);
  const prefix = meta.filenamePrefix || "rider_ledger";
  const filename = `${prefix}_${safeRiderName}_${dateStr}.csv`;

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return filename;
}
