/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  ConnectButton, 
  useActiveAccount, 
  useActiveWallet, 
  useActiveWalletChain, 
  useSwitchActiveWalletChain,
  useWalletBalance,
  useSendTransaction
} from "thirdweb/react";
import { inAppWallet } from "thirdweb/wallets";
import { prepareTransaction, toWei } from "thirdweb";
import { client } from "./lib/thirdweb";
import { polygonAmoy } from "thirdweb/chains";
import { 
  Wallet, LogOut, LayoutDashboard, Send, Download, Users, History, 
  ShieldCheck, Sparkles, Store, Shield, HelpCircle, ArrowLeftRight,
  ArrowUpRight, ArrowDownLeft, QrCode, AlertTriangle, CheckCircle2,
  AlertCircle, Loader2, Camera, Copy, Check, ExternalLink, Plus,
  Coins, Info, User, Bot, MessageSquare, Fingerprint, Lock, Eye,
  EyeOff, ShieldAlert, UserCheck, Zap, Settings2, RefreshCw, ArrowLeft,
  Scan, X, UserPlus, Trash2, Save, Search, FileCode, Globe, BookOpen,
  LifeBuoy, ChevronRight, Mail, Twitter, Github, TrendingUp, RefreshCcw
} from "lucide-react";
import { Button } from "./components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./components/ui/Card";
import { Input } from "./components/ui/Input";
import { motion, AnimatePresence } from "motion/react";
import { format } from "date-fns";
import { QRCodeSVG } from "qrcode.react";
import Markdown from "react-markdown";
import { GoogleGenAI } from "@google/genai";

// --- Types & Constants ---

interface Token {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
}

const DEFAULT_TOKENS: Token[] = [
  { address: "0x41E948028816E1a66105144895675951D54A4012", symbol: "USDC", name: "USD Coin (Testnet)", decimals: 6 },
  { address: "0x0000000000000000000000000000000000000000", symbol: "POL", name: "Polygon Ecosystem Token", decimals: 18 },
];

const wallets = [
  inAppWallet({
    auth: {
      options: ["google", "email", "apple", "facebook", "github", "x"],
    },
  }),
];

interface Transaction {
  id: string;
  type: "send" | "receive";
  amount: string;
  address: string;
  timestamp: number;
  status: "completed" | "pending" | "failed";
  symbol?: string;
}

interface Contact {
  id: string;
  name: string;
  address: string;
}

interface Currency {
  code: string;
  name: string;
  symbol: string;
  flag: string;
}

