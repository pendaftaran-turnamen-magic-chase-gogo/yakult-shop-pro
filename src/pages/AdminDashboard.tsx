import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, History, Settings, Save, Trash2 } from 'lucide-react';
import { Transaction, LossRecord, Product, StoreSettings, StoreContent } from '../types';
import { ADMIN_CREDENTIALS } from '../constants';
import { formatCurrency } from '../utils';

interface AdminProps {
  activeTransactions: Transaction[];
  historyTransactions: Transaction[];
  losses: LossRecord[];
  products: Product[];
  settings: StoreSettings;
  content: StoreContent;
  updateStatus: (id: string, status: any) => void;
  addLoss: (loss: LossRecord) => void;
  saveProducts: (p: Product[]) => void;
  saveSettings: (s: StoreSettings) => void;
  saveContent: (c: StoreContent) => void;
  clearData: () => void;
}

const AdminDashboard: React.FC<AdminProps> = ({ activeTransactions, historyTransactions, settings, updateStatus, clearData }) => {
  const [auth, setAuth] = useState(false);
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [tab, setTab] = useState('active');

  const login = () => {
      if(user === ADMIN_CREDENTIALS.user && pass === ADMIN_CREDENTIALS.pass) setAuth(true);
      else alert('Salah');
  };

  if(!auth) return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
          <div className="bg-white p-8 rounded-3xl w-full max-w-sm">
              <h1 className="text-2xl font-black mb-4">Admin Login</h1>
              <input value={user} onChange={e=>setUser(e.target.value)} className="w-full border p-3 rounded-xl mb-3" placeholder="Username"/>
              <input type="password" value={pass} onChange={e=>setPass(e.target.value)} className="w-full border p-3 rounded-xl mb-3" placeholder="Password"/>
              <button onClick={login} className="w-full bg-rose-600 text-white py-3 rounded-xl font-bold">Masuk</button>
          </div>
      </div>
  );

  return (
      <div className="min-h-screen bg-slate-50 pb-20">
          <div className="bg-slate-900 text-white p-6 rounded-b-3xl">
              <h1 className="text-2xl font-black">Dashboard</h1>
              <div className="flex gap-4 mt-4 overflow-x-auto">
                  <button onClick={()=>setTab('active')} className={`px-4 py-2 rounded-xl font-bold ${tab==='active'?'bg-rose-600':'bg-slate-800'}`}>Pesanan</button>
                  <button onClick={()=>setTab('history')} className={`px-4 py-2 rounded-xl font-bold ${tab==='history'?'bg-rose-600':'bg-slate-800'}`}>Riwayat</button>
              </div>
          </div>

          <div className="p-4 space-y-4">
              {tab === 'active' && activeTransactions.map(t => (
                  <div key={t.id} className="bg-white p-4 rounded-2xl shadow-sm border">
                      <div className="flex justify-between font-bold"><span>{t.customer.name}</span><span className="text-rose-600">{formatCurrency(t.total)}</span></div>
                      <p className="text-xs text-slate-500 mb-3">{t.status}</p>
                      <div className="flex gap-2">
                          <button onClick={()=>updateStatus(t.id, 'confirmed')} className="flex-1 bg-emerald-500 text-white py-2 rounded-lg font-bold text-xs">Terima</button>
                          <button onClick={()=>updateStatus(t.id, 'rejected')} className="flex-1 bg-rose-500 text-white py-2 rounded-lg font-bold text-xs">Tolak</button>
                      </div>
                  </div>
              ))}
               {tab === 'history' && historyTransactions.map(t => (
                  <div key={t.id} className="bg-white p-4 rounded-2xl shadow-sm border opacity-70">
                      <div className="flex justify-between font-bold"><span>{t.customer.name}</span><span className="text-slate-600">{formatCurrency(t.total)}</span></div>
                      <span className="text-xs font-bold uppercase">{t.status}</span>
                  </div>
              ))}
          </div>
          
          <div className="fixed bottom-4 right-4">
              <button onClick={clearData} className="bg-red-600 text-white p-4 rounded-full shadow-lg"><Trash2/></button>
          </div>
      </div>
  );
};
export default AdminDashboard;
