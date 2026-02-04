import React, { useState, useEffect, useRef, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import ShopPage from './pages/ShopPage';
import AdminDashboard from './pages/AdminDashboard';
import { Transaction, LossRecord, Product, StoreSettings, StoreContent, Testimonial } from './types';
import { PRODUCTS } from './constants';
import { getDB, saveDB } from './storage'; 

const notificationSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');

const App: React.FC = () => {
  const [storeData, setStoreData] = useState(getDB());
  const activeRef = useRef(storeData.transactions || []);
  const historyRef = useRef(storeData.history || []);
  
  const saveAndSync = (newData: any) => {
    const updated = { ...storeData, ...newData };
    saveDB(updated);
    setStoreData(updated);
  };

  const loadData = useCallback(() => {
    setStoreData(getDB());
  }, []);

  useEffect(() => {
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, [loadData]);

  const addTransaction = (tx: Transaction) => {
      const newActive = [tx, ...(storeData.transactions || [])];
      saveAndSync({ transactions: newActive });
  };

  const updateStatus = (id: string, status: any) => {
      const tx = storeData.transactions.find((t:any) => t.id === id);
      if(tx) {
          const newActive = storeData.transactions.filter((t:any) => t.id !== id);
          const newHistory = [{...tx, status}, ...(storeData.history || [])];
          saveAndSync({ transactions: newActive, history: newHistory });
      }
  };
  
  const updateProof = (id: string, url: string) => {
      const newActive = storeData.transactions.map((t:any) => t.id === id ? {...t, proofUrl: url} : t);
      saveAndSync({ transactions: newActive });
  };

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<ShopPage addTransaction={addTransaction} cancelTransaction={(id)=>updateStatus(id, 'cancelled')} allTransactions={[...(storeData.transactions||[]), ...(storeData.history||[])]} updateProof={updateProof} products={storeData.products} settings={storeData.settings} content={storeData.content} onAddTestimonial={(t)=>{ const newT = [t, ...storeData.content.testimonials]; saveAndSync({content: {...storeData.content, testimonials: newT}}); }} />} />
        <Route path="/admin" element={<AdminDashboard activeTransactions={storeData.transactions||[]} historyTransactions={storeData.history||[]} losses={storeData.losses||[]} products={storeData.products} settings={storeData.settings} content={storeData.content} updateStatus={updateStatus} addLoss={(l)=>{saveAndSync({losses: [l, ...storeData.losses]})}} saveProducts={(p)=>saveAndSync({products:p})} saveSettings={(s)=>saveAndSync({settings:s})} saveContent={(c)=>saveAndSync({content:c})} clearData={()=>{saveAndSync({transactions:[], history:[], losses:[]})}} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </HashRouter>
  );
};
export default App;
