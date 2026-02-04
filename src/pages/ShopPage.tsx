import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Plus, Minus, Send, MapPin, X, Check, Wallet, QrCode, Camera, ShoppingBag, ChevronUp, Loader2, Clock, Trash2, MessageCircle, Star, Info, Edit3, ChevronDown, Search } from 'lucide-react';
import { Transaction, PaymentType, Customer, OrderItem, Product, StoreSettings, StoreContent, Testimonial } from '../types';
import { formatCurrency } from '../utils';
import { COUNTRY_CODES } from '../constants';

interface ShopPageProps {
  addTransaction: (tx: Transaction) => void;
  cancelTransaction: (id: string) => void;
  allTransactions: Transaction[];
  updateProof: (id: string, url: string) => void;
  products: Product[];
  settings: StoreSettings;
  content: StoreContent;
  onAddTestimonial: (testi: Testimonial) => void;
}

const ShopPage: React.FC<ShopPageProps> = ({ addTransaction, cancelTransaction, allTransactions, updateProof, products, settings, content, onAddTestimonial }) => {
  const [cart, setCart] = useState<{ [key: number]: number }>({});
  const [showForm, setShowForm] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<PaymentType | null>(null);
  const [customer, setCustomer] = useState<Customer>({ name: '', wa: '', address: '' });
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(true);
  const [currentTxId, setCurrentTxId] = useState<string | null>(localStorage.getItem('current_order_id'));
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: '', email: '', phone: '', message: '', rating: 0 });
  const [waCountry, setWaCountry] = useState(COUNTRY_CODES[0]); 
  const [waNumber, setWaNumber] = useState('');
  const [isCountryPickerOpen, setIsCountryPickerOpen] = useState(false);
  
  const activeTx = allTransactions.find(t => t.id === currentTxId);

  useEffect(() => {
    if (currentTxId && allTransactions.length > 0) {
        const found = allTransactions.find(t => t.id === currentTxId);
        if (!found) { setCurrentTxId(null); localStorage.removeItem('current_order_id'); }
    }
  }, [currentTxId, allTransactions]);

  const updateCart = (id: number, delta: number) => {
    setCart(prev => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) { const { [id]: _, ...rest } = prev; return rest; }
      return { ...prev, [id]: next };
    });
  };

  const cartTotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = products.find(x => x.id === Number(id));
    return sum + (p?.price || 0) * (qty as number);
  }, 0);

  const handleCheckout = () => {
      if(!customer.name || !waNumber) return alert('Lengkapi Data');
      const items = Object.entries(cart).map(([id, qty]) => { const p = products.find(x => x.id === Number(id))!; return { id: p.id, name: p.name, qty: qty as number, price: p.price }; });
      const tx: Transaction = { id: `ORD-${Date.now()}`, type: selectedPayment!, customer: {...customer, wa: waCountry.code+waNumber}, items, total: cartTotal, fee: 0, status: 'pending', timestamp: Date.now() };
      addTransaction(tx);
      setCurrentTxId(tx.id);
      localStorage.setItem('current_order_id', tx.id);
      setShowForm(false);
  };

  const handleReview = () => {
      onAddTestimonial({ id: `T-${Date.now()}`, name: reviewForm.name, text: reviewForm.message, rating: reviewForm.rating });
      setShowReviewModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-20">
      <div className="yakult-gradient px-6 pt-12 pb-24 rounded-b-[48px] text-white shadow-xl relative">
        <h1 className="text-3xl font-black">{settings.storeName}</h1>
        <Link to="/admin" className="absolute top-6 right-6 bg-white/20 px-4 py-2 rounded-2xl text-xs font-bold">Admin</Link>
      </div>

      <div className="px-5 -mt-12 grid grid-cols-2 gap-4 max-w-4xl mx-auto relative z-20">
        {products.map(p => (
          <div key={p.id} className="bg-white p-4 rounded-[32px] shadow-sm">
            <img src={p.img} className="w-full h-32 object-cover rounded-2xl mb-3 bg-slate-100"/>
            <h3 className="font-bold text-sm">{p.name}</h3>
            <div className="flex justify-between items-center mt-2">
                <span className="text-rose-600 font-bold">{formatCurrency(p.price)}</span>
                <div className="flex gap-2">
                    <button onClick={() => updateCart(p.id, -1)} className="bg-slate-100 rounded-full w-6 h-6 flex items-center justify-center font-bold">-</button>
                    <span className="text-xs font-bold pt-1">{cart[p.id] || 0}</span>
                    <button onClick={() => updateCart(p.id, 1)} className="bg-rose-500 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold">+</button>
                </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Content Sections */}
      <div className="px-5 max-w-4xl mx-auto mt-8 space-y-8">
          {/* Testimonials */}
          <div>
             <div className="flex justify-between mb-4"><h3 className="font-bold">Ulasan</h3><button onClick={()=>setShowReviewModal(true)} className="text-xs text-rose-500 font-bold">Tulis Ulasan</button></div>
             <div className="flex overflow-x-auto gap-4 pb-4">
                 {content.testimonials.map(t => (
                     <div key={t.id} className="min-w-[250px] bg-white p-4 rounded-2xl shadow-sm">
                         <div className="flex justify-between"><span className="font-bold text-sm">{t.name}</span><span className="text-amber-400 text-xs">★ {t.rating}</span></div>
                         <p className="text-xs text-slate-500 mt-2">"{t.text}"</p>
                     </div>
                 ))}
             </div>
          </div>
      </div>

      {/* Cart Button */}
      {cartTotal > 0 && !currentTxId && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] bg-white p-4 rounded-3xl shadow-xl flex justify-between items-center z-50">
            <div><p className="text-xs text-slate-400">Total</p><p className="font-black text-rose-600 text-lg">{formatCurrency(cartTotal)}</p></div>
            <button onClick={() => {setSelectedPayment('qris'); setShowForm(true);}} className="bg-rose-600 text-white px-6 py-3 rounded-xl font-bold">Bayar</button>
        </div>
      )}

      {/* Forms (Simplified for Termux limit, use full code from previous answer for full features) */}
      {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
              <div className="bg-white w-full max-w-sm rounded-3xl p-6">
                  <h3 className="font-bold mb-4">Data Pemesan</h3>
                  <input placeholder="Nama" value={customer.name} onChange={e=>setCustomer({...customer, name:e.target.value})} className="w-full border p-3 rounded-xl mb-3"/>
                  <input placeholder="WhatsApp (812xxxx)" value={waNumber} onChange={e=>setWaNumber(e.target.value)} className="w-full border p-3 rounded-xl mb-3"/>
                  <button onClick={handleCheckout} className="w-full bg-rose-600 text-white py-3 rounded-xl font-bold">Pesan Sekarang</button>
                  <button onClick={()=>setShowForm(false)} className="w-full mt-2 text-slate-400 text-sm">Batal</button>
              </div>
          </div>
      )}
      
      {/* Active Order Status */}
      {currentTxId && activeTx && isPopupOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
              <div className="bg-white w-full max-w-sm rounded-3xl p-6 text-center">
                  <h3 className="font-bold text-xl mb-2">{activeTx.status === 'pending' ? 'Menunggu Konfirmasi' : activeTx.status.toUpperCase()}</h3>
                  <p className="text-sm text-slate-500 mb-4">ID: {activeTx.id}</p>
                  {activeTx.status === 'pending' && <div className="animate-spin w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full mx-auto mb-4"></div>}
                  <button onClick={()=>setIsPopupOpen(false)} className="text-rose-500 font-bold">Tutup</button>
              </div>
          </div>
      )}
      
       {/* Review Modal */}
       {showReviewModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
              <div className="bg-white w-full max-w-sm rounded-3xl p-6">
                  <h3 className="font-bold mb-4">Tulis Ulasan</h3>
                  <input placeholder="Nama" onChange={e=>setReviewForm({...reviewForm, name:e.target.value})} className="w-full border p-3 rounded-xl mb-3"/>
                  <textarea placeholder="Pesan" onChange={e=>setReviewForm({...reviewForm, message:e.target.value})} className="w-full border p-3 rounded-xl mb-3"></textarea>
                  <div className="flex gap-2 mb-4 justify-center">{[1,2,3,4,5].map(s=><button key={s} onClick={()=>setReviewForm({...reviewForm, rating:s})} className={`text-2xl ${reviewForm.rating >= s ? 'text-amber-400' : 'text-slate-200'}`}>★</button>)}</div>
                  <button onClick={handleReview} className="w-full bg-rose-600 text-white py-3 rounded-xl font-bold">Kirim</button>
                  <button onClick={()=>setShowReviewModal(false)} className="w-full mt-2 text-slate-400 text-sm">Batal</button>
              </div>
          </div>
      )}
    </div>
  );
};
export default ShopPage;
