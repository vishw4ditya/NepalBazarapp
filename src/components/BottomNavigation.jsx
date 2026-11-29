import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, Heart, Package, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/orders', label: 'Orders', icon: Package },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function BottomNavigation() {
  const { wishlist } = useStore();

  return (
    <nav className="shrink-0 bg-white/95 backdrop-blur-md border-t border-[#ECEAE4] px-2 pt-1.5 pb-2 pb-safe z-30">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all ${
                  isActive ? 'text-[#18181B]' : 'text-[#A1A1AA] hover:text-[#52525B]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`relative p-1.5 rounded-xl transition-colors ${
                      isActive ? 'bg-[#F4F2ED]' : ''
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 transition-transform ${
                        isActive ? 'stroke-[2.3] scale-105' : 'stroke-[1.8]'
                      }`}
                    />
                    {item.label === 'Wishlist' && wishlist.length > 0 && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#C2593F]" />
                    )}
                  </div>
                  <span
                    className={`text-[10px] mt-0.5 tracking-tight ${
                      isActive ? 'font-bold text-[#18181B]' : 'font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
