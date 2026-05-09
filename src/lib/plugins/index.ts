export type PluginId = 'ruflo-core' | 'ruflo-swarm' | 'ruflo-autopilot' | 'ruflo-federation';

export type PluginStatus = 'installed' | 'not_installed' | 'installing' | 'error';

export interface Plugin {
    id: PluginId;
    name: string;
    version: string;
    registry: string;
    description: string;
    longDescription: string;
    capabilities: string[];
    category: 'core' | 'orchestration' | 'automation' | 'infrastructure';
    tier: 'free' | 'pro' | 'enterprise';
    icon: string;
    color: string;
    dependencies: PluginId[];
    status: PluginStatus;
}

export const RUFLO_REGISTRY = 'ruvnet/ruflo';

export const MARKETPLACE_PLUGINS: Omit<Plugin, 'status'>[] = [
    {
        id: 'ruflo-core',
        name: 'Ruflo Core',
        version: '3.6.10',
        registry: RUFLO_REGISTRY,
        description: 'MCP server foundation & base agent runtime for intelligent resume processing.',
        longDescription:
            'Provides the core MCP server, health-check endpoints, plugin discovery, and base agent lifecycle management. Required by all other Ruflo plugins.',
        capabilities: [
            'MCP server integration',
            'Base agent runtime',
            'Plugin discovery & registry',
            'Health monitoring',
            'Secure credential handling',
        ],
        category: 'core',
        tier: 'free',
        icon: '⚡',
        color: 'blue',
        dependencies: [],
    },
    {
        id: 'ruflo-swarm',
        name: 'Ruflo Swarm',
        version: '3.6.10',
        registry: RUFLO_REGISTRY,
        description: 'Multi-agent swarm coordination for parallel resume analysis and generation.',
        longDescription:
            'Deploys a team of specialised AI agents that work in parallel on different resume sections — experience, skills, formatting — and reconcile their outputs into a unified result.',
        capabilities: [
            'Parallel section analysis',
            'Conflict resolution between agents',
            'Dynamic agent spawning',
            'Swarm health monitoring',
            'Result aggregation',
        ],
        category: 'orchestration',
        tier: 'pro',
        icon: '🌊',
        color: 'purple',
        dependencies: ['ruflo-core'],
    },
    {
        id: 'ruflo-autopilot',
        name: 'Ruflo Autopilot',
        version: '3.6.10',
        registry: RUFLO_REGISTRY,
        description: 'Autonomous resume optimisation loop — set a goal, let Autopilot iterate until it hits it.',
        longDescription:
            'Runs an autonomous /loop that repeatedly analyses, rewrites, and scores your resume against a target job description until the ATS score reaches the configured threshold.',
        capabilities: [
            'Goal-driven iteration loop',
            'ATS score targeting',
            'Auto-rewrite & validation',
            'Progress checkpointing',
            'Loop abort on completion',
        ],
        category: 'automation',
        tier: 'pro',
        icon: '🤖',
        color: 'emerald',
        dependencies: ['ruflo-core', 'ruflo-swarm'],
    },
    {
        id: 'ruflo-federation',
        name: 'Ruflo Federation',
        version: '3.6.10',
        registry: RUFLO_REGISTRY,
        description: 'Secure agent federation — distribute workloads across nodes with mTLS + ed25519.',
        longDescription:
            'Enables agents running on different machines or regions to collaborate securely. Agents join the federation, verify each other via mTLS + ed25519, and exchange task shards with PII stripped before any data leaves your node.',
        capabilities: [
            'mTLS + ed25519 verification',
            'Cross-node task distribution',
            'PII stripping before egress',
            'Federation health dashboard',
            'Automatic failover',
        ],
        category: 'infrastructure',
        tier: 'enterprise',
        icon: '🔗',
        color: 'orange',
        dependencies: ['ruflo-core'],
    },
];

const STORAGE_KEY = 'ruflo_installed_plugins';

export function getInstalledPluginIds(): PluginId[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? (JSON.parse(raw) as PluginId[]) : [];
    } catch {
        return [];
    }
}

export function setInstalledPluginIds(ids: PluginId[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function getPlugins(): Plugin[] {
    const installed = getInstalledPluginIds();
    return MARKETPLACE_PLUGINS.map((p) => ({
        ...p,
        status: installed.includes(p.id) ? 'installed' : 'not_installed',
    }));
}

export function canInstall(plugin: Omit<Plugin, 'status'>, installedIds: PluginId[]): boolean {
    return plugin.dependencies.every((dep) => installedIds.includes(dep));
}

export function canUninstall(pluginId: PluginId, installedIds: PluginId[]): boolean {
    return !MARKETPLACE_PLUGINS.some(
        (p) => installedIds.includes(p.id) && p.dependencies.includes(pluginId)
    );
}
