import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Alerts from './pages/Alerts';
import Analytics from './pages/Analytics';
import MapView from './pages/MapView';
import Shipments from './pages/Shipments';
import Verify from './pages/Verify';
import SecretAccess from './pages/SecretAccess';
import AnimatedBackground from './components/AnimatedBackground';
import { connectWallet, disconnectWallet, reconnectSession } from './services/walletService';

// Role-based navigation config
const ALL_NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: '', roles: ['supplier', 'distributor', 'analyst'] },
  { path: '/shipments', label: 'Shipments', icon: '', roles: ['supplier', 'distributor', 'analyst'] },
  { path: '/alerts', label: 'Alerts', icon: '', roles: ['distributor', 'analyst'] },
  { path: '/analytics', label: 'Analytics', icon: '', roles: ['analyst'] },
  { path: '/map', label: 'Map', icon: '', roles: ['supplier', 'distributor', 'analyst'] },
  { path: '/verify', label: 'Verify', icon: '', roles: ['supplier', 'distributor', 'analyst', 'public'] },
  { path: '/secret-access', label: 'Secret (402)', icon: '', roles: ['supplier', 'distributor', 'analyst', 'public'] },
];

// Default landing per role
const ROLE_DEFAULT: Record<string, string> = {
  supplier: '/',
  distributor: '/',
  analyst: '/',
  public: '/verify',
};

