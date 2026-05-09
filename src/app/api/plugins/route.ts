import { NextRequest, NextResponse } from 'next/server';
import { MARKETPLACE_PLUGINS, PluginId, canInstall, canUninstall, RUFLO_REGISTRY } from '@/lib/plugins';

// Simulate a short async install delay (no real network call needed for client-side plugins)
async function simulateInstall(pluginId: PluginId) {
    await new Promise((res) => setTimeout(res, 600 + Math.random() * 400));
    return { pluginId, installedAt: new Date().toISOString(), registry: RUFLO_REGISTRY };
}

export async function POST(req: NextRequest) {
    const body = await req.json().catch(() => null);
    if (!body || !body.action || !body.pluginId) {
        return NextResponse.json({ error: 'Missing action or pluginId' }, { status: 400 });
    }

    const { action, pluginId, installedIds = [] } = body as {
        action: 'install' | 'uninstall';
        pluginId: PluginId;
        installedIds: PluginId[];
    };

    const plugin = MARKETPLACE_PLUGINS.find((p) => p.id === pluginId);
    if (!plugin) {
        return NextResponse.json({ error: `Unknown plugin: ${pluginId}` }, { status: 404 });
    }

    if (action === 'install') {
        if (!canInstall(plugin, installedIds)) {
            const missing = plugin.dependencies.filter((d) => !installedIds.includes(d));
            return NextResponse.json(
                { error: `Install dependencies first: ${missing.join(', ')}` },
                { status: 422 }
            );
        }
        const result = await simulateInstall(pluginId);
        return NextResponse.json({ success: true, ...result });
    }

    if (action === 'uninstall') {
        if (!canUninstall(pluginId, installedIds)) {
            const dependents = MARKETPLACE_PLUGINS
                .filter((p) => installedIds.includes(p.id) && p.dependencies.includes(pluginId))
                .map((p) => p.name);
            return NextResponse.json(
                { error: `Remove dependents first: ${dependents.join(', ')}` },
                { status: 422 }
            );
        }
        return NextResponse.json({ success: true, pluginId, uninstalledAt: new Date().toISOString() });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}

export async function GET() {
    return NextResponse.json({
        registry: RUFLO_REGISTRY,
        plugins: MARKETPLACE_PLUGINS,
    });
}
