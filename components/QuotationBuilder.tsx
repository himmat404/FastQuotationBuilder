import React, { useState, useEffect, useRef } from 'react';
import { QuotationData, LineItem, INITIAL_DATA } from '../types';
import { Plus, Trash2, Download, Wand2, Loader2 } from 'lucide-react';
import { smartFillQuotation } from '../services/geminiService';

const numberToWords = (num: number): string => {
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const numToString = (n: number): string => {
    if (n < 20) return a[n];
    const digit = n % 10;
    if (n < 100) return b[Math.floor(n / 10)] + ' ' + a[digit];
    if (n < 1000) return a[Math.floor(n / 100)] + 'Hundred ' + numToString(n % 100);
    if (n < 100000) return numToString(Math.floor(n / 1000)) + 'Thousand ' + numToString(n % 1000);
    if (n < 10000000) return numToString(Math.floor(n / 100000)) + 'Lakh ' + numToString(n % 100000);
    return numToString(Math.floor(n / 10000000)) + 'Crore ' + numToString(n % 10000000);
  };
  const integerPart = Math.floor(num);
  const decimalPart = Math.round((num - integerPart) * 100);
  let result = numToString(integerPart);
  if (decimalPart > 0) {
    result += `Rupees and ${numToString(decimalPart)}Paise`;
  } else {
    result += "Rupees Only";
  }
  return result;
};