export default function App() {
  const [walletAddress, setWalletAddress] = useState<string | null>(typeof window !== 'undefined' ? localStorage.getItem('walletAddress') : null);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const [role, setRole] = useState<string>('analyst');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    reconnectSession().then((accounts) => {
      if (accounts.length > 0) setWalletAddress(accounts[0]);
    });

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Clean up
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleConnect = async () => {
    try {
      const accounts = await connectWallet();
      setWalletAddress(accounts[0]);
    } catch { /* user cancelled */ }
  };

  const handleDisconnect = async () => {
    await disconnectWallet();
    setWalletAddress(null);
  };

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted PWA installation');
      setIsInstallable(false);
      setDeferredPrompt(null);
    }
  };

  // Filter nav items by current role
  const navItems = ALL_NAV_ITEMS.filter(item => item.roles.includes(role));

  // If wallet is not connected, render the gorgeous gate lock page
  if (!walletAddress) {
    return (
      <div className="flex min-h-screen items-center justify-center relative overflow-hidden bg-sentinel-950 px-4">
        <AnimatedBackground />
        
        {/* Futuristic glowing particle effect in background */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-algo-teal/10 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDelay: '2s' }}></div>

        {/* Lock Screen Container */}
        <div className="w-full max-w-lg bg-sentinel-900/40 backdrop-blur-xl border border-sentinel-700/60 p-8 sm:p-10 rounded-3xl shadow-2xl flex flex-col items-center text-center z-10 relative">
          
          {/* Glowing Shield Header Visual */}
          <div className="relative mb-8 group">
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-accent to-algo-teal blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
            <div className="relative w-24 h-24 rounded-full bg-sentinel-950 flex items-center justify-center border border-sentinel-600/50 shadow-inner">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-12 h-12 text-algo-teal animate-pulse">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
            {/* Orbiting ring */}
            <div className="absolute top-0 left-0 w-full h-full rounded-full border-2 border-dashed border-accent/30 animate-[spin_10s_linear_infinite] pointer-events-none"></div>
          </div>

          {/* Title & Description */}
          <div className="space-y-3 mb-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl bg-gradient-to-r from-white via-sentinel-100 to-sentinel-400 bg-clip-text text-transparent">
              AlgoRisk Sentinel
            </h1>
            <p className="text-sm font-semibold uppercase tracking-wider text-algo-teal">
              Algorand AI Supply Chain Risk Monitor
            </p>
            <p className="text-sentinel-300 text-sm max-w-sm mx-auto leading-relaxed mt-4">
              Access the next generation of predictive logistics. Connect your wallet to unlock real-time hazard detection, AI model evaluation, and immutable blockchain ledger logs.
            </p>
          </div>

          {/* CTAs */}
          <div className="w-full space-y-4">
            <button
              onClick={async () => {
                setIsConnecting(true);
                await handleConnect();
                setIsConnecting(false);
              }}
              disabled={isConnecting}
              className="w-full relative group overflow-hidden rounded-xl p-[2px] focus:outline-none transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-accent via-algo-teal to-accent rounded-xl animate-shimmer bg-[length:200%_auto]"></span>
              <div className="relative px-6 py-3.5 bg-sentinel-950 rounded-[10px] text-white font-bold flex items-center justify-center gap-3 transition-colors group-hover:bg-transparent">
                {isConnecting ? (
                  <>
                    <span className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                    <span>Connecting via Pera Wallet...</span>
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-algo-teal">
                      <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clipRule="evenodd" />
                    </svg>
                    <span>Connect Pera Wallet</span>
                  </>
                )}
              </div>
            </button>

            {isInstallable ? (
              <button
                onClick={handleInstallApp}
                className="w-full py-3.5 px-6 rounded-xl bg-sentinel-800/80 hover:bg-sentinel-700/80 border border-sentinel-700 text-sentinel-200 font-semibold flex items-center justify-center gap-3 hover:text-white transition duration-300 active:scale-[0.98] cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-accent animate-bounce">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                <span>Download Desktop App / PWA</span>
              </button>
            ) : (
              <div className="text-[11px] text-sentinel-400 max-w-xs mx-auto bg-sentinel-850/40 border border-sentinel-800/60 px-4 py-2.5 rounded-xl text-left leading-relaxed">
                <span className="font-semibold text-accent">Note:</span> If you are in **Incognito/Private browsing**, PWA installation is blocked by the browser. Open in a standard tab to download and install this app!
              </div>
            )}
          </div>

          {/* Footer details */}
          <div className="mt-8 pt-6 border-t border-sentinel-800/50 w-full flex items-center justify-between text-xs text-sentinel-500">
            <span>Network: Algorand TestNet</span>
            <span>Security: AES-256 Encrypted</span>
          </div>

        </div>
      </div>
    );
  }

  // Full-featured dashboard unlocked when wallet is connected
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden relative">
        <AnimatedBackground />

        {/* Backdrop for mobile slide-over drawer when sidebar is open */}
        {sidebarOpen && (
          <div 
            onClick={() => setSidebarOpen(false)} 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-25 md:hidden cursor-pointer"
          />
        )}

        {/* Sidebar Drawer */}
        <aside className={`fixed inset-y-0 left-0 z-30 w-64 md:relative md:translate-x-0 ${sidebarOpen ? 'translate-x-0 md:w-64' : '-translate-x-full md:w-16'} bg-sentinel-800/90 backdrop-blur-lg border-r border-sentinel-700 flex flex-col transition-all duration-300 shrink-0`}>
          <div className="p-4 border-b border-sentinel-700 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-algo-teal flex items-center justify-center text-sm font-bold text-sentinel-950 shrink-0">
                AR
              </div>
              {(sidebarOpen || window.innerWidth < 768) && (
                <div className="animate-fade-in">
                  <h1 className="text-sm font-bold text-white leading-tight">AlgoRisk Sentinel</h1>
                  <p className="text-[10px] text-sentinel-400">Supply Chain Monitor</p>
                </div>
              )}
            </div>
            {/* Close button for mobile drawer */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-sentinel-400 hover:text-white md:hidden cursor-pointer p-1 rounded-md hover:bg-sentinel-700"
              title="Close Menu"
            >
              ✕
            </button>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map(({ path, label, icon }) => (
              <NavLink
                key={path}
                to={path}
                replace={true}
                onClick={() => {
                  if (window.innerWidth < 768) setSidebarOpen(false);
                }}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${isActive
                    ? 'bg-accent/10 text-accent border border-accent/20 font-semibold'
                    : 'text-sentinel-400 hover:text-white hover:bg-sentinel-700'
                  }`
                }
              >
                <span className="shrink-0">{icon}</span>
                {(sidebarOpen || window.innerWidth < 768) && <span className="truncate">{label}</span>}
              </NavLink>
            ))}
          </nav>

          {/* Mobile Install App Button inside Sidebar */}
          {isInstallable && (
            <div className="p-3 border-t border-sentinel-700 md:hidden">
              <button
                onClick={handleInstallApp}
                className="w-full flex items-center justify-center gap-2 text-xs bg-accent/20 hover:bg-accent/30 text-accent py-2 rounded-lg border border-accent/30 transition duration-300 cursor-pointer font-semibold animate-pulse"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 animate-bounce">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                <span>Download App</span>
              </button>
            </div>
          )}

          {/* Role selector */}
          {(sidebarOpen || window.innerWidth < 768) && (
            <div className="p-3 border-t border-sentinel-700">
              <label className="text-[10px] uppercase tracking-wider text-sentinel-400 mb-1 block">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-sentinel-700 text-white text-xs p-2 rounded-lg border border-sentinel-600 focus:outline-none focus:border-accent cursor-pointer"
              >
                <option value="supplier">Supplier</option>
                <option value="distributor">Distributor</option>
                <option value="analyst">Analyst</option>
                <option value="public">Public</option>
              </select>
              {/* Role description */}
              <p className="text-[10px] text-sentinel-500 mt-1.5">
                {role === 'supplier' && 'Create & track shipments'}
                {role === 'distributor' && 'Monitor shipments & view alerts'}
                {role === 'analyst' && 'Full access + premium analytics'}
                {role === 'public' && 'Verify alerts on blockchain'}
              </p>
            </div>
          )}
        </aside>

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden z-10 relative">
          {/* Top bar */}
          <header className="h-14 bg-sentinel-800/80 backdrop-blur-md border-b border-sentinel-700 flex items-center justify-between px-3 sm:px-4 shrink-0 gap-2">
            <div className="flex items-center gap-2 sm:gap-3 overflow-hidden">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="text-sentinel-400 hover:text-white p-1.5 cursor-pointer rounded-md hover:bg-sentinel-700 shrink-0"
                title="Toggle Menu"
              >
                ☰
              </button>
              
              {/* Network Status Dot on mobile, Full text on desktop */}
              <span className="text-xs text-sentinel-400 hidden sm:inline-block shrink-0">
                Algorand TestNet •{' '}
                <span className="text-algo-teal font-semibold">● Connected</span>
              </span>
              <span className="text-sm text-algo-teal sm:hidden font-bold shrink-0 animate-pulse" title="Connected to Algorand TestNet">
                ●
              </span>

              {/* Role badge - hidden on narrowest views */}
              <span className="text-[10px] sm:text-xs bg-sentinel-700 px-2 py-0.5 rounded-md text-sentinel-400 capitalize font-medium shrink-0 hidden xs:inline-block">
                {role}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              {/* Desktop-only download button */}
              {isInstallable && (
                <button
                  onClick={handleInstallApp}
                  className="hidden sm:flex items-center gap-2 text-xs bg-accent/20 hover:bg-accent/30 text-accent px-3 py-1.5 rounded-lg border border-accent/30 transition duration-300 cursor-pointer font-semibold"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 animate-bounce">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                  <span>Download App</span>
                </button>
              )}

              {walletAddress ? (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] sm:text-xs bg-sentinel-700 px-2 sm:px-3 py-1.5 rounded-lg text-sentinel-400 font-mono border border-sentinel-600/30">
                    {walletAddress.slice(0, 4)}...{walletAddress.slice(-4)}
                  </span>
                  <button
                    onClick={handleDisconnect}
                    className="text-[10px] sm:text-xs bg-risk-high/20 text-risk-high px-2.5 sm:px-3 py-1.5 rounded-lg hover:bg-risk-high/30 transition cursor-pointer font-semibold border border-risk-high/30"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleConnect}
                  className="text-xs bg-gradient-to-r from-accent to-algo-teal text-sentinel-900 font-bold px-3.5 sm:px-4 py-1.5 rounded-lg hover:opacity-90 transition cursor-pointer shadow-lg shadow-accent/15"
                >
                  Connect Wallet
                </button>
              )}
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto p-6 bg-sentinel-900/60 backdrop-blur-sm">
            <Routes>
              <Route path="/" element={
                ['supplier', 'distributor', 'analyst'].includes(role)
                  ? <Dashboard role={role} />
                  : <Navigate to={ROLE_DEFAULT[role] || '/verify'} replace />
              } />
              <Route path="/shipments" element={
                ['supplier', 'distributor', 'analyst'].includes(role)
                  ? <Shipments role={role} />
                  : <Navigate to={ROLE_DEFAULT[role] || '/verify'} replace />
              } />
              <Route path="/alerts" element={
                ['distributor', 'analyst'].includes(role)
                  ? <Alerts walletAddress={walletAddress} role={role} />
                  : <Navigate to={ROLE_DEFAULT[role] || '/verify'} replace />
              } />
              <Route path="/analytics" element={
                role === 'analyst'
                  ? <Analytics />
                  : <Navigate to={ROLE_DEFAULT[role] || '/verify'} replace />
              } />
              <Route path="/map" element={
                ['supplier', 'distributor', 'analyst'].includes(role)
                  ? <MapView />
                  : <Navigate to={ROLE_DEFAULT[role] || '/verify'} replace />
              } />
              <Route path="/verify" element={<Verify />} />
              <Route path="/secret-access" element={<SecretAccess />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
