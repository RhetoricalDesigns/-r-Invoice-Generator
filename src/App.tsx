import React, { useState, useRef } from 'react';
import { 
  Printer, 
  Download, 
  Edit3, 
  Save, 
  Plus, 
  Trash2, 
  FileText, 
  CheckCircle2, 
  RefreshCw, 
  Building2, 
  User, 
  Calendar, 
  DollarSign, 
  Settings,
  Sparkles,
  Share2,
  Check
} from 'lucide-react';

interface LineItem {
  id: string;
  description: string;
  subItems: string[];
  rate: number;
  qty: number;
}

interface InvoiceData {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  poNumber: string;
  
  // Business Info
  businessName: string;
  businessNumber: string;
  businessAddress: string;
  businessPhone: string;
  businessEmail: string;

  // Client Info
  clientName: string;
  clientCompany: string;
  clientAddress1: string;
  clientAddress2: string;
  clientPhone: string;
  clientEmail: string;

  // Banking Info
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  branchCode?: string;

  // Items
  items: LineItem[];
  currency: string;
  taxRate: number; // percentage
  notes: string;
  status: 'Draft' | 'Sent' | 'Paid';
}

const DEFAULT_INVOICE: InvoiceData = {
  invoiceNumber: 'INV20250125',
  date: 'Feb 14, 2025',
  dueDate: 'Feb 28, 2025',
  poNumber: 'PO-2025-089',
  
  businessName: 'Rhetorical Designs',
  businessNumber: '0760648820',
  businessAddress: '49 Buitekant Street',
  businessPhone: '0760648820',
  businessEmail: 'duanesteffens@gmail.com',

  clientName: 'Alison Coetzee',
  clientCompany: 'Octive',
  clientAddress1: '49 Buitekant Street',
  clientAddress2: 'Hermanus, 7200',
  clientPhone: '0760648820',
  clientEmail: 'alison@octive.co.za',

  bankName: 'CAPITEC',
  accountHolder: 'MS E STEFFENS',
  accountNumber: '1391866353',
  branchCode: '470010',

  currency: 'ZAR',
  taxRate: 0,
  notes: 'Thank you for your business! Payment is due within 14 days of invoice date.',
  status: 'Paid',

  items: [
    {
      id: '1',
      description: 'Social Media and SEO Foundation Package',
      subItems: [
        'Initial SEO Audit & Local Keyword Research',
        'Google Business Profile Setup & Optimization',
        'On-page SEO meta tags implementation (Home & Key Pages)',
        '3x Branded Social Media Post Templates & Content Calendar Setup',
        'Monthly performance baseline report'
      ],
      rate: 3500.00,
      qty: 1
    }
  ]
};

const PRESET_PACKAGES = [
  {
    name: 'Social Media & SEO Foundation Package',
    description: 'Social Media and SEO Foundation Package',
    subItems: [
      'Initial SEO Audit & Local Keyword Research',
      'Google Business Profile Setup & Optimization',
      'On-page SEO meta tags implementation (Home & Key Pages)',
      '3x Branded Social Media Post Templates & Content Calendar Setup',
      'Monthly performance baseline report'
    ],
    rate: 3500.00,
    qty: 1
  },
  {
    name: 'Website Redesign & Maintenance',
    description: 'Edits to Home Page (One pager design)',
    subItems: [
      'New staff as well as new staff address and details',
      'New location set across site details',
      'Responsive mobile styling check'
    ],
    rate: 350.00,
    qty: 2
  },
  {
    name: 'Advanced SEO & Content Growth',
    description: 'Advanced SEO & Monthly Content Marketing',
    subItems: [
      'Keyword tracking & monthly rank updates',
      '2x Optimized SEO Blog Posts / Articles',
      'Technical SEO site speed audit & fixes',
      'Backlink profile review'
    ],
    rate: 4800.00,
    qty: 1
  },
  {
    name: 'Social Media Management (Monthly)',
    description: 'Social Media Management & Content Creation',
    subItems: [
      '12x Custom Social Media Graphics & Captions',
      'Instagram, Facebook & LinkedIn scheduling',
      'Community engagement & comment monitoring',
      'Monthly analytics & growth report'
    ],
    rate: 2950.00,
    qty: 1
  }
];