export const QuotationBuilder: React.FC = () => {
  const [data, setData] = useState<QuotationData>(INITIAL_DATA);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [showAiModal, setShowAiModal] = useState(false);
  const [isPdfMode, setIsPdfMode] = useState(false);

  const termsDivRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (termsDivRef.current && termsDivRef.current.innerText !== data.terms) {
      termsDivRef.current.innerText = data.terms;
    }
  }, [data.terms]);

  const handleCompanyChange = (field: keyof QuotationData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleBillToChange = (field: string, value: string) => {
    setData(prev => ({ ...prev, billTo: { ...prev.billTo, [field]: value } }));
  };

  const handleShipToChange = (field: string, value: string) => {
    setData(prev => ({ ...prev, shipTo: { ...prev.shipTo, [field]: value } }));
  };

  const handleItemChange = (id: string, field: keyof LineItem, value: any) => {
    setData(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const addItem = () => {
    const newItem: LineItem = {
      id: Date.now().toString(),
      description: "New Item",
      hsn: "0000",
      qty: 1,
      mrp: 0,
      rate: 0,
      taxPercent: 18
    };
    setData(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const removeItem = (id: string) => {
    setData(prev => ({ ...prev, items: prev.items.filter(i => i.id !== id) }));
  };

  const handleAiSmartFill = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    try {
      const result = await smartFillQuotation(aiPrompt);
      if (result) {
        setData(prev => ({
          ...prev,
          billTo: { ...prev.billTo, ...result.billTo },
          items: result.items ? result.items.map((i, idx) => ({ ...i, id: Date.now().toString() + idx })) : prev.items,
          quotationDate: result.quotationDate || prev.quotationDate,
          expiryDate: result.expiryDate || prev.expiryDate,
        }));
        setShowAiModal(false);
        setAiPrompt("");
      }
    } catch (e) {
      alert("Failed to generate content.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    const element = document.getElementById('invoice-content');
    if (!element) return;
    
    // Set PDF mode BEFORE PDF generation
    setIsPdfMode(true);
    
    // Give DOM time to re-render with PDF mode active
    await new Promise(resolve => setTimeout(resolve, 100));
    
    setIsPdfGenerating(true);
    
    const opt = {
      margin: [5, 5, 5, 5],
      filename: `Quotation_${data.quotationNo || 'Draft'}.pdf`,
      image: { type: 'jpeg', quality: 1 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        letterRendering: true,
        scrollY: 0,
        allowTaint: true,
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    
    try {
      // @ts-ignore
      if (window.html2pdf) {
        // @ts-ignore
        await window.html2pdf().set(opt).from(element).save();
      } else {
        window.print();
      }
    } catch (e) {
      console.error('PDF generation failed:', e);
      alert('Failed to generate PDF. Falling back to print.');
      window.print();
    } finally {
      setIsPdfGenerating(false);
      setIsPdfMode(false);
    }
  };

  const subTotal = data.items.reduce((acc, item) => acc + (item.qty * item.rate), 0);
  const totalTax = data.items.reduce((acc, item) => acc + (item.qty * item.rate * (item.taxPercent / 100)), 0);
  const totalAmount = subTotal + totalTax;
  const cgst = totalTax / 2;
  const sgst = totalTax / 2;
  
  const formatCurrency = (amount: number) => {
    return "₹ " + amount.toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center gap-6 bg-gray-100 font-sans">
      <style>
        {`
          @media print {
            body { margin: 0; padding: 0; }
            .no-print { display: none !important; }
            #invoice-content {
              box-shadow: none !important;
              margin: 0 !important;
              padding: 5mm !important;
              width: 100% !important;
              max-width: 100% !important;
              page-break-after: avoid !important;
            }
            @page { size: A4; margin: 5mm; }
          }
          
          /* PDF Mode Styles */
          .pdf-mode textarea {
            display: none !important;
          }
          .pdf-mode .display-text {
            display: block !important;
          }
        `}
      </style>

      {/* Action Bar */}
      <div className="w-full max-w-[210mm] flex justify-between items-center no-print">
        <h1 className="text-2xl font-bold text-gray-800">Quotation Builder</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAiModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors font-medium"
          >
            <Wand2 size={18} /> Smart Fill
          </button>
          <button
            onClick={handleDownloadPdf}
            disabled={isPdfGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm disabled:opacity-70"
          >
            {isPdfGenerating ? <Loader2 className="animate-spin" size={18} /> : <Download size={18} />}
            Download PDF
          </button>
        </div>
      </div>

      {/* AI Modal */}
      {showAiModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 no-print" data-html2canvas-ignore="true">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-lg">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-indigo-700">
              <Wand2 className="w-5 h-5" />
              AI Smart Fill
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Describe your quotation (e.g., &quot;Quote for Rahul from Mumbai for 50 Wireless Chargers at 500 rupees each&quot;).
            </p>
            <textarea
              className="w-full border rounded-lg p-3 h-32 mb-4 focus:ring-2 focus:ring-indigo-500 outline-none"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Enter details here..."
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowAiModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
              <button
                onClick={handleAiSmartFill}
                disabled={isAiLoading || !aiPrompt}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
              >
                {isAiLoading && <Loader2 className="animate-spin w-4 h-4" />}
                Generate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Invoice Paper */}
      <div
        id="invoice-content"
        className={`print-container bg-white shadow-lg w-full max-w-[210mm] p-6 relative text-sm text-gray-800 leading-snug ${isPdfMode ? 'pdf-mode' : ''}`}
        style={{ pageBreakAfter: 'avoid' }}
      >
        {/* Header Section */}
        <div className="mb-4">
          <div className="text-xs font-bold text-gray-800 mb-1">QUOTATION</div>
          <input
            value={data.companyName}
            onChange={(e) => handleCompanyChange('companyName', e.target.value)}
            className="text-3xl font-bold text-indigo-700 w-full outline-none bg-transparent placeholder-indigo-300"
            placeholder="Company Name"
          />
          
          {/* Company Address */}
          <textarea
            value={data.companyAddress}
            onChange={(e) => handleCompanyChange('companyAddress', e.target.value)}
            className="w-full resize-none outline-none mt-1 bg-transparent text-gray-700 min-h-[50px] overflow-hidden uppercase"
            placeholder="Address Line"
            rows={2}
          />
          <div
            className="display-text hidden w-full mt-1 bg-transparent text-gray-700 uppercase whitespace-pre-wrap"
            style={{ wordBreak: 'break-word', overflowWrap: 'break-word', minHeight: '50px' }}
          >
            {data.companyAddress}
          </div>

          <div className="flex flex-wrap gap-4 mt-1 font-medium">
            <div className="flex gap-1">
              <span>Mobile:</span>
              <input
                value={data.companyMobile}
                onChange={(e) => handleCompanyChange('companyMobile', e.target.value)}
                className="outline-none bg-transparent w-32"
              />
            </div>
            <div className="flex gap-1">
              <span>GSTIN:</span>
              <input
                value={data.companyGstin}
                onChange={(e) => handleCompanyChange('companyGstin', e.target.value)}
                className="outline-none bg-transparent w-40"
              />
            </div>
          </div>
          <div className="flex gap-1 mt-1 font-medium">
            <span>Email:</span>
            <input
              value={data.companyEmail}
              onChange={(e) => handleCompanyChange('companyEmail', e.target.value)}
              className="outline-none bg-transparent w-64"
            />
          </div>
        </div>

        {/* Gray Bar Meta Info */}
        <div className="bg-gray-200 p-2 flex justify-between items-center border-t-4 border-indigo-700 mb-4 whitespace-nowrap overflow-hidden">
          <div className="flex items-center gap-1 shrink-0">
            <span className="font-bold text-gray-900 text-xs sm:text-sm">Quotation No.:</span>
            <input
              value={data.quotationNo}
              onChange={(e) => handleCompanyChange('quotationNo', e.target.value)}
              className="bg-transparent outline-none w-10 sm:w-16 font-medium text-xs sm:text-sm"
            />
          </div>
          <div className="flex gap-2 sm:gap-6 shrink-0">
            <div className="flex items-center gap-1">
              <span className="font-bold text-gray-900 text-xs sm:text-sm">Date:</span>
              <input
                type="date"
                value={data.quotationDate}
                onChange={(e) => handleCompanyChange('quotationDate', e.target.value)}
                className="bg-transparent outline-none w-24 sm:w-28 font-medium text-xs sm:text-sm"
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="font-bold text-gray-900 text-xs sm:text-sm">Expiry:</span>
              <input
                type="date"
                value={data.expiryDate}
                onChange={(e) => handleCompanyChange('expiryDate', e.target.value)}
                className="bg-transparent outline-none w-24 sm:w-28 font-medium text-xs sm:text-sm"
              />
            </div>
          </div>
        </div>

        {/* Addresses */}
        <div className="grid grid-cols-2 gap-8 mb-4">
          <div>
            <div className="font-bold text-gray-900 mb-1">BILL TO</div>
            <input
              value={data.billTo.name}
              onChange={(e) => handleBillToChange('name', e.target.value)}
              className="font-bold text-lg w-full outline-none bg-transparent"
              placeholder="Client Name"
            />
            <div className="flex gap-1 mt-1">
              <span>Mobile:</span>
              <input
                value={data.billTo.mobile}
                onChange={(e) => handleBillToChange('mobile', e.target.value)}
                className="outline-none bg-transparent w-full"
                placeholder="Mobile No"
              />
            </div>
            <div className="flex gap-1 mt-1">
              <span>Place of Supply:</span>
              <input
                value={data.billTo.placeOfSupply}
                onChange={(e) => handleBillToChange('placeOfSupply', e.target.value)}
                className="outline-none bg-transparent w-full"
                placeholder="State"
              />
            </div>
          </div>

          <div>
            <div className="font-bold text-gray-900 mb-1">SHIP TO</div>
            <input
              value={data.shipTo.name}
              onChange={(e) => handleShipToChange('name', e.target.value)}
              className="font-bold text-lg w-full outline-none bg-transparent"
              placeholder="Recipient Name"
            />
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-4">
          <div className="grid grid-cols-[3fr_0.8fr_0.8fr_0.8fr_0.8fr_1fr_1.2fr_auto] gap-2 border-y-2 border-indigo-900 py-2 font-bold text-gray-900 text-xs uppercase items-center">
            <div>Items</div>
            <div className="text-center">HSN</div>
            <div className="text-center">Qty.</div>
            <div className="text-center">MRP</div>
            <div className="text-center">Rate</div>
            <div className="text-right">Tax</div>
            <div className="text-right">Amount</div>
            <div className="w-6 no-print"></div>
          </div>

          {data.items.map((item) => {
            const itemTotalTax = (item.rate * item.qty * item.taxPercent) / 100;
            const itemTotal = (item.rate * item.qty) + itemTotalTax;
            return (
              <div key={item.id} className="grid grid-cols-[3fr_0.8fr_0.8fr_0.8fr_0.8fr_1fr_1.2fr_auto] gap-2 border-b border-gray-200 py-2 items-start text-xs relative group">
                <div>
                  <textarea
                    value={item.description}
                    onChange={e => handleItemChange(item.id, 'description', e.target.value)}
                    className="w-full resize-none outline-none bg-transparent leading-tight uppercase min-h-[2.5rem]"
                    style={{ minHeight: '2.5rem' }}
                    placeholder="Product/Service"
                  />
                  <div
                    className="display-text hidden leading-tight uppercase whitespace-pre-wrap"
                    style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}
                  >
                    {item.description}
                  </div>
                </div>
                <input
                  value={item.hsn}
                  onChange={e => handleItemChange(item.id, 'hsn', e.target.value)}
                  className="w-full text-center outline-none bg-transparent"
                />
                <div className="flex items-center justify-center gap-1">
                  <input
                    type="number"
                    value={item.qty}
                    onChange={e => handleItemChange(item.id, 'qty', parseFloat(e.target.value) || 0)}
                    className="w-12 text-center outline-none bg-transparent font-medium"
                  />
                  <span>PCS</span>
                </div>
                <input
                  type="number"
                  value={item.mrp}
                  onChange={e => handleItemChange(item.id, 'mrp', parseFloat(e.target.value) || 0)}
                  className="w-full text-center outline-none bg-transparent"
                />
                <input
                  type="number"
                  value={item.rate}
                  onChange={e => handleItemChange(item.id, 'rate', parseFloat(e.target.value) || 0)}
                  className="w-full text-center outline-none bg-transparent font-medium"
                />
                <div className="text-right flex flex-col items-end">
                  <span>{itemTotalTax.toLocaleString('en-IN', {maximumFractionDigits:1})}</span>
                  <span className="text-[10px] text-gray-500">({item.taxPercent}%)</span>
                </div>
                <div className="text-right font-medium">
                  ₹ {itemTotal.toLocaleString('en-IN', {maximumFractionDigits:1})}
                </div>
                <div className="w-6 flex items-start justify-end no-print opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}

          <button onClick={addItem} className="mt-2 flex items-center gap-1 text-indigo-600 text-xs font-bold hover:text-indigo-800 no-print">
            <Plus size={14} /> Add Item
          </button>
        </div>

        {/* Subtotal Line */}
        <div className="flex justify-between items-center border-t-2 border-indigo-900 border-b-2 py-2 mb-4 font-bold text-gray-900">
          <div>SUBTOTAL</div>
          <div className="flex gap-16">
            <div>{data.items.reduce((a, b) => a + b.qty, 0)}</div>
          </div>
          <div className="flex gap-8">
            <div>{formatCurrency(totalTax)}</div>
            <div>{formatCurrency(totalAmount)}</div>
          </div>
        </div>

        {/* Footer Grid */}
        <div className="grid grid-cols-2 gap-8 mb-4 break-inside-avoid">
          <div>
            <div className="font-bold text-gray-900 mb-2 text-xs">BANK DETAILS</div>
            <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-xs">
              <span className="font-medium">Name:</span>
              <input
                value={data.bankDetails.name}
                onChange={(e) => setData(prev => ({...prev, bankDetails: {...prev.bankDetails, name: e.target.value}}))}
                className="w-full outline-none bg-transparent"
              />
              <span className="font-medium">IFSC Code:</span>
              <input
                value={data.bankDetails.ifsc}
                onChange={(e) => setData(prev => ({...prev, bankDetails: {...prev.bankDetails, ifsc: e.target.value}}))}
                className="w-full outline-none bg-transparent"
              />
              <span className="font-medium">Account No:</span>
              <input
                value={data.bankDetails.accountNo}
                onChange={(e) => setData(prev => ({...prev, bankDetails: {...prev.bankDetails, accountNo: e.target.value}}))}
                className="w-full outline-none bg-transparent"
              />
              <span className="font-medium">Bank:</span>
              <input
                value={data.bankDetails.bank}
                onChange={(e) => setData(prev => ({...prev, bankDetails: {...prev.bankDetails, bank: e.target.value}}))}
                className="w-full outline-none bg-transparent"
              />
            </div>
          </div>

          <div className="text-right text-xs">
            <div className="flex justify-between py-1 border-b border-gray-200">
              <span>Taxable Amount</span>
              <span className="font-medium">{formatCurrency(subTotal)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-gray-200">
              <span>CGST @9%</span>
              <span className="font-medium">{formatCurrency(cgst)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-gray-200">
              <span>SGST @9%</span>
              <span className="font-medium">{formatCurrency(sgst)}</span>
            </div>
            <div className="flex justify-between py-2 font-bold text-sm">
              <span>Total Amount</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Total in Words */}
        <div className="mb-4 border-t border-gray-200 pt-2 break-inside-avoid">
          <div className="font-bold text-xs text-gray-900 mb-1">Total Amount (in words)</div>
          <div className="text-sm text-gray-700 capitalize">
            {numberToWords(totalAmount)}
          </div>
        </div>

        {/* Terms */}
        <div className="mt-auto break-inside-avoid">
          <div className="font-bold text-xs text-gray-900 mb-2">TERMS AND CONDITIONS</div>
          <div
            ref={termsDivRef}
            contentEditable
            suppressContentEditableWarning
            onInput={(e) => handleCompanyChange('terms', e.currentTarget.innerText)}
            className="w-full outline-none bg-transparent text-xs text-gray-600 whitespace-pre-wrap border border-transparent focus:border-indigo-100 rounded p-1"
            style={{ minHeight: '60px' }}
          >
            {INITIAL_DATA.terms}
          </div>
        </div>

        {/* Signature Area */}
        <div className="mt-4 flex justify-end break-inside-avoid">
          <div className="text-center">
            <div className="h-12"></div>
            <div className="text-xs font-bold border-t border-gray-400 px-4 pt-1">Authorized Signatory</div>
          </div>
        </div>
      </div>
    </div>
  );
};
