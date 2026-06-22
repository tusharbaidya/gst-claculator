import { useState, useRef } from 'react'
import './App.css'

const GST_RATES = [0, 5, 12, 18, 28]

const INITIAL_ITEM = { description: '', qty: 1, rate: '', gstRate: 18 }

function formatINR(num) {
  return Number(num).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function toWords(n) {
  const ones = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine',
    'Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen']
  const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety']
  if (n === 0) return 'Zero'
  function chunk(num) {
    if (num < 20) return ones[num]
    if (num < 100) return tens[Math.floor(num/10)] + (num%10 ? ' ' + ones[num%10] : '')
    return ones[Math.floor(num/100)] + ' Hundred' + (num%100 ? ' ' + chunk(num%100) : '')
  }
  let result = ''
  const crore = Math.floor(n / 10000000); n %= 10000000
  const lakh  = Math.floor(n / 100000);   n %= 100000
  const thou  = Math.floor(n / 1000);     n %= 1000
  const rest  = n
  if (crore) result += chunk(crore) + ' Crore '
  if (lakh)  result += chunk(lakh)  + ' Lakh '
  if (thou)  result += chunk(thou)  + ' Thousand '
  if (rest)  result += chunk(rest)
  return result.trim()
}

function amountInWords(total) {
  const rupees = Math.floor(total)
  const paise  = Math.round((total - rupees) * 100)
  let w = 'Rupees ' + toWords(rupees)
  if (paise) w += ' and ' + toWords(paise) + ' Paise'
  return w + ' Only'
}

