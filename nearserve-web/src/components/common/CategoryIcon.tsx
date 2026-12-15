import React from 'react';
import {
  BookOpen,
  Droplets,
  Hammer,
  PaintRoller,
  Refrigerator,
  Sparkles,
  Wind,
  Zap,
} from 'lucide-react';
import type { ServiceCategory } from '../../types';

interface CategoryIconProps {
  category: ServiceCategory;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  className = 'w-5 h-5',
}) => {
  switch (category) {
    case 'Electrician':
      return <Zap className={className} />;
    case 'Plumber':
      return <Droplets className={className} />;
    case 'Tutor':
      return <BookOpen className={className} />;
    case 'Home Cleaning':
      return <Sparkles className={className} />;
    case 'Carpenter':
      return <Hammer className={className} />;
    case 'AC Repair':
      return <Wind className={className} />;
    case 'Painter':
      return <PaintRoller className={className} />;
    case 'Appliance Repair':
      return <Refrigerator className={className} />;
  }
};
