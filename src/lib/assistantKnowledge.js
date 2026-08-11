/**
 * FINXIS demo assistant knowledge — page-by-page usage guide.
 * Answers are local (no network). Keep copy practical for customer demos.
 */

export const ASSISTANT_GLOBAL = {
  id: "global",
  title: "App shell & demo basics",
  keywords: [
    "theme",
    "dark",
    "light",
    "sidebar",
    "menu",
    "hamburger",
    "refresh",
    "splash",
    "toast",
    "demo",
    "mock",
    "rupee",
    "currency",
    "admin",
    "shell",
    "topbar",
    "navigation",
    "help",
    "assistant",
  ],
  summary:
    "FINXIS is an amber-glass business management demo. Everything runs in browser memory — no real database, SMTP, CSV files, or PDFs. Signed in as Admin for preview only.",
  actions: [
    {
      name: "Hamburger (sidebar toggle)",
      where: "Top bar, left",
      how: "Click the bars icon to show or hide the 224px MENU sidebar.",
      details:
        "Sidebar lists Home, Transactions, Accounts, Credit, Inventory, Purchase Info, Reports, Alerts, Company. Active item uses the orange gradient with soft glow.",
    },
    {
      name: "Theme toggle",
      where: "Top bar, right (~110px control)",
      how: "When dark, button shows ☀ Light. When light, shows 🌙 Dark. Click to switch.",
      details:
        "Choice is saved in localStorage (finxis-theme). A short toast confirms: “Dark mode on” / “Light mode on”.",
    },
    {
      name: "Refresh",
      where: "Top bar secondary button",
      how: "Click Refresh to toast “Refreshed”.",
      details:
        "Demo soft refresh — does not hit a server. Useful to show the live feedback pattern customers see in the desktop app.",
    },
    {
      name: "Splash screen",
      where: "First load only",
      how: "Watch status lines, then it fades into the shell (~2s minimum).",
      details:
        "Always dark amber. Status sequence: Starting FINXIS… → Connecting to database… → Loading shop data… → Preparing workspace… → Opening FINXIS… → Ready. Footer: Preparing your workspace.",
    },
    {
      name: "Toasts & confirms",
      where: "Bottom-right toasts; modal dialogs",
      how: "Saves, deletes, sends, and theme changes show ~2s toasts. Deletes ask for confirmation first.",
      details: "Currency displays as ₹ with Indian-style grouping. Clock on Home uses IST.",
    },
    {
      name: "Ambient glow & page motion",
      where: "Behind all pages / on route change",
      how: "Move the mouse to see orange + mint glows drift. Change MENU routes to see content fade/slide in.",
      details:
        "Glow depths ~10 / 24 / 38px opposite cursor. Page enter: opacity 0→1, y 22→0, scale 0.985→1.",
    },
  ],
  tips: [
    "This is a customer preview: mutations update UI + toast only.",
    "Orange Receivable chips vs amber Payable chips mirror the desktop app.",
    "Page enter uses a short GSAP fade/slide; cards gently scale on hover.",
    "Ambient orange + mint glow layers parallax opposite the mouse behind content.",
    "Chat history is capped (latest messages only) so the assistant never grows without limit.",
    "All seeded customers, brands, banks, and contacts are fictional random placeholders.",
  ],
};