export default function App() {
  const [tab, setTab] = useState('builder') // 'builder' | 'preview'
  const [invoice, setInvoice] = useState({
    invoiceNo: 'INV-001',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    sellerName: '',
    sellerGSTIN: '',
    sellerAddress: '',
    sellerEmail: '',
    buyerName: '',
    buyerGSTIN: '',
    buyerAddress: '',
    buyerState: '',
    sellerState: '',
    notes: '',
    isSameState: true,
  })
  const [items, setItems] = useState([{ ...INITIAL_ITEM, id: Date.now() }])
  const printRef = useRef()

  const updateInvoice = (field, value) => {
    setInvoice(prev => {
      const next = { ...prev, [field]: value }
      if (field === 'sellerState' || field === 'buyerState') {
        next.isSameState = next.sellerState && next.buyerState && next.sellerState === next.buyerState
      }
      return next
    })
  }

  const addItem = () => setItems(prev => [...prev, { ...INITIAL_ITEM, id: Date.now() }])
  const removeItem = id => setItems(prev => prev.filter(i => i.id !== id))
  const updateItem = (id, field, value) => setItems(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i))

  // Calculations
  const calcItem = item => {
    const taxable = (parseFloat(item.qty) || 0) * (parseFloat(item.rate) || 0)
    const gst = taxable * (item.gstRate / 100)
    return { taxable, gst, total: taxable + gst }
  }

  const totals = items.reduce((acc, item) => {
    const c = calcItem(item)
    acc.taxable += c.taxable
    acc.gst += c.gst
    acc.total += c.total
    return acc
  }, { taxable: 0, gst: 0, total: 0 })

  // Group GST breakdown by rate
  const gstBreakdown = items.reduce((acc, item) => {
    const c = calcItem(item)
    if (!acc[item.gstRate]) acc[item.gstRate] = { taxable: 0, gst: 0 }
    acc[item.gstRate].taxable += c.taxable
    acc[item.gstRate].gst += c.gst
    return acc
  }, {})

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header no-print">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">📄</span>
            <div>
              <div className="logo-title">GST Invoice</div>
              <div className="logo-sub">Calculator & Generator</div>
            </div>
          </div>
          <div className="header-actions">
            <a href="https://digitalheroesco.com" target="_blank" rel="noopener noreferrer" className="dh-btn">
              Built for Digital Heroes
            </a>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="tabs no-print">
        <button className={`tab ${tab === 'builder' ? 'active' : ''}`} onClick={() => setTab('builder')}>
          ✏️ Build Invoice
        </button>
        <button className={`tab ${tab === 'preview' ? 'active' : ''}`} onClick={() => setTab('preview')}>
          👁️ Preview & Print
        </button>
      </div>

      {/* Builder */}
      {tab === 'builder' && (
        <div className="builder no-print">
          <div className="grid-2">
            {/* Seller */}
            <section className="card">
              <h3 className="section-title">🏢 Your Business (Seller)</h3>
              <div className="field-group">
                <Field label="Business Name *" value={invoice.sellerName} onChange={v => updateInvoice('sellerName', v)} placeholder="ABC Enterprises" />
                <Field label="GSTIN" value={invoice.sellerGSTIN} onChange={v => updateInvoice('sellerGSTIN', v.toUpperCase())} placeholder="27AABCU9603R1ZX" maxLength={15} />
                <Field label="Address" value={invoice.sellerAddress} onChange={v => updateInvoice('sellerAddress', v)} placeholder="123, MG Road, Mumbai" />
                <Field label="State" value={invoice.sellerState} onChange={v => updateInvoice('sellerState', v)} placeholder="Maharashtra" />
                <Field label="Email" type="email" value={invoice.sellerEmail} onChange={v => updateInvoice('sellerEmail', v)} placeholder="you@business.com" />
              </div>
            </section>

            {/* Buyer */}
            <section className="card">
              <h3 className="section-title">👤 Customer (Buyer)</h3>
              <div className="field-group">
                <Field label="Customer Name *" value={invoice.buyerName} onChange={v => updateInvoice('buyerName', v)} placeholder="XYZ Pvt. Ltd." />
                <Field label="GSTIN" value={invoice.buyerGSTIN} onChange={v => updateInvoice('buyerGSTIN', v.toUpperCase())} placeholder="Leave blank if unregistered" maxLength={15} />
                <Field label="Address" value={invoice.buyerAddress} onChange={v => updateInvoice('buyerAddress', v)} placeholder="456, Nehru Place, Delhi" />
                <Field label="State" value={invoice.buyerState} onChange={v => updateInvoice('buyerState', v)} placeholder="Delhi" />
              </div>
            </section>
          </div>

          {/* Invoice Meta */}
          <section className="card">
            <h3 className="section-title">📋 Invoice Details</h3>
            <div className="grid-3">
              <Field label="Invoice No." value={invoice.invoiceNo} onChange={v => updateInvoice('invoiceNo', v)} placeholder="INV-001" />
              <Field label="Invoice Date" type="date" value={invoice.invoiceDate} onChange={v => updateInvoice('invoiceDate', v)} />
              <Field label="Due Date (optional)" type="date" value={invoice.dueDate} onChange={v => updateInvoice('dueDate', v)} />
            </div>
            {invoice.sellerState && invoice.buyerState && (
              <div className={`gst-type-badge ${invoice.isSameState ? 'cgst' : 'igst'}`}>
                {invoice.isSameState
                  ? '✅ Same state — CGST + SGST will apply'
                  : '🔄 Different states — IGST will apply'}
              </div>
            )}
          </section>

          {/* Line Items */}
          <section className="card">
            <h3 className="section-title">🛒 Items / Services</h3>
            <div className="items-table">
              <div className="items-header">
                <span>Description</span>
                <span>Qty</span>
                <span>Rate (₹)</span>
                <span>GST %</span>
                <span>Taxable</span>
                <span>GST Amt</span>
                <span>Total</span>
                <span></span>
              </div>
              {items.map((item, idx) => {
                const c = calcItem(item)
                return (
                  <div className="item-row" key={item.id}>
                    <input
                      className="item-input desc"
                      placeholder={`Item ${idx + 1}`}
                      value={item.description}
                      onChange={e => updateItem(item.id, 'description', e.target.value)}
                    />
                    <input
                      className="item-input num"
                      type="number"
                      min="0"
                      value={item.qty}
                      onChange={e => updateItem(item.id, 'qty', e.target.value)}
                    />
                    <input
                      className="item-input num"
                      type="number"
                      min="0"
                      placeholder="0.00"
                      value={item.rate}
                      onChange={e => updateItem(item.id, 'rate', e.target.value)}
                    />
                    <select
                      className="item-input gst-sel"
                      value={item.gstRate}
                      onChange={e => updateItem(item.id, 'gstRate', Number(e.target.value))}
                    >
                      {GST_RATES.map(r => <option key={r} value={r}>{r}%</option>)}
                    </select>
                    <span className="item-calc">₹{formatINR(c.taxable)}</span>
                    <span className="item-calc">₹{formatINR(c.gst)}</span>
                    <span className="item-calc bold">₹{formatINR(c.total)}</span>
                    <button className="remove-btn" onClick={() => removeItem(item.id)} title="Remove">✕</button>
                  </div>
                )
              })}
            </div>
            <button className="add-item-btn" onClick={addItem}>+ Add Item</button>

            {/* Totals */}
            <div className="totals-box">
              <div className="totals-inner">
                <div className="totals-breakdown">
                  <h4>GST Breakdown</h4>
                  {Object.entries(gstBreakdown).map(([rate, vals]) => (
                    vals.taxable > 0 && <div key={rate} className="breakdown-row">
                      <span>{rate}% GST on ₹{formatINR(vals.taxable)}</span>
                      <span>= ₹{formatINR(vals.gst)}</span>
                    </div>
                  ))}
                  {invoice.isSameState ? (
                    <>
                      <div className="breakdown-row"><span>CGST (50%)</span><span>₹{formatINR(totals.gst / 2)}</span></div>
                      <div className="breakdown-row"><span>SGST (50%)</span><span>₹{formatINR(totals.gst / 2)}</span></div>
                    </>
                  ) : (
                    <div className="breakdown-row"><span>IGST (100%)</span><span>₹{formatINR(totals.gst)}</span></div>
                  )}
                </div>
                <div className="totals-summary">
                  <div className="total-row"><span>Subtotal</span><span>₹{formatINR(totals.taxable)}</span></div>
                  <div className="total-row"><span>Total GST</span><span>₹{formatINR(totals.gst)}</span></div>
                  <div className="total-row grand"><span>Grand Total</span><span>₹{formatINR(totals.total)}</span></div>
                </div>
              </div>
            </div>
          </section>

          {/* Notes */}
          <section className="card">
            <h3 className="section-title">📝 Notes (optional)</h3>
            <textarea
              className="notes-area"
              placeholder="Payment terms, bank details, thank you message..."
              value={invoice.notes}
              onChange={e => updateInvoice('notes', e.target.value)}
              rows={3}
            />
          </section>

          <div className="action-bar">
            <button className="preview-btn" onClick={() => setTab('preview')}>
              Preview Invoice →
            </button>
          </div>
        </div>
      )}

      {/* Preview / Print */}
      {tab === 'preview' && (
        <div className="preview-outer">
          <div className="preview-controls no-print">
            <button className="back-btn" onClick={() => setTab('builder')}>← Edit Invoice</button>
            <button className="print-btn" onClick={handlePrint}>🖨️ Print / Save PDF</button>
          </div>

          <div className="invoice-sheet" ref={printRef}>
            {/* Invoice Header */}
            <div className="inv-header">
              <div>
                <div className="inv-title">TAX INVOICE</div>
                <div className="inv-no">#{invoice.invoiceNo || 'INV-001'}</div>
              </div>
              <div className="inv-dates">
                <div><span className="label">Date:</span> {invoice.invoiceDate || '—'}</div>
                {invoice.dueDate && <div><span className="label">Due:</span> {invoice.dueDate}</div>}
              </div>
            </div>

            {/* Parties */}
            <div className="inv-parties">
              <div className="party-box">
                <div className="party-label">FROM</div>
                <div className="party-name">{invoice.sellerName || 'Your Business Name'}</div>
                {invoice.sellerGSTIN && <div className="party-gstin">GSTIN: {invoice.sellerGSTIN}</div>}
                {invoice.sellerAddress && <div className="party-addr">{invoice.sellerAddress}</div>}
                {invoice.sellerState && <div className="party-addr">{invoice.sellerState}</div>}
                {invoice.sellerEmail && <div className="party-addr">{invoice.sellerEmail}</div>}
              </div>
              <div className="party-box buyer">
                <div className="party-label">BILL TO</div>
                <div className="party-name">{invoice.buyerName || 'Customer Name'}</div>
                {invoice.buyerGSTIN && <div className="party-gstin">GSTIN: {invoice.buyerGSTIN}</div>}
                {invoice.buyerAddress && <div className="party-addr">{invoice.buyerAddress}</div>}
                {invoice.buyerState && <div className="party-addr">{invoice.buyerState}</div>}
              </div>
            </div>

            {/* Items Table */}
            <table className="inv-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>Taxable</th>
                  {invoice.isSameState ? (
                    <>
                      <th>CGST</th>
                      <th>SGST</th>
                    </>
                  ) : (
                    <th>IGST</th>
                  )}
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const c = calcItem(item)
                  return (
                    <tr key={item.id}>
                      <td>{idx + 1}</td>
                      <td className="desc-cell">
                        <div>{item.description || `Item ${idx + 1}`}</div>
                        <div className="gst-rate-tag">{item.gstRate}% GST</div>
                      </td>
                      <td className="num-cell">{item.qty}</td>
                      <td className="num-cell">₹{formatINR(item.rate || 0)}</td>
                      <td className="num-cell">₹{formatINR(c.taxable)}</td>
                      {invoice.isSameState ? (
                        <>
                          <td className="num-cell">₹{formatINR(c.gst / 2)}</td>
                          <td className="num-cell">₹{formatINR(c.gst / 2)}</td>
                        </>
                      ) : (
                        <td className="num-cell">₹{formatINR(c.gst)}</td>
                      )}
                      <td className="num-cell bold">₹{formatINR(c.total)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {/* Totals */}
            <div className="inv-totals-row">
              <div className="inv-words">
                <div className="words-label">Amount in words:</div>
                <div className="words-text">{amountInWords(totals.total)}</div>
              </div>
              <div className="inv-totals">
                <div className="inv-total-line"><span>Subtotal</span><span>₹{formatINR(totals.taxable)}</span></div>
                {invoice.isSameState ? (
                  <>
                    <div className="inv-total-line"><span>CGST</span><span>₹{formatINR(totals.gst / 2)}</span></div>
                    <div className="inv-total-line"><span>SGST</span><span>₹{formatINR(totals.gst / 2)}</span></div>
                  </>
                ) : (
                  <div className="inv-total-line"><span>IGST</span><span>₹{formatINR(totals.gst)}</span></div>
                )}
                <div className="inv-total-line grand"><span>Grand Total</span><span>₹{formatINR(totals.total)}</span></div>
              </div>
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div className="inv-notes">
                <div className="inv-notes-label">Notes</div>
                <div>{invoice.notes}</div>
              </div>
            )}

            {/* Footer */}
            <div className="inv-footer">
              <div className="inv-sig">
                <div className="sig-line">Authorised Signatory</div>
                <div className="sig-name">{invoice.sellerName || 'Your Business'}</div>
              </div>
              <div className="inv-stamp">
                <div className="stamp-text">This is a computer-generated invoice</div>
              </div>
            </div>
          </div>

          {/* Attribution */}
          <div className="attribution no-print">
            <div className="attr-inner">
              <div className="attr-text">
                <strong>Your Name</strong> · your@email.com
                <span className="attr-sep">|</span>
                Free GST Invoice Calculator — built for freelancers & small businesses in India
              </div>
              <a href="https://digitalheroesco.com" target="_blank" rel="noopener noreferrer" className="dh-btn">
                Built for Digital Heroes
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="footer no-print">
        <div className="footer-inner">
          <div className="footer-info">
            <strong>Your Name</strong> · your@email.com
          </div>
          <a href="https://digitalheroesco.com" target="_blank" rel="noopener noreferrer" className="dh-btn small">
            Built for Digital Heroes
          </a>
        </div>
      </footer>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', placeholder, maxLength }) {
  return (
    <div className="field">
      <label className="field-label">{label}</label>
      <input
        className="field-input"
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
      />
    </div>
  )
}
