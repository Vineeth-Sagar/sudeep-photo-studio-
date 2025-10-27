import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

// Utility function for className merging (simplified version)
function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function TubeLightNavBar({ items, className, onItemClick, activeTab: propActiveTab }) {
  const [activeTab, setActiveTab] = useState(propActiveTab || (items[0]?.name || ''));
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (propActiveTab && propActiveTab !== activeTab) {
      setActiveTab(propActiveTab);
    }
  }, [propActiveTab]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleItemClick = (item) => {
    setActiveTab(item.name);
    if (onItemClick) {
      onItemClick(item);
    }
  };

  return (
    <nav className={cn('tubelight-nav', className)}>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.name;

        return (
          <button
            key={item.name}
            onClick={() => handleItemClick(item)}
            className={cn(
              'tubelight-nav-item',
              isActive && 'active'
            )}
          >
            <div className="tubelight-nav-item-content">
              {Icon && <Icon size={16} />}
              <span>{item.name}</span>
            </div>

            {isActive && (
              <motion.div
                className="tubelight-glow"
                layoutId="activeTab"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1
                }}
                transition={{ 
                  duration: 0.3
                }}
              >
                {/* Glowing tube sweep effect */}
                <motion.div
                  className="tubelight-sweep"
                  animate={{
                    x: [-100, 100, -100],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                />
              </motion.div>
            )}
          </button>
        );
      })}
    </nav>
  );
}