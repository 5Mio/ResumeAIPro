'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    Plugin,
    PluginId,
    MARKETPLACE_PLUGINS,
    getInstalledPluginIds,
    setInstalledPluginIds,
} from '@/lib/plugins';
import PluginCard from './PluginCard';
import { CheckCircle, RefreshCw, Store } from 'lucide-react';

function buildPlugins(installedIds: PluginId[], pendingId: PluginId | null): Plugin[] {
    return MARKETPLACE_PLUGINS.map((p) => ({
        ...p,
        status: pendingId === p.id
            ? 'installing'
            : installedIds.includes(p.id)
                ? 'installed'
                : 'not_installed',
    }));
}

export default function MarketplaceClient() {
    const [installedIds, setInstalledIds] = useState<PluginId[]>([]);
    const [pendingId, setPendingId] = useState<PluginId | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setInstalledIds(getInstalledPluginIds());
        setMounted(true);
    }, []);

    const showToast = useCallback((message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 4000);
    }, []);

    const handleInstall = useCallback(async (id: PluginId) => {
        setPendingId(id);
        try {
            const res = await fetch('/api/plugins', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'install', pluginId: id, installedIds }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Install failed');
            const next = [...installedIds, id];
            setInstalledIds(next);
            setInstalledPluginIds(next);
            showToast(`${id} installed successfully`, 'success');
        } catch (err: any) {
            showToast(err.message, 'error');
        } finally {
            setPendingId(null);
        }
    }, [installedIds, showToast]);

    const handleUninstall = useCallback(async (id: PluginId) => {
        setPendingId(id);
        try {
            const res = await fetch('/api/plugins', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'uninstall', pluginId: id, installedIds }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Uninstall failed');
            const next = installedIds.filter((i) => i !== id);
            setInstalledIds(next);
            setInstalledPluginIds(next);
            showToast(`${id} removed`, 'success');
        } catch (err: any) {
            showToast(err.message, 'error');
        } finally {
            setPendingId(null);
        }
    }, [installedIds, showToast]);

    const plugins = mounted ? buildPlugins(installedIds, pendingId) : MARKETPLACE_PLUGINS.map((p) => ({ ...p, status: 'not_installed' as const }));
    const installedCount = installedIds.length;

    return (
        <div className="p-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center shadow-lg">
                        <Store className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">Plugin Marketplace</h1>
                </div>
                <p className="text-gray-500 ml-13">
                    Powered by{' '}
                    <span className="font-semibold text-gray-700">ruvnet/ruflo</span>
                    {' · '}Agent orchestration platform for Claude
                </p>
            </div>

            {/* Registry Banner */}
            <div className="mb-8 bg-gradient-to-r from-blue-600 to-purple-700 rounded-2xl p-5 flex items-center justify-between text-white">
                <div className="flex items-center gap-4">
                    <span className="text-2xl">🌊</span>
                    <div>
                        <p className="font-bold text-sm">Registry: ruvnet/ruflo · v3.6.10</p>
                        <p className="text-xs text-blue-100">32 plugins · Enterprise-grade agent orchestration · mTLS federation</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 bg-white/20 rounded-xl px-4 py-2">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm font-bold">{installedCount}/4 installed</span>
                </div>
            </div>

            {/* Progress bar */}
            <div className="mb-10">
                <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Installation Progress</p>
                    <p className="text-xs font-bold text-gray-700">{installedCount} of 4 core plugins</p>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-500"
                        style={{ width: `${(installedCount / 4) * 100}%` }}
                    />
                </div>
                {installedCount === 4 && (
                    <p className="text-xs font-bold text-emerald-600 mt-2 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        All core plugins installed — full agent orchestration active
                    </p>
                )}
            </div>

            {/* Plugin Grid */}
            <div className="grid md:grid-cols-2 xl:grid-cols-2 gap-6">
                {plugins.map((plugin) => (
                    <PluginCard
                        key={plugin.id}
                        plugin={plugin}
                        installedIds={installedIds}
                        onInstall={handleInstall}
                        onUninstall={handleUninstall}
                    />
                ))}
            </div>

            {/* Install All shortcut */}
            {installedCount === 0 && (
                <div className="mt-8 text-center">
                    <button
                        onClick={async () => {
                            const order: PluginId[] = ['ruflo-core', 'ruflo-swarm', 'ruflo-autopilot', 'ruflo-federation'];
                            for (const id of order) {
                                await handleInstall(id);
                            }
                        }}
                        disabled={!!pendingId}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-700 text-white font-bold rounded-xl hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-blue-200"
                    >
                        <RefreshCw className={`w-4 h-4 ${pendingId ? 'animate-spin' : ''}`} />
                        Install all 4 core plugins
                    </button>
                    <p className="text-xs text-gray-400 mt-2">Installs in dependency order: core → swarm → autopilot → federation</p>
                </div>
            )}

            {/* Toast */}
            {toast && (
                <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-xl font-semibold text-sm flex items-center gap-2 transition-all ${toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                    {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : null}
                    {toast.message}
                </div>
            )}
        </div>
    );
}