export default function App() {
  const [invoice, setInvoice] = useState<InvoiceData>(DEFAULT_INVOICE);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'invoice' | 'editor' | 'presets'>('invoice');
  const [copied, setCopied] = useState<boolean>(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  // Calculations
  const subtotal = invoice.items.reduce((acc, item) => acc + (item.rate * item.qty), 0);
  const taxAmount = (subtotal * invoice.taxRate) / 100;
  const total = subtotal + taxAmount;

  const handlePrint = () => {
    window.print();
  };

  const handleItemChange = (id: string, field: keyof LineItem, value: any) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const handleSubItemChange = (itemId: string, subIndex: number, text: string) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id === itemId) {
          const newSub = [...item.subItems];
          newSub[subIndex] = text;
          return { ...item, subItems: newSub };
        }
        return item;
      })
    }));
  };

  const addSubItem = (itemId: string) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id === itemId) {
          return { ...item, subItems: [...item.subItems, 'New detail item'] };
        }
        return item;
      })
    }));
  };

  const removeSubItem = (itemId: string, subIndex: number) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id === itemId) {
          return { ...item, subItems: item.subItems.filter((_, idx) => idx !== subIndex) };
        }
        return item;
      })
    }));
  };

  const addLineItem = () => {
    const newItem: LineItem = {
      id: Date.now().toString(),
      description: 'New Service Item',
      subItems: ['Detail description here'],
      rate: 1000.00,
      qty: 1
    };
    setInvoice(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const removeLineItem = (id: string) => {
    if (invoice.items.length <= 1) return;
    setInvoice(prev => ({ ...prev, items: prev.items.filter(item => item.id !== id) }));
  };

  const applyPreset = (preset: typeof PRESET_PACKAGES[0]) => {
    setInvoice(prev => ({
      ...prev,
      items: [
        {
          id: Date.now().toString(),
          description: preset.description,
          subItems: [...preset.subItems],
          rate: preset.rate,
          qty: preset.qty
        }
      ]
    }));
    setActiveTab('invoice');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      {/* Top Control Bar (Hidden when printing) */}
      <header className="print:hidden bg-slate-950 border-b border-slate-800 sticky top-0 z-50 px-4 py-3 shadow-xl">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 px-2 rounded-xl bg-white flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <img
                src="/assets/aistudio/Logo__f66b4935.png"
                alt="Rhetorical Designs"
                className="h-8 w-auto object-contain"
              />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                Rhetorical Designs Invoice Studio
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 font-medium border border-cyan-500/30">
                  Social Media & SEO Foundation
                </span>
              </h1>
              <p className="text-xs text-slate-400">Professional client invoice matching official brand style</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('invoice')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'invoice' 
                  ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/25' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <FileText className="w-4 h-4" />
              Invoice View
            </button>
            <button
              onClick={() => setActiveTab('presets')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'presets' 
                  ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/25' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Package Presets
            </button>
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'editor' 
                  ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/25' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Settings className="w-4 h-4" />
              Customize & Details
            </button>

            <div className="h-5 w-[1px] bg-slate-800 mx-1 hidden sm:block"></div>

            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-0 mx-auto px-4 py-8 w-full flex flex-col items-center">
        {activeTab === 'presets' && (
          <div className="w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl animate-fade-in mb-8">
            <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              Quick Package Presets
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              Click any package below to instantly populate the invoice with professional deliverables and standard pricing.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PRESET_PACKAGES.map((preset, idx) => (
                <div 
                  key={idx}
                  className="bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-xl p-5 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h3 className="font-bold text-white group-hover:text-cyan-400 transition-colors">
                        {preset.name}
                      </h3>
                      <span className="text-emerald-400 font-mono font-bold bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-800/50 text-sm">
                        ZAR R{preset.rate.toLocaleString('en', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mb-3 font-mono">{preset.description}</p>
                    <ul className="space-y-1 mb-4">
                      {preset.subItems.map((sub, sIdx) => (
                        <li key={sIdx} className="text-xs text-slate-300 flex items-start gap-1.5">
                          <span className="text-cyan-400 font-bold">•</span>
                          {sub}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    onClick={() => applyPreset(preset)}
                    className="w-full mt-2 py-2 bg-cyan-500/10 hover:bg-cyan-500 text-cyan-400 hover:text-white border border-cyan-500/30 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2"
                  >
                    Apply Package to Invoice
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'editor' && (
          <div className="w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl animate-fade-in mb-8">
            <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <Settings className="w-5 h-5 text-cyan-400" />
              Invoice Editor & Details
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              Customize invoice metadata, client details, and banking information in real-time.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Invoice Meta */}
              <div className="space-y-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">Invoice Info</h3>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Invoice Number</label>
                  <input
                    type="text"
                    value={invoice.invoiceNumber}
                    onChange={(e) => setInvoice({ ...invoice, invoiceNumber: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Date</label>
                    <input
                      type="text"
                      value={invoice.date}
                      onChange={(e) => setInvoice({ ...invoice, date: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Due Date</label>
                    <input
                      type="text"
                      value={invoice.dueDate}
                      onChange={(e) => setInvoice({ ...invoice, dueDate: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Status</label>
                  <select
                    value={invoice.status}
                    onChange={(e) => setInvoice({ ...invoice, status: e.target.value as any })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Sent">Sent (Unpaid)</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              {/* Client Info */}
              <div className="space-y-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">Client (Bill To)</h3>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Client Name</label>
                  <input
                    type="text"
                    value={invoice.clientName}
                    onChange={(e) => setInvoice({ ...invoice, clientName: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Address Line 1</label>
                  <input
                    type="text"
                    value={invoice.clientAddress1}
                    onChange={(e) => setInvoice({ ...invoice, clientAddress1: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Address Line 2 (City, Code)</label>
                  <input
                    type="text"
                    value={invoice.clientAddress2}
                    onChange={(e) => setInvoice({ ...invoice, clientAddress2: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Phone</label>
                    <input
                      type="text"
                      value={invoice.clientPhone}
                      onChange={(e) => setInvoice({ ...invoice, clientPhone: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Email</label>
                    <input
                      type="text"
                      value={invoice.clientEmail}
                      onChange={(e) => setInvoice({ ...invoice, clientEmail: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>

              {/* Banking Info */}
              <div className="space-y-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">Banking Details</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={invoice.bankName}
                      onChange={(e) => setInvoice({ ...invoice, bankName: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Account Holder</label>
                    <input
                      type="text"
                      value={invoice.accountHolder}
                      onChange={(e) => setInvoice({ ...invoice, accountHolder: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Account Number</label>
                  <input
                    type="text"
                    value={invoice.accountNumber}
                    onChange={(e) => setInvoice({ ...invoice, accountNumber: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Business Sender Info */}
              <div className="space-y-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">Business Details (Sender)</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Business Name</label>
                    <input
                      type="text"
                      value={invoice.businessName}
                      onChange={(e) => setInvoice({ ...invoice, businessName: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Business Number</label>
                    <input
                      type="text"
                      value={invoice.businessNumber}
                      onChange={(e) => setInvoice({ ...invoice, businessNumber: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Address</label>
                    <input
                      type="text"
                      value={invoice.businessAddress}
                      onChange={(e) => setInvoice({ ...invoice, businessAddress: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Email</label>
                    <input
                      type="text"
                      value={invoice.businessEmail}
                      onChange={(e) => setInvoice({ ...invoice, businessEmail: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setActiveTab('invoice')}
                className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl font-semibold shadow-lg shadow-cyan-500/25 transition-all"
              >
                View Updated Invoice
              </button>
            </div>
          </div>
        )}

        {/* The Invoice Paper View (Matching the exact screenshot layout) */}
        <div className="w-full flex justify-center pb-16">
          <div 
            ref={invoiceRef}
            className="w-full max-w-[850px] bg-white text-slate-900 shadow-2xl rounded-sm p-10 sm:p-14 relative font-sans print:shadow-none print:p-0 print:w-full"
            style={{ minHeight: '1100px' }}
          >
            {/* Header Section */}
            <div className="flex justify-between items-start border-b border-slate-200 pb-8 mb-8">
              {/* Logo & Business Identity */}
              <div className="flex items-start gap-4">
                {/* Rhetorical Designs Official Logo */}
                <div className="flex-shrink-0 flex items-center justify-center pt-1">
                  <img
                    src="/assets/aistudio/Logo__f66b4935.png"
                    alt="Rhetorical Designs"
                    className="w-44 sm:w-48 h-auto object-contain"
                  />
                </div>

                <div className="pt-1">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900 font-serif">Rhetorical Designs</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    <span className="font-semibold">Business Number</span> {invoice.businessNumber}
                  </p>
                  <p className="text-sm text-slate-600">{invoice.businessAddress}</p>
                  <p className="text-sm text-slate-600">{invoice.businessPhone}</p>
                  <p className="text-sm text-slate-600">{invoice.businessEmail}</p>
                </div>
              </div>

              {/* Invoice Meta right side */}
              <div className="text-right">
                <h1 className="text-2xl font-light tracking-widest text-slate-400 uppercase mb-2">INVOICE</h1>
                <p className="text-sm font-semibold text-slate-900 mb-1">{invoice.invoiceNumber}</p>
                <div className="mt-4">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">DATE</span>
                  <span className="text-sm text-slate-800">{invoice.date}</span>
                </div>
                <div className="mt-3">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">BALANCE DUE</span>
                  <span className="text-base font-bold text-slate-900">
                    {invoice.currency} R{total.toLocaleString('en', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Bill To Section */}
            <div className="mb-10">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">BILL TO</span>
              <h3 className="text-base font-bold text-slate-900">{invoice.clientName}</h3>
              {invoice.clientCompany && <p className="text-sm text-slate-700">{invoice.clientCompany}</p>}
              <p className="text-sm text-slate-700">{invoice.clientAddress1}</p>
              <p className="text-sm text-slate-700">{invoice.clientAddress2}</p>
              <p className="text-sm text-slate-700">{invoice.clientPhone}</p>
              <p className="text-sm text-slate-700">{invoice.clientEmail}</p>
            </div>

            {/* Line Items Table */}
            <div className="mb-8">
              <div className="grid grid-cols-12 border-b-2 border-slate-900 pb-2 mb-4 text-xs font-bold tracking-wider text-slate-900 uppercase">
                <div className="col-span-7">DESCRIPTION</div>
                <div className="col-span-2 text-right">RATE</div>
                <div className="col-span-1 text-right">QTY</div>
                <div className="col-span-2 text-right">AMOUNT</div>
              </div>

              {invoice.items.map((item, index) => {
                const itemTotal = item.rate * item.qty;
                return (
                  <div key={item.id} className="pb-4 mb-4 border-b border-slate-100 last:border-b-0 group">
                    <div className="grid grid-cols-12 items-start text-sm">
                      <div className="col-span-7 pr-4">
                        <div className="font-bold text-slate-900">{item.description}</div>
                        {item.subItems.map((sub, sIdx) => (
                          <div key={sIdx} className="text-xs text-slate-600 mt-0.5 flex items-start gap-1">
                            <span className="text-slate-400">-</span>
                            <span>{sub}</span>
                          </div>
                        ))}
                      </div>
                      <div className="col-span-2 text-right font-mono text-slate-700">
                        R{item.rate.toLocaleString('en', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="col-span-1 text-right font-mono text-slate-700">
                        {item.qty}
                      </div>
                      <div className="col-span-2 text-right font-mono font-semibold text-slate-900">
                        R{itemTotal.toLocaleString('en', { minimumFractionDigits: 2 })}
                      </div>
                    </div>

                    {/* Edit controls for items when in editor or hover */}
                    {activeTab === 'editor' && (
                      <div className="mt-2 flex gap-2 items-center text-xs">
                        <button 
                          onClick={() => addSubItem(item.id)}
                          className="text-cyan-600 hover:underline font-medium"
                        >
                          + Add Sub-bullet
                        </button>
                        <button 
                          onClick={() => removeLineItem(item.id)}
                          className="text-red-500 hover:underline ml-auto font-medium"
                        >
                          Remove Item
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {activeTab === 'editor' && (
                <button
                  onClick={addLineItem}
                  className="mt-2 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded text-xs font-semibold flex items-center gap-1 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Line Item
                </button>
              )}
            </div>

            {/* Totals Section */}
            <div className="flex justify-end mb-12">
              <div className="w-72 space-y-2">
                <div className="flex justify-between text-sm py-1 border-b border-slate-100">
                  <span className="font-semibold text-slate-600">TOTAL</span>
                  <span className="font-mono font-bold text-slate-900">R{subtotal.toLocaleString('en', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-base py-2 border-b-2 border-slate-900">
                  <span className="font-bold text-slate-900">BALANCE DUE</span>
                  <span className="font-mono font-extrabold text-slate-900 text-lg">
                    {invoice.currency} R{total.toLocaleString('en', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Banking Details */}
            <div className="mt-12 pt-6 border-t border-slate-200">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">BANKING DETAILS:</h4>
              <div className="text-sm font-bold text-slate-900 space-y-0.5">
                <p>{invoice.bankName}</p>
                <p>{invoice.accountHolder}</p>
                <p className="font-mono">{invoice.accountNumber}</p>
              </div>
            </div>

            {/* Paid Stamp watermark */}
            {invoice.status === 'Paid' && (
              <div className="absolute bottom-16 right-16 border-4 border-emerald-600/80 rounded-2xl px-6 py-2 rotate-[-12deg] pointer-events-none opacity-80 select-none">
                <span className="text-3xl font-extrabold tracking-widest text-emerald-600 uppercase font-mono">
                  PAID
                </span>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="print:hidden bg-slate-950 border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        <p>Rhetorical Designs Invoice Generator • Created for professional client billing</p>
      </footer>
    </div>
  );
}
