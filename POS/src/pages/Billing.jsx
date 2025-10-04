import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  Printer, 
  FileText,
  Scan,
  User,
  CreditCard,
  History,
  X
} from 'lucide-react';

const Billing = () => {
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [showInvoiceHistory, setShowInvoiceHistory] = useState(false);

  // Sample products
  const products = [
    { id: 1, name: 'iPhone 15', price: 999, stock: 25, barcode: '123456789' },
    { id: 2, name: 'Samsung Galaxy S24', price: 899, stock: 30, barcode: '987654321' },
    { id: 3, name: 'MacBook Air', price: 1299, stock: 15, barcode: '456789123' },
    { id: 4, name: 'iPad Pro', price: 899, stock: 20, barcode: '789123456' },
    { id: 5, name: 'AirPods Pro', price: 249, stock: 50, barcode: '321654987' },
    { id: 6, name: 'Apple Watch', price: 399, stock: 35, barcode: '654987321' },
  ];

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.barcode.includes(searchTerm)
  );

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart(cart.map(item =>
      item.id === id ? { ...item, quantity } : item
    ));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + tax;

  const generateInvoice = () => {
    if (cart.length === 0) return null;
    
    return {
      id: `INV-${Date.now()}`,
      items: cart,
      customer: selectedCustomer,
      subtotal,
      tax,
      total,
      paymentMethod,
      date: new Date().toISOString(),
    };
  };

  const generateInvoiceHTML = (invoice) => {
    const currentDate = new Date().toLocaleDateString();
    const currentTime = new Date().toLocaleTimeString();
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${invoice.id}</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
          .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .invoice-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          .invoice-table th, .invoice-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          .invoice-table th { background-color: #f5f5f5; font-weight: bold; }
          .totals { text-align: right; }
          .total-row { font-weight: bold; font-size: 1.2em; }
          .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>POS SYSTEM</h1>
          <h2>INVOICE</h2>
        </div>
        
        <div class="invoice-details">
          <div>
            <strong>Invoice #:</strong> ${invoice.id}<br>
            <strong>Date:</strong> ${currentDate}<br>
            <strong>Time:</strong> ${currentTime}<br>
            <strong>Payment Method:</strong> ${invoice.paymentMethod.toUpperCase()}
          </div>
          <div>
            <strong>Customer:</strong><br>
            ${invoice.customer ? invoice.customer.name : 'Walk-in Customer'}<br>
            ${invoice.customer ? invoice.customer.email || '' : ''}
          </div>
        </div>
        
        <table class="invoice-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.items.map(item => `
              <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>$${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div class="totals">
          <div>Subtotal: $${invoice.subtotal.toFixed(2)}</div>
          <div>Tax (10%): $${invoice.tax.toFixed(2)}</div>
          <div class="total-row">Total: $${invoice.total.toFixed(2)}</div>
        </div>
        
        <div class="footer">
          <p>Thank you for your business!</p>
          <p>This is a computer-generated invoice.</p>
        </div>
      </body>
      </html>
    `;
  };

  const handlePrint = () => {
    if (cart.length === 0) {
      alert('Cart is empty. Add items before printing.');
      return;
    }
    
    const invoice = generateInvoice();
    const printWindow = window.open('', '_blank');
    const invoiceHTML = generateInvoiceHTML(invoice);
    
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    
    // Wait for content to load, then print
    printWindow.onload = function() {
      printWindow.print();
      printWindow.close();
    };
  };

  const handleGeneratePDF = () => {
    if (cart.length === 0) {
      alert('Cart is empty. Add items before generating PDF.');
      return;
    }
    
    const invoice = generateInvoice();
    const invoiceHTML = generateInvoiceHTML(invoice);
    
    // Create a new window for PDF generation
    const pdfWindow = window.open('', '_blank');
    pdfWindow.document.write(invoiceHTML);
    pdfWindow.document.close();
    
    // Instructions for manual PDF save
    setTimeout(() => {
      alert('PDF Preview opened in new window. Use Ctrl+P (Windows) or Cmd+P (Mac) to save as PDF.');
    }, 500);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    const invoice = generateInvoice();
    console.log('Invoice:', invoice);
    
    // Save to localStorage for demonstration (in real app, save to database)
    const existingInvoices = JSON.parse(localStorage.getItem('pos_invoices') || '[]');
    existingInvoices.push(invoice);
    localStorage.setItem('pos_invoices', JSON.stringify(existingInvoices));
    
    alert('Sale completed successfully! Invoice #' + invoice.id);
    setCart([]);
    setSelectedCustomer(null);
  };

  const InvoiceHistoryModal = () => {
    const invoices = JSON.parse(localStorage.getItem('pos_invoices') || '[]');
    
    const reprintInvoice = (invoice) => {
      const invoiceHTML = generateInvoiceHTML(invoice);
      const printWindow = window.open('', '_blank');
      printWindow.document.write(invoiceHTML);
      printWindow.document.close();
      printWindow.onload = function() {
        printWindow.print();
        printWindow.close();
      };
    };
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[80vh] overflow-hidden">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Invoice History</h3>
            <button
              onClick={() => setShowInvoiceHistory(false)}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="overflow-y-auto max-h-[60vh]">
            {invoices.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No invoices found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {invoices.reverse().map((invoice) => (
                  <div key={invoice.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-medium">{invoice.id}</h4>
                        <p className="text-sm text-gray-600">
                          {new Date(invoice.date).toLocaleDateString()} at {new Date(invoice.date).toLocaleTimeString()}
                        </p>
                        <p className="text-sm text-gray-600">
                          Customer: {invoice.customer?.name || 'Walk-in Customer'}
                        </p>
                        <p className="text-sm text-gray-600">
                          Payment: {invoice.paymentMethod.toUpperCase()}
                        </p>
                        <p className="font-semibold text-green-600">
                          Total: ${invoice.total.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => reprintInvoice(invoice)}
                          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" />
                          Reprint
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <p className="text-xs text-gray-500">
                        Items: {invoice.items.map(item => `${item.name} (${item.quantity})`).join(', ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex gap-6">
      {/* Products Section */}
      <div className="flex-1">
        <div className="bg-white rounded-lg shadow h-full flex flex-col">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold mb-4">Products</h2>
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products or scan barcode..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                <Scan className="w-4 h-4" />
                Scan
              </button>
              <button 
                onClick={() => setShowInvoiceHistory(true)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center gap-2"
              >
                <History className="w-4 h-4" />
                History
              </button>
            </div>
          </div>
          
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => addToCart(product)}
                >
                  <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                    <span className="text-gray-400">📱</span>
                  </div>
                  <h3 className="font-medium text-sm mb-1">{product.name}</h3>
                  <p className="text-lg font-bold text-blue-600">${product.price}</p>
                  <p className="text-xs text-gray-500">Stock: {product.stock}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Cart Section */}
      <div className="w-96">
        <div className="bg-white rounded-lg shadow h-full flex flex-col">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">Cart</h2>
          </div>
          
          {/* Customer Selection */}
          <div className="p-4 border-b">
            <button className="w-full flex items-center gap-2 p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              <User className="w-4 h-4" />
              <span className="text-sm">
                {selectedCustomer ? selectedCustomer.name : 'Select Customer (Optional)'}
              </span>
            </button>
          </div>
          
          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto">
            {cart.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <p>Cart is empty</p>
                <p className="text-sm">Add products to start billing</p>
              </div>
            ) : (
              <div className="p-4 space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{item.name}</h4>
                      <p className="text-blue-600 font-semibold">${item.price}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center hover:bg-red-200"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Cart Summary & Checkout */}
          {cart.length > 0 && (
            <div className="p-4 border-t">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax (10%):</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
              
              {/* Payment Method */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Credit Card</option>
                  <option value="debit">Debit Card</option>
                  <option value="upi">UPI</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <button
                  onClick={handleCheckout}
                  className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  Complete Sale
                </button>
                <div className="flex gap-2">
                  <button 
                    onClick={handlePrint}
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    Print
                  </button>
                  <button 
                    onClick={handleGeneratePDF}
                    className="flex-1 bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 flex items-center justify-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    PDF
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Invoice History Modal */}
      {showInvoiceHistory && <InvoiceHistoryModal />}
    </div>
  );
};

export default Billing;