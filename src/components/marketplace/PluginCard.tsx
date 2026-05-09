'use client';

import { Plugin, PluginId, canInstall, canUninstall } from '@/lib/plugins';

const COLOR_MAP: Record<string, { bg: string; badge: string; btn: string; ring: string }> = {
    blue: {
        bg: 'bg-blue-50 border-blue-100',
        badge: 'bg-blue-100 text-blue-700',
        btn: 'bg-blue-600 hover:bg-blue-700 text-white',
        ring: 'ring-blue-300',
    },
    purple: {
        bg: 'bg-purple-50 border-purple-100',
        badge: 'bg-purple-100 text-purple-700',
        btn: 'bg-purple-600 hover:bg-purple-700 text-white',
        ring: 'ring-purple-300',
    },
    emerald: {
        bg: 'bg-emerald-50 border-emerald-100',
        badge: 'bg-emerald-100 text-emerald-700',
        btn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
        ring: 'ring-emerald-300',
    },
    orange: {
        bg: 'bg-orange-50 border-orange-100',
        badge: 'bg-orange-100 text-orange-700',
        btn: 'bg-orange-600 hover:bg-orange-700 text-white',
        ring: 'ring-orange-300',
    },
};

const TIER_LABEL: Record<Plugin['tier'], string> = {
    free: 'Free',
    pro: 'Pro',
    enterprise: 'Enterprise',
};

interface Props {
    plugin: Plugin;
    installedIds: PluginId[];
    onInstall: (id: PluginId) => void;
    onUninstall: (id: PluginId) => void;
}

export default function PluginCard({ plugin, installedIds, onInstall, onUninstall }: Props) {
    const colors = COLOR_MAP[plugin.color] ?? COLOR_MAP.blue;
    const installed = plugin.status === 'installed';
    const busy = plugin.status === 'installing';
    const installable = !installed && canInstall(plugin, installedIds);
    const uninstallable = installed && canUninstall(plugin.id, installedIds);
    const missingDeps = plugin.dependencies.filter((d) => !installedIds.includes(d));

    return (
        <div className={`rounded-2xl border p-6 flex flex-col gap-4 transition-shadow hover:shadow-md ${colors.bg}`}>
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span className="text-3xl leading-none">{plugin.icon}</span>
                    <div>
                        <h3 className="text-base font-bold text-gray-900 leading-tight">{plugin.name}</h3>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">v{plugin.version} · {plugin.registry}</p>
                    </div>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${colors.badge}`}>
                        {TIER_LABEL[plugin.tier]}
                    </span>
                    {installed && (
                        <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                            Installed
                        </span>
                    )}
                </div>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 leading-relaxed">{plugin.description}</p>

            {/* Capabilities */}
            <ul className="space-y-1.5">
                {plugin.capabilities.map((cap) => (
                    <li key={cap} className="flex items-center gap-2 text-xs text-gray-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-50 shrink-0" />
                        {cap}
                    </li>
                ))}
            </ul>

            {/* Dependency warning */}
            {!installed && missingDeps.length > 0 && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                    Requires: <span className="font-semibold">{missingDeps.join(', ')}</span>
                </p>
            )}

            {/* Action */}
            <div className="mt-auto pt-2">
                {installed ? (
                    <button
                        onClick={() => onUninstall(plugin.id)}
                        disabled={!uninstallable || busy}
                        className="w-full text-xs font-bold py-2 px-4 rounded-xl border border-gray-200 text-gray-500 hover:bg-red-50 hover:border-red-200 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        {busy ? 'Please wait…' : uninstallable ? 'Uninstall' : 'Required by another plugin'}
                    </button>
                ) : (
                    <button
                        onClick={() => onInstall(plugin.id)}
                        disabled={!installable || busy}
                        className={`w-full text-xs font-bold py-2 px-4 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${installable ? colors.btn : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                    >
                        {busy ? 'Installing…' : installable ? `Install ${plugin.name}` : 'Install dependencies first'}
                    </button>
                )}
            </div>
        </div>
    );
}
