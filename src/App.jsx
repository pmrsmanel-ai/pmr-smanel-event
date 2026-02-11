import React, { useState, useEffect } from 'react';
import { 
  Calendar, MapPin, ArrowRight, Loader2, ExternalLink, Activity, Info, 
  Heart, X, Clock, Share2, QrCode, Lock, Plus, Edit, Trash2, LogOut, 
  FileText, Upload, Image as ImageIcon, Link as LinkIcon, Check, 
  AlertTriangle, Download, MessageCircle, Users, User, Shield, 
  LayoutDashboard, Menu, ChevronLeft, Copy, Share, Facebook, Twitter, Send 
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';

// --- KONFIGURASI FIREBASE ---
const manualConfig = {
apiKey: "AIzaSyB04gbF3DgjKTkqLcFXTThJOUFElsoNoac", 
  authDomain: "event-pmr-smanel.firebaseapp.com",
  projectId: "event-pmr-smanel",
  storageBucket: "event-pmr-smanel.firebasestorage.app",
  messagingSenderId: "430619304415",
  appId: "1:430619304415:web:4b12b6968254cfa3f6646a"
};

const getFirebaseConfig = () => {
  if (typeof __firebase_config !== 'undefined') return JSON.parse(__firebase_config);
  return manualConfig;
};

const app = initializeApp(getFirebaseConfig());
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'pmr-smanel-app';

// --- DATA AWAL ---
const INITIAL_EVENTS = [
  {
    title: "Lomba Ketangkasan Tandu Darurat 2026",
    date: "2026-05-10", endDate: "", isOneDay: true, time: "08:00",
    location: "Lapangan Utama SMANEL", category: "Lomba", driveLink: "#",
    image_url: "https://images.unsplash.com/photo-1516575334481-f85287c2c81d?auto=format&fit=crop&q=80&w=1000",
    description: "Kompetisi bergengsi antar unit PMR Wira se-Kabupaten.", registration_link: "#", is_hero: true
  }
];
const INITIAL_USERS = [{ username: "admin", password: "123", name: "Super Admin", role: "Inti" }];

// --- HELPER ---
const formatDateDisplay = (event) => event.isOneDay || !event.endDate ? event.date : `${event.date} s/d ${event.endDate}`;

// --- ADMIN LAYOUT ---
const AdminLayout = ({ children, activeTab, setActiveTab, onLogout, currentUser }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const menuItems = [
        { id: 'events', label: 'Kelola Kegiatan', icon: <Calendar size={20} /> },
        { id: 'users', label: 'Manajemen User', icon: <Users size={20} /> },
    ];
    return (
        <div className="min-h-screen bg-gray-50 flex font-sans text-gray-800">
            {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
            <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                <div className="h-16 flex items-center px-6 border-b border-gray-100">
                    <Activity className="text-red-600 mr-3" size={28} />
                    <span className="font-bold text-gray-800 text-lg tracking-tight">PMR ADMIN</span>
                </div>
                <div className="p-4 space-y-1">
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-3 mt-2">Menu Utama</div>
                    {menuItems.map(item => (
                        <button key={item.id} onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === item.id ? 'bg-red-600 text-white shadow-md shadow-red-200' : 'text-gray-600 hover:bg-gray-50 hover:text-red-600'}`}>{item.icon}{item.label}</button>
                    ))}
                </div>
                <div className="absolute bottom-0 w-full p-4 border-t border-gray-100 bg-gray-50/50">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <div className="w-9 h-9 rounded-full bg-red-100 border border-red-200 flex items-center justify-center text-red-600 font-bold shadow-sm">{currentUser?.name?.charAt(0) || 'A'}</div>
                        <div className="overflow-hidden"><p className="text-sm font-bold text-gray-900 truncate">{currentUser?.name || 'Panitia'}</p><p className="text-xs text-gray-500 truncate">{currentUser?.role || 'Admin'}</p></div>
                    </div>
                    <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors shadow-sm"><LogOut size={16} /> Keluar Aplikasi</button>
                </div>
            </aside>
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 lg:px-8 shadow-sm relative z-20">
                    <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"><Menu size={24} /></button>
                    <div className="flex items-center gap-4 ml-auto"><a href="/" className="text-sm font-medium text-gray-500 hover:text-red-600 flex items-center gap-2 transition-colors">Lihat Website <ExternalLink size={16}/></a></div>
                </header>
                <main className="flex-1 overflow-y-auto p-4 lg:p-8 relative z-10">{children}</main>
            </div>
        </div>
    );
};

// --- PUBLIC COMPONENTS ---

const PublicNavbar = ({ onLoginClick }) => (
  <nav className="bg-red-700 shadow-md sticky top-0 z-40 transition-all">
    <div className="container mx-auto px-4 h-16 flex justify-between items-center">
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.location.href = window.location.origin}>
        <div className="bg-white p-2 rounded-lg text-red-700 shadow-sm"><Activity size={20} strokeWidth={3} /></div>
        <div>
          <h1 className="font-bold text-lg text-white leading-none tracking-tight">PMR SMANEL EVENT</h1>
          <p className="text-[10px] text-red-100 font-medium tracking-widest mt-0.5">#TogetherWeCanWeAreNotAlone</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden md:flex gap-8 text-sm font-medium text-red-50"><a href="#" className="hover:text-white transition-colors">Beranda</a><a href="#events" className="hover:text-white transition-colors">Jadwal</a></div>
        <button onClick={onLoginClick} className="text-red-200 hover:text-white hover:bg-white/10 p-2 rounded-full transition-all" title="Login Panitia"><Lock size={18} /></button>
      </div>
    </div>
  </nav>
);

const Badge = ({ category }) => {
  const styles = {
    lomba: "bg-red-50 text-red-700 border-red-200",
    diklat: "bg-gray-50 text-gray-700 border-gray-200",
    sosial: "bg-white text-red-600 border-red-200 shadow-sm", 
    rapat: "bg-gray-100 text-gray-600 border-gray-300",
    default: "bg-gray-50 text-gray-600 border-gray-200"
  };
  const style = styles[category?.toLowerCase()] || styles.default;
  return <span className={`px-2.5 py-0.5 rounded-md text-[10px] md:text-xs font-bold border ${style} uppercase tracking-wider`}>{category}</span>;
};

const AdminLogin = ({ onLogin, onClose, users }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const handleSubmit = (e) => {
    e.preventDefault();
    const foundUser = users.find(u => u.username === username && u.password === password);
    if (foundUser) onLogin(foundUser);
    else if (username === 'admin' && password === 'pmrjaya') onLogin({ name: 'Super Admin', role: 'Master' });
    else setError('Akun tidak ditemukan.');
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-sm border-t-4 border-red-600">
        <div className="text-center mb-8"><div className="inline-flex bg-red-50 p-3 rounded-full text-red-600 mb-4 ring-4 ring-red-50"><Shield size={32}/></div><h3 className="font-bold text-2xl text-gray-900">Login Panitia</h3><p className="text-gray-500 text-sm mt-2">Masuk untuk mengelola kegiatan</p></div>
        <form onSubmit={handleSubmit} className="space-y-5">
            <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Username</label><input type="text" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all" value={username} onChange={e => setUsername(e.target.value)} required /></div>
            <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Password</label><input type="password" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all" value={password} onChange={e => setPassword(e.target.value)} required /></div>
            {error && <div className="text-red-600 text-sm bg-red-50 p-3 rounded-lg flex items-center gap-2 border border-red-100"><AlertTriangle size={16}/> {error}</div>}
            <div className="flex gap-3 pt-2"><button type="button" onClick={onClose} className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-bold transition-colors">Batal</button><button type="submit" className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 shadow-lg hover:shadow-red-600/30 transition-all">Masuk</button></div>
        </form>
      </div>
    </div>
  );
};

const UserManagement = ({ users, onAddUser, onDeleteUser }) => {
    const [newUser, setNewUser] = useState({ name: '', username: '', password: '', role: 'Panitia' });
    const handleSubmit = (e) => {
        e.preventDefault();
        if(users.some(u => u.username === newUser.username)) { alert("Username sudah dipakai!"); return; }
        onAddUser(newUser); setNewUser({ name: '', username: '', password: '', role: 'Panitia' });
    };
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center"><h2 className="text-2xl font-bold text-gray-800">Manajemen User</h2></div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 bg-gray-50 border-b border-gray-200">
                    <h3 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-wide flex items-center gap-2"><Plus size={16} className="text-red-600"/> Tambah User Baru</h3>
                    <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
                        <input value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} placeholder="Nama Lengkap" className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none transition-shadow" required />
                        <input value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} placeholder="Username" className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none transition-shadow" required />
                        <input value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} placeholder="Password" className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none transition-shadow" required />
                        <button type="submit" className="bg-red-600 text-white font-bold px-6 py-2 rounded-lg hover:bg-red-700 shadow-md transition-all">Tambah</button>
                    </form>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white border-b border-gray-200"><tr><th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Nama</th><th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Username</th><th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Role</th><th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Aksi</th></tr></thead>
                        <tbody className="divide-y divide-gray-100">
                            {users.map(u => (
                                <tr key={u.id} className="hover:bg-gray-50 transition-colors"><td className="px-6 py-4 font-medium text-gray-900 flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold text-xs">{u.name.charAt(0)}</div>{u.name}</td><td className="px-6 py-4 text-gray-600 font-mono text-sm">{u.username}</td><td className="px-6 py-4"><span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-bold">{u.role}</span></td><td className="px-6 py-4 text-right"><button onClick={() => onDeleteUser(u.id)} className="text-gray-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-all"><Trash2 size={18}/></button></td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const EventForm = ({ event, onSave, onCancel }) => {
  const [formData, setFormData] = useState(event || { title: '', date: '', endDate: '', isOneDay: true, time: '', location: '', category: 'Lomba', image_url: '', description: '', driveLink: '', is_hero: false });
  const [uploading, setUploading] = useState(false);
  const handleChange = (e) => { const { name, value, type, checked } = e.target; setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value })); };
  const handleImageUpload = (e) => {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert("Ukuran terlalu besar!"); return; }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = (ev) => { const img = new Image(); img.onload = () => { const canvas = document.createElement('canvas'); let w = img.width, h = img.height; if (w>800) {h*=800/w; w=800;} canvas.width=w; canvas.height=h; canvas.getContext('2d').drawImage(img,0,0,w,h); setFormData(p => ({...p, image_url: canvas.toDataURL('image/jpeg', 0.7)})); setUploading(false); }; img.src = ev.target.result; }; reader.readAsDataURL(file);
  };
  const handleSubmit = (e) => { e.preventDefault(); onSave(formData); };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-gray-900/60 backdrop-blur-sm">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-fade-in-up relative my-8 border-t-4 border-red-600">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0 z-10">
                <h3 className="font-bold text-lg text-gray-800">{event ? 'Edit Kegiatan' : 'Tambah Kegiatan Baru'}</h3>
                <button onClick={onCancel} className="text-gray-400 hover:text-red-600"><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="md:col-span-2"><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nama Kegiatan</label><input name="title" value={formData.title} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none" required /></div>
                    <div className="md:col-span-2 bg-red-50/50 p-4 rounded-lg border border-red-100">
                        <div className="flex items-center gap-2 mb-3"><input type="checkbox" name="isOneDay" checked={formData.isOneDay} onChange={handleChange} className="accent-red-600"/><label className="text-sm font-medium text-gray-700">Kegiatan 1 Hari</label></div>
                        <div className="grid grid-cols-2 gap-3">
                            <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none bg-white" required />
                            {!formData.isOneDay && <input type="date" name="endDate" value={formData.endDate} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none bg-white" />}
                            <input type="time" name="time" value={formData.time} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none bg-white" required />
                        </div>
                    </div>
                    <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Lokasi</label><input name="location" value={formData.location} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none" required /></div>
                    <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Kategori</label><select name="category" value={formData.category} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none">{['Lomba','Diklat','Sosial','Rapat','Lainnya'].map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                    {formData.category === 'Lomba' && (<div className="md:col-span-2"><label className="block text-xs font-bold text-red-600 uppercase mb-1">Link Drive (Juknis)</label><input name="driveLink" value={formData.driveLink} onChange={handleChange} placeholder="https://..." className="w-full px-3 py-2 border border-red-200 bg-red-50 rounded-lg text-red-700 outline-none" /></div>)}
                    <div className="md:col-span-2"><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Poster</label><div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer relative group"><input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleImageUpload} disabled={uploading}/>{formData.image_url ? (<img src={formData.image_url} className="h-32 mx-auto object-contain rounded shadow-sm"/>) : (<div className="text-gray-400 text-sm group-hover:text-red-500 transition-colors flex flex-col items-center gap-2"><Upload size={24}/>{uploading ? 'Memproses...' : 'Klik untuk upload gambar'}</div>)}</div></div>
                    <div className="md:col-span-2"><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Deskripsi</label><textarea name="description" value={formData.description} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg h-24 focus:ring-2 focus:ring-red-500 outline-none resize-none" required /></div>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100"><input type="checkbox" name="is_hero" checked={formData.is_hero} onChange={handleChange} className="accent-red-600 h-4 w-4"/><label className="text-sm font-medium text-gray-700">Tampilkan di Banner Utama</label></div>
                <div className="flex gap-3 pt-2"><button type="button" onClick={onCancel} className="flex-1 py-3 bg-white border border-gray-300 rounded-lg font-bold text-gray-700 hover:bg-gray-50">Batal</button><button type="submit" disabled={uploading} className="flex-1 py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 shadow-lg shadow-red-200">Simpan Data</button></div>
            </form>
        </div>
      </div>
    </div>
  );
};

// --- PUBLIC VIEW ---

const HeroSection = ({ event, onOpenModal, onDonate }) => {
  if (!event) return null;
  return (
    <div className="relative bg-gray-900 text-white overflow-hidden min-h-[350px] md:min-h-[550px] lg:min-h-[600px] flex items-center transition-all duration-300">
      <div className="absolute inset-0">
          <img 
            src={event.image_url} 
            className="w-full h-full object-cover object-center opacity-40 transition-transform duration-700 hover:scale-105" 
            alt="Hero Background"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/80 via-gray-900/40 to-transparent"></div>
      </div>
      <div className="container mx-auto px-4 py-16 relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">
          <div className="flex-1 text-center md:text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-600/90 backdrop-blur-sm rounded-full text-xs font-bold shadow-lg shadow-red-900/20 animate-fade-in-up border border-red-500">
                  <Activity size={14}/> HIGHLIGHT
              </div>
              <h1 className="text-3xl md:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight drop-shadow-xl">
                {event.title}
              </h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-gray-200 font-medium text-sm md:text-base">
                  <span className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-colors">
                    <Calendar size={18} className="text-red-400"/> {formatDateDisplay(event)}
                  </span>
                  <span className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-colors">
                    <MapPin size={18} className="text-red-400"/> {event.location}
                  </span>
              </div>
              <p className="text-gray-300 line-clamp-3 max-w-2xl text-base md:text-lg leading-relaxed mx-auto md:mx-0">
                {event.description}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center md:justify-start">
                  {event.category === 'Sosial' && (
                    <button onClick={onDonate} className="px-8 py-3.5 bg-red-600 hover:bg-red-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-red-500/40 text-white transform hover:-translate-y-1">
                      <QrCode size={20}/> Donasi
                    </button>
                  )}
                  {event.category === 'Lomba' && event.driveLink && (
                    <a href={event.driveLink} target="_blank" className="px-8 py-3.5 bg-white text-red-600 border border-red-200 hover:bg-red-50 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg transform hover:-translate-y-1">
                      <Download size={20}/> Juknis
                    </a>
                  )}
                  <button onClick={() => onOpenModal(event)} className="px-8 py-3.5 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg transform hover:-translate-y-1">
                    Info Lengkap <Info size={20}/>
                  </button>
              </div>
          </div>
      </div>
    </div>
  );
};

const EventGrid = ({ events, loading, onOpenModal }) => {
  if (loading) return <div className="py-24 text-center"><Loader2 className="animate-spin text-red-600 mx-auto mb-4" size={40}/><p className="text-gray-500">Memuat data...</p></div>;
  return (
    <div id="events" className="container mx-auto px-4 py-16">
      <div className="flex items-center justify-between mb-8 border-l-4 border-red-600 pl-4">
          <div><h2 className="text-2xl font-bold text-gray-900">Jadwal Kegiatan</h2><p className="text-gray-500 text-sm mt-1">Agenda mendatang PMR SMANEL</p></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => (
          <div key={event.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 flex flex-col h-full overflow-hidden group">
            <div className="relative h-48 bg-gray-100 overflow-hidden">
                <div className="absolute top-3 left-3 z-10"><Badge category={event.category} /></div>
                <img src={event.image_url || "https://images.unsplash.com/photo-1599059813005-11265ba4b4ce"} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-5 flex flex-col flex-grow">
                <div className="text-xs font-bold text-red-600 mb-2 flex items-center gap-1 uppercase tracking-wide"><Calendar size={12}/> {formatDateDisplay(event)}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 leading-tight group-hover:text-red-600 transition-colors">{event.title}</h3>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2">{event.description}</p>
                <div className="mt-auto pt-4 border-t border-gray-50">
                    <button onClick={() => onOpenModal(event)} className="w-full py-2.5 text-sm font-bold text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center gap-2">
                        Lihat Detail <ArrowRight size={14}/>
                    </button>
                </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ShareModal = ({ event, onClose }) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?eventId=${event.id}`;
    const text = `*${event.title}*\n\n${event.description?.substring(0, 100)}...\n\nLihat selengkapnya: ${shareUrl}`;
    
    const handleCopy = async () => { await navigator.clipboard.writeText(shareUrl); alert("Link berhasil disalin!"); };
    const openSocial = (url) => window.open(url, '_blank');

    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-0 overflow-hidden relative">
           <button onClick={onClose} className="absolute top-3 right-3 p-1.5 bg-white/80 rounded-full hover:bg-gray-100 z-10"><X size={18}/></button>
           
           {/* THUMBNAIL PREVIEW INSIDE MODAL */}
           <div className="p-4 bg-gray-50 border-b border-gray-200">
               <h4 className="text-center font-bold text-gray-800 mb-3 text-sm uppercase tracking-wide">Bagikan Kegiatan</h4>
               <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex gap-3">
                   <img 
                     src={event.image_url || "https://placehold.co/100x100?text=No+Image"} 
                     className="w-20 h-20 object-cover rounded-lg bg-gray-100 shrink-0" 
                     alt="Thumbnail"
                   />
                   <div className="overflow-hidden flex flex-col justify-center">
                       <h5 className="font-bold text-gray-900 text-sm line-clamp-2 leading-tight">{event.title}</h5>
                       <p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><Calendar size={10}/> {formatDateDisplay(event)}</p>
                   </div>
               </div>
           </div>

           <div className="p-6">
               <p className="text-xs text-gray-500 text-center mb-4">Pilih media sosial:</p>
               
               <div className="flex justify-center gap-4 mb-6">
                   <button onClick={() => openSocial(`https://wa.me/?text=${encodeURIComponent(text)}`)} className="flex flex-col items-center gap-1 group">
                       <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-green-200 group-hover:scale-110 transition-transform">
                           <MessageCircle size={24} />
                       </div>
                       <span className="text-[10px] text-gray-600 font-medium">WhatsApp</span>
                   </button>

                   <button onClick={() => openSocial(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`)} className="flex flex-col items-center gap-1 group">
                       <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-200 group-hover:scale-110 transition-transform">
                           <Facebook size={24} />
                       </div>
                       <span className="text-[10px] text-gray-600 font-medium">Facebook</span>
                   </button>

                   <button onClick={() => openSocial(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`)} className="flex flex-col items-center gap-1 group">
                       <div className="w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-sky-200 group-hover:scale-110 transition-transform">
                           <Twitter size={24} />
                       </div>
                       <span className="text-[10px] text-gray-600 font-medium">Twitter</span>
                   </button>

                   <button onClick={() => openSocial(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`)} className="flex flex-col items-center gap-1 group">
                       <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-200 group-hover:scale-110 transition-transform">
                           <Send size={24} />
                       </div>
                       <span className="text-[10px] text-gray-600 font-medium">Telegram</span>
                   </button>
               </div>

               {/* Copy Link Section */}
               <div className="flex items-center gap-2 bg-gray-100 p-2.5 rounded-lg border border-gray-200">
                   <LinkIcon size={16} className="text-gray-400 shrink-0"/>
                   <input readOnly value={shareUrl} className="bg-transparent text-xs text-gray-600 flex-1 outline-none truncate"/>
                   <button onClick={handleCopy} className="text-xs font-bold text-gray-600 hover:text-black shrink-0"><Copy size={14}/></button>
               </div>
           </div>
        </div>
      </div>
    );
};

const QrisModal = ({ onClose, eventTitle }) => {
    const handleConfirm = () => { 
        const message = `Halo kak, saya sudah transfer untuk kegiatan "${eventTitle}" pada bagian Donasi PMR SMANEL.`;
        window.open(`https://wa.me/6281803324919?text=${encodeURIComponent(message)}`, '_blank'); 
        onClose(); 
    };
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"><div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center animate-fade-in-up border-t-4 border-red-600">
           <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg text-gray-900">Scan QRIS Donasi</h3><button onClick={onClose}><X size={20}/></button></div>
           <div className="p-4 bg-gray-50 rounded-xl mb-4 border border-gray-100"><img src="/qris.jpg" onError={(e)=>{e.target.onerror=null;e.target.src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=Donasi";}} className="w-48 h-48 mx-auto mix-blend-multiply"/></div>
           <p className="font-bold text-gray-800 mb-1">PMR SMANEL FUND</p>
           <p className="text-xs text-gray-500 mb-4">NMID: ID12345678</p>
           <button onClick={handleConfirm} className="w-full py-3 bg-red-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-700 shadow-lg shadow-red-200"><MessageCircle size={18}/> Konfirmasi WA</button>
           <p className="text-xs text-gray-400 mt-2">Untuk: {eventTitle}</p>
      </div></div>
    );
};

const EventModal = ({ event, onClose, onOpenQris, onShare }) => {
    if (!event) return null;
    return (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-gray-900/80 backdrop-blur-sm"><div className="flex min-h-full items-center justify-center p-4"><div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-fade-in-up">
            <div className="absolute top-4 right-4 z-10 flex gap-2">
                <button onClick={() => onShare(event)} className="p-2 bg-white/90 backdrop-blur rounded-full text-gray-700 hover:text-red-600 shadow-sm transition-colors"><Share2 size={20}/></button>
                <button onClick={() => { onClose(); window.history.replaceState({}, document.title, window.location.pathname); }} className="p-2 bg-white/90 backdrop-blur rounded-full text-gray-700 hover:text-red-600 shadow-sm transition-colors"><X size={20}/></button>
            </div>
            <div className="w-full bg-gray-100 flex items-center justify-center">
                <img src={event.image_url} className="w-full h-auto max-h-[400px] object-contain" />
            </div>
            <div className="p-6 md:p-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4 leading-tight">{event.title}</h2>
                <div className="flex flex-wrap gap-4 mb-6">
                    <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-lg border border-gray-100"><Calendar className="text-red-500" size={20}/><div><p className="text-[10px] font-bold text-gray-400 uppercase">TANGGAL</p><p className="text-sm font-medium text-gray-900">{formatDateDisplay(event)}</p></div></div>
                    <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-lg border border-gray-100"><Clock className="text-red-500" size={20}/><div><p className="text-[10px] font-bold text-gray-400 uppercase">PUKUL</p><p className="text-sm font-medium text-gray-900">{event.time}</p></div></div>
                    <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-lg border border-gray-100 flex-grow"><MapPin className="text-red-500" size={20}/><div><p className="text-[10px] font-bold text-gray-400 uppercase">LOKASI</p><p className="text-sm font-medium text-gray-900">{event.location}</p></div></div>
                </div>
                <div className="prose prose-sm max-w-none text-gray-600 mb-8 leading-relaxed whitespace-pre-line border-l-4 border-red-500 pl-4">{event.description}</div>
                <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-100">
                    {event.category === 'Sosial' && <button onClick={() => { onClose(); onOpenQris(event.title); }} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-100 flex justify-center gap-2"><QrCode size={18}/> Salurkan Donasi</button>}
                    {event.category === 'Lomba' && event.driveLink && <a href={event.driveLink} target="_blank" className="flex-1 py-3 bg-white border border-red-200 text-red-600 rounded-xl font-bold hover:bg-red-50 shadow-sm text-center flex justify-center gap-2"><Download size={18}/> Download Juknis</a>}
                </div>
            </div>
        </div></div></div>
    );
};

// --- MAIN APP ---

export default function App() {
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  
  const [isAdmin, setIsAdmin] = useState(false); 
  const [showLogin, setShowLogin] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null); 
  const [showQris, setShowQris] = useState(false);
  const [qrisEventTitle, setQrisEventTitle] = useState(""); 
  const [activeAdminTab, setActiveAdminTab] = useState('events');
  const [showShareModal, setShowShareModal] = useState(false); 
  const [shareEvent, setShareEvent] = useState(null);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) await signInWithCustomToken(auth, __initial_auth_token);
        else await signInAnonymously(auth);
      } catch (err) { console.error("Auth Init Error:", err); }
    };
    initAuth();
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  useEffect(() => {
    if (!user) return;
    const eventsRef = collection(db, 'artifacts', appId, 'public', 'data', 'events_general');
    const unsubEvents = onSnapshot(eventsRef, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        data.sort((a, b) => (b.is_hero === true) - (a.is_hero === true));
        if (data.length === 0 && !loading) INITIAL_EVENTS.forEach(ev => addDoc(eventsRef, ev));
        else setEvents(data);
        
        const params = new URLSearchParams(window.location.search);
        const sharedEventId = params.get('eventId');
        if (sharedEventId) {
            const foundEvent = data.find(e => e.id === sharedEventId);
            if (foundEvent) { setSelectedEvent(foundEvent); document.title = `Kegiatan: ${foundEvent.title}`; }
        }
    });

    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'admin_users');
    const unsubUsers = onSnapshot(usersRef, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        if (data.length === 0) INITIAL_USERS.forEach(u => addDoc(usersRef, u));
        else setUsers(data);
        setLoading(false);
    });

    return () => { unsubEvents(); unsubUsers(); };
  }, [user]);

  const handleLogin = (userData) => { setCurrentUser(userData); setIsAdmin(true); setShowLogin(false); };
  const handleLogout = () => { setIsAdmin(false); setCurrentUser(null); };
  const handleSaveEvent = async (formData) => {
    const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'events_general');
    if (formData.id) await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'events_general', formData.id), formData);
    else await addDoc(colRef, formData);
    setShowEventForm(false); setEditingEvent(null);
  };
  const handleDeleteEvent = async (id) => { if(!confirm('Hapus kegiatan?')) return; await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'events_general', id)); };
  const handleAddUser = async (newUser) => await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'admin_users'), newUser);
  const handleDeleteUser = async (id) => { if(!confirm('Hapus user?')) return; await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'admin_users', id)); };

  const heroEvent = events.find(e => e.is_hero) || events[0];
  const gridEvents = events.filter(e => e.id !== heroEvent?.id);

  if (isAdmin) {
      return (
          <AdminLayout activeTab={activeAdminTab} setActiveTab={setActiveAdminTab} onLogout={handleLogout} currentUser={currentUser}>
              {activeAdminTab === 'events' ? (
                  <div className="space-y-6">
                      <div className="flex justify-between items-center">
                          <h2 className="text-2xl font-bold text-gray-800">Daftar Kegiatan</h2>
                          <button onClick={() => { setEditingEvent(null); setShowEventForm(true); }} className="bg-red-600 text-white px-4 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-red-700 shadow-lg shadow-red-200 transition-all"><Plus size={18} /> Tambah</button>
                      </div>
                      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                          <div className="overflow-x-auto">
                              <table className="w-full text-left">
                                  <thead className="bg-gray-50 border-b border-gray-200">
                                      <tr>
                                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Info Kegiatan</th>
                                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">Kategori</th>
                                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Aksi</th>
                                      </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-100">
                                      {events.map(ev => (
                                          <tr key={ev.id} className="hover:bg-gray-50 transition-colors">
                                              <td className="px-6 py-4">
                                                  <div className="flex items-center gap-4">
                                                      <img src={ev.image_url || "https://placehold.co/50x50"} className="w-12 h-12 rounded-lg object-cover border border-gray-200 shadow-sm"/>
                                                      <div>
                                                          <div className="font-bold text-gray-900">{ev.title}</div>
                                                          <div className="text-xs text-gray-500 mt-0.5">{formatDateDisplay(ev)} • {ev.is_hero && <span className="text-red-600 font-bold">BANNER UTAMA</span>}</div>
                                                      </div>
                                                  </div>
                                              </td>
                                              <td className="px-6 py-4 hidden md:table-cell"><Badge category={ev.category}/></td>
                                              <td className="px-6 py-4 text-right">
                                                  <div className="flex justify-end gap-2">
                                                      <button onClick={() => { setEditingEvent(ev); setShowEventForm(true); }} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Edit size={18}/></button>
                                                      <button onClick={() => handleDeleteEvent(ev.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={18}/></button>
                                                  </div>
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          </div>
                      </div>
                  </div>
              ) : (
                  <UserManagement users={users} onAddUser={handleAddUser} onDeleteUser={handleDeleteUser} />
              )}
              {showEventForm && <EventForm event={editingEvent} onSave={handleSaveEvent} onCancel={() => setShowEventForm(false)} />}
          </AdminLayout>
      );
  }

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 flex flex-col">
      <PublicNavbar onLoginClick={() => setShowLogin(true)} />
      {loading ? (
          <div className="flex-1 flex items-center justify-center"><Loader2 className="animate-spin text-red-600" size={40}/></div>
      ) : (
          <>
            <HeroSection 
                event={heroEvent} 
                onOpenModal={setSelectedEvent} 
                onDonate={() => { setQrisEventTitle(heroEvent.title); setShowQris(true); }} 
            />
            <EventGrid events={gridEvents} loading={false} onOpenModal={setSelectedEvent}/>
          </>
      )}
      <footer className="bg-white border-t border-gray-200 py-8 text-center mt-auto">
         <div className="flex items-center justify-center gap-2 mb-2 text-red-600 font-bold"><Activity size={20}/> PMR SMANEL EVENT</div>
         <p className="text-xs text-gray-500 font-medium">#TogetherWeCanWeAreNotAlone</p>
         <p className="text-[10px] text-gray-400 mt-4">&copy; 2026 PMR SMANEL Designed Media & Publikasi</p>
      </footer>
      {showLogin && <AdminLogin onLogin={handleLogin} onClose={() => setShowLogin(false)} users={users} />}
      
      {/* UPDATE: Pass Title to QrisModal via State */}
      {selectedEvent && <EventModal event={selectedEvent} onClose={() => setSelectedEvent(null)} onOpenQris={(title) => { setQrisEventTitle(title); setShowQris(true); }} onShare={(ev) => { setShareEvent(ev); setShowShareModal(true); }} />}
      {showQris && <QrisModal onClose={() => setShowQris(false)} eventTitle={qrisEventTitle} />}
      {showShareModal && shareEvent && <ShareModal event={shareEvent} onClose={() => { setShowShareModal(false); setShareEvent(null); }} />}
    </div>
  );
}