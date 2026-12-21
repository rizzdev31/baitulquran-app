'use client';

import React, { useMemo, useState } from 'react';
import type { Campaign, CampaignCategory } from '@/types/donation';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { QuickCategoryBar } from './QuickCategoryBar';
import { CampaignGrid } from './CampaignGrid';
import { NewsAndZakatSection } from './NewsAndZakatSection';
import { TestimonialsAndPartners } from './TestimonialsAndPartners';
import { Footer } from './Footer';

interface LandingPageClientProps {
  initialCampaigns: Campaign[];
}

export function LandingPageClient({ initialCampaigns }: LandingPageClientProps) {
  const [activeCategory, setActiveCategory] = useState<CampaignCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredCampaigns = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();

    return initialCampaigns.filter((campaign) => {
      const matchesCategory =
        activeCategory === 'Semua' || campaign.category === activeCategory;
      const matchesSearch =
        keyword === '' ||
        campaign.title.toLowerCase().includes(keyword) ||
        campaign.shortSummary.toLowerCase().includes(keyword) ||
        campaign.category.toLowerCase().includes(keyword);

      return matchesCategory && matchesSearch;
    });
  }, [initialCampaigns, activeCategory, searchQuery]);

  const handleSelectCategory = (category: CampaignCategory) => {
    setActiveCategory(category);
    const section = document.getElementById('program-donasi');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetFilters = () => {
    setActiveCategory('Semua');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <main>
        <HeroSection campaign={initialCampaigns[0]} />
        <QuickCategoryBar
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
        />
        <CampaignGrid
          campaigns={filteredCampaigns}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          onResetFilters={handleResetFilters}
        />
        <NewsAndZakatSection />
        <TestimonialsAndPartners />
      </main>
      <Footer />
    </div>
  );
}