const currencies: Currency[] = [
  { code: "USD", name: "US Dollar", symbol: "$", flag: "🇺🇸" },
  { code: "INR", name: "Indian Rupee", symbol: "₹", flag: "🇮🇳" },
  { code: "EUR", name: "Euro", symbol: "€", flag: "🇪🇺" },
  { code: "GBP", name: "British Pound", symbol: "£", flag: "🇬🇧" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", flag: "🇯🇵" },
  { code: "POL", name: "Polygon", symbol: "P", flag: "💜" },
  { code: "BTC", name: "Bitcoin", symbol: "₿", flag: "🧡" },
  { code: "ETH", name: "Ethereum", symbol: "Ξ", flag: "💙" },
];

const mockRates: Record<string, number> = {
  USD: 1,
  INR: 83.12,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 151.42,
  POL: 0.85,
  BTC: 65000,
  ETH: 3500,
};

// --- Components ---

function GigaLogo({ className = "h-10 w-10", glow = true }: { className?: string; glow?: boolean }) {
  return (
    <div className={`relative ${className} ${glow ? "cyber-glow" : ""}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current">
        {/* Outer Hexagon */}
        <path 
          d="M50 5 L90 25 L90 75 L50 95 L10 75 L10 25 Z" 
          className="stroke-emerald-500/20" 
          strokeWidth="2"
        />
        {/* Inner Stylized G */}
        <motion.path
          d="M75 35 L75 25 L50 10 L15 30 L15 70 L50 90 L85 70 L85 50 L50 50 L50 60 L70 60"
          className="stroke-emerald-500"
          strokeWidth="8"
          strokeLinecap="square"
          strokeLinejoin="miter"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />
        {/* Accent dots */}
        <circle cx="50" cy="50" r="3" className="fill-emerald-500" />
        <circle cx="85" cy="70" r="2" className="fill-emerald-500/50" />
        <circle cx="15" cy="30" r="2" className="fill-emerald-500/50" />
      </svg>
    </div>
  );
}

function GigaAiLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
        <defs>
          <linearGradient id="aiGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <motion.path
          d="M50 10 C60 40 90 50 90 50 C90 50 60 60 50 90 C40 60 10 50 10 50 C10 50 40 40 50 10"
          fill="url(#aiGradient)"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            repeatType: "reverse",
            ease: "easeInOut" 
          }}
        />
        <motion.path
          d="M50 30 C55 45 70 50 70 50 C70 50 55 55 50 70 C45 55 30 50 30 50 C30 50 45 45 50 30"
          fill="white"
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          transition={{ 
            duration: 1.5, 
            repeat: Infinity, 
            repeatType: "reverse",
            ease: "easeInOut" 
          }}
        />
      </svg>
    </div>
  );
}

// --- Helper Components ---

function Skeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-white/5 rounded-lg ${className}`} />
  );
}

function GlobalRefreshToast({ isVisible }: { isVisible: boolean }) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="fixed bottom-10 right-10 z-[100] glass-panel p-6 pr-10 flex items-center gap-6 border-emerald-500/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] neural-border"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center relative">
            <RefreshCcw className="h-6 w-6 text-emerald-500 animate-spin" />
            <div className="absolute inset-0 bg-emerald-500/20 blur-xl animate-pulse" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-black text-white uppercase tracking-widest italic font-display">Neural Re-Sync Active</p>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Optimizing Node Connections...</p>
          </div>
          <div className="absolute top-2 right-2">
            <div className="h-1 w-1 rounded-full bg-emerald-500 animate-ping" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NeuralIcon({ icon: Icon, className = "h-5 w-5", containerClassName = "h-10 w-10", color = "emerald" }: { icon: any; className?: string; containerClassName?: string; color?: "emerald" | "blue" | "purple" | "zinc" }) {
  const colorMap = {
    emerald: "text-emerald-500",
    blue: "text-blue-500",
    purple: "text-purple-500",
    zinc: "text-zinc-500"
  };

  return (
    <div className={`neural-icon-container ${color !== "emerald" ? color : ""} ${containerClassName}`}>
      <Icon className={`${className} ${colorMap[color]}`} />
    </div>
  );
}

function TokenRow({ token, accountAddress }: { token: Token; accountAddress: string }) {
  const { data: balance, isLoading } = useWalletBalance({
    client,
    chain: polygonAmoy,
    address: accountAddress,
    tokenAddress: token.address === "0x0000000000000000000000000000000000000000" ? undefined : token.address,
  });

  return (
    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center text-zinc-400">
          <Coins className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-white uppercase">{token.symbol}</p>
          <p className="text-[10px] text-zinc-500">{token.name}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-white">
          {isLoading ? "..." : balance?.displayValue.slice(0, 8)}
        </p>
        <p className="text-[10px] text-zinc-500">
          {token.symbol}
        </p>
      </div>
    </div>
  );
}

function BiometricAuth({ isOpen, onClose, onSuccess, type = "face" }: { isOpen: boolean; onClose: () => void; onSuccess: () => void; type?: "face" | "fingerprint" }) {
  const [status, setStatus] = useState<"idle" | "scanning" | "success" | "error">("idle");

  useEffect(() => {
    if (isOpen) {
      setStatus("scanning");
      const timer = setTimeout(() => {
        setStatus("success");
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1500);
      }, 2500);
      return () => clearTimeout(timer);
    } else {
      setStatus("idle");
    }
  }, [isOpen, onSuccess, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
          <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-sm bg-zinc-900 border border-white/10 rounded-3xl p-8 shadow-2xl overflow-hidden">
            <div className={`absolute -top-24 -left-24 w-48 h-48 rounded-full blur-[80px] transition-colors duration-1000 ${status === "success" ? "bg-emerald-500/20" : status === "scanning" ? "bg-blue-500/20" : "bg-zinc-500/10"}`} />
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="relative">
                <div className={`h-24 w-24 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${status === "success" ? "bg-emerald-500/10 border-emerald-500 scale-110" : status === "scanning" ? "bg-blue-500/10 border-blue-500/50 animate-pulse" : "bg-zinc-800 border-white/10"}`}>
                  {status === "success" ? <ShieldCheck className="h-12 w-12 text-emerald-500" /> : type === "face" ? <Scan className={`h-12 w-12 ${status === "scanning" ? "text-blue-500" : "text-zinc-500"}`} /> : <Fingerprint className={`h-12 w-12 ${status === "scanning" ? "text-blue-500" : "text-zinc-500"}`} />}
                </div>
                {status === "scanning" && <motion.div animate={{ y: [0, 80, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} className="absolute top-2 left-0 w-full h-0.5 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)]" />}
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">{status === "success" ? "Identity Verified" : status === "scanning" ? `Scanning ${type === "face" ? "Face" : "Fingerprint"}` : "Biometric Auth"}</h3>
                <p className="text-sm text-zinc-400">{status === "success" ? "Secure payment authorized." : "Please position your device correctly."}</p>
              </div>
              {status === "scanning" && <div className="flex items-center gap-2 text-xs text-blue-500 font-bold uppercase tracking-widest"><Loader2 className="h-3 w-3 animate-spin" />GIGA Secure Link Active</div>}
              <Button variant="ghost" onClick={onClose} className="text-zinc-500 hover:text-white">Cancel</Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// --- View Components ---

function DashboardView({ currentAccount, isDemoMode, chain, switchChain, setCurrentPage, demoBalance, isGlobalRefreshing }: { 
  currentAccount: any; 
  isDemoMode: boolean; 
  chain: any; 
  switchChain: any; 
  setCurrentPage: (page: string) => void;
  demoBalance: number;
  isGlobalRefreshing?: boolean;
}) {
  const { data: balance, isLoading: isBalanceLoading } = useWalletBalance({ client, chain: polygonAmoy, address: currentAccount?.address });
  const isCorrectChain = isDemoMode || chain?.id === polygonAmoy.id;
  const [isRefreshing, setIsRefreshing] = useState(false);

  const activeRefreshing = isRefreshing || isGlobalRefreshing;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  const displayBalance = isDemoMode ? demoBalance.toFixed(2) : balance?.displayValue;
  const displaySymbol = isDemoMode ? "POL" : balance?.symbol;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-12"
    >
      {/* Header Section */}
      <motion.div variants={item} className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <GigaAiLogo className="h-8 w-8" />
            </div>
            <h1 className="text-6xl font-black tracking-tighter text-white font-display uppercase italic leading-none">Neural Command</h1>
          </div>
          <p className="text-zinc-500 font-medium tracking-wide text-lg flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Interface active. Biometric link established.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-5 py-2.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex items-center gap-3 backdrop-blur-md">
            <div className={`h-2 w-2 rounded-full ${isCorrectChain ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
            <span className="text-micro text-emerald-500">
              {isDemoMode ? "Simulation Mode" : chain?.name || "Offline"}
            </span>
          </div>
          {!isCorrectChain && chain && (
            <Button size="sm" className="bg-amber-500 text-black font-black h-12 px-8 rounded-2xl uppercase italic tracking-tighter text-sm cyber-glow hover:scale-[1.02] transition-transform" onClick={() => switchChain(polygonAmoy)}>
              Switch Node
            </Button>
          )}
        </div>
      </motion.div>

      {/* Main Bento Grid */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Balance Card - Spans 2 columns */}
        <motion.div variants={item} className="lg:col-span-2">
          <Card className="glass-panel h-full overflow-hidden relative group p-12 flex flex-col justify-between min-h-[360px] neural-border">
            <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity pointer-events-none">
              <GigaLogo className="h-80 w-80" glow={false} />
            </div>
            
            <div className="space-y-10 relative z-10">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-micro text-emerald-500">Available Liquidity</p>
                  <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest">GIGA Neural Protocol v4.0</p>
                </div>
                <div className="flex gap-3">
                  <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors">
                    <NeuralIcon icon={TrendingUp} color="zinc" containerClassName="h-8 w-8" className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-10 w-10 rounded-xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors"
                    onClick={handleRefresh}
                    disabled={activeRefreshing}
                  >
                    <NeuralIcon icon={RefreshCcw} color="zinc" containerClassName="h-8 w-8" className={activeRefreshing ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
                  </Button>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="text-8xl font-black text-white font-display italic tracking-tighter leading-none flex items-baseline gap-4">
                  <span className="font-mono text-zinc-800 text-4xl not-italic opacity-20">$</span>
                  {activeRefreshing || (isBalanceLoading && !isDemoMode) ? (
                    <Skeleton className="h-20 w-48" />
                  ) : (
                    displayBalance
                  )}
                  <span className="text-emerald-500 text-4xl not-italic ml-2">{displaySymbol}</span>
                </div>
                <div className="flex items-center gap-4 text-zinc-500 font-mono text-base">
                  {activeRefreshing || (isBalanceLoading && !isDemoMode) ? (
                    <Skeleton className="h-6 w-32" />
                  ) : (
                    <span className="text-emerald-500 font-bold bg-emerald-500/10 px-3 py-1 rounded-lg">≈ ${(parseFloat(displayBalance || "0") * 0.85).toLocaleString()} USD</span>
                  )}
                  <span className="opacity-20">|</span>
                  <div className="flex items-center gap-2 text-blue-500">
                    <Zap className="h-4 w-4" />
                    <span className="font-bold">+4.2% Neural Growth</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-6 mt-12 relative z-10">
              <Button onClick={() => setCurrentPage("send")} className="flex-1 h-16 bg-emerald-500 text-black font-black uppercase italic tracking-tighter text-xl rounded-2xl cyber-glow hover:scale-[1.02] transition-transform">
                Initiate Transfer
              </Button>
              <Button onClick={() => setCurrentPage("receive")} variant="outline" className="flex-1 h-16 border-white/10 hover:bg-white/5 text-white font-black uppercase italic tracking-tighter text-xl rounded-2xl">
                Receive Assets
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* Quick Stats / Analytics */}
        <motion.div variants={item} className="space-y-8">
          <Card className="glass-panel p-10 space-y-8 relative overflow-hidden glass-panel-hover">
            <div className="absolute top-0 left-0 w-full h-1 bg-blue-500" />
            <div className="flex items-center justify-between">
              <p className="text-micro">Neural Analytics</p>
              <div className="flex gap-1">
                <div className="h-1 w-4 bg-blue-500 rounded-full" />
                <div className="h-1 w-1 bg-blue-500/20 rounded-full" />
              </div>
            </div>
            {activeRefreshing ? (
              <div className="space-y-6">
                <Skeleton className="h-32 w-full" />
                <div className="flex justify-between">
                  <Skeleton className="h-10 w-24" />
                  <Skeleton className="h-10 w-24" />
                </div>
              </div>
            ) : (
              <>
                <div className="h-32 flex items-end gap-2">
                  {[30, 45, 25, 60, 40, 80, 50, 90, 70, 100].map((h, i) => (
                    <div key={i} className="flex-1 bg-blue-500/10 rounded-t-lg relative group">
                      <motion.div 
                        initial={{ height: 0 }} 
                        animate={{ height: `${h}%` }} 
                        className="absolute bottom-0 left-0 w-full bg-blue-500/30 group-hover:bg-blue-500 transition-colors rounded-t-lg" 
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-white/5">
                  <div>
                    <p className="text-3xl font-black text-white font-display italic tracking-tighter leading-none">1,240 <span className="text-xs not-italic text-zinc-600">TPS</span></p>
                    <p className="text-micro mt-2">Network Velocity</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-black text-emerald-500 font-display italic tracking-tighter leading-none">0.002 <span className="text-xs not-italic text-zinc-600">POL</span></p>
                    <p className="text-micro mt-2">Avg. Gas Fee</p>
                  </div>
                </div>
              </>
            )}
          </Card>

          <Card className="glass-panel p-10 space-y-8 relative overflow-hidden glass-panel-hover">
            <div className="absolute top-0 left-0 w-full h-1 bg-purple-500" />
            <div className="flex items-center justify-between">
              <p className="text-micro">Security Status</p>
              <NeuralIcon icon={ShieldCheck} color="emerald" containerClassName="h-8 w-8" className="h-4 w-4" />
            </div>
            {isRefreshing ? (
              <div className="space-y-6">
                <div className="space-y-3">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-1.5 w-full" />
                </div>
                <div className="space-y-3">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-1.5 w-full" />
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Biometrics</span>
                    <span className="text-xs text-emerald-500 font-black tracking-widest">ENCRYPTED</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full w-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Neural Link</span>
                    <span className="text-xs text-emerald-500 font-black tracking-widest">STABLE</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full w-[98%] bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                  </div>
                </div>
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Quick Access Grid */}
      <motion.div variants={item} className="space-y-8">
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Settings2 className="h-5 w-5 text-zinc-500" />
            <p className="text-micro">Neural Modules</p>
          </div>
          <Button variant="ghost" size="sm" className="text-micro hover:text-white transition-colors">Customize Grid</Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {[
            { id: "ai", label: "GIGA AI", icon: GigaAiLogo, color: "emerald" },
            { id: "wallet", label: "Assets", icon: Wallet, color: "blue" },
            { id: "history", label: "Ledger", icon: History, color: "purple" },
            { id: "exchange", label: "Exchange", icon: ArrowLeftRight, color: "blue" },
            { id: "merchant", label: "Merchant", icon: Store, color: "purple" },
            { id: "security", label: "Security", icon: Shield, color: "emerald" },
          ].map((action) => (
            <button 
              key={action.id} 
              onClick={() => setCurrentPage(action.id)}
              className="glass-panel p-8 flex flex-col items-center gap-5 group hover:scale-[1.05] transition-all relative overflow-hidden glass-panel-hover"
            >
              <NeuralIcon icon={action.icon} color={action.color as any} containerClassName="h-12 w-12" className="h-6 w-6" />
              <span className="text-micro group-hover:text-white transition-colors">{action.label}</span>
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function SendView({ setCurrentPage, biometricEnabled, isDemoMode, onDemoSend }: { 
  setCurrentPage: (page: string) => void; 
  biometricEnabled: boolean;
  isDemoMode: boolean;
  onDemoSend: (amount: string, recipient: string) => void;
}) {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedToken, setSelectedToken] = useState(DEFAULT_TOKENS[1]); // Default to POL
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [isBiometricOpen, setIsBiometricOpen] = useState(false);
  const { mutate: sendTransaction } = useSendTransaction();

  const handleSend = () => { 
    if (!recipient || !amount) return;
    if (biometricEnabled) setIsBiometricOpen(true); 
    else executeTransaction(); 
  };

  const executeTransaction = async () => {
    try {
      setStatus("sending");
      
      if (isDemoMode) {
        setTimeout(() => {
          onDemoSend(amount, recipient);
          setStatus("success");
          setTimeout(() => setStatus("idle"), 3000);
        }, 2000);
        return;
      }

      let transaction = prepareTransaction({ 
        to: recipient, 
        chain: polygonAmoy, 
        client: client, 
        value: toWei(amount) 
      });

      sendTransaction(transaction, { 
        onSuccess: () => {
          setStatus("success");
          setTimeout(() => setStatus("idle"), 3000);
        }, 
        onError: (error) => {
          console.error(error);
          setStatus("error");
          setTimeout(() => setStatus("idle"), 3000);
        } 
      });
    } catch (e) { 
      setStatus("error"); 
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <div className="space-y-8 max-w-xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="rounded-xl hover:bg-white/5" onClick={() => setCurrentPage("dashboard")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-3xl font-black font-display uppercase italic tracking-tighter">Send Assets</h2>
      </div>
      
      <Card className="glass-panel overflow-hidden relative">
        {status === "sending" && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center space-y-8">
            <div className="relative">
              <motion.div 
                className="h-24 w-24 rounded-full border-2 border-emerald-500/20"
                animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <motion.div 
                className="absolute inset-0 flex items-center justify-center"
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              >
                <div className="h-20 w-20 rounded-full border-t-2 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
              </motion.div>
              <div className="absolute inset-0 flex items-center justify-center">
                <GigaLogo className="h-10 w-10 animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="text-xl font-black font-display italic tracking-tighter text-white uppercase">Executing Neural Transfer</p>
              <p className="text-micro text-emerald-500 animate-pulse">Broadcasting to Polygon Amoy Network...</p>
            </div>
            <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-emerald-500"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          </div>
        )}
        <CardContent className="pt-8 space-y-8">
          <div className="space-y-3">
            <p className="text-micro">Select Asset</p>
            <div className="grid grid-cols-2 gap-3">
              {DEFAULT_TOKENS.map(token => (
                <button
                  key={token.symbol}
                  onClick={() => setSelectedToken(token)}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between group ${selectedToken.symbol === token.symbol ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-500 cyber-glow" : "bg-white/[0.02] border-white/5 text-zinc-500 hover:bg-white/5"}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center transition-colors ${selectedToken.symbol === token.symbol ? "bg-emerald-500 text-black" : "bg-zinc-800 text-zinc-500"}`}>
                      <Coins className="h-5 w-5" />
                    </div>
                    <span className="font-bold tracking-widest uppercase text-sm">{token.symbol}</span>
                  </div>
                  {selectedToken.symbol === token.symbol && <CheckCircle2 className="h-5 w-5" />}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-micro">Recipient Address</p>
            <div className="relative group">
              <Input 
                placeholder="0x..." 
                value={recipient} 
                onChange={(e) => setRecipient(e.target.value)} 
                className="bg-white/[0.02] border-white/10 h-14 rounded-2xl px-6 font-mono text-sm focus:border-emerald-500/50 transition-all"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-emerald-500 transition-colors">
                <User className="h-5 w-5" />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-micro">Amount</p>
            <div className="relative">
              <Input 
                type="number" 
                placeholder="0.00" 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)} 
                className="bg-white/[0.02] border-white/10 h-20 rounded-2xl px-8 text-4xl font-black font-display italic tracking-tighter focus:border-emerald-500/50 transition-all"
              />
              <div className="absolute right-8 top-1/2 -translate-y-1/2 text-xl font-black text-emerald-500">
                {selectedToken.symbol}
              </div>
            </div>
          </div>

          <div className="pt-4">
            <Button 
              className={`w-full h-16 text-black font-black uppercase italic tracking-tighter text-xl rounded-2xl transition-all ${status === "success" ? "bg-emerald-500" : "bg-emerald-500 hover:bg-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:scale-[1.01]"}`}
              onClick={handleSend} 
              disabled={status === "sending" || !recipient || !amount}
            >
              {status === "sending" ? (
                <><Loader2 className="h-6 w-6 animate-spin mr-3" /> Processing...</>
              ) : status === "success" ? (
                <><CheckCircle2 className="h-6 w-6 mr-3" /> Transfer Complete</>
              ) : status === "error" ? (
                <><AlertCircle className="h-6 w-6 mr-3" /> Transfer Failed</>
              ) : (
                <><Send className="h-6 w-6 mr-3" /> Authorize Transfer</>
              )}
            </Button>
          </div>
          
          <div className="flex items-center justify-center gap-2 p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <Info className="h-4 w-4 text-zinc-500" />
            <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-[0.1em]">
              {isDemoMode ? "Simulation Mode: No real assets will be moved." : "Secured by GIGA Neural Protocol"}
            </p>
          </div>
        </CardContent>
      </Card>
      
      <BiometricAuth 
        isOpen={isBiometricOpen} 
        onClose={() => setIsBiometricOpen(false)} 
        onSuccess={executeTransaction} 
        type="face" 
      />
    </div>
  );
}

function WalletView({ currentAccount, setCurrentPage, isDemoMode, demoBalance, isGlobalRefreshing }: { 
  currentAccount: any; 
  setCurrentPage: (page: string) => void;
  isDemoMode: boolean;
  demoBalance: number;
  isGlobalRefreshing?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { data: balance, isLoading: isBalanceLoading } = useWalletBalance({ client, chain: polygonAmoy, address: currentAccount?.address });

  const activeRefreshing = isRefreshing || isGlobalRefreshing;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  const displayBalance = isDemoMode ? demoBalance.toFixed(2) : balance?.displayValue.slice(0, 6);
  const displaySymbol = isDemoMode ? "POL" : balance?.symbol;

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors" onClick={() => setCurrentPage("dashboard")}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div className="space-y-1">
            <h2 className="text-4xl font-black font-display uppercase italic tracking-tighter">My Assets</h2>
            <p className="text-micro text-emerald-500">GIGA Neural Custody v4.0</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 rounded-xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors"
            onClick={handleRefresh}
            disabled={activeRefreshing}
          >
            <RefreshCcw className={`h-4 w-4 ${activeRefreshing ? "animate-spin" : ""}`} />
          </Button>
          <div className="px-4 py-2 rounded-xl bg-white/[0.03] border border-white/5 flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Secured</span>
          </div>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-5">
        <Card className="lg:col-span-2 glass-panel p-10 flex flex-col items-center space-y-10 relative overflow-hidden neural-border">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-purple-500" />
          <div className="p-8 bg-white rounded-[3rem] cyber-glow shadow-[0_0_50px_rgba(255,255,255,0.1)]">
            <QRCodeSVG value={currentAccount?.address || ""} size={240} />
          </div>
          <div className="w-full space-y-4">
            <div className="flex items-center justify-between px-2">
              <p className="text-micro">Public Address</p>
              <div className="h-1 w-8 bg-emerald-500/20 rounded-full" />
            </div>
            <div className="w-full p-6 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between group glass-panel-hover">
              <p className="text-sm font-mono truncate max-w-[200px] text-zinc-400 group-hover:text-white transition-colors">{currentAccount?.address}</p>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-12 w-12 rounded-xl hover:bg-white/10 transition-all"
                onClick={() => { 
                  navigator.clipboard.writeText(currentAccount?.address || ""); 
                  setCopied(true); 
                  setTimeout(() => setCopied(false), 2000); 
                }}
              >
                {copied ? <Check className="h-5 w-5 text-emerald-500" /> : <Copy className="h-5 w-5 text-zinc-500 group-hover:text-white" />}
              </Button>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-3 space-y-10">
          <Card className="glass-panel relative overflow-hidden p-10 neural-border">
            <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none">
              <TrendingUp className="h-48 w-48 text-emerald-500" />
            </div>
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <p className="text-micro">Available Liquidity</p>
                <div className="flex items-center gap-2 text-emerald-500">
                  <Zap className="h-4 w-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Instant Settlement</span>
                </div>
              </div>
              <div className="text-7xl font-black font-display italic tracking-tighter text-white flex items-baseline gap-4">
                {activeRefreshing || (isBalanceLoading && !isDemoMode) ? (
                  <Skeleton className="h-16 w-48" />
                ) : (
                  displayBalance
                )}
                <span className="text-emerald-500 text-3xl not-italic">{displaySymbol}</span>
              </div>
              <div className="flex gap-4 pt-4">
                <Button onClick={() => setCurrentPage("send")} className="flex-1 h-14 bg-emerald-500 text-black font-black uppercase italic tracking-tighter text-lg rounded-2xl cyber-glow hover:scale-[1.02] transition-transform">
                  Initiate Transfer
                </Button>
                <Button onClick={() => setCurrentPage("receive")} variant="outline" className="flex-1 h-14 border-white/10 hover:bg-white/5 text-white font-black uppercase italic tracking-tighter text-lg rounded-2xl">
                  Receive Assets
                </Button>
              </div>
            </div>
          </Card>

          <Card className="glass-panel overflow-hidden">
            <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
              <div className="flex items-center justify-between">
                <CardTitle className="text-micro text-zinc-400">Digital Asset Inventory</CardTitle>
                <div className="flex gap-1">
                  <div className="h-1 w-4 bg-emerald-500 rounded-full" />
                  <div className="h-1 w-1 bg-emerald-500/20 rounded-full" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-2">
              {activeRefreshing || (isBalanceLoading && !isDemoMode) ? (
                <div className="p-6 space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : isDemoMode ? (
                <div className="flex items-center justify-between p-6 rounded-2xl hover:bg-white/5 transition-all group relative overflow-hidden">
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-r-full" />
                  <div className="flex items-center gap-5">
                    <NeuralIcon icon={Coins} color="emerald" containerClassName="h-10 w-10" className="h-5 w-5" />
                    <div>
                      <p className="text-lg font-black text-white uppercase tracking-widest italic font-display">POL</p>
                      <p className="text-micro text-zinc-600">Polygon Ecosystem Node</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-white font-display italic tracking-tighter">{demoBalance.toFixed(2)}</p>
                    <p className="text-micro text-emerald-500/60">Liquid Assets</p>
                  </div>
                </div>
              ) : (
                DEFAULT_TOKENS.map(t => <TokenRow key={t.address} token={t} accountAddress={currentAccount?.address || ""} />)
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
function HistoryView({ setCurrentPage, mockTransactions, isGlobalRefreshing }: { 
  setCurrentPage: (page: string) => void; 
  mockTransactions: any[];
  isGlobalRefreshing?: boolean;
}) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const activeRefreshing = isRefreshing || isGlobalRefreshing;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors" onClick={() => setCurrentPage("dashboard")}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div className="space-y-1">
            <h2 className="text-4xl font-black font-display uppercase italic tracking-tighter">Neural Ledger</h2>
            <p className="text-micro text-purple-500">Immutable Transaction Stream</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 rounded-xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors"
            onClick={handleRefresh}
            disabled={activeRefreshing}
          >
            <RefreshCcw className={`h-4 w-4 ${activeRefreshing ? "animate-spin" : ""}`} />
          </Button>
          <Button variant="outline" size="sm" className="h-10 px-4 border-white/10 hover:bg-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest">Export CSV</Button>
        </div>
      </div>
      
      <Card className="glass-panel overflow-hidden neural-border">
        <CardContent className="p-0">
          <div className="divide-y divide-white/5">
            {activeRefreshing ? (
              <div className="p-8 space-y-6">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <Skeleton className="h-14 w-14 rounded-2xl" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <Skeleton className="h-6 w-24 ml-auto" />
                      <Skeleton className="h-3 w-16 ml-auto" />
                    </div>
                  </div>
                ))}
              </div>
            ) : mockTransactions.length === 0 ? (
              <div className="p-24 text-center space-y-6">
                <div className="h-20 w-20 bg-white/[0.02] rounded-3xl flex items-center justify-center mx-auto border border-white/5 relative">
                  <History className="h-10 w-10 text-zinc-800" />
                  <div className="absolute inset-0 bg-zinc-500/5 blur-xl rounded-full" />
                </div>
                <div className="space-y-2">
                  <p className="text-zinc-500 font-black uppercase tracking-widest text-sm">No transactions found</p>
                  <p className="text-xs text-zinc-600 font-medium">Your neural ledger is currently empty.</p>
                </div>
              </div>
            ) : (
              mockTransactions.map((tx) => (
                <div key={tx.id} className="p-8 flex items-center justify-between hover:bg-white/[0.02] transition-all group cursor-pointer relative overflow-hidden">
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-current opacity-0 group-hover:opacity-100 transition-opacity rounded-r-full" style={{ color: tx.type === "send" ? "#ef4444" : "#10b981" }} />
                  <div className="flex items-center gap-6">
                    <div className={`h-14 w-14 rounded-2xl flex items-center justify-center transition-all group-hover:rotate-6 ${tx.type === "send" ? "bg-red-500/10 text-red-500 border border-red-500/20" : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"}`}>
                      {tx.type === "send" ? <ArrowUpRight className="h-7 w-7" /> : <ArrowDownLeft className="h-7 w-7" />}
                    </div>
                    <div>
                      <p className="font-black text-white uppercase tracking-widest text-base italic font-display">{tx.type === "send" ? "Outgoing Transfer" : "Incoming Transfer"}</p>
                      <p className="text-xs text-zinc-500 font-mono mt-1 opacity-60">{tx.address}</p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className={`text-2xl font-black font-display italic tracking-tighter ${tx.type === "send" ? "text-red-500" : "text-emerald-500"}`}>
                      {tx.type === "send" ? "-" : "+"}{tx.amount} <span className="text-xs not-italic ml-1 opacity-60">{tx.symbol}</span>
                    </p>
                    <p className="text-micro opacity-40">{format(tx.timestamp, "MMM d, h:mm a")}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AIView({ setCurrentPage, mockTransactions, isGlobalRefreshing }: { 
  setCurrentPage: (page: string) => void; 
  mockTransactions: any[];
  isGlobalRefreshing?: boolean;
}) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([{ role: "ai", content: "Hello! I'm your GIGA AI assistant. I can help you analyze your transaction history and optimize your portfolio." }]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages]);

  const activeLoading = isLoading || isGlobalRefreshing;

  const handleSend = async () => {
    if (!input.trim() || activeLoading) return;
    const userMessage = input.trim(); setInput(""); setMessages(prev => [...prev, { role: "user", content: userMessage }]); setIsLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const model = "gemini-3-flash-preview";
      const systemInstruction = `You are a financial assistant for GIGA Blockchain. Transaction History (JSON): ${JSON.stringify(mockTransactions)}. Answer the user's questions based ONLY on this history. Be concise, professional, and helpful. Format your responses using Markdown.`;
      const response = await ai.models.generateContent({ model, contents: userMessage, config: { systemInstruction } });
      setMessages(prev => [...prev, { role: "ai", content: response.text || "I'm sorry, I couldn't process that request." }]);
    } catch (error) { setMessages(prev => [...prev, { role: "ai", content: "Sorry, I encountered an error. Please try again later." }]); } finally { setIsLoading(false); }
  };

  return (
    <div className="space-y-10 h-[calc(100vh-12rem)] flex flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors" onClick={() => setCurrentPage("dashboard")}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div className="space-y-1">
            <h2 className="text-4xl font-black font-display uppercase italic tracking-tighter">GIGA AI Insights</h2>
            <p className="text-micro text-blue-500">Neural Intelligence Core v4.0</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/5 border border-blue-500/10">
          <div className={`h-1.5 w-1.5 rounded-full bg-blue-500 ${activeLoading ? "animate-ping" : "animate-pulse"}`} />
          <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{activeLoading ? "Processing" : "Active"}</span>
        </div>
      </div>
      
      <Card className="flex-1 flex flex-col overflow-hidden glass-panel neural-border relative">
        <div className="absolute inset-0 bg-blue-500/[0.01] pointer-events-none" />
        <CardContent className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide relative z-10" ref={scrollRef}>
          {isGlobalRefreshing ? (
            <div className="space-y-8">
              {[1, 2, 3].map(i => (
                <div key={i} className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}>
                  <Skeleton className={`h-24 w-[70%] rounded-3xl ${i % 2 === 0 ? "bg-emerald-500/10" : "bg-white/5"}`} />
                </div>
              ))}
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] p-6 rounded-3xl text-sm leading-relaxed relative ${msg.role === "user" ? "bg-emerald-500 text-black font-bold cyber-glow" : "bg-white/[0.03] text-zinc-300 border border-white/5 backdrop-blur-md"}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`h-6 w-6 rounded-lg flex items-center justify-center ${msg.role === "user" ? "bg-black/10" : "bg-blue-500/10"}`}>
                      {msg.role === "ai" ? <GigaAiLogo className="h-4 w-4" /> : <User className="h-4 w-4 text-black/60" />}
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${msg.role === "user" ? "text-black/60" : "text-zinc-500"}`}>{msg.role === "ai" ? "GIGA Core" : "User"}</span>
                  </div>
                  <div className="prose prose-invert prose-sm max-w-none">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                </div>
              </div>
            ))
          )}
          {isLoading && !isGlobalRefreshing && (
            <div className="flex justify-start">
              <div className="bg-white/[0.03] border border-white/5 p-6 rounded-3xl flex items-center gap-4 backdrop-blur-md">
                <div className="relative">
                  <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                  <div className="absolute inset-0 bg-blue-500/20 blur-md rounded-full animate-pulse" />
                </div>
                <span className="text-micro text-blue-500">GIGA AI is processing neural data...</span>
              </div>
            </div>
          )}
        </CardContent>
        <div className="p-8 border-t border-white/5 bg-black/40 backdrop-blur-xl relative z-10">
          <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-4">
            <div className="flex-1 relative group">
              <Input 
                placeholder="Ask about your transactions or portfolio..." 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                disabled={activeLoading} 
                className="bg-white/[0.02] border-white/10 h-16 rounded-2xl px-8 focus:border-blue-500/50 transition-all text-base placeholder:text-zinc-600"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none opacity-40">
                <span className="text-[10px] font-mono border border-white/10 px-1.5 py-0.5 rounded">Enter</span>
              </div>
            </div>
            <Button type="submit" disabled={activeLoading || !input.trim()} className="h-16 w-16 rounded-2xl bg-blue-500 text-white cyber-glow-blue hover:scale-[1.05] transition-transform">
              <Send className="h-6 w-6" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}

function SecurityView({ setCurrentPage, biometricEnabled, setBiometricEnabled, isSimulationEnabled, setIsSimulationEnabled, spendingLimit, setSpendingLimit, isGlobalRefreshing }: { 
  setCurrentPage: (page: string) => void; 
  biometricEnabled: boolean; 
  setBiometricEnabled: (val: boolean) => void;
  isSimulationEnabled: boolean;
  setIsSimulationEnabled: (val: boolean) => void;
  spendingLimit: number;
  setSpendingLimit: (val: number) => void;
  isGlobalRefreshing?: boolean;
}) {
  const [showSeedPhrase, setShowSeedPhrase] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const activeSyncing = isSyncing || isGlobalRefreshing;

  const handleToggleBiometric = () => {
    setIsSyncing(true);
    setBiometricEnabled(!biometricEnabled);
    setTimeout(() => setIsSyncing(false), 800);
  };

  const handleToggleSimulation = () => {
    setIsSyncing(true);
    setIsSimulationEnabled(!isSimulationEnabled);
    setTimeout(() => setIsSyncing(false), 800);
  };

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors" onClick={() => setCurrentPage("dashboard")}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div className="space-y-1">
            <h2 className="text-4xl font-black font-display uppercase italic tracking-tighter">Security Hub</h2>
            <p className="text-micro text-red-500">GIGA Neural Shield v4.0</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {activeSyncing && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 mr-4">
              <Loader2 className="h-3 w-3 animate-spin text-emerald-500" />
              <span className="text-[8px] font-black uppercase text-emerald-500 tracking-widest">Neural Sync</span>
            </div>
          )}
          <div className="px-4 py-2 rounded-xl bg-red-500/5 border border-red-500/10 flex items-center gap-2">
            <Shield className="h-4 w-4 text-red-500" />
            <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Maximum Protection</span>
          </div>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-10">
          <Card className="glass-panel overflow-hidden relative neural-border glass-panel-hover">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />
            <CardContent className="p-10 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="h-16 w-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 cyber-glow border border-emerald-500/20">
                  <Fingerprint className="h-8 w-8" />
                </div>
                <div>
                  <p className="font-black text-white uppercase tracking-widest text-lg italic font-display">Biometric Protocol</p>
                  <p className="text-xs text-zinc-500 mt-1 font-medium">Face ID / Touch ID verification for all transfers.</p>
                </div>
              </div>
              <button 
                onClick={handleToggleBiometric} 
                className={`relative h-9 w-16 rounded-full transition-all duration-500 ${biometricEnabled ? "bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)]" : "bg-zinc-800"}`}
                disabled={activeSyncing}
              >
                <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                  {activeSyncing && <Loader2 className="h-4 w-4 animate-spin text-white" />}
                </div>
                <motion.div 
                  animate={{ x: biometricEnabled ? 32 : 4 }} 
                  className="absolute top-1.5 h-6 w-6 rounded-full bg-white shadow-lg" 
                />
              </button>
            </CardContent>
          </Card>

          <Card className="glass-panel overflow-hidden relative neural-border glass-panel-hover">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500" />
            <CardContent className="p-10 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="h-16 w-16 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 cyber-glow-blue border border-blue-500/20">
                  <Zap className="h-8 w-8" />
                </div>
                <div>
                  <p className="font-black text-white uppercase tracking-widest text-lg italic font-display">Neural Simulation</p>
                  <p className="text-xs text-zinc-500 mt-1 font-medium">Preview transaction outcomes before signing.</p>
                </div>
              </div>
              <button 
                onClick={handleToggleSimulation} 
                className={`relative h-9 w-16 rounded-full transition-all duration-500 ${isSimulationEnabled ? "bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.4)]" : "bg-zinc-800"}`}
                disabled={activeSyncing}
              >
                <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                  {activeSyncing && <Loader2 className="h-4 w-4 animate-spin text-white" />}
                </div>
                <motion.div 
                  animate={{ x: isSimulationEnabled ? 32 : 4 }} 
                  className="absolute top-1.5 h-6 w-6 rounded-full bg-white shadow-lg" 
                />
              </button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-10">
          <Card className="glass-panel overflow-hidden relative neural-border">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-purple-500" />
            <CardHeader className="p-10 pb-2">
              <p className="text-micro">Daily Spending Limit</p>
            </CardHeader>
            <CardContent className="p-10 pt-0 space-y-8">
              <div className="text-6xl font-black font-display italic tracking-tighter text-white flex items-baseline gap-3">
                {spendingLimit} <span className="text-emerald-500 text-2xl not-italic">POL</span>
              </div>
              <div className="relative py-4">
                <input 
                  type="range" 
                  min="100" 
                  max="10000" 
                  step="100" 
                  value={spendingLimit} 
                  onChange={(e) => setSpendingLimit(parseInt(e.target.value))} 
                  className="w-full h-2 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-emerald-500" 
                />
                <div className="absolute -bottom-4 left-0 w-full flex justify-between text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em]">
                  <span>100 POL</span>
                  <span>10,000 POL</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel border-red-500/20 bg-red-500/[0.02] relative overflow-hidden neural-border">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500" />
            <CardHeader className="p-10 pb-2">
              <p className="text-micro text-red-500">Neural Recovery Phrase</p>
            </CardHeader>
            <CardContent className="p-10 pt-0 space-y-8">
              <div className={`p-8 rounded-3xl bg-black/60 border border-white/5 font-mono text-sm text-center leading-relaxed relative group ${showSeedPhrase ? "blur-0" : "blur-2xl"} transition-all duration-1000`}>
                {!showSeedPhrase && (
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <Lock className="h-8 w-8 text-red-500/40" />
                  </div>
                )}
                apple banana cherry date elephant frog giraffe horse ice juice kangaroo lemon
              </div>
              <Button 
                variant="outline" 
                className="w-full h-14 gap-4 border-red-500/20 text-red-500 hover:bg-red-500/10 text-xs font-black uppercase tracking-widest rounded-2xl transition-all" 
                onClick={() => setShowSeedPhrase(!showSeedPhrase)}
              >
                {showSeedPhrase ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                {showSeedPhrase ? "Hide Neural Phrase" : "Reveal Neural Phrase"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ContactsView({ setCurrentPage, isGlobalRefreshing }: { setCurrentPage: (page: string) => void; isGlobalRefreshing?: boolean }) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const activeRefreshing = isRefreshing || isGlobalRefreshing;

  useEffect(() => { const saved = localStorage.getItem("giga_contacts"); if (saved) setContacts(JSON.parse(saved)); }, []);
  const saveContacts = (newContacts: Contact[]) => { setContacts(newContacts); localStorage.setItem("giga_contacts", JSON.stringify(newContacts)); };
  const addContact = () => { if (!newName || !newAddress) return; const newContact: Contact = { id: Date.now().toString(), name: newName, address: newAddress }; saveContacts([...contacts, newContact]); setNewName(""); setNewAddress(""); setIsAdding(false); };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors" onClick={() => setCurrentPage("dashboard")}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div className="space-y-1">
            <h2 className="text-4xl font-black font-display uppercase italic tracking-tighter">Neural Network</h2>
            <p className="text-micro text-emerald-500">Verified Peer Connections</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-14 w-14 rounded-2xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors"
            onClick={handleRefresh}
            disabled={activeRefreshing}
          >
            <RefreshCcw className={`h-5 w-5 ${activeRefreshing ? "animate-spin" : ""}`} />
          </Button>
          <Button size="sm" onClick={() => setIsAdding(true)} className="h-14 px-8 bg-emerald-500 text-black font-black uppercase italic tracking-tighter rounded-2xl cyber-glow gap-3 hover:scale-[1.02] transition-transform">
            <UserPlus className="h-5 w-5" /> 
            Add Contact
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="glass-panel border-emerald-500/20 bg-emerald-500/[0.02] relative overflow-hidden neural-border mb-10">
              <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500" />
              <CardContent className="p-10 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <p className="text-micro">Contact Name</p>
                    <Input placeholder="e.g. Satoshi Nakamoto" value={newName} onChange={(e) => setNewName(e.target.value)} className="bg-white/[0.02] border-white/10 h-16 rounded-2xl px-8 focus:border-emerald-500/50 transition-all text-base" />
                  </div>
                  <div className="space-y-3">
                    <p className="text-micro">Wallet Address</p>
                    <Input placeholder="0x..." value={newAddress} onChange={(e) => setNewAddress(e.target.value)} className="bg-white/[0.02] border-white/10 h-16 rounded-2xl px-8 font-mono text-sm focus:border-emerald-500/50 transition-all" />
                  </div>
                </div>
                <div className="flex justify-end gap-4 pt-4">
                  <Button variant="ghost" onClick={() => setIsAdding(false)} className="h-14 px-10 rounded-2xl font-black uppercase tracking-widest text-xs text-zinc-500 hover:text-white">Cancel</Button>
                  <Button onClick={addContact} className="h-14 px-10 bg-emerald-500 text-black font-black uppercase italic tracking-tighter rounded-2xl cyber-glow">Save Contact</Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {activeRefreshing ? (
          <>
            {[1, 2, 3].map(i => (
              <Card key={i} className="glass-panel neural-border overflow-hidden">
                <CardContent className="p-10 space-y-8">
                  <div className="flex items-center gap-6">
                    <Skeleton className="h-20 w-20 rounded-[2rem]" />
                    <div className="space-y-2">
                      <Skeleton className="h-6 w-32" />
                      <Skeleton className="h-4 w-48" />
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Skeleton className="h-14 flex-1 rounded-2xl" />
                    <Skeleton className="h-14 w-14 rounded-2xl" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        ) : contacts.length === 0 && !isAdding ? (
          <div className="col-span-full p-24 text-center space-y-6 glass-panel rounded-[3rem] neural-border">
            <div className="h-24 w-24 bg-white/[0.02] rounded-[2.5rem] flex items-center justify-center mx-auto border border-white/5 relative">
              <Users className="h-12 w-12 text-zinc-800" />
              <div className="absolute inset-0 bg-zinc-500/5 blur-2xl rounded-full" />
            </div>
            <div className="space-y-2">
              <p className="text-zinc-500 font-black uppercase tracking-widest text-sm">Your neural network is empty</p>
              <p className="text-xs text-zinc-600 font-medium">Add contacts to build your peer-to-peer network.</p>
            </div>
          </div>
        ) : null}
        {!activeRefreshing && contacts.map(c => (
          <Card key={c.id} className="glass-panel group hover:border-emerald-500/30 transition-all relative overflow-hidden neural-border glass-panel-hover">
            <CardContent className="p-10 space-y-8">
              <div className="flex items-center gap-6">
                <div className="h-20 w-20 rounded-[2rem] bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-black text-3xl group-hover:bg-emerald-500 group-hover:text-black transition-all duration-500 border border-emerald-500/20">
                  {c.name[0]}
                </div>
                <div className="space-y-1">
                  <h4 className="font-black text-white uppercase tracking-widest text-xl italic font-display">{c.name}</h4>
                  <p className="text-xs text-zinc-500 font-mono opacity-60">{c.address.slice(0, 6)}...{c.address.slice(-4)}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Button onClick={() => { setCurrentPage("send"); /* Pre-fill address logic could go here */ }} className="flex-1 h-14 bg-white/[0.03] hover:bg-emerald-500 hover:text-black font-black uppercase italic tracking-tighter rounded-2xl transition-all border border-white/5 text-base">Send Assets</Button>
                <Button variant="ghost" size="icon" onClick={() => saveContacts(contacts.filter(con => con.id !== c.id))} className="h-14 w-14 rounded-2xl hover:bg-red-500/10 text-zinc-500 hover:text-red-500 transition-colors border border-white/5">
                  <Trash2 className="h-6 w-6" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function MerchantView({ setCurrentPage, isGlobalRefreshing }: { setCurrentPage: (page: string) => void; isGlobalRefreshing?: boolean }) {
  const [isDeploying, setIsDeploying] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [contractAddress, setContractAddress] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "products" | "analytics">("overview");

  const activeRefreshing = isRefreshing || isGlobalRefreshing;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };
  const [products, setProducts] = useState([
    { id: "1", name: "Neural Access Key", price: "45", stock: 12, sales: 156 },
    { id: "2", name: "GIGA Ledger Pro", price: "299", stock: 5, sales: 42 },
    { id: "3", name: "Cyber-Glow Skin", price: "12", stock: 100, sales: 890 },
  ]);

  const handleDeploy = () => { 
    setIsDeploying(true); 
    setTimeout(() => { 
      setContractAddress("0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7"); 
      setIsDeploying(false); 
    }, 3000); 
  };

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors" onClick={() => setCurrentPage("dashboard")}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div className="space-y-1">
            <h2 className="text-4xl font-black font-display uppercase italic tracking-tighter">Merchant Hub</h2>
            <p className="text-micro text-emerald-500">Neural Commerce Protocol v4.0</p>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 rounded-xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors ml-4"
            onClick={handleRefresh}
            disabled={activeRefreshing}
          >
            <RefreshCcw className={`h-4 w-4 ${activeRefreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
        {contractAddress && (
          <div className="flex gap-2 p-1.5 bg-white/[0.03] rounded-2xl border border-white/5 backdrop-blur-md">
            {(["overview", "products", "analytics"] as const).map((tab) => (
              <Button
                key={tab}
                variant="ghost"
                size="sm"
                className={`rounded-xl px-6 h-10 font-black uppercase italic tracking-tighter text-[10px] transition-all ${activeTab === tab ? "bg-emerald-500 text-black cyber-glow shadow-[0_0_20px_rgba(16,185,129,0.3)]" : "text-zinc-500 hover:text-white"}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </Button>
            ))}
          </div>
        )}
      </div>

      {!contractAddress ? (
        <Card className="glass-panel text-center p-20 space-y-10 relative overflow-hidden neural-border">
          <div className="absolute inset-0 bg-emerald-500/[0.02] animate-pulse pointer-events-none" />
          <div className="relative">
            <div className="h-32 w-32 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-emerald-500/20 cyber-glow relative z-10">
              <Store className="h-16 w-16 text-emerald-500" />
            </div>
            <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full opacity-20" />
          </div>
          <div className="space-y-4 relative z-10">
            <h3 className="text-5xl font-black font-display uppercase italic tracking-tighter">Become a GIGA Merchant</h3>
            <p className="text-zinc-500 max-w-lg mx-auto leading-relaxed text-lg font-medium">Deploy your own automated payment smart contract in seconds and start accepting GIGA assets globally with zero middleman fees.</p>
          </div>
          <Button 
            size="lg" 
            className="w-full max-w-md bg-emerald-500 text-black font-black h-20 rounded-[2rem] text-xl uppercase italic tracking-tighter cyber-glow hover:scale-[1.02] transition-transform relative z-10" 
            onClick={handleDeploy} 
            disabled={isDeploying}
          >
            {isDeploying ? <><Loader2 className="h-8 w-8 animate-spin mr-4" />Deploying Neural Contract...</> : <><FileCode className="h-8 w-8 mr-4" />Deploy Merchant Contract</>}
          </Button>
        </Card>
      ) : (
        <div className="space-y-10">
          {activeTab === "overview" && (
            <div className="space-y-10">
              <Card className="glass-panel overflow-hidden relative neural-border">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-500" />
                <CardHeader className="p-10 pb-8 border-b border-white/5 bg-white/[0.01]">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <CardTitle className="text-2xl font-black uppercase tracking-widest italic font-display">Neural Contract Active</CardTitle>
                      <div className="flex items-center gap-3">
                        <CardDescription className="text-zinc-500 font-mono text-xs">{contractAddress}</CardDescription>
                        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-md hover:bg-white/5 text-zinc-600 hover:text-white"><Copy className="h-3 w-3" /></Button>
                      </div>
                    </div>
                    <NeuralIcon icon={CheckCircle2} color="emerald" containerClassName="h-10 w-10" className="h-6 w-6" />
                  </div>
                </CardHeader>
                <CardContent className="p-10 space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {activeRefreshing ? (
                      <>
                        <Skeleton className="h-32 w-full" />
                        <Skeleton className="h-32 w-full" />
                        <Skeleton className="h-32 w-full" />
                      </>
                    ) : (
                      <>
                        <div className="p-8 rounded-3xl bg-white/[0.02] border border-white/5 space-y-3 glass-panel-hover transition-all">
                          <p className="text-micro">Total Revenue</p>
                          <p className="text-5xl font-black text-white font-display italic tracking-tighter">1,725 <span className="text-base not-italic text-zinc-500 ml-1">POL</span></p>
                        </div>
                        <div className="p-8 rounded-3xl bg-emerald-500/5 border border-emerald-500/10 space-y-3 glass-panel-hover transition-all relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-4 opacity-10">
                            <TrendingUp className="h-12 w-12 text-emerald-500" />
                          </div>
                          <p className="text-micro text-emerald-500">Pending Balance</p>
                          <p className="text-5xl font-black text-emerald-500 font-display italic tracking-tighter">142 <span className="text-base not-italic text-emerald-500/60 ml-1">POL</span></p>
                        </div>
                        <div className="p-8 rounded-3xl bg-white/[0.02] border border-white/5 space-y-3 glass-panel-hover transition-all">
                          <p className="text-micro">Active Subscriptions</p>
                          <p className="text-5xl font-black text-white font-display italic tracking-tighter">84 <span className="text-base not-italic text-zinc-500 ml-1">Users</span></p>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="flex gap-6">
                    <Button className="flex-1 h-16 bg-white text-black font-black rounded-[2rem] uppercase italic tracking-tighter text-xl hover:bg-zinc-200 transition-colors shadow-xl">Withdraw to Main Wallet</Button>
                    <Button variant="outline" className="h-16 px-10 border-white/10 hover:bg-white/5 rounded-[2rem] font-black uppercase italic tracking-tighter text-xs">Contract Settings</Button>
                  </div>
                </CardContent>
              </Card>

              <div className="grid lg:grid-cols-2 gap-10">
                <Card className="glass-panel p-10 space-y-8 neural-border">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black uppercase tracking-widest text-sm italic font-display">Quick Payment Link</h4>
                    <div className="h-1 w-12 bg-emerald-500/20 rounded-full" />
                  </div>
                  <div className="p-8 rounded-3xl bg-black/40 border border-white/5 flex items-center justify-between group glass-panel-hover transition-all">
                    <div className="flex items-center gap-6">
                      <NeuralIcon icon={QrCode} color="emerald" containerClassName="h-10 w-10" className="h-5 w-5" />
                      <div>
                        <p className="text-sm font-black text-white uppercase tracking-widest">Universal Checkout</p>
                        <p className="text-xs text-zinc-500 font-mono mt-1">giga.pay/merchant/0x892...</p>
                      </div>
                    </div>
                    <Button size="icon" variant="ghost" className="h-12 w-12 rounded-xl hover:bg-white/10 transition-colors"><Copy className="h-5 w-5" /></Button>
                  </div>
                  <Button variant="outline" className="w-full h-14 border-white/10 hover:bg-white/5 rounded-2xl font-black uppercase tracking-widest text-[10px] italic">Generate Dynamic Product Link</Button>
                </Card>

                <Card className="glass-panel p-10 space-y-8 neural-border">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black uppercase tracking-widest text-sm italic font-display">Recent Sales</h4>
                    <div className="flex gap-1">
                      <div className="h-1 w-4 bg-emerald-500 rounded-full" />
                      <div className="h-1 w-1 bg-emerald-500/20 rounded-full" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    {activeRefreshing ? (
                      <>
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                      </>
                    ) : (
                      [
                        { user: "0x123...456", amount: "45", time: "2m ago", status: "confirmed" },
                        { user: "0x789...012", amount: "12", time: "15m ago", status: "confirmed" },
                        { user: "0xabc...def", amount: "299", time: "1h ago", status: "confirmed" },
                      ].map((sale, i) => (
                        <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group">
                          <div className="flex items-center gap-4">
                            <NeuralIcon icon={User} color="emerald" containerClassName="h-10 w-10" className="h-5 w-5" />
                            <div>
                              <p className="text-xs font-mono text-zinc-400">{sale.user}</p>
                              <p className="text-[10px] text-emerald-500/60 font-black uppercase tracking-widest mt-0.5">{sale.status}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-black text-white italic font-display">{sale.amount} POL</p>
                            <p className="text-[10px] text-zinc-600 mt-0.5">{sale.time}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <Button variant="ghost" className="w-full text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-white">View All Transactions</Button>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "products" && (
            <div className="space-y-10">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <h4 className="text-xl font-black text-white uppercase italic font-display tracking-widest">Inventory Management</h4>
                  <p className="text-micro text-zinc-500">Manage your neural assets and stock levels.</p>
                </div>
                <Button className="bg-emerald-500 text-black font-black uppercase italic tracking-tighter rounded-2xl h-14 px-8 cyber-glow gap-3 hover:scale-[1.02] transition-transform">
                  <Plus className="h-6 w-6" /> Add New Product
                </Button>
              </div>
              <div className="grid gap-6">
                {products.map(product => (
                  <Card key={product.id} className="glass-panel p-8 flex items-center justify-between group hover:border-emerald-500/30 transition-all neural-border relative overflow-hidden">
                    <div className="absolute left-0 top-0 w-1 h-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="flex items-center gap-8">
                      <div className="relative">
                        <NeuralIcon icon={TrendingUp} color="emerald" containerClassName="h-12 w-12" className="h-6 w-6" />
                        <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-emerald-500 text-black text-[10px] font-black flex items-center justify-center shadow-lg">
                          {product.stock}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-2xl font-black text-white uppercase tracking-widest italic font-display">{product.name}</h4>
                        <div className="flex gap-6 mt-2">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            <p className="text-xs text-zinc-500 font-medium"><span className="text-white font-bold">{product.sales}</span> total sales</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                            <p className="text-xs text-zinc-500 font-medium"><span className="text-white font-bold">4.8</span> rating</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-10">
                      <div className="text-right space-y-1">
                        <p className="text-3xl font-black font-display italic tracking-tighter text-white">{product.price} <span className="text-sm not-italic text-zinc-500 ml-1">POL</span></p>
                        <p className="text-micro text-zinc-600">Price per unit</p>
                      </div>
                      <div className="flex gap-3">
                        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl hover:bg-white/10 border border-white/5 transition-all"><Settings2 className="h-5 w-5" /></Button>
                        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl hover:bg-red-500/10 text-zinc-500 hover:text-red-500 border border-white/5 transition-all"><Trash2 className="h-5 w-5" /></Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === "analytics" && (
            <div className="space-y-10">
              <div className="grid md:grid-cols-4 gap-8">
                {[
                  { label: "Conversion Rate", value: "4.2%", trend: "+0.8%", color: "text-emerald-500", icon: Zap },
                  { label: "Avg. Order Value", value: "84 POL", trend: "-2 POL", color: "text-blue-500", icon: Coins },
                  { label: "Unique Visitors", value: "12.5k", trend: "+15%", color: "text-purple-500", icon: Users },
                  { label: "Churn Rate", value: "1.2%", trend: "-0.3%", color: "text-emerald-500", icon: ShieldCheck },
                ].map((stat, i) => (
                  <Card key={i} className="glass-panel p-8 space-y-4 neural-border relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                      <stat.icon className="h-16 w-16" />
                    </div>
                    <p className="text-micro opacity-60">{stat.label}</p>
                    <p className={`text-4xl font-black font-display italic tracking-tighter ${stat.color}`}>{stat.value}</p>
                    <div className="flex items-center gap-2">
                      <div className={`h-1 w-8 rounded-full ${stat.trend.startsWith("+") ? "bg-emerald-500" : "bg-red-500"}`} />
                      <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">{stat.trend} this month</p>
                    </div>
                  </Card>
                ))}
              </div>
              
              <Card className="glass-panel p-12 h-96 flex flex-col items-center justify-center space-y-8 relative overflow-hidden neural-border">
                <div className="absolute inset-0 bg-emerald-500/[0.01] pointer-events-none" />
                <div className="absolute top-8 left-10 flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-micro font-black uppercase tracking-[0.3em]">Live Revenue Stream</p>
                </div>
                <div className="h-48 w-full flex items-end justify-between gap-3 px-10 relative">
                  <div className="absolute inset-x-10 bottom-0 h-px bg-white/5" />
                  {[40, 70, 45, 90, 65, 80, 55, 100, 85, 95, 60, 75].map((h, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ height: 0 }} 
                      animate={{ height: `${h}%` }} 
                      transition={{ delay: i * 0.05, duration: 0.8, ease: "easeOut" }}
                      className="flex-1 bg-gradient-to-t from-emerald-500/40 to-emerald-500/10 rounded-t-lg relative group cursor-pointer"
                    >
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-emerald-500 text-black text-[10px] font-black px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all transform group-hover:-translate-y-1 shadow-xl">
                        {h * 20} POL
                      </div>
                      <div className="absolute inset-0 bg-emerald-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    </motion.div>
                  ))}
                </div>
                <div className="w-full flex justify-between px-10 text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em]">
                  <span>Jan</span>
                  <span>Mar</span>
                  <span>May</span>
                  <span>Jul</span>
                  <span>Sep</span>
                  <span>Dec</span>
                </div>
                <div className="flex items-center gap-4 pt-4">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Revenue</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-white/10" />
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Projection</span>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ExchangeView({ setCurrentPage, isGlobalRefreshing }: { setCurrentPage: (page: string) => void; isGlobalRefreshing?: boolean }) {
  const [fromCurrency, setFromCurrency] = useState(currencies[0]);
  const [toCurrency, setToCurrency] = useState(currencies[1]);
  const [amount, setAmount] = useState<string>("100");
  const [result, setResult] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const activeRefreshing = isRefreshing || isGlobalRefreshing;

  useEffect(() => { 
    if (activeRefreshing) return;
    const fromRate = mockRates[fromCurrency.code]; 
    const toRate = mockRates[toCurrency.code]; 
    setResult((parseFloat(amount) || 0) * (toRate / fromRate)); 
  }, [amount, fromCurrency, toCurrency, activeRefreshing]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-xl hover:bg-white/5" onClick={() => setCurrentPage("dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-3xl font-black font-display uppercase italic tracking-tighter">Currency Exchange</h2>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-10 w-10 rounded-xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors"
          onClick={handleRefresh}
          disabled={activeRefreshing}
        >
          <RefreshCcw className={`h-4 w-4 ${activeRefreshing ? "animate-spin" : ""}`} />
        </Button>
      </div>

      <Card className="glass-panel p-10 space-y-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
          <ArrowLeftRight className="h-40 w-40 text-emerald-500" />
        </div>
        
        <div className="grid gap-8 md:grid-cols-[1fr_auto_1fr] items-center">
          <div className="space-y-4">
            <p className="text-micro">From</p>
            <div className={`p-6 rounded-3xl bg-white/[0.02] border border-white/10 focus-within:border-emerald-500/50 transition-all ${activeRefreshing ? "opacity-40" : ""}`}>
              {activeRefreshing ? (
                <div className="space-y-4">
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <>
                  <select className="w-full bg-transparent text-white font-black uppercase tracking-widest outline-none text-lg" value={fromCurrency.code} onChange={(e) => setFromCurrency(currencies.find(c => c.code === e.target.value)!)}>
                    {currencies.map(c => <option key={c.code} value={c.code} className="bg-zinc-900">{c.flag} {c.code}</option>)}
                  </select>
                  <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full bg-transparent text-4xl font-black font-display italic text-white mt-4 outline-none tracking-tighter" />
                </>
              )}
            </div>
          </div>

          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => { const temp = fromCurrency; setFromCurrency(toCurrency); setToCurrency(temp); }} 
            className="rounded-2xl h-14 w-14 border-emerald-500/20 text-emerald-500 hover:bg-emerald-500 hover:text-black transition-all cyber-glow"
            disabled={activeRefreshing}
          >
            <ArrowLeftRight className="h-6 w-6" />
          </Button>

          <div className="space-y-4">
            <p className="text-micro">To</p>
            <div className={`p-6 rounded-3xl bg-white/[0.02] border border-white/10 ${activeRefreshing ? "opacity-40" : ""}`}>
              {activeRefreshing ? (
                <div className="space-y-4">
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <>
                  <select className="w-full bg-transparent text-white font-black uppercase tracking-widest outline-none text-lg" value={toCurrency.code} onChange={(e) => setToCurrency(currencies.find(c => c.code === e.target.value)!)}>
                    {currencies.map(c => <option key={c.code} value={c.code} className="bg-zinc-900">{c.flag} {c.code}</option>)}
                  </select>
                  <div className="text-4xl font-black font-display italic text-emerald-500 mt-4 tracking-tighter">{result.toFixed(2)}</div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <RefreshCcw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-micro">Exchange Rate</p>
              <p className="text-sm font-black text-white uppercase tracking-widest">1 {fromCurrency.code} = {(mockRates[toCurrency.code] / mockRates[fromCurrency.code]).toFixed(4)} {toCurrency.code}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-white font-bold uppercase tracking-widest text-[10px]">Update Rates</Button>
        </div>
      </Card>
    </div>
  );
}

function SupportView({ setCurrentPage, isGlobalRefreshing }: { setCurrentPage: (page: string) => void; isGlobalRefreshing?: boolean }) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const activeRefreshing = isRefreshing || isGlobalRefreshing;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-xl hover:bg-white/5" onClick={() => setCurrentPage("dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-3xl font-black font-display uppercase italic tracking-tighter">Neural Support</h2>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-10 w-10 rounded-xl hover:bg-white/5 text-zinc-500 hover:text-white transition-colors"
          onClick={handleRefresh}
          disabled={activeRefreshing}
        >
          <RefreshCcw className={`h-4 w-4 ${activeRefreshing ? "animate-spin" : ""}`} />
        </Button>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {[
          { title: "Live Uplink", desc: "Direct neural connection to our support agents.", icon: MessageSquare, color: "text-blue-500", bg: "bg-blue-500/10" },
          { title: "GIGA Codex", desc: "The complete repository of GIGA knowledge.", icon: BookOpen, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { title: "The Nexus", desc: "Join the global GIGA community network.", icon: LifeBuoy, color: "text-purple-500", bg: "bg-purple-500/10" },
        ].map(item => (
          <Card key={item.title} className="glass-panel p-8 space-y-6 group hover:scale-[1.05] transition-all cursor-pointer relative overflow-hidden">
            <div className={`h-16 w-16 rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-12 ${item.bg} border border-white/5 cyber-glow`}>
              <item.icon className={`h-8 w-8 ${item.color}`} />
            </div>
            {activeRefreshing ? (
              <div className="space-y-3">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <div className="space-y-3">
                <CardTitle className="text-xl font-black uppercase tracking-widest italic font-display">{item.title}</CardTitle>
                <CardDescription className="text-zinc-500 leading-relaxed text-sm">{item.desc}</CardDescription>
              </div>
            )}
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500 opacity-0 group-hover:opacity-100 transition-all transform translate-x-[-10px] group-hover:translate-x-0">
              <span>Initialize</span>
              <ChevronRight className="h-3 w-3" />
            </div>
          </Card>
        ))}
      </div>

      <Card className="glass-panel p-12 text-center space-y-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-emerald-500/[0.03] animate-pulse pointer-events-none" />
        <div className="space-y-4 relative z-10">
          <h3 className="text-4xl font-black font-display uppercase italic tracking-tighter">Still have questions?</h3>
          <p className="text-zinc-500 max-w-lg mx-auto leading-relaxed">Our neural support team is available 24/7 to assist you with any technical or financial queries across the GIGA network.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-6 relative z-10">
          <Button className="h-16 px-10 bg-emerald-500 text-black font-black uppercase italic tracking-tighter text-lg rounded-2xl cyber-glow hover:scale-105 transition-transform">Contact Support</Button>
          <Button variant="outline" className="h-16 px-10 border-white/10 hover:bg-white/5 font-black uppercase italic tracking-tighter text-lg rounded-2xl">Browse FAQ</Button>
        </div>
      </Card>
    </div>
  );
}

// --- Loading Screen Component ---

function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>(["Initializing Neural Protocol v4.0.2..."]);
  const logEntries = [
    "Establishing Encrypted Neural Uplink...",
    "Syncing with Polygon Distributed Ledger...",
    "Optimizing Core GIGA Logic...",
    "Verifying Biometric Protocols...",
    "Initializing Merchant Node Interface...",
    "Loading AI Prediction Models...",
    "Hardening Security Firewalls...",
    "Authenticating Peripheral Assets...",
    "Syncing Node 0x892...",
    "Calibration of Neural Pathways..."
  ];

  useEffect(() => {
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 5) + 2;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        setTimeout(onComplete, 800);
      }
      setProgress(currentProgress);
      
      if (Math.random() > 0.7) {
        setLogs(prev => [logEntries[Math.floor(Math.random() * logEntries.length)], ...prev].slice(0, 4));
      }
    }, 120);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-[#030303] flex flex-col items-center justify-center z-[100] overflow-hidden">
      <div className="absolute inset-0 grid-pattern opacity-[0.03] pointer-events-none" />
      <div className="absolute inset-0 bg-atmosphere opacity-20 pointer-events-none" />
      
      <motion.div 
        animate={{ 
          y: ["-100%", "100%"],
          opacity: [0, 0.5, 0]
        }}
        transition={{ 
          duration: 4, 
          repeat: Infinity, 
          ease: "linear" 
        }}
        className="absolute inset-0 w-full h-[1px] bg-emerald-500/40 blur-sm z-10"
      />

      <div className="relative z-20 flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="mb-16 relative"
        >
          <GigaLogo className="h-48 w-48" />
          <motion.div 
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 bg-emerald-500/20 blur-[60px] rounded-full" 
          />
        </motion.div>

        <div className="w-80 space-y-8">
          <div className="flex justify-between items-end h-16">
            <div className="space-y-2 flex-1 mr-4 overflow-hidden">
              <p className="text-[10px] text-emerald-500 font-black tracking-[0.4em] uppercase mb-1">System Boot</p>
              <div className="flex flex-col justify-end">
                <AnimatePresence mode="popLayout">
                  {logs.map((log, i) => (
                    <motion.p 
                      key={log + i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1 - (i * 0.25), x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="text-[9px] text-zinc-500 font-mono truncate leading-relaxed"
                    >
                      {`> ${log}`}
                    </motion.p>
                  ))}
                </AnimatePresence>
              </div>
            </div>
            <div className="text-right">
              <p className="text-4xl font-black text-white font-display italic tracking-tighter leading-none">{progress}%</p>
            </div>
          </div>

          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden relative border border-white/5">
            <motion.div 
              className="h-full bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)]"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>

          <div className="flex justify-between text-[8px] text-zinc-600 font-black uppercase tracking-[0.3em]">
            <span>Protocol v4.0.2</span>
            <span>Neural Stable</span>
          </div>
        </div>
      </div>

      <div className="absolute top-10 left-10 w-24 h-24 border-t-2 border-l-2 border-emerald-500/10 rounded-tl-[3rem]" />
      <div className="absolute bottom-10 right-10 w-24 h-24 border-b-2 border-r-2 border-emerald-500/10 rounded-br-[3rem]" />
    </div>
  );
}

// --- Main App Component ---

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isGlobalRefreshing, setIsGlobalRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [isDemoMode, setIsDemoMode] = useState(false); // Changed to false to show sign-in page
  const [isFaucetLoading, setIsFaucetLoading] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [isSimulationEnabled, setIsSimulationEnabled] = useState(true);
  const [spendingLimit, setSpendingLimit] = useState(1000);
  const [demoBalance, setDemoBalance] = useState(10.5);
  const [demoTransactions, setDemoTransactions] = useState([
    { id: "1", type: "send", amount: "0.5", symbol: "POL", address: "0x123...456", timestamp: Date.now() - 3600000, status: "completed" },
    { id: "2", type: "receive", amount: "1.2", symbol: "POL", address: "0x789...012", timestamp: Date.now() - 86400000, status: "completed" },
    { id: "3", type: "send", amount: "0.1", symbol: "POL", address: "0xabc...def", timestamp: Date.now() - 172800000, status: "completed" },
    { id: "4", type: "receive", amount: "5.0", symbol: "POL", address: "0xdef...abc", timestamp: Date.now() - 259200000, status: "completed" },
  ]);

  const triggerGlobalRefresh = () => {
    setIsGlobalRefreshing(true);
    setTimeout(() => setIsGlobalRefreshing(false), 2000);
  };
  
  const account = useActiveAccount();
  const wallet = useActiveWallet();
  const chain = useActiveWalletChain();
  const switchChain = useSwitchActiveWalletChain();

  const demoAccount = { address: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e" };
  const currentAccount = isDemoMode ? demoAccount : account;

  const handleDemoSend = (amount: string, recipient: string) => {
    const numAmount = parseFloat(amount);
    setDemoBalance(prev => prev - numAmount);
    const newTx = {
      id: Date.now().toString(),
      type: "send" as const,
      amount,
      symbol: "POL",
      address: recipient.slice(0, 6) + "..." + recipient.slice(-4),
      timestamp: Date.now(),
      status: "completed" as const
    };
    setDemoTransactions(prev => [newTx, ...prev]);
  };

  const handleDemoFaucet = () => {
    setIsFaucetLoading(true);
    setTimeout(() => {
      setDemoBalance(prev => prev + 5.0);
      const newTx = {
        id: Date.now().toString(),
        type: "receive" as const,
        amount: "5.0",
        symbol: "POL",
        address: "GIGA Internal Faucet",
        timestamp: Date.now(),
        status: "completed" as const
      };
      setDemoTransactions(prev => [newTx, ...prev]);
      setIsFaucetLoading(false);
    }, 1200);
  };

  useEffect(() => {
    if (account && chain && chain.id !== polygonAmoy.id && !isDemoMode) {
      switchChain(polygonAmoy).catch(console.error);
    }
  }, [account, chain, switchChain, isDemoMode]);

  const handleLogout = async () => {
    if (isDemoMode) { setIsDemoMode(false); setCurrentPage("dashboard"); return; }
    if (wallet) { await wallet.disconnect(); setCurrentPage("dashboard"); }
  };

  if (isLoading) {
    return <LoadingScreen onComplete={() => setIsLoading(false)} />;
  }

  const renderPage = () => {
    const commonProps = { setCurrentPage };
    switch (currentPage) {
      case "dashboard": 
        return (
          <div className="space-y-8">
            <DashboardView 
              currentAccount={currentAccount} 
              isDemoMode={isDemoMode} 
              chain={chain} 
              switchChain={switchChain} 
              setCurrentPage={setCurrentPage} 
              demoBalance={demoBalance}
              isGlobalRefreshing={isGlobalRefreshing}
            />
            {isDemoMode && (
              <Card className="border-emerald-500/20 bg-emerald-500/5">
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                      <Plus className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-bold text-white">Reviewer Faucet</p>
                      <p className="text-xs text-zinc-500">Instantly add 5.0 POL to your demo balance for testing.</p>
                    </div>
                  </div>
                  <Button 
                    onClick={handleDemoFaucet} 
                    disabled={isFaucetLoading}
                    className="bg-emerald-500 text-black font-black uppercase tracking-tighter italic h-12 px-8 rounded-2xl cyber-glow disabled:opacity-50"
                  >
                    {isFaucetLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Claim 5 POL"}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        );
      case "send": 
        return (
          <SendView 
            setCurrentPage={setCurrentPage} 
            biometricEnabled={biometricEnabled} 
            isDemoMode={isDemoMode}
            onDemoSend={handleDemoSend}
          />
        );
      case "receive":
      case "wallet": 
        return (
          <WalletView 
            currentAccount={currentAccount} 
            setCurrentPage={setCurrentPage} 
            isDemoMode={isDemoMode}
            demoBalance={demoBalance}
            isGlobalRefreshing={isGlobalRefreshing}
          />
        );
      case "history": 
        return <HistoryView setCurrentPage={setCurrentPage} mockTransactions={isDemoMode ? demoTransactions : []} isGlobalRefreshing={isGlobalRefreshing} />;
      case "ai": 
        return <AIView setCurrentPage={setCurrentPage} mockTransactions={isDemoMode ? demoTransactions : []} isGlobalRefreshing={isGlobalRefreshing} />;
      case "security": 
        return <SecurityView setCurrentPage={setCurrentPage} biometricEnabled={biometricEnabled} setBiometricEnabled={setBiometricEnabled} isSimulationEnabled={isSimulationEnabled} setIsSimulationEnabled={setIsSimulationEnabled} spendingLimit={spendingLimit} setSpendingLimit={setSpendingLimit} isGlobalRefreshing={isGlobalRefreshing} />;
      case "contacts": 
        return <ContactsView setCurrentPage={setCurrentPage} isGlobalRefreshing={isGlobalRefreshing} />;
      case "merchant": 
        return <MerchantView setCurrentPage={setCurrentPage} isGlobalRefreshing={isGlobalRefreshing} />;
      case "exchange": 
        return <ExchangeView setCurrentPage={setCurrentPage} isGlobalRefreshing={isGlobalRefreshing} />;
      case "support": 
        return <SupportView setCurrentPage={setCurrentPage} isGlobalRefreshing={isGlobalRefreshing} />;
      default: 
        return <DashboardView currentAccount={currentAccount} isDemoMode={isDemoMode} chain={chain} switchChain={switchChain} setCurrentPage={setCurrentPage} demoBalance={demoBalance} />;
    }
  };

  if (!currentAccount) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden bg-atmosphere">
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full text-center space-y-8 relative z-10">
          <div className="space-y-4">
            <div className="flex justify-center mb-6">
              <GigaLogo className="h-24 w-24" />
            </div>
            <h1 className="text-6xl font-black tracking-tighter uppercase italic font-display">GIGA <span className="text-emerald-500">Blockchain</span></h1>
            <p className="text-zinc-400 text-lg font-light tracking-wide">The future of payments is here. Fast, secure, and invisible.</p>
          </div>
          <div className="p-8 rounded-3xl glass-panel space-y-6">
            <ConnectButton client={client} wallets={wallets} theme="dark" connectButton={{ label: "Sign in with GIGA", className: "w-full !bg-emerald-500 !text-black !font-bold !rounded-xl !h-14 !text-lg shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:scale-[1.02] transition-transform" }} chain={polygonAmoy} />
            <div className="relative py-2"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div><div className="relative flex justify-center text-xs uppercase"><span className="bg-[#0a0a0a] px-4 text-zinc-500 font-bold tracking-widest">Or</span></div></div>
            <button onClick={() => setIsDemoMode(true)} className="w-full h-14 rounded-xl border border-white/10 hover:bg-white/5 transition-all font-bold text-zinc-300 hover:text-white">Continue in Demo Mode</button>
          </div>
          <p className="text-micro">Secured by GIGA Neural Protocol v4.0</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[#030303] text-white flex flex-col md:flex-row bg-atmosphere relative overflow-hidden`}>
      <div className="absolute inset-0 grid-pattern opacity-[0.03] pointer-events-none" />
      
      {/* Sidebar */}
      <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r border-white/5 bg-black/40 backdrop-blur-3xl p-8 flex flex-col gap-10 z-20 relative">
        <div className="flex items-center gap-3 px-2">
          <GigaLogo className="h-10 w-10" />
          <span className="text-2xl font-black italic uppercase font-display tracking-tighter">GIGA</span>
        </div>
        
        <nav className="flex-1 flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-250px)] scrollbar-hide">
          <p className="text-micro mb-2 px-4 opacity-50">Neural Interface</p>
          {[
            { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
            { id: "wallet", label: "Assets", icon: Wallet },
            { id: "send", label: "Transfer", icon: Send },
            { id: "history", label: "Ledger", icon: History },
            { id: "ai", label: "GIGA AI", icon: GigaAiLogo },
          ].map((item) => (
            <button 
              key={item.id} 
              onClick={() => setCurrentPage(item.id)} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative group ${currentPage === item.id ? "bg-emerald-500/10 text-emerald-500 font-bold" : "text-zinc-500 hover:text-white hover:bg-white/5"}`}
            >
              {currentPage === item.id && (
                <motion.div layoutId="activeNav" className="absolute left-0 w-1 h-6 bg-emerald-500 rounded-r-full" />
              )}
              <NeuralIcon 
                icon={item.icon} 
                color={currentPage === item.id ? "emerald" : "zinc"} 
                containerClassName="h-8 w-8 border-none bg-transparent group-hover:bg-white/5" 
                className="h-4 w-4"
              />
              <span className="text-sm tracking-wide">{item.label}</span>
            </button>
          ))}
          
          <p className="text-micro mt-8 mb-2 px-4 opacity-50">Modules</p>
          {[
            { id: "contacts", label: "Contacts", icon: Users },
            { id: "merchant", label: "Merchant", icon: Store },
            { id: "exchange", label: "Exchange", icon: ArrowLeftRight },
            { id: "security", label: "Security", icon: Shield },
            { id: "support", label: "Support", icon: HelpCircle },
          ].map((item) => (
            <button 
              key={item.id} 
              onClick={() => setCurrentPage(item.id)} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative group ${currentPage === item.id ? "bg-emerald-500/10 text-emerald-500 font-bold" : "text-zinc-500 hover:text-white hover:bg-white/5"}`}
            >
              {currentPage === item.id && (
                <motion.div layoutId="activeNav" className="absolute left-0 w-1 h-6 bg-emerald-500 rounded-r-full" />
              )}
              <NeuralIcon 
                icon={item.icon} 
                color={currentPage === item.id ? "emerald" : "zinc"} 
                containerClassName="h-8 w-8 border-none bg-transparent group-hover:bg-white/5" 
                className="h-4 w-4"
              />
              <span className="text-sm tracking-wide">{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="pt-6 border-t border-white/5 space-y-2">
          <button 
            onClick={triggerGlobalRefresh}
            disabled={isGlobalRefreshing}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-500 hover:text-white hover:bg-white/5 transition-all group"
          >
            <div className={`h-8 w-8 rounded-lg flex items-center justify-center border border-white/5 group-hover:border-emerald-500/30 transition-colors ${isGlobalRefreshing ? "bg-emerald-500/10" : "bg-transparent"}`}>
              <RefreshCcw className={`h-4 w-4 ${isGlobalRefreshing ? "animate-spin text-emerald-500" : "text-zinc-500"}`} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest">Neural Sync</span>
            {isGlobalRefreshing && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />}
          </button>
          <Button variant="ghost" className="w-full justify-start gap-3 text-zinc-500 hover:text-red-500 hover:bg-red-500/5 h-12 rounded-xl" onClick={handleLogout}>
            <LogOut className="h-5 w-5" />
            <span className="font-bold uppercase text-[10px] tracking-widest">Disconnect</span>
          </Button>
        </div>
      </aside>
      
      <main className="flex-1 p-6 md:p-12 max-w-7xl mx-auto w-full overflow-y-auto relative z-10 scrollbar-hide">
        <AnimatePresence mode="wait">
          <motion.div 
            key={currentPage} 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }} 
            exit={{ opacity: 0, x: -20 }} 
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="relative"
          >
            {/* Neural Scan Line Transition */}
            <motion.div 
              initial={{ top: "-100%" }}
              animate={{ top: "200%" }}
              transition={{ duration: 0.8, ease: "linear" }}
              className="absolute left-0 right-0 h-40 bg-gradient-to-b from-transparent via-emerald-500/10 to-transparent pointer-events-none z-50"
            >
              <div className="h-px w-full bg-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.5)]" />
            </motion.div>

            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Global Sync Toast */}
      <GlobalRefreshToast isVisible={isGlobalRefreshing} />
    </div>
  );
}