export const ASSISTANT_PAGES = [
  {
    id: "home",
    title: "Home",
    route: "/home",
    keywords: [
      "home",
      "welcome",
      "dashboard",
      "stat",
      "clock",
      "quick action",
      "activity",
      "overview",
    ],
    summary:
      "Landing overview: Welcome to FINXIS with live IST clock, four stat cards, quick actions, and recent activity.",
    actions: [
      {
        name: "Live IST clock & date chip",
        where: "Page header actions",
        how: "Watch the mono clock (HH:mm:ss IST) and date chip update every second.",
        details: "Clock mounts after load to keep SSR/client text stable.",
      },
      {
        name: "Stat cards",
        where: "Top of page",
        how: "Read Pending Credits, Outstanding Debits, Low-Stock Items, Total Customers.",
        details:
          "Pending Credits = credit lines not Settled. Outstanding Debits = sum of negative customer balances. Low-Stock = inventory not In Stock. Hover cards scale slightly.",
      },
      {
        name: "Quick Actions",
        where: "Middle card",
        how: "Click View Accounts, Manage Credit, Manage Inventory, Transaction History, Reports & Summary, or Create Invoice.",
        details: "Create Invoice routes to Transactions where you start New Transaction.",
      },
      {
        name: "Recent Activity → Open",
        where: "Bottom list",
        how: "Click Open on a row to jump to the related area (transactions, alerts, inventory, customer).",
        details: "Activity is seeded demo history (invoices, reminders, stock flags, payments).",
      },
    ],
    tips: [
      "Use Home first in a demo walkthrough, then drill into Transactions and Alerts.",
    ],
  },
  {
    id: "transactions",
    title: "Transactions",
    route: "/transactions",
    keywords: [
      "transaction",
      "invoice",
      "receivable",
      "payable",
      "gst",
      "cgst",
      "sgst",
      "bill",
      "new transaction",
      "payment method",
      "phonepe",
      "profit",
      "tax",
    ],
    summary:
      "Full sales/purchase ledger. Create Receivable invoices (line items + GST) or Payable vendor payments. Search and manage the table.",
    actions: [
      {
        name: "Add New Tax / Profit-Loss / Generate Report",
        where: "Header buttons",
        how: "Click any — demo toasts only (no PDF export).",
        details: "Mirrors desktop report entry points for the preview.",
      },
      {
        name: "New Transaction",
        where: "Primary header button",
        how: "Opens chooser: Receivable vs Payable cards, or Cancel.",
        details: "Receivable = customer invoice. Payable = money paid out to a vendor/supplier.",
      },
      {
        name: "Bill number bar",
        where: "Below header",
        how: "Edit Current bill number and click Update. Receivable/Payable chips are visual legends.",
        details: "Saving a Receivable auto-increments the trailing digits of the bill number.",
      },
      {
        name: "Search",
        where: "Above table",
        how: "Type to filter by type, number, party, details, brand, or payment.",
      },
      {
        name: "Table row actions",
        where: "Actions column",
        how: "View opens detail dialog. Edit toasts a demo note. Invoice toasts invoice-ready. Delete asks confirm then removes from memory.",
        details:
          "Columns: Type · Date · Number · Party · Details · Brand · Qty · Payment · Amount · Net Profit · Actions.",
      },
      {
        name: "Receivable form",
        where: "Dialog after choosing Receivable",
        how: "Set date & invoice no → add line items (product/service, brand, qty, price) → review GST summary → pick payment method → choose existing customer or new name/phone/email/address → Save.",
        details:
          "GST summary: Taxable, CGST 9%, SGST 9%, Discount, Grand Total, Paid, Remaining. Payment methods: PhonePe, Account Transfer, Card Swipe, Bajaj Finance, Cash, Cheque.",
      },
      {
        name: "Payable form",
        where: "Dialog after choosing Payable",
        how: "Set date, Paid to, Amount, Notes, payment method → Save. Number is auto-generated.",
        details: "Empty table copy: No transactions yet. Click 'New Transaction' to add one.",
      },
    ],
    tips: [
      "Demo tip: create a Receivable with partial Paid to show Remaining balance + credit story.",
    ],
  },
  {
    id: "accounts",
    title: "Accounts",
    route: "/accounts",
    keywords: [
      "accounts",
      "customer",
      "ledger",
      "balance",
      "contact",
      "add customer",
      "open",
    ],
    summary:
      "Customer list with search, count chip, balances, Edit, and Open into Customer Detail.",
    actions: [
      {
        name: "Add Customer",
        where: "Header",
        how: "Enter name, phone, email, address → Save. Appears at top of list with balance ₹0.00.",
      },
      {
        name: "Search & count",
        where: "Header / search field",
        how: "Filter by name, phone, email, address. Count chip shows matching customers.",
      },
      {
        name: "Edit",
        where: "Row actions",
        how: "Update profile fields and Save.",
      },
      {
        name: "Open",
        where: "Row actions",
        how: "Go to Customer Detail (/accounts/[id]).",
        details:
          "Balance chip: positive/receivable style vs negative/payable style depending on sign.",
      },
    ],
    tips: ["Seed includes ~10 fictional customers with placeholder phones/emails and mixed balances."],
  },
  {
    id: "customer-detail",
    title: "Customer Detail",
    route: "/accounts/[id]",
    keywords: [
      "customer detail",
      "profile",
      "debit",
      "record payment",
      "delete customer",
      "history",
      "avatar",
      "current balance",
    ],
    summary:
      "Single-customer workspace: avatar, contact, CURRENT BALANCE, account tools, and filtered transaction history.",
    actions: [
      {
        name: "Back to Accounts",
        where: "Top link",
        how: "Returns to the accounts list.",
      },
      {
        name: "Edit Account",
        where: "Action row",
        how: "Change name, phone, email.",
      },
      {
        name: "Add Debit",
        where: "Action row",
        how: "Enter amount → increases balance and appends a Receivable-style manual debit transaction.",
      },
      {
        name: "Record Payment",
        where: "Action row",
        how: "Enter amount → reduces outstanding balance (floor at 0) and toasts confirmation.",
      },
      {
        name: "Delete Customer",
        where: "Danger button",
        how: "Confirm dialog → removes customer and navigates back to Accounts.",
      },
      {
        name: "Transaction history filters",
        where: "History card",
        how: "Set From/To dates, or Clear filters. Table shows that customer's related txs.",
      },
    ],
    tips: ["Open from Accounts → Open. Deep link pattern matches desktop customer drill-in."],
  },
  {
    id: "credit",
    title: "Credit",
    route: "/credit",
    keywords: [
      "credit",
      "pending",
      "settled",
      "partial",
      "due",
      "pay remaining",
      "reminder",
      "outstanding",
    ],
    summary:
      "Credit lines with search, status All/Pending/Partial/Settled, sort, date range Apply, and Pay Remaining Credit.",
    actions: [
      {
        name: "Add New Credit",
        where: "Header",
        how: "Pick customer, amount, description, issued/due dates → Save as Pending.",
      },
      {
        name: "Filters → Apply",
        where: "Filter card",
        how: "Set search, status, sort (due ↑/↓, amount ↓), From/To issued dates, then Apply.",
        details: "Filters only take effect after Apply (demo mirrors explicit filter apply UX).",
      },
      {
        name: "Edit → Pay Remaining Credit",
        where: "Row Edit (disabled if Settled)",
        how: "Enter amount + payment method → Apply. Remaining drops; status becomes Partial or Settled. Customer balance decreases.",
        details: "Same payment method list as invoices (PhonePe, transfer, card, Bajaj, cash, cheque).",
      },
      {
        name: "Delete credit",
        where: "Row Delete",
        how: "Confirm → remove credit line from mock store.",
      },
    ],
    tips: [
      "Seed has several open credits (e.g. Northwheel, Axle Auto, HaulMock Partial, BayNine) plus one Settled example — all fictional.",
    ],
  },
  {
    id: "inventory",
    title: "Inventory",
    route: "/inventory",
    keywords: [
      "inventory",
      "stock",
      "item",
      "product",
      "sku",
      "low stock",
      "out of stock",
      "brand",
      "product code",
      "novagoods",
      "orbitsupply",
    ],
    summary:
      "Generic stock grid: item, brand, type, product code, qty, prices, and status chips.",
    actions: [
      {
        name: "Low-stock chip",
        where: "Header",
        how: "Shows count of items not In Stock (Low or Out).",
      },
      {
        name: "Stock In/Out",
        where: "Header",
        how: "Pick item, enter quantity delta (positive = in, negative = out) → Apply. Status recalculates vs low-stock threshold.",
      },
      {
        name: "Add New Item / Edit",
        where: "Header / row",
        how: "Fill item, brand, type, product code + buy/sell/MRP + threshold → Save. Status: In Stock / Low Stock / Out of Stock.",
      },
      {
        name: "Delete item",
        where: "Row",
        how: "Confirm → remove SKU from memory.",
      },
      {
        name: "Search",
        where: "Above table",
        how: "Filter by name, brand, product code, or type.",
      },
    ],
    tips: [
      "Seed ~18 fictional SKUs (NovaGoods, OrbitSupply, AxleMax, RimLine, BridgeLite, ServiceKit).",
    ],
  },
  {
    id: "purchase-info",
    title: "Purchase Info",
    route: "/purchase-info",
    keywords: [
      "purchase",
      "buying price",
      "supplier",
      "csv",
      "import",
      "template",
    ],
    summary:
      "Buying-price reference table with fake CSV tools and CRUD for supplier purchase rows.",
    actions: [
      {
        name: "CSV Template",
        where: "Header",
        how: "Toast says template downloaded — no real file is written (demo scope).",
      },
      {
        name: "Import CSV",
        where: "Header",
        how: "Toast simulates import — no filesystem access.",
      },
      {
        name: "Add / Edit / Delete Purchase Info",
        where: "Header & row actions",
        how: "Maintain item, brand, supplier, buying price, date, notes.",
      },
    ],
    tips: ["Use this page to show cost-side data that feeds margin stories on Transactions."],
  },
  {
    id: "reports",
    title: "Reports",
    route: "/reports",
    keywords: [
      "report",
      "template",
      "invoice template",
      "pdf",
      "summary",
      "outstanding",
      "download",
      "upload",
    ],
    summary:
      "Invoice template controls, credit/payment/outstanding stats, and a fake generated-files list.",
    actions: [
      {
        name: "Download Default / Upload / Use Built-in Default",
        where: "Invoice Template card",
        how: "Each toasts and may flip the Active template badge (Uploaded Custom vs Built-in Default).",
        details: "No binary PDF generation — preview only.",
      },
      {
        name: "Stats",
        where: "Three stat cards",
        how: "Read Total Credits, Total Payments, Net Outstanding from credit store.",
      },
      {
        name: "Generate Summary Report + Open/Download",
        where: "Generated Files",
        how: "Generate appends a fake .pdf name to the list. Open/Download toast only.",
      },
    ],
    tips: ["Good close for demos after showing Credits and Transactions."],
  },
  {
    id: "alerts",
    title: "Alerts",
    route: "/alerts",
    keywords: [
      "alert",
      "email",
      "campaign",
      "reminder",
      "instant",
      "smtp",
      "send log",
      "whatsapp",
      "sms",
      "placeholder",
      "{name}",
    ],
    summary:
      "Reminder campaigns + Instant Email + tall Recent Send Log. Mock email config banner.",
    actions: [
      {
        name: "Email config banner",
        where: "Top card",
        how: "Shows Email configured (mock) — no real SMTP.",
      },
      {
        name: "New Alert Campaign / Edit",
        where: "Header / row",
        how: "Set name, channel (Email/SMS/WhatsApp), every days, duration, subject, message with {name}{phone}{email} → Save.",
        details: "Empty state: No alert campaigns yet. Click 'New Alert Campaign' to create one. Seed includes Credit Payment Reminder.",
      },
      {
        name: "Send Now / Pause / Activate / Delete",
        where: "Campaign row",
        how: "Send Now appends SENT log rows for a few pending-credit customers and updates Last Run. Pause/Activate toggles status. Delete confirms.",
      },
      {
        name: "Send Instant Email",
        where: "Header",
        how: "Write subject & message (tokens supported), tick customers and/or paste custom recipients as name, email, phone per line → Send Instantly.",
        details: "Appends SENT rows to Recent Send Log and toasts recipient count.",
      },
      {
        name: "Recent Send Log",
        where: "Tall table",
        how: "Review Sent At · Customer · Channel · Status SENT/FAILED · Message.",
      },
    ],
    tips: [
      "Highest demo value with Transactions: show Create Invoice → Credit → Instant Email / Send Now.",
    ],
  },
  {
    id: "company",
    title: "Company",
    route: "/company",
    keywords: [
      "company",
      "gstin",
      "bank",
      "upi",
      "ifsc",
      "member",
      "about",
      "business",
      "save company",
    ],
    summary:
      "Business profile, bank/payment fields, About text, and Important Members table.",
    actions: [
      {
        name: "Save Company",
        where: "Header primary",
        how: "Persists business + bank/about fields into the mock store and toasts Company saved.",
      },
      {
        name: "Business Details fields",
        where: "Left card",
        how: "Edit business name, GSTIN, phone, email, website, address.",
      },
      {
        name: "Bank / Payment fields",
        where: "Right card",
        how: "Edit bank name, account number, IFSC, UPI ID, About.",
      },
      {
        name: "Important Members Add/Edit/Delete",
        where: "Members table",
        how: "Maintain Name · Role · Email · Phone. Delete confirms first.",
      },
    ],
    tips: [
      "Prefilled as FINXIS Sample Trading Co. (Demo) with placeholder GSTIN/bank — not real business data.",
    ],
  },
];

export const ASSISTANT_STARTERS = [
  "What can I do on Home?",
  "How do I create a Receivable invoice?",
  "Explain Credit Pay Remaining",
  "How do Alerts Instant Email work?",
  "What does Inventory Stock In/Out do?",
  "Theme and sidebar basics",
];
