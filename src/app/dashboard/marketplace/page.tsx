import MarketplaceClient from '@/components/marketplace/MarketplaceClient';

export const metadata = {
    title: 'Plugin Marketplace · ResumeAI Pro',
    description: 'Install Ruflo agent orchestration plugins to supercharge your resume AI.',
};

export default function MarketplacePage() {
    return <MarketplaceClient />;
}
